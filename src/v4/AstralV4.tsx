import {useLanguage} from "./i18n";
import {useEffect,useState} from "react";
import type {PointerEvent as ReactPointerEvent} from "react";
import SpaceScene from "./SpaceScene";
import Science from "./Science";
import Archive from "./Archive";
import Game from "./Game";
import Story from "./Story";
import {Radio,Motherboard,Shorts,PixelCat} from "./Extras";
import {read,save,beep} from "./engine";
import "./v4.css";

const apps=[
  ["board","▦","System Core","هسته سیستم"],
  ["satellite","◎","Satellite Tracking","ردیابی ماهواره"],
  ["planets","☉","Planet Positions","موقعیت سیارات"],
  ["calendar","▤","Astronomy Calendar","تقویم نجومی"],
  ["moon","◐","Lunar Observatory","رصد ماه"],
  ["galaxy","✳","Milky Way","راه شیری"],
  ["stellar","✦","Stellar Evolution","زندگی ستاره"],
  ["exoplanets","◉","Exoplanets","فراخورشیدی"],
  ["impact","◇","Asteroid Simulator","شبیه‌سازی سیارک"],
  ["warp","»","Light Speed","سرعت نور"],
  ["webb","⌖","James Webb Archive","آرشیو جیمز وب"],
  ["iss","⊕","ISS Archive","آرشیو ایستگاه"],
  ["classified","▣","Classified Files","پرونده محرمانه"],
  ["decoder","⌁","Signal Decoder","رمزگشایی"],
  ["alert","!","Emergency Alert","هشدار اضطراری"],
  ["assistant","▧","ASTRA Assistant","دستیار آسترا"],
  ["missions","⚑","Mission Log","مأموریت‌ها"],
  ["lander","▽","Moon Lander","فرود روی ماه"],
  ["pilot","▷","Space Pilot","هدایت سفینه"],
  ["room","⌂","Command Room","اتاق فرماندهی"],
  ["telescope","⌖","3D Telescope","تلسکوپ سه‌بعدی"],
  ["viewport","▢","Station Window","پنجره فضایی"],
  ["server","▥","Server Room","اتاق سرور"],
  ["radio","♫","Astral Radio","رادیو فضایی"],
  ["shorts","▶","Space Shorts","انیمیشن فضایی"],
  ["notes","▤","Research Notes","یادداشت‌ها"],
  ["rank","★","Achievements","دستاوردها"]
];

type Win={
  id:string;
  x:number;
  y:number;
  z:number;
  min:boolean;
  max:boolean;
  closing:boolean;
};

export default function AstralV4(){
  const [visible,B]=useState(false);
  const [boot,U]=useState(false);
  const [login,L]=useState(()=>sessionStorage.getItem("astral-login")==="yes");
  const [password,P]=useState("");
  const [error,E]=useState("");
  const [name,N]=useState(()=>read("operator","OPERATOR-06"));
  const [theme,T]=useState(()=>read("theme","blue"));
  const {language,t,toggle}=useLanguage(); const fa=language==="fa";
  const [sound,S]=useState(()=>read("sound",false));
  const [glitch,G]=useState(true);
  const [sleep,Z]=useState(false);
  const [xp,X]=useState(()=>read("xp",0));
  const [query,Q]=useState("");
  const [windows,W]=useState<Win[]>([]);
  const [zoom,J]=useState(1);
  const [clock,K]=useState(new Date());

  const reward=(n:number)=>X(old=>old+n);

  useEffect(()=>save("xp",xp),[xp]);
  useEffect(()=>save("theme",theme),[theme]);
  
  useEffect(()=>save("sound",sound),[sound]);
  useEffect(()=>save("operator",name),[name]);

  useEffect(()=>{
    const timer=setInterval(()=>K(new Date()),1000);
    return ()=>clearInterval(timer);
  },[]);

  useEffect(()=>{
    if(!visible)return;

    let timer:ReturnType<typeof setTimeout>;

    const wake=()=>{
      Z(false);
      clearTimeout(timer);
      timer=setTimeout(()=>Z(true),90000);
    };

    wake();
    window.addEventListener("pointerdown",wake);
    window.addEventListener("pointermove",wake);
    window.addEventListener("keydown",wake);

    return ()=>{
      clearTimeout(timer);
      window.removeEventListener("pointerdown",wake);
      window.removeEventListener("pointermove",wake);
      window.removeEventListener("keydown",wake);
    };
  },[visible]);

  useEffect(()=>{
    if(!boot)return;

    const timer=setTimeout(()=>U(false),2800);
    return ()=>clearTimeout(timer);
  },[boot]);

  useEffect(()=>{
    if(!visible)return;

    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){
        Z(false);
        B(false);
      }

      if(sound && e.target instanceof HTMLInputElement){
        beep(180,.025);
      }
    };

    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[visible,sound]);

  function open(id:string){
    if(sound)beep(500);

    W(old=>{
      const z=Math.max(10,...old.map(w=>w.z))+1;
      const found=old.find(w=>w.id===id);

      if(found){
        return old.map(w=>w.id===id?{...w,min:false,closing:false,z}:w);
      }

      return [...old,{
        id,
        x:Math.min(250+old.length*22,Math.max(0,innerWidth-580)),
        y:Math.min(65+old.length*24,Math.max(0,innerHeight-400)),
        z,min:false,max:false,closing:false
      }];
    });
  }

  function close(id:string){
    W(old=>old.map(w=>w.id===id?{...w,closing:true}:w));

    setTimeout(()=>{
      W(old=>old.filter(w=>w.id!==id || !w.closing));
    },180);
  }

  function drag(e:ReactPointerEvent<HTMLDivElement>,w:Win){
    if(e.button!==0 || w.max)return;

    e.preventDefault();
    e.stopPropagation();

    const el=e.currentTarget;
    const panel=el.closest(".v4-window") as HTMLElement;
    const parent=panel.parentElement!;
    const sx=e.clientX;
    const sy=e.clientY;

    el.setPointerCapture(e.pointerId);

    el.onpointermove=ev=>{
      W(old=>old.map(a=>a.id===w.id?{
        ...a,
        x:Math.max(0,Math.min(parent.clientWidth-panel.offsetWidth,w.x+ev.clientX-sx)),
        y:Math.max(0,Math.min(parent.clientHeight-panel.offsetHeight,w.y+ev.clientY-sy))
      }:a));
    };

    const stop=()=>{
      el.onpointermove=null;
      el.onpointerup=null;
      el.onpointercancel=null;
      el.onlostpointercapture=null;
    };

    el.onpointerup=stop;
    el.onpointercancel=stop;
    el.onlostpointercapture=stop;
  }

  function content(id:string){
    if(id==="board")return <Motherboard/>;
    if(id==="webb")return <Archive query="James Webb Space Telescope nebula"/>;
    if(id==="iss")return <Archive query="International Space Station Earth"/>;
    if(id==="radio")return <Radio/>;
    if(id==="shorts")return <Shorts/>;
    if(id==="lander" || id==="pilot")return <Game mode={id} reward={reward}/>;

    if(["classified","decoder","alert","assistant","missions","notes"].includes(id)){
      return <Story mode={id} reward={reward}/>;
    }

    if(["room","server","telescope","galaxy"].includes(id)){
      return <>
        <SpaceScene mode={id} zoom={zoom}/>
        <p>DRAG TO ROTATE / ZOOM CONTROL</p>
        <input type="range" min=".6" max="1.6" step=".1"
          value={zoom} onChange={e=>J(+e.target.value)}/>

        {id==="room" && <div className="v4-controls">
          <button onClick={()=>open("board")}>MONITOR 01</button>
          <button onClick={()=>open("decoder")}>MONITOR 02</button>
          <button onClick={()=>open("satellite")}>MONITOR 03</button>
        </div>}
      </>;
    }

    if(id==="viewport"){
      return <>
        <div className="v4-viewport"><SpaceScene mode="earth"/></div>
        <p>VIRTUAL STATION WINDOW / SIMULATION</p>
      </>;
    }

    if(id==="rank"){
      return <>
        <h1>{xp} XP</h1>
        <h3>{xp>=1000?"COMMANDER":xp>=500?"RESEARCHER":xp>=200?"SPECIALIST":"CADET"}</h3>
        <progress value={Math.min(xp,1000)} max={1000}/>
        <p>{xp>=100?"UNLOCKED: FIRST CONTACT":"LOCKED: FIRST CONTACT"}</p>
        <p>{xp>=500?"UNLOCKED: DEEP SPACE":"LOCKED: DEEP SPACE"}</p>
        <p>{xp>=1000?"UNLOCKED: COMMANDER":"LOCKED: COMMANDER"}</p>
      </>;
    }

    return <Science mode={id}/>;
  }

  const filtered=apps.filter(a=>a.join(" ").toLowerCase().includes(query.toLowerCase()));

  return <>
    {!visible && <button className="v4-launch" onClick={()=>{B(true);U(true)}}>
      ✳ ASTRAL V4
    </button>}

    {visible && <div className={`v4-root theme-${theme} ${glitch?"v4-fx":""}`}>

      {boot ? <div className="v4-boot">
        <h1>ASTRAL / OS</h1>
        <p>DEEP SPACE RESEARCH DIVISION</p>
        <pre>{`BIOS VERSION 4.0
MEMORY CHECK ........ OK
OBSERVATORY LINK .... OK
SIGNAL RECEIVER ..... OK
CLASSIFIED NETWORK .. READY`}</pre>
        <div className="v4-loading"/>
        <small>PROJECT THE UNKNOWN</small>
      </div> : !login ? <div className="v4-login">
        <div className="v4-idcard">
          <div className="v4-id-avatar">✳</div>
          <h2>ASTRAL RESEARCH DIVISION</h2>
          <p>PERSONNEL IDENTIFICATION</p>
          <input value={name} onChange={e=>N(e.target.value)}
            placeholder="Operator name"/>
          <p>CLEARANCE LEVEL / 04</p>
          <p>OBSERVATORY / 06</p>
        </div>

        <form onSubmit={e=>{
          e.preventDefault();

          if(password==="1986"){
            L(true);
            sessionStorage.setItem("astral-login","yes");
            E("");
          }else{
            E("ACCESS DENIED");
            if(sound)beep(150,.3);
          }
        }}>
          <h3>RESTRICTED ACCESS</h3>
          <input type="password" value={password}
            onChange={e=>P(e.target.value)} placeholder="ACCESS CODE"/>
          <button>{t("AUTHENTICATE")}</button>
          <p>{error}</p>
          <small>FICTIONAL ACCESS / DEFAULT CODE 1986</small>
        </form>
      </div> : <>
        <header className="v4-header">
          <strong onDoubleClick={()=>{
            if(!read("secret",false)){
              save("secret",true);
              reward(250);
            }
            open("classified");
          }}>✳ ASTRAL / V4</strong>

          <span>{name} / {xp} XP</span>

          <div className="v4-controls">
            <select value={theme} onChange={e=>T(e.target.value)}>
              <option value="blue">{t("SPACE BLUE")}</option>
              <option value="green">{t("GREEN CRT")}</option>
              <option value="win95">{t("WINDOWS 95")}</option>
            </select>

            <button onClick={toggle}>{fa?"EN":"FA"}</button>
            <button onClick={()=>S(v=>!v)}>SOUND {sound?"ON":"OFF"}</button>
            <button onClick={()=>G(v=>!v)}>GLITCH</button>
            <button onClick={()=>B(false)}>{t("BACK TO V2")}</button>
          </div>
        </header>

        <main className="v4-desktop">
          <nav className="v4-sidebar">
            <input value={query} onChange={e=>Q(e.target.value)}
              placeholder={fa?"جستجوی برنامه":"SEARCH APPS"}/>

            <div className="v4-apps">
              {filtered.map(a=><button key={a[0]} onClick={()=>open(a[0])}>
                <span>{a[1]}</span>
                {a[fa?3:2]}
              </button>)}
            </div>
          </nav>

          <div className="v4-dashboard">
            <div className="v4-hero">
              <small>OBSERVATORY 06 / EST. 1986</small>
              <h1>{t("THE UNKNOWN")}</h1>
              <p>DEEP SPACE RESEARCH DIVISION</p>
              <button onClick={()=>open("missions")}>{t("BEGIN MISSION")}</button>
              <button onClick={()=>open("classified")}>{t("CLASSIFIED ARCHIVE")}</button>
            </div>

            <div className="v4-dashboard-grid">
              <section>
                <h3>01 / SYSTEM CORE</h3>
                <Motherboard/>
              </section>

              <section>
                <h3>02 / DEEP SPACE ARCHIVE</h3>
                <Archive query="James Webb Cosmic Cliffs"/>
              </section>

              <section>
                <h3>03 / UNIVERSAL TIME</h3>
                <div className="v4-clock">{clock.toISOString().slice(11,19)}</div>
                <p>{clock.toISOString().slice(0,10)} / UTC</p>
                <button onClick={()=>open("calendar")}>ASTRONOMY CALENDAR</button>
              </section>

              <section>
                <h3>04 / INCOMING TRANSMISSION</h3>
                <p className="v4-warning">FICTIONAL SIGNAL DETECTED</p>
                <p>ORIGIN / UNKNOWN</p>
                <button onClick={()=>open("decoder")}>{t("DECODE SIGNAL")}</button>
                <button onClick={()=>open("alert")}>{t("VIEW ALERT")}</button>
              </section>
            </div>
          </div>

          <PixelCat reward={reward}/>

          {windows.filter(w=>!w.min).map(w=><article
            key={w.id}
            className={`v4-window ${w.max?"max":""} ${w.closing?"closing":""}`}
            style={{left:w.x,top:w.y,zIndex:w.z}}
            onPointerDown={()=>{
              W(old=>old.map(a=>a.id===w.id?{
                ...a,z:Math.max(...old.map(b=>b.z))+1
              }:a));
            }}>

            <div className="v4-titlebar">
              <div className="v4-drag" onPointerDown={e=>drag(e,w)}>
                {apps.find(a=>a[0]===w.id)?.[fa?3:2]}
              </div>

              <div className="v4-window-actions"
                onPointerDown={e=>e.stopPropagation()}>
                <button onClick={()=>W(old=>old.map(a=>a.id===w.id?{...a,min:true}:a))}>_</button>
                <button onClick={()=>W(old=>old.map(a=>a.id===w.id?{...a,max:!a.max}:a))}>□</button>
                <button onClick={()=>close(w.id)}>×</button>
              </div>
            </div>

            <div className="v4-window-body">
              {content(w.id)}
            </div>
          </article>)}

        </main>

        <footer className="v4-taskbar">
          <button onClick={()=>W(old=>old.map((w,i)=>({
            ...w,min:false,max:false,
            x:Math.min(240+i%2*350,Math.max(0,innerWidth-560)),
            y:Math.min(25+Math.floor(i/2)*100,Math.max(0,innerHeight-350))
          })))}>{t("ARRANGE")}</button>

          {windows.map(w=><button key={w.id} onClick={()=>open(w.id)}>
            {apps.find(a=>a[0]===w.id)?.[1]} {w.id}
          </button>)}

          <span>● ONLINE / {clock.toISOString().slice(11,19)}</span>
        </footer>
      </>}

      {sleep && <div className="v4-screensaver" onClick={()=>Z(false)}>
        <SpaceScene mode="galaxy"/>
        <h2>ASTRAL / OS</h2>
        <p>OBSERVATORY STANDBY / MOVE TO WAKE</p>
      </div>}

      {(!login || boot) && <button className="v4-exit" onClick={()=>B(false)}>EXIT</button>}
    </div>}
  </>;
}
