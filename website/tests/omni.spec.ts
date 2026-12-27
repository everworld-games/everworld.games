import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const filmRoot="/media/omni-film-v3/";
function filmRequests(context:BrowserContext){
  const files=new Set<string>();
  context.on("request",request=>{
    const path=new URL(request.url()).pathname;
    if(path.startsWith(filmRoot))files.add(path.slice(filmRoot.length));
  });
  return files;
}

async function expectFilmPlaying(page:Page,lang:string){
  const video=page.locator("#film video");
  await expect(video).toHaveAttribute("src",filmRoot+`omni.${lang}.mp4`);
  await expect(video.locator("track")).toHaveAttribute("src",filmRoot+`omni.${lang}.vtt`);
  // The film already contains the narration text. Don't overlay a second copy by default.
  await expect(video.locator("track")).not.toHaveAttribute("default","");
  await video.evaluate((v:HTMLVideoElement)=>{
    if (v.textTracks[0].mode!=="disabled") throw Error("Unexpected duplicate captions");
    v.textTracks[0].mode="showing";
  });
  await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>({
    playing:!v.paused&&v.currentTime>0, sound:!v.muted, inline:v.playsInline, controls:v.controls,
    seconds:Math.round(v.duration), language:v.textTracks[0]?.language, captions:v.textTracks[0]?.mode,
    hasCues:(v.textTracks[0]?.cues?.length??0)>0
  }))).toEqual({playing:true,sound:true,inline:true,controls:true,seconds:90,language:lang,captions:"showing",hasCues:true});
}

for(const lang of ["en","zh"]){
  const other=lang==="en"?"zh":"en";
  const path=`/${lang}/omni/`;
  test(`${lang} launch film: cold hero, one-click play, Escape and gallery handoff`,async({page,context,isMobile})=>{
    const files=filmRequests(context);
    await page.goto(path+"?entry=hero");
    const firstCover=page.locator(".art .chosen");
    await expect(page.locator("[data-cover]")).toHaveCount(3);
    await expect(page.locator("[data-cover=velvet]")).toHaveAttribute("aria-pressed","true");
    await expect(firstCover).toHaveAttribute("src",`/media/omni-1/velvet-${isMobile?"mobile":"wide"}.webp`);
    await expect.poll(()=>firstCover.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator("#frame-count")).toHaveText("01 / 03");
    await expect(page.locator("#frame-title")).toHaveText(lang==="zh"?"丝绒戏服":"Velvet on stage");
    await expect(page.locator("#explore")).toHaveAttribute("href","#velvet");
    await expect(page.locator(".hero [data-art=compose2va], .hero [data-cover=compose2va]")).toHaveCount(0);
    const trigger=page.locator("#watch-film");
    await expect(trigger).toBeInViewport({ratio:1});
    await expect(trigger).toHaveAccessibleName(/90/);
    await expect(page.locator(".intro .primary")).toHaveAttribute("href","#film");
    await expect(page.locator("#compose2va video")).toHaveCount(0);
    await expect(page.locator('#compose2va [data-c2va-stage]')).toHaveCount(5);
    await expect(page.locator('link[rel="preload"][href*="/omni-compose2va/"]')).toHaveCount(0);
    await expect(page.locator("#compose2va a[href$='-Turbo#try-compose2va']")).toHaveCount(1);
    if(isMobile){
      const initial=page.viewportSize()!;
      for(const [width,height] of [[320,568],[568,320]]){
        await page.setViewportSize({width,height});
        await expect(trigger).toBeInViewport({ratio:1});
        await expect(page.locator("#explore")).toBeInViewport({ratio:1});
      }
      await page.setViewportSize(initial);
    }
    await page.locator("[data-cover=reef]").click();
    await expect(page.locator("#explore")).toHaveAttribute("href","#reef");
    expect([...files]).toEqual([]);
    await trigger.click();
    await expect(page).toHaveURL(/#film$/);
    await expectFilmPlaying(page,lang);
    expect([...files].sort()).toEqual([`omni.${lang}.mp4`,`omni.${lang}.vtt`,`poster.${lang}.jpg`]);
    const video=await page.locator("#film video").elementHandle();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(path+"?entry=hero");
    await expect(trigger).toBeFocused();
    await expect.poll(()=>video!.evaluate(v=>v instanceof HTMLVideoElement&&{
      paused:v.paused,src:v.getAttribute("src"),empty:v.networkState===v.NETWORK_EMPTY,tracks:v.textTracks.length
    })).toEqual({paused:true,src:null,empty:true,tracks:0});
    await page.goForward();
    await expect(page.locator(".film-play")).toBeFocused();
    await expect(page.locator("#film video")).toHaveCount(0);
    await page.goBack();
    await page.locator("#explore").click();
    await expect(page).toHaveURL(/#reef$/);
    const panel=page.locator('[data-case="reef"]');
    await panel.locator(".play").click();
    await expect(panel.locator("video[src]")).toHaveCount(2);
    await page.evaluate(()=>{location.hash="film"});
    await expect(page.locator(".film-play")).toBeVisible();
    await expect(page.locator("video[src]")).toHaveCount(0);
    await page.locator(".film-play").press("Enter");
    await expectFilmPlaying(page,lang);
    await page.evaluate(()=>{location.hash="heron"});
    await expect(page.locator("#film")).toBeHidden();
    await expect(page.locator("video[src]")).toHaveCount(0);
    await expect(page.locator(".case:visible")).toHaveAttribute("data-case","heron");
  });

  test(`${lang} #film waits on the localized poster, including after switching languages`,async({page,context})=>{
    const files=filmRequests(context);
    await page.goto(path+"#film");
    const poster=page.locator(".film-play");
    await expect(poster).toBeFocused();
    await expect(page.locator("#film")).toBeInViewport({ratio:1});
    await expect(poster).toHaveCSS("background-image",new RegExp(`poster\\.${lang}\\.jpg`));
    await expect(page.locator(".film-notes")).toContainText("AI");
    await expect(page.locator(".film-notes a[href$='credits.txt']")).toHaveAttribute("href",filmRoot+"credits.txt");
    await expect(page.locator("#film video, #film track")).toHaveCount(0);
    expect([...files]).toEqual([`poster.${lang}.jpg`]);
    await poster.click();
    await expectFilmPlaying(page,lang);
    await page.locator(".film-notes a[lang]").click();
    await expect(page).toHaveURL(`/${other}/omni/#film`);
    await expect(poster).toBeFocused();
    await expect(page.locator("#film video")).toHaveCount(0);
    expect([...files].filter(name=>name.includes(`.${other}.`))).toEqual([`poster.${other}.jpg`]);
    await page.locator(".film-close").click();
    await expect(page).toHaveURL(`/${other}/omni/`);
    await expect(page.locator("#watch-film")).toBeFocused();
  });

  test(`${lang} mirror and guide are opt-in; switching releases the original stream`,async({page,context})=>{
    const downloads:string[]=[];
    context.on("request",r=>{
      if(r.url().includes("huggingface.co/")&&r.url().includes("/film-v3/"))downloads.push(r.url());
    });
    await page.goto(path+"#film");
    const mirror=page.locator("[data-film-mirror]");
    const url=`https://huggingface.co/EverWorld/EverWorld-Omni-1.0/resolve/main/assets/film-v3/omni.${lang}.mp4`;
    await expect(mirror).toHaveAttribute("href",url);
    await expect(mirror).toBeInViewport({ratio:1});
    await expect(page.locator(".film-notes a[href$='COMFYUI.md']")).toHaveAttribute("href",
      "https://github.com/everworld-games/EverWorld-Omni/blob/main/docs/COMFYUI.md");
    await page.locator(".film-play").click();
    await expectFilmPlaying(page,lang);
    await page.locator("#film video").evaluate((v:HTMLVideoElement)=>{v.pause();v.currentTime=23.5});
    // Exercise the handoff without opening an external site in CI.
    await mirror.evaluate(a=>a.addEventListener("click",e=>e.preventDefault(),{once:true}));
    await mirror.click();
    await expect(mirror).toHaveAttribute("href",url+"#t=23");
    await expect(page.locator("#film video")).toHaveCount(0);
    await expect(page.locator(".film-play")).toBeVisible();
    expect(downloads).toEqual([]);
  });
}

test.describe("Omni film without JavaScript",()=>{
  test.use({javaScriptEnabled:false});
  test("the hero and shared poster expose native media links without preloading",async({page,context})=>{
    const files=filmRequests(context);
    await page.goto("/en/omni/");
    expect([...files]).toEqual([]);
    await page.locator("#watch-film").click();
    await expect(page.locator(".film-play")).toBeVisible();
    await expect(page.locator(".film-play")).toHaveAttribute("href",filmRoot+"omni.en.mp4");
    await page.locator(".film-notes a[lang]").click();
    await expect(page.locator(".film-play")).toBeInViewport();
    await expect(page.locator(".film-play")).toHaveAttribute("href",filmRoot+"omni.zh.mp4");
    expect([...files].sort()).toEqual(["poster.en.jpg","poster.zh.jpg"]);
  });
});

test.describe("Native MP4 fallback",()=>{
test.use({serviceWorkers:"block"});
test("A stalled HD track recovers at the selected frame and releases its URL on scene change",async ({page})=>{
  const source=await readFile("dist/media/omni-1/heron-h3.mp4");
  const requests:number[]=[];
  let release!:()=>void;
  const stalled=new Promise<void>(resolve=>{release=resolve});
  await page.route("**/heron-h3.mp4",async route=>{
    if(route.request().resourceType()==="media"){
      await stalled;
      await route.abort().catch(()=>{});
      return;
    }
    const range=/^bytes=(\d+)-(\d+)$/.exec(route.request().headers().range)!;
    const start=Number(range[1]),end=Number(range[2]);
    requests.push(start);
    if(requests.length===1){
      await route.fulfill({status:503});
      return;
    }
    await route.fulfill({status:206,contentType:"video/mp4",headers:{
      "Content-Range":`bytes ${start}-${end}/${source.length}`
    },body:source.subarray(start,end+1)});
  });
  try{
    await page.goto("/zh/omni/#heron");
    const panel=page.locator(".case:visible");
    await panel.locator('[data-time="7.8"]').click();
    await expect(panel.locator(".buffer")).toBeVisible();
    await expect(panel.locator(".buffer")).toBeHidden({timeout:25000});
    expect(requests.filter(x=>x===0)).toHaveLength(2);
    const videos=panel.locator("video");
    await expect(videos.last()).toHaveAttribute("src",/^blob:/);
    expect(await videos.evaluateAll(v=>v.every(el=>el instanceof HTMLVideoElement&&el.paused&&el.videoWidth===1344&&Math.abs(el.currentTime-7.8)<.06))).toBe(true);
    const blob=await videos.last().getAttribute("src");
    await panel.locator('[data-audio="h3"]').click();
    await panel.locator(".play").click();
    await expect.poll(()=>videos.evaluateAll(v=>v.every(el=>el instanceof HTMLVideoElement&&!el.paused&&el.currentTime>7.8))).toBe(true);
    await page.locator('[data-scene="court"]').click();
    await expect(page.locator("video[src]")).toHaveCount(0);
    expect(await page.evaluate(url=>fetch(url!).then(()=>false,()=>true),blob)).toBe(true);
  }finally{release()}
});
});

test("HD blocks warm only the selected pair and support exact byte ranges",async ({page,context})=>{
  const blocks:string[]=[];
  context.on("request",req=>{
    const path=new URL(req.url()).pathname;
    if(req.serviceWorker()&&path.endsWith(".mp4"))blocks.push(path+" "+req.headers().range);
    if(path.startsWith("/media/omni-1/blocks/"))blocks.push(path);
  });
  await page.goto("/zh/omni/#ink");
  await page.waitForFunction(()=>navigator.serviceWorker?.controller?.scriptURL.endsWith("/zh/omni/hd.js"));
  const panel=page.locator(".case:visible");
  await panel.locator(".player").scrollIntoViewIfNeeded();
  await expect.poll(()=>blocks.length).toBe(4);
  await expect(page.locator("video[src]")).toHaveCount(0);
  const file=await readFile("dist/media/omni-1/ink-omni.mp4");
  const samples=await panel.locator("video").first().evaluate(async el=>{
    const url=el.dataset.src+"?hd="+el.dataset.version;
    return Promise.all(["0-1","294900-294924","999999999-"].map(async range=>{
      const res=await fetch(url,{headers:{Range:"bytes="+range}});
      return [res.status,res.headers.get("Content-Range"),Array.from(new Uint8Array(await res.arrayBuffer()))];
    }));
  });
  expect(samples).toEqual([
    [206,"bytes 0-1/"+file.length,[...file.subarray(0,2)]],
    [206,"bytes 294900-294924/"+file.length,[...file.subarray(294900,294925)]],
    [416,"bytes */"+file.length,[]]
  ]);
  await panel.locator(".play").click();
  await expect.poll(()=>panel.locator("video").evaluateAll(v=>v.every(x=>x instanceof HTMLVideoElement
    &&x.src.includes("?hd=")&&x.currentTime>.1&&x.videoWidth===1344&&x.videoHeight===768))).toBe(true);
  expect(new Set(blocks).size).toBe(blocks.length);
});

for (const lang of ["en","zh"]) {
  test(lang + " Omni comparison, playback, rank tables and sharing", async ({page})=>{
    const errors:string[]=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto("/"+lang+"/");
    await page.locator("#omni .source a").click();
    await expect(page).toHaveURL(new RegExp("/"+lang+"/omni/$"));
    await expect(page.locator("h1")).toContainText("Omni 1.0");
    await expect(page.locator(".intro h2")).toContainText("Compose2VA");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content",/Compose2VA/);
    await expect(page.locator("#model h2")).toContainText("All-in-One");
    await expect(page.locator("#model h2")).toContainText(lang==="zh"?"EverWorld 首个基于开源 H3":"EverWorld’s first All-in-One");
    await expect(page.locator("#model .inputs small")).toHaveText(["Compose2VA","T2VA","I2VA","FL2VA","Ref2VA"]);
    const turbo=page.locator("#turbo");
    await expect(page.locator(".turbo-intro")).toContainText("7.24");
    await expect(turbo.locator(".turbo-run strong")).toHaveText(["4.5406 / 5","4.5414 / 5"]);
    await expect(turbo.locator(".turbo-run span").first()).toContainText("112.1");
    await expect(turbo.locator(".turbo-run span").last()).toContainText("811.0");
    await turbo.locator("summary").click();
    await expect(turbo.locator("tbody tr")).toHaveCount(13);
    await expect(turbo.locator("tbody tr").filter({has:page.getByText("SC",{exact:true})})).toContainText("4.9397");
    await turbo.locator("summary").click();
    const comparison=page.locator("#model details");
    await expect(comparison.locator("table")).toBeVisible();
    await comparison.locator("summary").click();
    await expect(comparison.locator("table")).toBeHidden();
    await comparison.locator("summary").click();
    await expect(comparison.locator("table")).toBeVisible();
    const order=["compose2va","model","benchmark","showcase","roadmap","release"];
    const roadmap=page.locator("#roadmap");
    await expect(roadmap.locator("li[aria-current=step] h3")).toHaveText("EverWorld-Omni-1.0");
    await expect(roadmap.locator(".plans small")).toHaveText(["Omni-1.5","Omni-2.0","Omni-3.0",lang==="zh"?"更远的目标":"Beyond"]);
    await expect(roadmap.locator(".plans li").first()).toContainText("45");
    await expect(roadmap.locator("a").last()).toHaveAttribute("href","/"+lang+"/#versions");
    expect(await page.locator("main > section.chapter").evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(order);
    expect(await page.locator("#links a").evaluateAll(nodes=>nodes.map(n=>(n as HTMLAnchorElement).hash.slice(1)))).toEqual(order);
    await expect(page.locator("#show-title")).toHaveText("Showcase");
    const stories=await page.locator("#showcase .case").evaluateAll(nodes=>nodes.map(n=>{
      const title=n.querySelector("h3"), copy=n.querySelector(".highlight"), video=n.querySelector("video");
      if(!title||!copy?.textContent?.includes("Omni")||!video||!(copy.compareDocumentPosition(video)&Node.DOCUMENT_POSITION_FOLLOWING))return "";
      return title.textContent;
    }));
    expect(stories.length).toBe(14);
    expect(stories.every(Boolean)).toBe(true);
    expect(new Set(stories).size).toBe(stories.length);
    // The closing section hands readers the published code and weights, so both links must resolve.
    await expect(page.locator("#release a[href='https://github.com/everworld-games/EverWorld-Omni']")).toHaveCount(1);
    await expect(page.locator("#release a[href='https://huggingface.co/EverWorld/EverWorld-Omni-1.0']")).toHaveCount(1);
    await expect(page.locator("#release a[href='https://huggingface.co/EverWorld/EverWorld-Omni-1.0-Turbo']")).toHaveCount(1);
    await expect(page.locator("#release a[href='https://github.com/everworld-games/EverWorld-Omni/blob/main/docs/COMFYUI.md']")).toHaveCount(1);
    await expect(page.locator("#release")).not.toContainText(/仍在训练|still training/);
    await expect(page.locator("#release a[href$='multiref.csv']")).toHaveCount(1);
    await page.locator('[data-cover="reef"]').click();
    await page.locator("#explore").click();
    await expect(page).toHaveURL(/#reef$/);
    const current=page.locator(".case:visible");
    await current.locator("[data-reference]").first().click();
    await expect(page.locator("#ref-view")).toBeVisible();
    await page.locator("#ref-view button").click();
    for(const id of ["reef","velvet","laces"]){
      await page.locator('[data-scene="'+id+'"]').click();
      await expect(current).toHaveAttribute("data-case",id);
      await expect(current.locator("video[src],select")).toHaveCount(0);
      await current.locator(".play").click();
      await expect.poll(()=>current.locator("video").evaluateAll((v,w)=>v.every(x=>x instanceof HTMLVideoElement&&x.videoWidth===w&&!x.paused&&x.currentTime>.1),1344)).toBe(true);
      await current.locator('[data-view="h3"]').click();
      await expect(current.locator('[data-audio="h3"]')).toHaveAttribute("aria-pressed","true");
      await current.locator('[data-view="split"]').click();
      await current.locator(".seek").first().click();
      const sec=Number(await current.locator(".seek").first().getAttribute("data-time"));
      await expect.poll(()=>current.locator("video").evaluateAll((v,time)=>v.every(x=>x instanceof HTMLVideoElement&&x.paused&&Math.abs(x.currentTime-time)<.06),sec)).toBe(true);
      await expect(current.locator(".error")).not.toBeVisible();
    }
    await expect(current.locator("h3")).toContainText(lang==="zh"?"多角色指令":"each character");
    await expect(current.locator(".clip-score small")).toContainText(lang==="zh"?"视觉指令遵循":"Visual instruction following");
    await expect(current.locator(".clip-score b")).toHaveText(["4.10","2.60"]);
    await expect(current.locator(".seek")).toHaveCount(3);
    await current.locator('[data-time="4.68"]').click();
    await expect.poll(()=>current.locator("video").evaluateAll(v=>v.every(x=>x instanceof HTMLVideoElement&&x.paused&&Math.abs(x.currentTime-4.68)<.06))).toBe(true);
    await page.locator('[data-rank="1"]').click();
    await expect(page.locator(".plot:visible li")).toHaveCount(4);
    await expect(page.locator(".plot:visible li").first()).toContainText("1.43");
    const omniBench=page.locator("#benchmark #omnivbench");
    await expect(omniBench.locator(".protocol")).toContainText("1344 × 768");
    await expect(omniBench.locator(".total td")).toHaveText(["71.79","70.52","70.43"]);
    await omniBench.locator("summary").click();
    await expect(omniBench.locator("details tbody tr")).toHaveCount(7);
    await expect(omniBench.locator("details tbody tr").last().locator(".winner")).toHaveText("72.16");
    await omniBench.locator("summary").click();
    await page.locator("#benchmark > details > summary").click();
    await page.locator("#sort").selectOption("BC");
    await expect(page.locator("#raw tbody tr").first()).toContainText("EverWorld Omni");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.locator(".language").click();
    await expect(page).toHaveURL(new RegExp("/"+(lang==="zh"?"en":"zh")+"/omni/#laces$"));
    await expect(current).toHaveAttribute("data-case","laces");
    expect(errors).toEqual([]);
  });
}

test("Data saver loads only images until playback",async ({page,context})=>{
  const hits:string[]=[];
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"connection",{configurable:true,value:{saveData:true,downlink:1}});
  });
  context.on("request",r=>{
    const p=new URL(r.url()).pathname;
    if(p.startsWith("/media/omni-1/")&&/\.(webp|mp4|bin)$/.test(p))hits.push(p.split("/").pop()!);
  });
  await page.goto("/en/omni/#laces");
  const panel=page.locator("[data-case=laces]");
  await expect(panel).toBeVisible();
  await expect(page.locator("#showcase video[src],#showcase select")).toHaveCount(0);
  await expect.poll(()=>hits.filter(p=>p.endsWith("-thumb.webp")).length).toBe(3);
  await expect.poll(()=>hits.filter(p=>p.endsWith("-poster.webp")).length).toBe(2);
  expect(hits.filter(p=>!p.endsWith("-tiny.webp")&&!/^laces-(?:[123]-thumb|(?:omni|h3)-poster)\.webp$/.test(p))).toEqual([]);
  await panel.locator("[data-reference]").first().click();
  await expect(page.locator("#ref-view img")).toHaveAttribute("src",/\/media\/omni-1\/laces-1\.webp$/);
  await page.locator("#ref-view button").click();
  expect(hits.some(p=>/\.(mp4|bin)$/.test(p))).toBe(false);
  await panel.locator(".play").click();
  await expect.poll(()=>[...new Set(hits.filter(x=>x.endsWith(".mp4")))].sort()).toEqual(["laces-h3.mp4","laces-omni.mp4"]);
  await expect.poll(()=>panel.locator("video").evaluateAll(v=>v.map(x=>x instanceof HTMLVideoElement?[x.videoWidth,x.videoHeight]:null))).toEqual([[1344,768],[1344,768]]);
});

test("All three modes load HD only on demand, with independent audio and seek points",async ({page})=>{
  test.setTimeout(180_000);
  const errors:string[]=[], movies:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",req=>{
    const url=new URL(req.url());
    if(url.pathname.endsWith(".mp4"))movies.push(url.pathname.split("/").pop()!);
  });
  await page.goto("/en/omni/#gate");
  const current=page.locator(".case:visible");
  await expect(current).toHaveAttribute("data-case","kiln");
  await expect(page).toHaveURL(/#kiln$/);
  await expect(page.locator("[data-method]:visible")).toContainText("20-case");
  await expect(page.locator("[data-method]:visible a[download]")).toHaveAttribute("href",/vabench.csv$/);
  const redirects=[["gate", "kiln"], ["festival", "court"], ["fireworks", "kiln"], ["vortex", "heron"], ["glass", "ink"], ["gravity", "storm"], ["piano", "ink"], ["jellyfish", "ink"], ["galaxy", "storm"], ["embers", "ink"], ["domino", "ink"], ["drums", "kiln"]];
  for(const [from,to] of redirects){
    await page.evaluate(name=>{location.hash=name},from);
    await expect(current).toHaveAttribute("data-case",to);
    await expect(page).toHaveURL(new RegExp("#"+to+"$"));
  }
  await page.evaluate(()=>{location.hash="whales"});
  await expect(current).toHaveAttribute("data-case","whales");
  await expect(current.locator(".seek").first()).toHaveAttribute("data-time","4.5");
  const groups=[["ref2va",3],["t2va",0],["i2va",1]] as const;
  for(const [mode] of groups){
    await page.locator('[data-task="'+mode+'"]').click();
    await expect(current.locator("video[poster]")).toHaveCount(2);
    await current.locator('[data-audio="h3"]').click();
    await current.locator('[data-view="split"]').click();
    await expect(page.locator("#showcase video[src]")).toHaveCount(0);
  }
  expect(movies).toEqual([]);
  for(const [mode,n] of groups){
    await page.locator('[data-task="'+mode+'"]').click();
    const tabs=page.locator("[data-scene]:visible");
    const ids=await tabs.evaluateAll(nodes=>nodes.map(el=>el.getAttribute("data-scene")!));
    expect(ids.length).toBe(mode==="ref2va"?8:3);
    const columns=await page.locator(".filmstrip").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(mode==="ref2va"?4:3);
    for(const id of ids){
      await page.locator('[data-scene="'+id+'"]').click();
      await expect(current).toHaveAttribute("data-case",id);
      await expect(current.locator("[data-reference]")).toHaveCount(n);
      await expect(current.locator("video[poster]")).toHaveCount(2);
      await expect(page.locator("#showcase video[src]")).toHaveCount(0);
      await current.locator("summary").click();
      await expect(current.locator("[lang=en]")).toBeVisible();
      await current.locator("summary").click();
      const a=current.locator(".seek");
      expect(await a.count()).toBeGreaterThanOrEqual(2);
      const first=a.first();
      const sec=Number(await first.getAttribute("data-time"));
      const listens=await current.locator("[data-listen]").count();
      if(listens){
        expect(listens).toEqual(2);
        for(const [i,btn] of (await current.locator("[data-listen]").all()).entries()){
          expect(Number(await btn.getAttribute("data-time"))).toEqual(sec);
          await btn.click();
          await expect.poll(()=>current.locator("video").evaluateAll((v,t)=>v.map(x=>x instanceof HTMLVideoElement?{
            ready:x.readyState,muted:x.muted,playing:!x.paused,width:x.videoWidth,height:x.videoHeight,
            inCue:x.currentTime>t+.05
          }:null),sec),{timeout:9000,message:id+" audio "+i}).toMatchObject([0,1].map(k=>({
            muted:i!==k,playing:true,width:1344,height:768,inCue:true
          })));
        }
        const stills=current.locator(".seek:not([data-listen])");
        for(const btn of await stills.all()){
          const target=Number(await btn.getAttribute("data-time"));
          await btn.click();
          await expect.poll(()=>current.locator("video").evaluateAll((v,t)=>v.every(x=>x instanceof HTMLVideoElement&&x.paused&&Math.abs(x.currentTime-t)<.06),target)).toBe(true);
        }
        continue;
      }
      await first.click();
      await expect.poll(()=>current.locator("video").evaluateAll((v,t)=>v.every(x=>x instanceof HTMLVideoElement&&x.readyState>=2&&x.paused&&Math.abs(x.currentTime-t)<.06),sec)).toBe(true);
      await current.locator(".play").click();
      await expect.poll(()=>current.locator("video").evaluateAll((v,t)=>v.every(x=>x instanceof HTMLVideoElement&&x.videoWidth===1344&&x.videoHeight===768&&!x.paused&&x.currentTime>t+.05),sec)).toBe(true);
      await current.locator("[data-audio=h3]").click();
      await expect.poll(()=>current.locator("video").evaluateAll(v=>v.map(x=>x instanceof HTMLVideoElement&&x.muted))).toEqual([true,false]);
      await current.locator("[data-audio=omni]").click();
      await expect.poll(()=>current.locator("video").evaluateAll(v=>v.map(x=>x instanceof HTMLVideoElement&&x.muted))).toEqual([false,true]);
      for(const btn of (await a.all()).slice(1)){
        const target=Number(await btn.getAttribute("data-time"));
        await btn.click();
        await expect.poll(()=>current.locator("video").evaluateAll((v,t)=>v.every(x=>x instanceof HTMLVideoElement&&x.paused&&Math.abs(x.currentTime-t)<.06),target)).toBe(true);
      }
      await expect(current.locator(".error")).not.toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
  }
  const ids=await page.locator("[data-scene]").evaluateAll(nodes=>nodes.map(el=>el.getAttribute("data-scene")!));
  expect([...new Set(movies)].sort()).toEqual(ids.flatMap(id=>[id+"-omni.mp4",id+"-h3.mp4"]).sort());
  await page.locator("[data-task=ref2va]").click();
  await page.locator("[data-task=i2va]").focus();
  await page.keyboard.press("Enter");
  await expect(current).toHaveAttribute("data-case","heron");
  await page.locator(".language").click();
  await expect(page).toHaveURL(/zh\/omni\/#heron$/);
  await expect(current).toHaveAttribute("data-case","heron");
  await expect(current.locator(".brief .highlight")).toContainText("Omni");
  await expect(page.locator(".case:not([hidden])")).toHaveCount(1);
  expect(errors).toEqual([]);
});
