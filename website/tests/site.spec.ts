import { test, expect } from "@playwright/test";
import { milestones } from "../src/data/milestones";
import { scenes } from "../src/data/omni";
import content from "../src/data/showcase.json" with { type: "json" };
import roadmap from "../../docs/roadmap.json" with { type: "json" };
for (const lang of ["en", "zh"] as const) {
  test(`${lang}: footers identify the maintainer and link to support and licensing`, async ({ page }) => {
    const { ui, repository } = content;
    const links = [
      [ui.joinEmail, `mailto:${ui.joinEmail[lang]}`],
      [ui.repoAccess, repository],
      [ui.footerDiscussions, `${repository}/discussions`],
      [ui.footerIssues, `${repository}/issues`],
      [ui.footerHuggingFace, "https://huggingface.co/EverWorld"],
      [ui.footerLicensing, `${repository}/blob/main/docs/FAQ.md`],
    ] as const;
    for (const route of ["", "guide/", "omni/"]) {
      await page.goto(`${lang}/${route}`);
      const footer = page.getByRole("contentinfo");
      await expect(footer).toContainText(lang === "zh" ? "EverWorld 团队" : "EverWorld Team");
      for (const [label, href] of links) {
        await expect(footer.getByRole("link", { name: label[lang] })).toHaveAttribute("href", href);
      }
      expect(await footer.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
  });

  test(`${lang}: public Omni link stays independent of private review tools`, async ({ page }) => {
    await page.goto(`${lang}/#milestones`);
    const omni = page.locator("#omni");
    if (!process.env.EVERWORLD_OMNI_PREVIEW) {
      expect(scenes).toEqual([]);
      await expect(omni.locator(".source a")).toHaveAttribute("href", "/" + lang + "/omni/");
      await expect(page.locator('#matched, #omni [href*="EverWorld-Omni"], [src*="/media/omni/"]')).toHaveCount(0);
      expect(await page.content()).not.toMatch(/\/media\/omni\/|scene-(velvet|laces|reef)|data\/scenes\.json/);
      return;
    }
    await expect(page.locator("#omni + #wbench")).toHaveCount(1);
    await expect(omni.locator("#omni-title")).toHaveText("EverWorld Omni 1.0");
    await expect(omni.locator("#omni-overall .highlight")).toContainText("EverWorld Omni 1.0");
    await expect(omni.locator("#omni-open .highlight")).toContainText("EverWorld Omni 1.0");
    await expect(omni.locator("#h3-comparison")).toContainText("EverWorld Omni 1.0");
    await expect(omni).not.toContainText("EverWorld-Omni");
    await expect(omni.locator(".vision")).toContainText(lang === "zh" ? "我们的目标是打造全球最强" : "Our goal is to build the world’s most capable");
    await expect(omni.locator(".subtitle")).toHaveText(lang === "zh"
      ? "All-in-One 开源多模态视频生成基础模型" : "An All-in-One Open Multimodal Video Foundation Model");
    await expect(omni.locator("header")).not.toContainText("MultiRef-Compass");
    await expect(omni.locator(".scope")).toContainText("MultiRef-Compass");
    await expect(omni.locator(".scores dd")).toHaveText(["#1/4", "#3/8", "9/13", "3×#1"]);
    await expect(omni.locator(".source a")).toHaveAttribute("href", /^https:\/\/github\.com\/everworld-games\/EverWorld-Omni/);
    const blocks = omni.locator(".scores, #omni-overall, #omni-open, #multiref, .beyond, #h3-comparison, #matched, .path");
    expect(await blocks.evaluateAll(nodes => nodes.map(n => n.id || n.classList[0]))).toEqual([
      "scores", "omni-overall", "omni-open", "multiref", "beyond", "h3-comparison", "matched", "path",
    ]);
    await expect(omni.locator("#multiref[open]")).toHaveCount(0);
    await expect(omni.locator("#omni-overall .position:visible")).toHaveCount(8);
    await expect(omni.locator("#omni-open .position:visible")).toHaveCount(4);
    await expect(omni.locator("#omni-overall .position span:nth-child(2)").first()).toHaveText("Seedance 2.0");
    await expect(omni.locator("#omni-overall .position span:nth-child(2)").nth(1)).toHaveText("Gemini-Omni");
    await expect(omni.locator("#omni-overall .highlight span:last-child")).toHaveText("3.69");
    await expect(omni.locator("#omni-open .highlight span:first-child")).toHaveText("#1");
    await expect(omni.locator(".gap strong")).toHaveText("0.07");
    await expect(omni.locator(".gap")).toContainText("3.69 − 3.62");
    await expect(omni.locator(".leaders strong")).toHaveText(["4.9300", "4.9798", "4.8861"]);
    await expect(omni.locator(".versus")).toContainText("203/300");
    await expect(omni.locator("#h3-comparison")).toBeVisible();
    await expect(omni.locator("audio, [data-omni-clip], [src*='showreel']")).toHaveCount(0);
    const pair = omni.locator("#matched");
    await expect(omni.locator("video")).toHaveCount(3);
    const buttons = pair.locator(".scenes button");
    expect(scenes.map(s => s.id)).toEqual(["velvet", "laces", "reef"]);
    await expect(buttons).toHaveText(scenes.map(s => s.title[lang]));
    await expect(omni.locator(".credit a")).toHaveText(["MultiRef-Compass", "CC BY 4.0"]);
    for (const [i, scene] of scenes.entries()) {
      const button = buttons.nth(i);
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      const brief = pair.locator(".brief:visible");
      await expect(brief).toHaveCount(1);
      await expect(brief).toHaveAttribute("id", "scene-" + scene.id);
      await expect(brief.locator("blockquote")).toHaveText(scene.excerpt[lang]);
      await expect(brief.locator(".rewrite")).toHaveText(scene.rewrite[lang]);
      await expect(brief.locator(".cue")).toHaveText(scene.cue[lang]);
      const video = brief.locator("video");
      const src = "/media/omni/comparison/" + scene.id;
      await expect(video).toHaveAttribute("poster", src + ".jpg");
      await expect(video).toHaveAttribute("src", src + "-omni.mp4");
      await video.evaluate(async (node: HTMLVideoElement) => { node.muted = true; await node.play(); node.currentTime = 3; });
      await expect.poll(() => video.evaluate((node: HTMLVideoElement) => node.currentTime)).toBeGreaterThanOrEqual(3);
      await brief.locator("[data-voice]").last().click();
      await expect(video).toHaveAttribute("src", src + "-h3.mp4");
      await expect.poll(() => video.evaluate((node: HTMLVideoElement) => !node.paused && node.currentTime >= 3 && node.videoWidth === 1400)).toBe(true);
      await brief.locator(".enlarge").click();
      await expect(pair.locator("dialog")).toBeVisible();
      expect(await video.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true);
      await expect.poll(() => pair.locator("dialog img").evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(1400);
      await page.keyboard.press("Escape");
      await brief.locator("summary").click();
      await expect(brief.locator('details p[lang="en"]')).toHaveText(scene.prompt);
      expect(await pair.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      await brief.locator("summary").click();
    }
    await omni.locator("#multiref > summary").click();
    await omni.locator(".raw > summary").click();
    const architecture = omni.locator("#h3-comparison tbody tr");
    await expect(architecture).toHaveCount(5);
    await expect(architecture.locator("td:first-of-type")).toHaveText(["1", "2", "2", "2", "2"]);
    await expect(architecture.nth(2)).toContainText("Pika H3 Flex");
    await expect(architecture.nth(3)).toContainText("HyperFlow for MiniMax-H3");
    await expect(architecture.nth(4)).toContainText("HyperFlow H3 Flash (INT8)");
    const tables = omni.locator("#multiref table:not(.coverage)");
    await expect(tables.nth(0).locator("tbody tr")).toHaveCount(10);
    await expect(tables.nth(1).locator("tbody tr")).toHaveCount(4);
    await expect(tables.nth(2).locator("tbody tr.ours td")).toHaveCount(13);
  });

  test(`${lang}: concise home, stage links, technical guide and language switching`, async ({page}) => {
    await page.goto(`${lang}/`);
    await expect(page).toHaveTitle(`EverWorld — ${roadmap.positioning[lang]}`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://everworld.games/${lang}/`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://everworld.games/${lang}/`);
    const coverPath = lang === 'zh' ? '/media/og-zh.webp' : '/media/og.webp';
    const coverUrl = `${coverPath}?v=${content.revision}`;
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `https://everworld.games${coverUrl}`);
    await expect(page.locator('.opening-cover img')).toHaveAttribute('src', coverUrl);
    await expect(page.locator('.opening-cover a')).toHaveAttribute('href', coverUrl);
    await expect.poll(() => page.locator('.opening-cover img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1200);
    await expect(page.locator('#main-content > section')).toHaveCount(5);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('#vision-title')).toHaveText(content.ui.heroLine1[lang]+content.ui.heroLine2[lang]);
    const timeline = page.locator('#milestones');
    await expect(timeline.getByRole('heading', { level: 2 })).toHaveText(lang === 'en' ? 'EverWorld milestones' : 'EverWorld 里程碑');
    const items = timeline.locator('ol > li');
    const ordered = [...milestones].sort((a, b) => b.date.localeCompare(a.date));
    const ids = await items.evaluateAll(nodes => nodes.map(node => node.id));
    expect(ids).toEqual(ordered.map(entry => entry.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const [index, entry] of ordered.entries()) {
      const item = items.nth(index);
      const copy = entry.copy[lang];
      expect(new Date(entry.date).toISOString().slice(0, 10)).toBe(entry.date);
      await expect(item.locator('.when time')).toHaveAttribute('datetime', entry.date);
      await expect(item.getByRole('heading', { level: 3 })).toHaveText(copy.title);
      if (copy.titleHref) {
        const titleLink = item.getByRole('heading', { level: 3 }).getByRole('link');
        await expect(titleLink).toHaveAttribute('href', copy.titleHref);
        await expect(titleLink).toHaveCSS('text-decoration-line', 'underline');
      }
      await expect(item.locator('.description')).toHaveText(copy.description);
      await expect(item.locator('.scores dd')).toHaveText((copy.scores ?? []).map(score => String(score.value)));
    }
    await expect(page.locator('.chapter')).toHaveCount(3);
    await expect(page.locator('.chapter-use')).toHaveCount(3);
    await expect(page.locator('.chapter-keywords')).toHaveCount(0);
    await expect(page.locator('#main-content')).not.toContainText(lang==='en'?'Concept visualization':'概念演示');
    await expect(page.locator('.application-lines > div')).toHaveCount(2);
    await expect(page.locator('.model-map')).toHaveCount(1);
    await expect(page.locator('.model-map img')).toHaveAttribute('src', new RegExp(`world-engine-${lang}\\.webp\\?v=`));
    await expect(page.locator('.model-map img')).toHaveAttribute('alt', /1\.0.*2\.0.*3\.0/);
    await page.locator('.model-map img').scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator('.model-map img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1536);
    await expect(page.locator('.model-architecture')).not.toContainText(/暂定|Proposed/i);
    await expect(page.locator('#principles, #research, .technical-card, .conversation-preview, .version-overview-card')).toHaveCount(0);
    await expect(page.locator('.join-email')).toHaveAttribute('href','mailto:wenxiang@zju.edu.cn');
    await page.goto(`${lang}/#v2`);
    await page.locator('[data-language-switch]').click();
    await expect(page).toHaveURL(new RegExp(`/${lang==='en'?'zh':'en'}/#v2$`));
    await page.goto(`${lang}/#architecture-v2`);
    await expect(page).toHaveURL(new RegExp(`/${lang}/guide/#architecture-v2$`));
    await expect(page.locator('.recipe-object-id')).toHaveText('sword-01');
    await expect(page.locator('.guide-technical')).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://everworld.games/${lang}/guide/`);
    for (const version of ['v1', 'v2', 'v3']) {
      const illustration = page.locator(`#architecture-${version} img`);
      await illustration.scrollIntoViewIfNeeded();
      await expect(illustration).toHaveAttribute('src', new RegExp(`architecture-${version}-${lang}\\.webp\\?v=`));
      await expect.poll(() => illustration.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1536);
    }
    await expect(page.locator('#mechanism-studies, .archive-grid, .demo-card')).toHaveCount(0);
    await expect(page.locator('.prose')).toContainText(lang==='en'?'open-ended':'无限流');
    await page.locator('[data-language-switch]').click();
    await expect(page).toHaveURL(new RegExp(`/${lang==='en'?'zh':'en'}/guide/#architecture-v2$`));
  });
  test(`${lang}: current films load lazily with captions`, async ({page}) => {
    test.setTimeout(240_000);
    await page.emulateMedia({reducedMotion:'reduce'});
    const mediaRequests:string[]=[];
    page.on('request',r=>{if(/\.mp4/.test(r.url()))mediaRequests.push(r.url());});
    const failures:string[]=[];
    page.on('response',r=>{if(r.status()>=400)failures.push(r.url());});
    await page.goto(`${lang}/`);
    await expect(page.locator('#film-video')).not.toHaveAttribute('src',/.+/);
    expect(mediaRequests).toEqual([]);
    for(const demo of content.demos.filter(d=>!d.archived)) {
      const trigger=page.locator(`[data-demo="${demo.id}"]`).first();
      await trigger.click();
      const video=page.locator('#film-video');
      await expect(page.locator('#film-dialog')).toBeVisible();
      await expect(page.locator('#film-title')).toHaveText(demo.title[lang]);
      await expect(video).toHaveAttribute('src',`/${demo.video}`);
      await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.readyState)).toBeGreaterThanOrEqual(2);
      const state=await video.evaluate((v:HTMLVideoElement)=>({muted:v.muted,width:v.videoWidth,duration:v.duration,tracks:[...v.textTracks].map(t=>t.language)}));
      expect(state.muted).toBe(true);expect(state.width).toBe(demo.archived?1280:1920);expect(Math.abs(state.duration-demo.duration)).toBeLessThan(.2);expect(state.tracks.sort()).toEqual(['en','zh-CN']);
      await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>[...v.textTracks].find(t=>t.mode==='showing')?.cues?.length??0)).toBeGreaterThan(0);
      await video.evaluate((v:HTMLVideoElement)=>v.muted=false);
      await expect(video).toHaveJSProperty('muted',false);
      await page.locator('.production-note summary').click();
      await expect(page.locator('.production-note')).toContainText('Seedance');
      await page.keyboard.press('Escape');
      await expect(video).not.toHaveAttribute('src',/.+/);
      await expect(video).toHaveJSProperty('paused',true);
      await expect(trigger).toBeFocused();
    }
    expect(failures).toEqual([]);
  });
  test(`${lang}: guide images preserve proportions and text stays readable`, async ({page}) => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({width, height:900});
      await page.goto(`${lang}/guide/`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      for (const version of ['v1','v2','v3']) {
        const image = page.locator(`#architecture-${version} .guide-figure img`);
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((img: HTMLImageElement) => img.decode());
        const geometry = await image.evaluate((img: HTMLImageElement) => {
          const box = img.getBoundingClientRect();
          return {actual:box.width/box.height, native:img.naturalWidth/img.naturalHeight};
        });
        expect(Math.abs(geometry.actual - geometry.native)).toBeLessThan(0.005);
      }
      const bodySize = await page.locator('.feature-list dd').first().evaluate(node => parseFloat(getComputedStyle(node).fontSize));
      expect(bodySize).toBeGreaterThanOrEqual(16);
    }
    await page.goto(`${lang}/`);
    const chapterStyle = await page.locator('.chapter-use').first().evaluate(node => ({font:getComputedStyle(node).fontFamily, spacing:getComputedStyle(node).letterSpacing, size:parseFloat(getComputedStyle(node).fontSize)}));
    expect(chapterStyle.font).not.toMatch(/monospace|Consolas|SFMono/);
    expect(chapterStyle.font).toContain('Inter Variable');
    expect(chapterStyle.spacing).toBe('normal');
    expect(chapterStyle.size).toBeGreaterThanOrEqual(16);
  });
  test(`${lang}: diagrams expand accessibly and all mechanism figures are reachable`, async ({page}) => {
    await page.goto(`${lang}/guide/#architecture-v1`);
    const trigger = page.locator('#architecture-v1 .guide-figure > a');
    await trigger.click();
    const dialog = page.locator('#diagram-dialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#diagram-title')).toContainText('1.0');
    await page.locator('#diagram-image').evaluate((img: HTMLImageElement) => img.decode());
    const fitted = await page.locator('#diagram-image').evaluate(node => {const box=node.getBoundingClientRect();return box.width/box.height;});
    expect(Math.abs(fitted - 1.5)).toBeLessThan(0.005);
    await page.locator('#diagram-zoom').click();
    await expect(page.locator('#diagram-zoom')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#diagram-image')).toHaveCSS('width','1536px');
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await expect(page.locator('body')).not.toHaveClass(/diagram-open/);
    await page.goto(`${lang}/guide/#core-mechanisms`);
    await expect(page.locator('.mechanism-figure')).toHaveCount(5);
    for (const id of ['system','memory','stream','loop','ports']) {
      const section = page.locator(`#mechanism-${id}`);
      await section.locator('summary').click();
      const illustration = section.locator('img');
      await illustration.scrollIntoViewIfNeeded();
      await expect.poll(() => illustration.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1536);
      await expect(illustration).toHaveAttribute('src',new RegExp(`mechanism-${id}\\.webp`));
    }
    await page.goto(`${lang}/guide/#mechanism-memory`);
    await expect(page.locator('#mechanism-memory')).toHaveAttribute('open','');
  });
}
test('Default route, reduced motion and narrow layouts',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('./');await expect(page).toHaveURL(/\/en\/$/);
 for(const lang of ['en','zh'])for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});await page.goto(`${lang}/`);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
 }
});
test('Mobile navigation and legacy roadmap links',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('zh/');
 const menu=page.locator('.menu-toggle');await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');
 await page.keyboard.press('Escape');await expect(menu).toBeFocused();
 await menu.click();await page.locator('#main-nav a[href$="#join"]').click();await expect(page).toHaveURL(/#join$/);await expect(menu).toHaveAttribute('aria-expanded','false');
 await page.goto('zh/#roadmap');await expect(page).toHaveURL(/#versions$/);
});
