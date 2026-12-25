import captionFonts from "@fontsource-variable/noto-sans-sc/index.css?url";

const one = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string) => root.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<T>(selector)];
const pressed = (list: HTMLElement[], current: HTMLElement) => list.forEach(b => b.setAttribute("aria-pressed",String(b===current)));

// Enhance the :target fallback. Only a play gesture puts the video and track in the document.
function launchFilm(suspendDemos:()=>void, resumeDemos:()=>void){
  const dialog=document.createElement("dialog");
  if(!dialog.showModal)return {dialog,fromHash:()=>false};
  const trigger=one(document,"#watch-film"), film=one(document,"#film");
  const poster=one(film,".film-play"), error=one(film,".error");
  const template=one<HTMLTemplateElement>(film,"template");
  dialog.className="film-dialog";
  dialog.setAttribute("aria-labelledby","film-title");
  trigger.setAttribute("aria-haspopup","dialog");
  // Browsers may focus the fragment target after the dialog has already opened.
  film.tabIndex=-1;
  film.onfocus=()=>{(film.querySelector("video")??poster).focus({preventScroll:true})};
  film.replaceWith(dialog);
  dialog.append(film);
  const sheet=document.createElement("link");
  sheet.rel="stylesheet";
  sheet.href=captionFonts;
  let returnTo="";
  function play(){
    if(poster.hidden)return;
    const video=document.importNode(one<HTMLVideoElement>(template.content,"video"),true);
    video.onerror=()=>{error.hidden=false};
    poster.hidden=true;
    if(!sheet.isConnected&&document.documentElement.lang.startsWith("zh")){
      one<HTMLTrackElement>(video,"track").onload=()=>document.head.append(sheet);
    }
    poster.after(video);
    video.focus({preventScroll:true});
    // Native controls remain available if the browser requires another gesture.
    void video.play().catch(()=>{});
  }
  function release(){
    const video=film.querySelector("video");
    if(video){
      video.onerror=null;
      video.pause();
      video.removeAttribute("src");
      video.replaceChildren();
      video.load();
      video.remove();
    }
    error.hidden=true;
    poster.hidden=false;
  }
  function open(start:boolean){
    if(dialog.open)return;
    returnTo=history.state?.omniFilmFrom??"";
    suspendDemos();
    dialog.showModal();
    if(start)play();
    else poster.focus({preventScroll:true});
  }
  function close(){
    if(!dialog.open)return;
    release();
    dialog.close();
    resumeDemos();
    trigger.focus({preventScroll:true});
  }
  function dismiss(){
    close();
    if(returnTo)history.back();
    else history.replaceState(null,"",location.pathname+location.search);
  }
  trigger.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    history.pushState({omniFilmFrom:location.href},"","#film");
    open(true);
  };
  poster.onclick=e=>{e.preventDefault();play()};
  one(film,".film-close").onclick=e=>{e.preventDefault();dismiss()};
  // A second origin is opt-in. Stop the first transfer and keep the time for native MP4 players.
  const mirror=one<HTMLAnchorElement>(film,"[data-film-mirror]");
  mirror.onclick=()=>{
    const seconds=Math.floor(film.querySelector("video")?.currentTime??0);
    mirror.hash=seconds>0&&seconds<90?`t=${seconds}`:"";
    release();
  };
  // Stop immediately, even if loading the other language page takes a while.
  one(film,".film-notes a[lang]").onclick=release;
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  dialog.onclick=e=>{if(e.target===dialog)dismiss()};
  window.addEventListener("pagehide",release);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)film.querySelector("video")?.pause()});
  function fromHash(){
    if(location.hash==="#film"){open(false);return true}
    // Back to the hero must not scroll to a previously selected gallery hash.
    const returning=location.href===returnTo;
    returnTo="";
    close();
    return returning;
  }
  return {dialog,fromHash};
}

// Recover a stalled open-ended media request using bounded ranges of the same MP4.
async function recoverClip(url:string,signal:AbortSignal){
  const size=512*1024;
  async function part(offset:number,total?:number){
    const end=Math.min(offset+size,total??Infinity)-1;
    for(let attempt=0;;attempt++){
      const controller=new AbortController();
      const cancel=()=>controller.abort();
      const timer=window.setTimeout(cancel,16000);
      signal.addEventListener("abort",cancel,{once:true});
      try{
        signal.throwIfAborted();
        const res=await fetch(url,{headers:{Range:`bytes=${offset}-${end}`},signal:controller.signal});
        if(res.status===200&&offset===0){
          const bytes=await res.blob();
          return {bytes,length:bytes.size};
        }
        const span=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(res.headers.get("Content-Range")??"");
        const length=Number(span?.[3]);
        if(res.status!==206||!span||+span[1]!==offset||+span[2]!==Math.min(end,length-1)
           ||(total!==undefined&&length!==total))throw Error("Unexpected video range");
        const bytes=await res.blob();
        if(bytes.size!==+span[2]-offset+1)throw Error("Incomplete video range");
        return {bytes,length};
      }catch(e){
        if(signal.aborted||attempt>=1)throw e;
      }finally{
        clearTimeout(timer);
        signal.removeEventListener("abort",cancel);
      }
    }
  }
  const {bytes,length}=await part(0);
  if(bytes.size===length)return bytes;
  const chunks=[bytes];
  let offset=size;
  async function worker(){
    while(offset<length){
      const start=offset;
      offset+=size;
      chunks[start/size]=(await part(start,length)).bytes;
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  return new Blob(chunks,{type:"video/mp4"});
}

export function startOmni(){
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (cn:string,en:string)=>zh?cn:en;
  const menu=one(document,"#menu"), nav=one(document,"#links");
  function toggle(state:boolean){
    nav.classList.toggle("open",state);
    menu.setAttribute("aria-expanded",String(state));
  }
  menu.onclick=()=>toggle(!nav.classList.contains("open"));
  document.addEventListener("click",e=>{if(!menu.contains(e.target as Node)) toggle(false)});
  const covers=all(document,"[data-cover]"), art=all<HTMLImageElement>(document,".art img");
  const tabs=all(document,"[data-scene]"), panels=all(document,"[data-case]");
  const tasks=all(document,"[data-task]");
  const summaries=all(document,"[data-summary]"), methods=all(document,"[data-method]");
  const recent=new Map<string,number>();
  const workerURL=new URL(zh?"/zh/omni/hd.js":"/en/omni/hd.js",location.origin).href;
  const network=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
  function mediaWorker(){
    const worker=navigator.serviceWorker?.controller;
    return worker?.scriptURL===workerURL?worker:null;
  }
  if("serviceWorker" in navigator&&window.isSecureContext){
    // A fresh visit, private window or restricted iframe can use native MP4 directly.
    void navigator.serviceWorker.register(workerURL,{updateViaCache:"none"}).catch(()=>{});
  }
  // Reuse the embedded hero thumbnails. Fetch other previews only in the visible strip.
  const stripObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const img=entry.target as HTMLImageElement;
      img.src=img.dataset.preview!;
      stripObserver.unobserve(img);
    }
  },{rootMargin:"90px"});
  for(const tab of tabs){
    const thumbnail=one<HTMLImageElement>(tab,"[data-preview]");
    const match=covers.find(b=>b.dataset.cover===tab.dataset.scene);
    if(match)thumbnail.src=one<HTMLImageElement>(match,"img").src;
    else stripObserver.observe(thumbnail);
  }
  const viewer=one<HTMLDialogElement>(document,"#ref-view");
  viewer.onclick=e=>{if(e.target===viewer||e.target===viewer.querySelector("button")) viewer.close()};
  const players=panels.map(panel=>{
    const player=one(panel,".player"), play=one(panel,".play"), screen=one(panel,".screen"),
      slider=one<HTMLInputElement>(panel,'input[type="range"]'), error=one(panel,".error"),
      time=one(panel,"output"), films=all<HTMLVideoElement>(panel,"video"), [a,b]=films;
    const duration=Number(slider.max);
    const sound=all(panel,"[data-audio]"), modes=all(panel,"[data-view]");
    let audio="omni", playing=false, raf=0, resume=false, generation=0;
    let buffering=false;
    let timer=0;
    const recovering=new Map<HTMLVideoElement,AbortController>();
    const recovered=new Map<HTMLVideoElement,string>();
    async function recover(v:HTMLVideoElement){
      if(recovering.has(v)||recovered.has(v)||panel.hidden)return;
      const controller=new AbortController();
      recovering.set(v,controller);
      v.removeAttribute("src");
      v.load();
      try{
        const blob=await recoverClip(v.dataset.src!,controller.signal);
        if(controller.signal.aborted)return;
        const url=URL.createObjectURL(blob);
        recovered.set(v,url);
        v.src=url;
      }catch{
        if(!controller.signal.aborted){
          controller.abort();
          pause();
          error.hidden=false;
        }
      }finally{
        if(recovering.get(v)===controller)recovering.delete(v);
      }
    }
    function applyAudio(){
      // Mute the previous track first, including on the H3 → Omni switch.
      const active=audio==="omni"?a:audio==="h3"?b:null;
      for(const v of films)if(v!==active)v.muted=true;
      if(active)active.muted=false;
    }
    function update(sec:number) {
      slider.value=String(sec);
      slider.style.setProperty("--progress",(sec/duration*100)+"%");
      time.textContent=sec.toFixed(2);
    }
    function state(value:boolean){
      playing=value;
      player.classList.toggle("playing",value);
      const label=value?t("暂停","Pause"):t("播放","Play");
      play.setAttribute("aria-label",label);
      screen.setAttribute("aria-label",label);
    }
    function pause(){
      ++generation;
      state(false);
      setBuffer(false);
      cancelAnimationFrame(raf);
      films.forEach(v=>v.pause());
      b.playbackRate=1;
    }
    // An explicit playback or timeline action attaches the full-length source.
    function loadPair(){
      error.hidden=true;
      for (const v of films) {
        if(recovering.has(v)||(!v.error&&v.hasAttribute("src")))continue;
        v.preload="auto";
        v.src=v.dataset.src!+(mediaWorker()?"?hd="+v.dataset.version:"");
      }
    }
    function setBuffer(on:boolean){
      if(buffering===on)return;
      buffering=on;
      player.classList.toggle("buffering",on);
      clearTimeout(timer);
      if(on)timer=window.setTimeout(()=>{
        // The worker retries missing blocks itself. Never discard a partial stream
        // just because a slow connection crossed the native fallback timeout.
        for(const v of films)if(!v.src.includes("?hd=")&&(v.seeking||v.readyState<(playing?3:2)))void recover(v);
      },10000);
    }
    function seek(value:number){
      loadPair();
      player.classList.toggle("inspecting",value>0);
      update(value);
      // A cold seek is applied by loadedmetadata, using the latest slider position.
      for(const v of films)if(v.readyState>0)v.currentTime=value;
      setBuffer(true);
      ready();
    }
    function sync(){
      if(!playing) return;
      update(a.currentTime);
      const drift=b.currentTime-a.currentTime;
      if(a.readyState>=2&&b.readyState>=2&&!a.seeking&&!b.seeking){
        // A seek during playback can trigger another waiting event before
        // the slower decoder catches up. Stop both clocks for a hard resync.
        if(Math.abs(drift)>.18){
          align();
          return;
        }
        const rate=Math.abs(drift)>.025?1-Math.sign(drift)*.06:1;
        if(b.playbackRate!==rate)b.playbackRate=rate;
      }
      raf=requestAnimationFrame(sync);
    }
    function ready(){
      if(!buffering||films.some(v=>v.readyState<(playing?3:2)||v.seeking))return;
      setBuffer(false);
      if(!playing)return;
      const token=++generation;
      Promise.all(films.map(v=>v.play())).then(()=>{
        if(token===generation){cancelAnimationFrame(raf);sync()}
      }).catch(()=>{
        if(token!==generation)return;
        pause();error.hidden=false;
      });
    }
    function start(){
      loadPair();
      if(a.ended||b.ended||slider.valueAsNumber>=duration-.025)seek(0);
      applyAudio();
      player.classList.remove("inspecting");
      state(true);
      setBuffer(true);
      ready();
    }
    function align(){
      ++generation;
      cancelAnimationFrame(raf);
      setBuffer(true);
      films.forEach(item=>item.pause());
      b.playbackRate=1;
      // Keep the slower frame. Only the leading decoder needs a new seek.
      const [lead,lag]=a.currentTime>b.currentTime?[a,b]:[b,a];
      if(lead.currentTime-lag.currentTime>.05)lead.currentTime=lag.currentTime;
      ready();
    }
    films.forEach(v=>{
      v.onwaiting=()=>{
        if(!playing||buffering||v.readyState>=3||v.ended||v.currentTime>=duration-.045)return;
        align();
      };
      v.onloadedmetadata=()=>{
        if(slider.valueAsNumber>0)v.currentTime=slider.valueAsNumber;
      };
      v.oncanplay=ready;
      v.onloadeddata=ready;
      v.onseeked=ready;
      v.onended=()=>{if(playing){pause(); update(duration)}};
      v.onerror=()=>{
        if(!v.hasAttribute("src")||!v.error)return;
        if(v.src.includes("?hd=")){
          if(playing)align();
          v.src=v.dataset.src!;
          return;
        }
        pause();error.hidden=false;
      };
    });
    play.onclick=screen.onclick=()=>{if(playing) pause();else start()};
    slider.oninput=()=>{if(playing){resume=true;pause()} seek(slider.valueAsNumber)};
    slider.onchange=()=>{if(resume){resume=false;start()}};
    all(panel,".seek").forEach(btn=>btn.onclick=()=>{
      pause();
      // Compare the same passage without changing the playback volume.
      const track=btn.dataset.listen;
      if(track){
        if(player.dataset.mode!=="split"&&player.dataset.mode!==track)modes[0].click();
        voice(sound.find(option=>option.dataset.audio===track)!);
      }
      seek(Number(btn.dataset.time));
      if(track)start();
      if(player.getBoundingClientRect().top<76) player.scrollIntoView({block:"center"});
    });
    function voice(btn:HTMLElement){
      pressed(sound,btn); audio=btn.dataset.audio!;applyAudio();
    }
    sound.forEach(btn=>btn.onclick=()=>voice(btn));
    modes.forEach((btn,i)=>btn.onclick=()=>{
      pressed(modes,btn);
      player.dataset.mode=btn.dataset.view;
      if(i>0&&audio!=="mute") voice(sound[i-1]);
    });
    const full=one(panel,".full");
    const resetFull=()=>{
      const yes=document.fullscreenElement===player||player.classList.contains("expanded");
      full.setAttribute("aria-pressed",String(yes));
      full.setAttribute("aria-label",yes?t("退出全屏","Exit fullscreen"):t("全屏","Fullscreen"));
    };
    full.onclick=async()=>{
      if(document.fullscreenElement) await document.exitFullscreen();
      else if(player.classList.contains("expanded")) player.classList.remove("expanded");
      else {
        try{await player.requestFullscreen()} catch{player.classList.add("expanded")}
      }
      resetFull();
    };
    document.addEventListener("fullscreenchange",resetFull);
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape"){toggle(false);player.classList.remove("expanded");resetFull()}
    });
    all(panel,"[data-reference]").forEach(btn=>btn.onclick=()=>{
      pause();
      const thumb=one<HTMLImageElement>(btn,"img");
      const view=one<HTMLImageElement>(viewer,"img");
      view.src=thumb.src;view.alt=thumb.alt; viewer.showModal();
      const full=new Image();
      full.onload=()=>{if(viewer.open&&view.getAttribute("src")===thumb.src)view.src=full.src};
      full.src=thumb.dataset.full!;
    });
    const copy=one(panel,".copy");
    copy.onclick=async()=>{
      const url=new URL(location.href);
      url.hash=panel.dataset.case!;
      try{
        await navigator.clipboard.writeText(url.toString());
        copy.textContent=t("链接已复制","Link copied");
        setTimeout(()=>{copy.textContent=t("复制案例链接 ↗","Copy link ↗")},2200);
      }catch{window.prompt(t("复制此链接","Copy this link"),url.toString())}
    };
    function pictures(){
      if(panel.hidden)return;
      all<HTMLImageElement>(panel,"[data-thumb]").forEach(img=>{
        if(!img.hasAttribute("src"))img.src=img.dataset.thumb!;
      });
      for(const v of films) if(!v.hasAttribute("poster"))v.poster=v.dataset.poster!;
    }
    let nearby=false, first=0, second=0;
    function warm(part:number){
      if(!nearby||panel.hidden||document.hidden||network?.saveData||
        ["slow-2g","2g"].includes(network?.effectiveType??""))return;
      const worker=mediaWorker();
      if(!worker||films.some(v=>v.hasAttribute("src")))return;
      for(const v of films)worker.postMessage({name:v.dataset.src!.split("/").pop(),part});
    }
    function prepare(){
      clearTimeout(first);
      clearTimeout(second);
      if(!nearby||panel.hidden)return;
      first=window.setTimeout(()=>warm(0),120);
      second=window.setTimeout(()=>warm(1),1100);
    }
    navigator.serviceWorker?.addEventListener("controllerchange",prepare);
    const near=new IntersectionObserver(entries=>{
      nearby=entries[entries.length-1].isIntersecting;
      if(nearby)pictures();
      prepare();
    },{rootMargin:"640px 0px"});
    function visible(){
      near.observe(player);
    }
    function hide(){
      near.disconnect();
      nearby=false;
      prepare();
      if(!recovering.size&&!films.some(v=>v.hasAttribute("src")))return;
      pause();
      recovering.forEach(controller=>controller.abort());
      recovering.clear();
      recovered.forEach(url=>URL.revokeObjectURL(url));
      recovered.clear();
      resume=false;
      player.classList.remove("inspecting");
      error.hidden=true;
      update(0);
      for(const v of films){
        v.preload="none";
        v.removeAttribute("src");
        v.load();
      }
    }
    return {pause,visible,hide,pictures};
  });
  let chosen=0;
  let heroInView=false;
  const compact=matchMedia("(max-width: 760px)");
  const film=launchFilm(()=>{
    if(viewer.open)viewer.close();
    players.forEach(p=>p.hide());
  },()=>{
    players[panels.findIndex(panel=>!panel.hidden)].visible();
    if(heroInView)showArtwork();
  });
  function showArtwork(){
    if(film.dialog.open)return;
    const img=art[chosen];
    const url=img.dataset.src??"/media/omni-1/"+img.dataset.art+(compact.matches?"-mobile.webp":"-wide.webp");
    if(img.getAttribute("src")!==url)img.src=url;
  }
  const heroScope=new IntersectionObserver(([entry])=>{
    heroInView=entry.isIntersecting;
    if(heroInView)showArtwork();
  });
  const hero=one(document,".art");
  compact.addEventListener("change",()=>{if(heroInView)showArtwork()});
  function select(i:number, cover=covers.findIndex(b=>b.dataset.cover===tabs[i].dataset.scene)){
    const group=tabs[i].dataset.group!;
    recent.set(group,i);
    tasks.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.task===group)));
    summaries.forEach(el=>el.hidden=el.dataset.summary!==group);
    methods.forEach(el=>el.hidden=el.dataset.method!==group);
    tabs.forEach(b=>b.hidden=b.dataset.group!==group);
    pressed(tabs,tabs[i]);
    if(cover>=0)chosen=cover;
    if(heroInView)showArtwork();
    pressed(covers,covers[chosen]);
    art.forEach((img,k)=>{
      if(!img.dataset.src&&!img.hasAttribute("src"))img.src=one<HTMLImageElement>(covers[k],"img").src;
      img.classList.toggle("chosen",chosen===k);
      img.setAttribute("aria-hidden",String(chosen!==k));
    });
    one(document,"#frame-title").textContent=covers[chosen].getAttribute("aria-label");
    one(document,"#frame-count").textContent="0"+(chosen+1)+" / 0"+covers.length;
    one<HTMLAnchorElement>(document,"#explore").href="#"+covers[chosen].dataset.demo;
    panels.forEach((el,k)=>{
      el.hidden=i!==k;
      if(i===k)players[k].visible();
      else players[k].hide();
    });
  }
  // Keep retired links in their original generation mode.
  const replacements=new Map<string,string>([
    ["domino","ink"],
    ["drums","kiln"],
    ["jellyfish","ink"],
    ["galaxy","storm"],
    ["embers","ink"],
    ["gate","kiln"],
    ["festival","court"],
    ["fireworks","kiln"],
    ["vortex","heron"],
    ["glass","ink"],
    ["gravity","storm"],
    ["piano","ink"],
  ]);
  function hashIndex(){
    const requested=location.hash.slice(1).toLowerCase();
    const name=replacements.get(requested)??requested;
    if(name!==requested)history.replaceState(null,"","#"+name);
    return tabs.findIndex(b=>b.dataset.scene===name||b.dataset.group===name);
  }
  function fromHash(){
    if(film.fromHash())return;
    const i=hashIndex();
    if(i>=0){
      select(i);
      players[i].pictures();
      one(document,".scenes").scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  tabs.forEach((btn,i)=>btn.onclick=()=>{
    select(i);
    players[i].pictures();
    history.replaceState(null,"","#"+btn.dataset.scene);
  });
  tasks.forEach(btn=>btn.onclick=()=>{
    const key=btn.dataset.task!;
    const index=recent.get(key)??tabs.findIndex(b=>b.dataset.group===key);
    tabs[index].click();
  });
  covers.forEach((btn,index)=>btn.onclick=()=>{
    select(tabs.findIndex(b=>b.dataset.scene===btn.dataset.demo),index);
    history.replaceState(null,"",location.pathname+location.search);
  });
  one(document,"#explore").onclick=e=>{
    e.preventDefault();
    history.pushState(null,"",one<HTMLAnchorElement>(document,"#explore").href);
    fromHash();
  };
  one<HTMLAnchorElement>(document,".language").onclick=e=>{
    e.preventDefault();
    const target=one<HTMLAnchorElement>(document,".language");
    const hash=location.hash==="#showcase"?"#"+panels.find(p=>!p.hidden)?.dataset.case:location.hash;
    location.href=target.pathname+hash;
  };
  window.addEventListener("hashchange",fromHash);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)players.forEach(p=>p.pause())});
  if(hashIndex()<0)select(0,0);
  fromHash();
  heroScope.observe(hero);
  const ranking=all(document,"[data-rank]");
  ranking.forEach((btn,i)=>btn.onclick=()=>{
    pressed(ranking,btn);
    all(document,".plot").forEach((p,k)=>p.hidden=i!==k);
  });
  const sort=one<HTMLSelectElement>(document,"#sort");
  function sortScores(){
    const body=one(document,"#raw tbody");
    const selector='[data-key="'+sort.value+'"]';
    const score=(row:HTMLElement)=>{
      const n=Number(one(row,selector).textContent);
      return Number.isFinite(n)?n:-Infinity;
    };
    const rows=all(body,"tr").sort((a,b)=>score(b)-score(a));
    body.replaceChildren(...rows);
    const idx=one<HTMLTableCellElement>(body,selector).cellIndex;
    all<HTMLTableRowElement>(document,"#raw tr").forEach(row=>{
      for(const cell of row.cells) cell.classList.toggle("selected",cell.cellIndex===idx);
    });
    const table=body.closest(".tablebox")!;
    const cell=one<HTMLTableCellElement>(body,selector);
    table.scrollLeft=cell.offsetLeft-rows[0].firstElementChild!.getBoundingClientRect().width-12;
  }
  sort.onchange=sortScores;
  sort.closest("details")!.addEventListener("toggle",()=>{if(sort.closest("details")!.open)sortScores()});
}
