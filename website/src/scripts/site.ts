import { asset, getDemo, localize, type Lang } from "../lib/content";

const lang: Lang =
  document.documentElement.dataset.language === "zh" ? "zh" : "en";
const dialog = document.querySelector<HTMLDialogElement>("#film-dialog");
const player = document.querySelector<HTMLVideoElement>("#film-video");
let lastTrigger: HTMLElement | null = null;

document
  .querySelectorAll<HTMLButtonElement>("[data-demo]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      if (!dialog || !player || !button.dataset.demo) return;
      const demo = getDemo(button.dataset.demo);
      const note = document.querySelector<HTMLDetailsElement>(".production-note");
      if (note) note.open = false;
      lastTrigger = button;
      player.pause();
      player.replaceChildren();
      player.muted = true;
      player.poster = asset(demo.poster);
      player.src = asset(demo.video);
      for (const code of ["en", "zh"] as const) {
        const track = document.createElement("track");
        track.kind = "subtitles";
        track.label = code === "en" ? "English" : "简体中文";
        track.srclang = code === "en" ? "en" : "zh-CN";
        track.src = asset(demo.captions[code]);
        track.default = code === lang;
        player.append(track);
      }
      for (const [id, value] of Object.entries({
        "film-title": localize(demo.title, lang),
        "film-description": localize(demo.description, lang),
        "film-watch": localize(demo.watch, lang),
        "film-mechanism": localize(demo.mechanism, lang),
      })) {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      }
      const error = document.getElementById("film-error");
      if (error) error.hidden = true;
      dialog.showModal();
      document.body.classList.add("film-open");
      player.load();
      void player.play().catch(() => {
        /* Native controls remain available. */
      });
    });
  });

function closeFilm() {
  dialog?.close();
}
document.getElementById("film-close")?.addEventListener("click", closeFilm);
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      closeFilm();
  }
});
dialog?.addEventListener("close", () => {
  if (player) {
    player.pause();
    player.removeAttribute("src");
    player.replaceChildren();
    player.load();
  }
  document.body.classList.remove("film-open");
  lastTrigger?.focus();
});
player?.addEventListener("error", () => {
  if (!player.getAttribute("src")) return;
  const error = document.getElementById("film-error");
  if (error) {
    error.textContent =
      lang === "en"
        ? "The film could not be loaded. Please try again."
        : "影片加载失败，请稍后重试。";
    error.hidden = false;
  }
});

const menu = document.querySelector<HTMLButtonElement>(".menu-toggle");
const nav = document.getElementById("main-nav");
menu?.addEventListener("click", () => {
  const expanded = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(expanded));
  nav?.classList.toggle("is-open", expanded);
});
nav?.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    menu?.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }),
);
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menu?.getAttribute("aria-expanded") === "true"
  ) {
    menu.setAttribute("aria-expanded", "false");
    nav?.classList.remove("is-open");
    menu.focus();
  }
});

// Preserve old entry points after moving detailed studies into the guide.
function followLegacyAnchor() {
  const id = window.location.hash.slice(1);
  if (window.location.pathname.endsWith("/guide/")) return;
  if (id.startsWith("architecture-") || id.startsWith("demo-")) {
    window.location.replace(`${asset(`${lang}/guide/`)}#${id}`);
  } else if (id === "roadmap") {
    window.location.replace("#versions");
  } else if (id === "research") {
    window.location.replace("#join");
  }
}
window.addEventListener("hashchange", followLegacyAnchor);
followLegacyAnchor();

document
  .querySelectorAll<HTMLAnchorElement>("[data-language-switch]")
  .forEach((link) => {
    link.addEventListener("click", () => {
      const url = new URL(link.href);
      url.hash = window.location.hash;
      link.href = url.toString();
    });
  });

document
  .querySelectorAll<HTMLInputElement>("[data-compare]")
  .forEach((slider) => {
    const frame = slider.closest<HTMLElement>(".comparison-frame");
    const update = () => {
      frame?.style.setProperty("--reveal", `${slider.value}%`);
      const shown = 100 - Number(slider.value);
      slider.setAttribute(
        "aria-valuetext",
        lang === "en"
          ? `${shown}% neural appearance`
          : `神经视觉显示 ${shown}%`,
      );
    };
    slider.addEventListener("input", update);
    update();
  });

const stageLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>("[data-stage-link]"),
];
if ("IntersectionObserver" in window && stageLinks.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          for (const link of stageLinks) {
            const selected = link.dataset.stageLink === entry.target.id;
            link.classList.toggle("is-active", selected);
            if (selected) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          }
        }
    },
    { rootMargin: "-12% 0px -60% 0px", threshold: 0 },
  );
  document
    .querySelectorAll<HTMLElement>(".version-section")
    .forEach((section) => observer.observe(section));
}

const diagramDialog = document.querySelector<HTMLDialogElement>("#diagram-dialog");
const diagramImage = document.querySelector<HTMLImageElement>("#diagram-image");
const diagramViewport = document.querySelector<HTMLElement>(".diagram-viewport");
const diagramZoom = document.querySelector<HTMLButtonElement>("#diagram-zoom");
let diagramTrigger: HTMLAnchorElement | null = null;

function setDiagramZoom(zoomed: boolean) {
  diagramViewport?.classList.toggle("is-zoomed", zoomed);
  diagramZoom?.setAttribute("aria-pressed", String(zoomed));
  if (diagramZoom) diagramZoom.textContent = zoomed
    ? (lang === "zh" ? "适应屏幕" : "Fit to screen")
    : (lang === "zh" ? "放大查看" : "Zoom in");
}

document.querySelectorAll<HTMLAnchorElement>("[data-diagram]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!diagramDialog || !diagramImage) return;
    event.preventDefault();
    diagramTrigger = link;
    const title = link.dataset.diagramTitle ?? "EverWorld";
    const heading = document.getElementById("diagram-title");
    if (heading) heading.textContent = title;
    diagramImage.alt = link.querySelector("img")?.alt ?? title;
    diagramImage.src = link.href;
    setDiagramZoom(false);
    diagramDialog.showModal();
    document.body.classList.add("diagram-open");
  });
});
diagramZoom?.addEventListener("click", () => setDiagramZoom(diagramZoom.getAttribute("aria-pressed") !== "true"));
document.getElementById("diagram-close")?.addEventListener("click", () => diagramDialog?.close());
diagramDialog?.addEventListener("close", () => {
  document.body.classList.remove("diagram-open");
  diagramImage?.removeAttribute("src");
  setDiagramZoom(false);
  diagramTrigger?.focus();
});
diagramDialog?.addEventListener("click", event => {
  if (event.target !== diagramDialog) return;
  const box = diagramDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
    diagramDialog.close();
});

const guideLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-guide-link]")];
function selectGuideSection(id: string) {
  for (const link of guideLinks) {
    if (link.dataset.guideLink === id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
if (guideLinks.length) {
  selectGuideSection(window.location.hash.slice(1) || "guide-overview");
  guideLinks.forEach(link => link.addEventListener("click", () => selectGuideSection(link.dataset.guideLink ?? "guide-overview")));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) selectGuideSection(visible[0].target.id);
    }, { rootMargin: "-8% 0px -65% 0px", threshold: 0 });
    document.querySelectorAll<HTMLElement>("[data-guide-section]").forEach(section => observer.observe(section));
  }
  const revealMechanism = () => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target instanceof HTMLDetailsElement && target.classList.contains("mechanism-figure")) {
      target.open = true;
      target.scrollIntoView();
    }
  };
  window.addEventListener("hashchange", revealMechanism);
  revealMechanism();
}
