
// ASTRAL ARCADE V5.1 NAVIGATION
document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    let element: Element | null = target;

    for (let i = 0; element && i < 5; i++) {
        const label = (element.textContent || "")
            .replace(/\s+/g, " ")
            .trim();

        const arcade =
            label.length < 65 &&
            /asteroid\s*game|space\s*game|space\s*arcade|بازی\s*فضایی/i.test(label);

        if (arcade) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();

            window.location.href = "/astral-arcade.html";
            return;
        }

        element = element.parentElement;
    }
}, true);

import {useLanguage as useAstralLanguage} from "./v4/i18n";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/700.css";
import "./v4/mount";
import MissionControl from "./MissionControl";
import SpaceMedia from "./SpaceMedia";
import React,{useEffect,useRef,useState} from 'react';import{createRoot}from'react-dom/client';import * as T from 'three';import './style.css';
const planets=[['Mercury','عطارد',4879,0.39,'#9b9186'],['Venus','زهره',12104,.72,'#e5b675'],['Earth','زمین',12742,1,'#448dc4'],['Mars','مریخ',6779,1.52,'#bd593b'],['Jupiter','مشتری',139820,5.2,'#d7ad85'],['Saturn','زحل',116460,9.58,'#d8c18c'],['Uranus','اورانوس',50724,19.2,'#85c9c8'],['Neptune','نپتون',49244,30.05,'#5266bc']] as const;
const apps=[['solar','◉','Solar system','منظومه شمسی'],['stars','✦','Star atlas','نقشه ستارگان'],['scope','⌖','Telescope','تلسکوپ'],['black','◎','Black hole','سیاه‌چاله'],['gravity','∿','Gravity lab','آزمایشگاه جاذبه'],['archive','▤','Planet archive','دانشنامه سیارات'],['scale','↔','Size comparison','مقایسه اندازه'],['galaxy','✺','Galaxies','کهکشان‌ها'],['nasa','▧','NASA archive','آرشیو ناسا'],['history','◷','Mission history','تاریخچه ماموریت‌ها'],['signal','⌁','Signal receiver','دریافت سیگنال'],['mission','⚑','Expeditions','اکتشافات'],['game','◇','Asteroid game','بازی فضایی'],['terminal','>_','Terminal','ترمینال']] as const;
function Scene({mode,day=false,onPick,speed=1}:{mode:string,day?:boolean,onPick?:(s:string)=>void,speed?:number}){const host=useRef<HTMLDivElement>(null);useEffect(()=>{const el=host.current!;let r:T.WebGLRenderer;try{r=new T.WebGLRenderer({antialias:false});}catch{el.textContent='WebGL unavailable';return}r.setPixelRatio(Math.min(devicePixelRatio,1.4));el.appendChild(r.domElement);const s=new T.Scene();s.background=new T.Color(day?'#8092a0':'#080b16');const c=new T.PerspectiveCamera(48,1,.1,200);const room=mode==='room';c.position.set(...(room?[0,3.3,9]:[0,8,15]) as [number,number,number]);c.lookAt(0,room?2:0,0);s.add(new T.AmbientLight(0xffe6c6,room?1.4:1.8));const light=new T.PointLight(0xffb36b,45,30);light.position.set(-3,5,4);s.add(light);const pick:T.Object3D[]=[];function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,name=''){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.9}));m.position.set(x,y,z);s.add(m);if(name){m.name=name;pick.push(m)}return m}const stars=new Float32Array(1800);for(let i=0;i<stars.length;i++)stars[i]=(Math.sin(i*127.1+3)*43758.5453%1)*45;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(stars,3));s.add(new T.Points(geo,new T.PointsMaterial({color:0xcbd9ff,size:.045})));const moving:T.Mesh[]=[];if(room){box(0,-.2,0,18,.4,18,'#373b3d');
    for(let i=-8;i<=8;i++){
      box(i,.015,0,.025,.02,16,'#20272a');
      box(0,.015,i,16,.02,.025,'#20272a');
    }

    for(let i=-7;i<=7;i+=2){
      box(i,3,-3.6,.035,6,.05,'#222b30');
    }

    for(let i=0;i<5;i++){
      box(5.5,1+i*.55,-2,.9,.42,.6,'#303a3e','signal');
      box(5.5,1+i*.55,-1.68,.65,.06,.02,'#8bd5a6','signal');
    }

    box(-3,1.5,.4,.4,.18,.4,'#d7c6a5');
    box(2,1.45,.7,.7,.08,.45,'#8d5035');
  box(0,3,-4,18,6,.3,'#454a49');box(0,3.7,-3.8,5.5,2.7,.1,'#111d36','stars');box(0,1.25,0,7,.25,2.5,'#805332');for(const x of [-3,3])box(x,.6,0,.2,1.2,2,'#59422e');box(0,2.45,-.4,2.8,2.1,1.4,'#b4a58c','boot');box(0,2.55,.33,2.45,1.65,.12,'#141d36','boot');const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d')!;ctx.fillStyle='#121c38';ctx.fillRect(0,0,512,256);ctx.fillStyle='#9af5d4';ctx.font='bold 48px monospace';ctx.fillText('ASTRAL OS',105,115);ctx.font='20px monospace';ctx.fillText('CLICK TO WAKE / 1986',100,160);for(let y=0;y<256;y+=5){ctx.fillStyle='#0003';ctx.fillRect(0,y,512,2)}const screen=new T.Mesh(new T.PlaneGeometry(2.35,1.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}));screen.position.set(0,2.55,.4);screen.name='boot';s.add(screen);pick.push(screen);box(0,1.48,1,2.5,.15,.65,'#d2c4ac','boot');for(let i=0;i<45;i++)box((i%15-7)*.15,1.58, .77+Math.floor(i/15)*.17,.12,.06,.12,'#eee0c8','boot');box(-2.5,1.55,0,.6,.15,.6,'#333333','day');box(-2.5,2.1,0,.1,1,.1,'#777777','day');box(-2.5,2.65,0,.8,.35,.8,'#d98d39','day');box(2.6,1.65,0,.7,.5,.5,'#4e625b','signal');const tube=new T.Mesh(new T.CylinderGeometry(.28,.4,2,8),new T.MeshStandardMaterial({color:'#b8b8a5'}));tube.rotation.z=-.8;tube.position.set(4,3,-1);tube.name='scope';s.add(tube);pick.push(tube);box(4,1.5,-1,.15,2.5,.15,'#777777');box(-4,1,-2,1.4,2,.6,'#694c34','archive');for(let i=0;i<12;i++)box(-4.55+(i%6)*.19,.6+Math.floor(i/6)*.85,-1.65,.14,.65,.3,['#b46c45','#708b82','#c0a76c'][i%3],'archive');}else{const sun=new T.Mesh(new T.SphereGeometry(mode==='black'?1.5:.85,24,16),new T.MeshBasicMaterial({color:mode==='black'?0x000000:0xffb94f}));s.add(sun);for(let i=0;i<8;i++){const radius=1.5+i*.72;const ring=new T.Mesh(new T.RingGeometry(radius-.012,radius+.012,96),new T.MeshBasicMaterial({color:mode==='black'?0xff9a42:0x43526b,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;s.add(ring);const p=new T.Mesh(new T.SphereGeometry(mode==='black'?.09:.12+Math.sqrt(planets[i][2])/1000,16,12),new T.MeshStandardMaterial({color:planets[i][4]}));p.name=String(i);s.add(p);moving.push(p);pick.push(p)}}let frame=0;const resize=()=>{r.setSize(el.clientWidth,el.clientHeight);c.aspect=el.clientWidth/Math.max(1,el.clientHeight);c.updateProjectionMatrix()};const ro=new ResizeObserver(resize);ro.observe(el);resize();const ray=new T.Raycaster();const click=(e:MouseEvent)=>{const b=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),c);const hit=ray.intersectObjects(pick)[0];if(hit)onPick?.(hit.object.name)};r.domElement.addEventListener('click',click);const start=performance.now();function loop(){frame=requestAnimationFrame(loop);const t=(performance.now()-start)/1000;moving.forEach((p,i)=>{const a=t*speed/(i+1)+i*1.7;p.position.set(Math.cos(a)*(1.5+i*.72),0,Math.sin(a)*(1.5+i*.72))});r.render(s,c)}loop();return()=>{cancelAnimationFrame(frame);ro.disconnect();r.dispose();s.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(o.material as T.Material).dispose()}});r.domElement.remove()}},[mode,day,speed]);return <div className="scene" ref={host}/>}
function App(){const {language,setLanguage}=useAstralLanguage();const fa=language==="fa";const F=(value:boolean)=>setLanguage(value?"fa":"en");const[day,D]=useState(false),[boot,B]=useState(0),[windows,W]=useState<{id:string,x:number,y:number,min:boolean,z:number}[]>([]),[sound,S]=useState(false);const audio=useRef<AudioContext|null>(null);const tr=(a:string,b:string)=>fa?b:a;function open(id:string){W(old=>old.some(w=>w.id===id)?old.map(w=>w.id===id?{...w,min:false,z:Math.max(10,...old.map(item=>item.z))+1}:w):[...old,{id,x:Math.min(220,35+old.length*28),y:65+old.length%5*25,min:false,z:Math.max(10,...old.map(item=>item.z))+1}])}function wake(){B(1);setTimeout(()=>{B(2);open('solar')},1800)}function toggleSound(){if(sound){audio.current?.close();S(false)}else{const a=new AudioContext();audio.current=a;[55,82.4,110].forEach(f=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.025;o.connect(g).connect(a.destination);o.start()});S(true)}}return <main data-language={fa?"fa":"en"}><header><b>✳ ASTRAL / OS</b><span>{tr("OBSERVATORY 06 — EST. 1986","رصدخانه ۰۶ — تأسیس ۱۹۸۶")}</span><button onClick={()=>F(!fa)}>{fa?'EN':'FA'}</button><button onClick={()=>D(!day)}>{day?'☀':'☾'}</button><button onClick={toggleSound}>{sound?tr("♫ ON","♫ روشن"):tr("♫ OFF","♫ خاموش")}</button></header>{boot===0?<><div className="room"><Scene mode="room" day={day} onPick={id=>id==='day'?D(!day):id==='boot'?wake():(B(2),open(id))}/><div className="intro"><small>FIELD STATION / 006</small><h1>{tr("THE NIGHT","\u0634\u0628")}<br/>{tr("IS NOT EMPTY.","\u062E\u0627\u0644\u06CC \u0646\u06CC\u0633\u062A.")}</h1><p>{tr('An interactive observatory for the curious.','رصدخانه‌ای تعاملی برای ذهن‌های کنجکاو.')}</p><button onClick={wake}>▶ {tr('WAKE COMPUTER','روشن کردن کامپیوتر')}</button></div><div className="hint">{tr("CLICK THE CRT, TELESCOPE, RADIO OR BOOKS","\u0631\u0648\u06CC \u06A9\u0627\u0645\u067E\u06CC\u0648\u062A\u0631\u060C \u062A\u0644\u0633\u06A9\u0648\u067E\u060C \u0631\u0627\u062F\u06CC\u0648 \u06CC\u0627 \u06A9\u062A\u0627\u0628 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F")}</div></div></>:boot===1?<pre className="bios">{[
  "ASTRAL BIOS v6.0",
  "MEMORY CHECK ........ OK",
  "STAR CATALOG ........ OK",
  "INITIALIZING OBSERVATORY..."
].join("\n")}</pre>:<div className="desktop">
    <MissionControl
      fa={fa}
      open={open}
      tile={()=>W(old=>{
        const d=document.querySelector(".desktop") as HTMLElement;
        const cols=Math.max(1,Math.floor((d.clientWidth-220)/360));

        return old.map((v,i)=>({
          ...v,
          min:false,
          x:Math.min(
            Math.max(0,d.clientWidth-360),
            220+(i%cols)*360
          ),
          y:Math.min(
            Math.max(0,d.clientHeight-180),
            45+Math.floor(i/cols)*210
          )
        }));
      })}
    />
  <aside>{apps.map(a=><button key={a[0]} onClick={()=>open(a[0])}><i>{a[1]}</i>{tr(a[2],a[3])}</button>)}</aside><div className="watermark">✳<br/>ASTRAL OS<br/><small>THE UNKNOWN IS CALLING.</small></div>{windows.filter(w=>!w.min).map(w=><section className="window" key={w.id} style={{left:w.x,top:w.y,zIndex:w.z}} onPointerDown={()=>W(old=>old.map(v=>v.id===w.id?{...v,z:Math.max(10,...old.map(item=>item.z))+1}:v))}>

<div className="bar">

  <div className="mc-drag"
    onPointerDown={e => {
      if(e.button !== 0) return;

      e.stopPropagation();
      e.preventDefault();

      const handle = e.currentTarget;
      const panel = handle.closest(".window") as HTMLElement;
      const desktop = panel.parentElement!;

      if(panel.classList.contains("maximized")) return;

      const sx = e.clientX;
      const sy = e.clientY;
      const x = panel.offsetLeft;
      const y = panel.offsetTop;

      W(old => old.map(v => v.id === w.id
        ? {...v, z: Math.max(10,...old.map(a=>a.z))+1}
        : v
      ));

      handle.setPointerCapture(e.pointerId);

      handle.onpointermove = ev => {
        W(old => old.map(v => v.id === w.id
          ? {
              ...v,
              x: Math.max(0, Math.min(
                desktop.clientWidth-panel.offsetWidth,
                x+ev.clientX-sx
              )),
              y: Math.max(0, Math.min(
                desktop.clientHeight-panel.offsetHeight,
                y+ev.clientY-sy
              ))
            }
          : v
        ));
      };

      const stop = () => {
        handle.onpointermove = null;
        handle.onpointerup = null;
        handle.onpointercancel = null;
        handle.onlostpointercapture = null;

        if(handle.hasPointerCapture(e.pointerId)) {
          handle.releasePointerCapture(e.pointerId);
        }
      };

      handle.onpointerup = stop;
      handle.onpointercancel = stop;
      handle.onlostpointercapture = stop;
    }}
  >
    {apps.find(a=>a[0]===w.id)?.[fa?3:2]}
  </div>

  <div className="mc-actions"
    onPointerDown={e=>e.stopPropagation()}
  >

    <button
      type="button"
      title={tr("Minimize","کوچک کردن")}
      onClick={e=>{
        e.stopPropagation();
        W(old=>old.map(v=>v.id===w.id
          ? {...v,min:true}
          : v
        ));
      }}
    >_</button>

    <button
      type="button"
      title={tr("Maximize","بزرگ کردن")}
      onClick={e=>{
        e.stopPropagation();
        e.currentTarget.closest(".window")
          ?.classList.toggle("maximized");
      }}
    >□</button>

    <button
      type="button"
      title={tr("Close","بستن")}
      onClick={e=>{
        e.stopPropagation();
        W(old=>old.filter(v=>v.id!==w.id));
      }}
    >×</button>

  </div>
</div>
<Content id={w.id} fa={fa} open={open}/></section>)}</div>}<footer><button onClick={()=>B(0)}>⌂ {tr("OBSERVATORY","رصدخانه")}</button>{windows.map(w=><button key={w.id} onClick={()=>open(w.id)}>{apps.find(a=>a[0]===w.id)?.[1]} {apps.find(a=>a[0]===w.id)?.[fa?3:2] || w.id}</button>)}<span className="status">● {tr("SYSTEM ONLINE","سیستم آنلاین")} / UTC {new Date().toISOString().slice(11,16)}</span></footer></main>}
function LegacyContent({id,fa,open}:{id:string,fa:boolean,open:(id:string)=>void}){const [n,N]=useState(2),[speed,V]=useState(1),[cmd,C]=useState(''),[log,L]=useState(['ASTRAL SHELL 6.0 — type help']),[scan,Q]=useState(false),[score,H]=useState(0),[done,J]=useState<number[]>([]),[query,U]=useState('nebula'),[images,I]=useState<{url:string,title:string}[]>([]),[error,E]=useState('');const p=planets[n];function search(){E('Loading NASA archive…');fetch('https://images-api.nasa.gov/search?q='+encodeURIComponent(query)+'&media_type=image&page_size=12').then(r=>r.json()).then(d=>{I(d.collection.items.flatMap((x:any)=>x.links?.[0]?.href?[{url:x.links[0].href,title:x.data[0].title}]:[]));E('')}).catch(()=>E('NASA network unavailable. Try again.'))}if(['solar','gravity','black'].includes(id))return <div className="content"><Scene mode={id} speed={speed} onPick={x=>N(Number(x))}/><label>SIMULATION SPEED <input type="range" min="0" max="5" step=".1" value={speed} onChange={e=>V(+e.target.value)}/></label><p>{id==='black'?'Illustrative accretion disk • not relativistic ray tracing':id==='gravity'?'Circular orbit demonstration • not an N-body solver':`${p[0]} / ${p[2].toLocaleString()} km / ${p[3]} AU`}</p></div>;if(id==='archive'||id==='scale')return <div className="content">{planets.map((p,i)=><div className="planetrow" key={p[0]} onClick={()=>N(i)}><span>{p[fa?1:0]}</span><div style={{background:p[4],width:id==='scale'?Math.max(3,p[2]/139820*220):18,height:18}}/>{p[2].toLocaleString()} km</div>)}<p>{p[0]} — mean diameter {p[2]} km • orbital distance {p[3]} AU</p><p>Sun: 1,392,700 km diameter</p></div>;if(id==='terminal')return <div className="content terminal"><pre>{log.join('\n')}</pre><form onSubmit={e=>{e.preventDefault();const [a,b]=cmd.trim().toLowerCase().split(' ');if(a==='clear')L([]);else{let out=a==='help'?'help / clear / date / ls / open [app] / status':a==='ls'?apps.map(x=>x[0]).join(' '):a==='date'?new Date().toISOString():a==='status'?'ALL SYSTEMS NOMINAL':a==='open'&&apps.some(x=>x[0]===b)?(open(b),'Launching '+b):'Unknown command';L([...log,'> '+cmd,out])}C('')}}><input value={cmd} onChange={e=>C(e.target.value)} placeholder=">_"/><button>RUN</button></form></div>;if(id==='nasa')return <div className="content"><form onSubmit={e=>{e.preventDefault();search()}}><input value={query} onChange={e=>U(e.target.value)}/><button>SEARCH NASA</button></form><p>{error}</p><div className="photos">{images.map(i=><a href={i.url} target="_blank" key={i.url}><img src={i.url}/>{i.title}</a>)}</div><a href="https://images.nasa.gov/" target="_blank">NASA Image and Video Library ↗</a></div>;if(id==='history')return <div className="content">{['1957 / Sputnik 1 — first artificial satellite','1961 / Vostok 1 — first human spaceflight','1969 / Apollo 11 — first crewed Moon landing','1977 / Voyager 1 — outer planets and interstellar space','1990 / Hubble — space telescope','2021 / James Webb — infrared observatory'].map(x=><p key={x}>{x}</p>)}</div>;if(id==='signal')return <div className="content"><div className="wave">{Array.from({length:64},(_,i)=><i key={i} style={{height:scan?10+Math.abs(Math.sin(i*1.7)*Math.cos(i*.13))*95:4}}/>)}</div><button onClick={()=>Q(!scan)}>{scan?'STOP':'SCAN FREQUENCIES'}</button><p>{scan?'1420 MHz / SIMULATED SIGNAL / PATTERN DETECTED':'RECEIVER STANDBY'}</p></div>;if(id==='mission')return <div className="content">{['Inspect the solar system','Scan a mysterious signal','Explore NASA imagery'].map((x,i)=><p key={x}><button onClick={()=>{open(['solar','signal','nasa'][i]);J([...new Set([...done,i])])}}>{done.includes(i)?'✓':'□'} {x}</button></p>)}<p>{done.length}/3 objectives launched</p></div>;if(id==='game')return <div className="content"><p>SCORE {score} / Click the asteroid</p><div className="game"><button style={{left:(score*73+17)%85+'%',top:(score*43+10)%75+'%'}} onClick={()=>H(score+1)}>◆</button></div><button onClick={()=>H(0)}>RESET</button></div>;return <div className="content"><div className={'sky '+(id==='scope'?'scope':'')} style={{backgroundSize:`${100*speed}%`}}>{Array.from({length:100},(_,i)=><button title={'Object '+i} key={i} style={{left:(i*73.31)%98+'%',top:(i*39.17)%96+'%',fontSize: i%7===0?18:7}} onClick={()=>N(i)}>✦</button>)}</div><p>{id==='galaxy'?['Milky Way','Andromeda','Triangulum'][n%3]:['Sirius','Vega','Betelgeuse','Polaris'][n%4]} / illustrative sky field</p><label>ZOOM <input type="range" min="1" max="4" step=".1" value={speed} onChange={e=>V(+e.target.value)}/></label><button onClick={()=>open('nasa')}>VIEW NASA IMAGES</button></div>}

function Content({
  id, fa, open
}: {
  id: string;
  fa: boolean;
  open: (id: string) => void;
}) {
  const [real, setReal] = useState(true);

  const supported = [
    "solar",
    "black",
    "gravity",
    "stars",
    "scope",
    "galaxy",
    "history",
    "archive",
    "scale"
  ].includes(id);

  if (!supported) {
    return <LegacyContent id={id} fa={fa} open={open}/>;
  }

  return (
    <>
      <div className="media-switch">
        <button
          className={real ? "active" : ""}
          onClick={() => setReal(true)}
        >
          {fa ? "آرشیو واقعی" : "NASA ARCHIVE"}
        </button>

        <button
          className={!real ? "active" : ""}
          onClick={() => setReal(false)}
        >
          {fa ? "حالت قبلی" : "EXPLORER MODE"}
        </button>
      </div>

      {real
        ? <SpaceMedia id={id} fa={fa}/>
        : <LegacyContent id={id} fa={fa} open={open}/>
      }
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App/>);


import "./language-fix.css";
// ASTRAL PERMANENT CACHE V4.4

if ("serviceWorker" in navigator) {
    navigator.serviceWorker
        .register("/astral-cache.js")
        .then(() => {
            console.log("[ASTRAL] IMAGE CACHE ONLINE");
        })
        .catch(error => {
            console.warn("[ASTRAL] CACHE ERROR", error);
        });
}

// ASTRAL ARCADE V5.0 BRIDGE
document.addEventListener("click", event => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest("button");

    if (!button) return;

    const label = (button.textContent || "").trim();

    if (
        label.includes("بازی فضایی") ||
        /^(?:[◇◈]\s*)?(SPACE GAME|SPACE ARCADE|ARCADE|GAME)$/i.test(label)
    ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.location.assign("/astral-arcade.html");
    }
}, true);
