// omni-assets.mjs supplies the immutable block index and blockSize at build time.
const root="/media/omni-1/";
const memory=new Map();
const pending=new Map();

self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));

async function readBlock(name, i){
  const {parts,size}=clips[name];
  const hash=parts[i], start=i*blockSize, end=Math.min(start+blockSize,size)-1;
  // For startup prefer the existing MP4 edge cache. Subsequent reads can reuse
  // immutable block URLs on disk. Both routes must match the same digest.
  for(let attempt=0;attempt<2;attempt++){
    const useOriginal=i<2?attempt===0:attempt===1;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch(root+(useOriginal?name:"blocks/"+hash+".bin"),{
        signal:controller.signal,
        cache:useOriginal?"default":"force-cache",
        headers:useOriginal?{Range:`bytes=${start}-${end}`}:{}
      });
      if(response.status!==(useOriginal?206:200))throw Error("Missing HD bytes");
      const data=new Uint8Array(await response.arrayBuffer());
      if(data.length!==end-start+1)throw Error("Incomplete HD block");
      const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",data));
      if(Array.from(digest,n=>n.toString(16).padStart(2,"0")).join("")!==hash)
        throw Error("Unexpected HD bytes");
      return data;
    }catch(e){
      if(attempt)throw e;
    }finally{
      clearTimeout(timer);
    }
  }
}

// Share speculative reads with playback. Limit retained bytes to 18 MiB.
function getBlock(name,i){
  const key=clips[name].parts[i];
  if(memory.has(key)){
    const bytes=memory.get(key);
    memory.delete(key);
    memory.set(key,bytes);
    return Promise.resolve(bytes);
  }
  if(!pending.has(key)){
    pending.set(key,readBlock(name,i).then(bytes=>{
      memory.set(key,bytes);
      if(memory.size>64)memory.delete(memory.keys().next().value);
      return bytes;
    }).finally(()=>pending.delete(key)));
  }
  return pending.get(key);
}

self.addEventListener("message",event=>{
  const {name,part}=event.data??{};
  if(Object.hasOwn(clips,name)&&(part===0||part===1))
    event.waitUntil(getBlock(name,0).then(()=>getBlock(name,part)).catch(()=>{}));
});

function stream(name,range){
  const {size}=clips[name];
  const start=range?Number(range[1]):0;
  const end=range?.[2]?Math.min(Number(range[2]),size-1):size-1;
  if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  const headers={
    "Content-Type":"video/mp4","Accept-Ranges":"bytes",
    "Content-Length":String(end-start+1)
  };
  if(range)headers["Content-Range"]=`bytes ${start}-${end}/${size}`;
  let next=Math.floor(start/blockSize);
  const last=Math.floor(end/blockSize);
  // Issue at most three reads per track. Deliver in order without waiting
  // for the rest of the movie, including on a tiny Safari range probe.
  const queue=[];
  const body=new ReadableStream({
    async pull(controller){
      // Protect the first two requests from competing with six later reads.
      while(queue.length<(next===0?1:3)&&next+queue.length<=last){
        queue.push(getBlock(name,next+queue.length).catch(()=>null));
      }
      const bytes=await queue.shift();
      if(!bytes)throw Error("HD segment unavailable");
      const offset=next++*blockSize;
      controller.enqueue(bytes.subarray(Math.max(0,start-offset),end+1-offset));
      if(next>last)controller.close();
    }
  });
  return new Response(body,{status:range?206:200,headers});
}

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.pathname.startsWith(root))return;
  const name=url.pathname.slice(root.length);
  if(!Object.hasOwn(clips,name)||url.searchParams.get("hd")!==clips[name].version)return;
  const value=request.headers.get("Range");
  const range=value&&/^bytes=(\d+)-(\d*)$/.exec(value);
  if(value&&!range)return;
  event.respondWith(stream(name,range));
});
