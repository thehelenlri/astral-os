import {useEffect,useState} from "react";
import {planetPositions,moonData,lunarEvents} from "./engine";
import SpaceScene from "./SpaceScene";

export default function Science({mode}:{mode:string}){
  const [value,V]=useState(50);
  const [stage,S]=useState(0);
  const [playing,P]=useState(false);
  const [progress,Q]=useState(0);
  const [iss,I]=useState<{latitude:number;longitude:number;altitude:number;velocity:number}|null>(null);
  const [tick,T]=useState(0);

  useEffect(()=>{
    const timer=setInterval(()=>T(t=>t+1),60000);
    return ()=>clearInterval(timer);
  },[]);

  useEffect(()=>{
    if(mode!=="satellite")return;

    const controller=new AbortController();

    const update=()=>fetch(
      "https://api.wheretheiss.at/v1/satellites/25544",
      {signal:controller.signal}
    ).then(r=>{
      if(!r.ok)throw Error();
      return r.json();
    }).then(I).catch(()=>{});

    update();
    const timer=setInterval(update,10000);

    return ()=>{
      clearInterval(timer);
      controller.abort();
    };
  },[mode]);

  useEffect(()=>{
    if(!playing)return;

    const timer=setInterval(()=>{
      Q(p=>Math.min(100,p+1));
    },40);

    return ()=>clearInterval(timer);
  },[playing]);

  if(mode==="planets"){
    const positions=planetPositions();

    return <div key={tick}>
      <p>HELIOCENTRIC POSITIONS / CURRENT UTC</p>

      <svg viewBox="0 0 360 260">
        <circle cx="180" cy="130" r="9" fill="#ffcf77"/>

        {positions.map((p,i)=>{
          const r=22+Math.log(1+p.distance)*29;
          const a=Math.atan2(p.y,p.x);

          return <g key={p.name}>
            <circle cx="180" cy="130" r={r}
              fill="none" stroke="#45565b" strokeDasharray="2 3"/>
            <circle cx={180+Math.cos(a)*r}
              cy={130+Math.sin(a)*r} r="4"
              fill={["#aaa","#eac78d","#69b7ef","#d97954","#e8c19a"][i%5]}/>
          </g>;
        })}
      </svg>

      <table>
        <thead><tr><th>PLANET</th><th>X / AU</th><th>Y / AU</th><th>Z / AU</th></tr></thead>
        <tbody>
          {positions.map(p=><tr key={p.name}>
            <td>{p.name}</td>
            <td>{p.x.toFixed(3)}</td>
            <td>{p.y.toFixed(3)}</td>
            <td>{p.z.toFixed(3)}</td>
          </tr>)}
        </tbody>
      </table>
      <small>Logarithmic display scale.</small>
    </div>;
  }

  if(mode==="moon"){
    const m=moonData();
    const a=m.angle*Math.PI/180;

    return <>
      <svg viewBox="0 0 240 180">
        <circle cx="120" cy="90" r="65" fill="#171c26"/>
        <path d={`M120 25 A65 65 0 0 ${m.angle<180?1:0} 120 155 A${Math.max(.001,Math.abs(Math.cos(a))*65)} 65 0 0 ${Math.cos(a)>0?(m.angle<180?0:1):(m.angle<180?1:0)} 120 25`}
          fill="#d9d9c9"/>
      </svg>
      <h2>{m.phase}</h2>
      <p>ILLUMINATION: {(m.illumination*100).toFixed(1)}%</p>
      <p>PHASE ANGLE: {m.angle.toFixed(2)}°</p>
    </>;
  }

  if(mode==="calendar"){
    return <div>
      <h3>UPCOMING LUNAR EVENTS / UTC</h3>
      {lunarEvents().map(e=><div className="v4-record" key={e.date}>
        <strong>{e.title}</strong>
        <p>{e.date.replace("T"," ").slice(0,16)} UTC</p>
      </div>)}
    </div>;
  }

  if(mode==="satellite"){
    return <>
      <SpaceScene mode="earth"/>

      {iss?<div>
        <svg viewBox="0 0 360 180">
          {Array.from({length:12},(_,i)=>
            <path key={i} d={`M${i*30} 0 V180`} stroke="#29464b"/>)}
          {Array.from({length:6},(_,i)=>
            <path key={i} d={`M0 ${i*30} H360`} stroke="#29464b"/>)}
          <circle cx={iss.longitude+180} cy={90-iss.latitude}
            r="9" stroke="#8affbf" fill="none"/>
          <circle cx={iss.longitude+180} cy={90-iss.latitude}
            r="3" fill="#8affbf"/>
        </svg>
        <p>ISS LAT: {iss.latitude.toFixed(3)}°</p>
        <p>ISS LON: {iss.longitude.toFixed(3)}°</p>
        <p>ALTITUDE: {iss.altitude.toFixed(1)} KM</p>
        <p>VELOCITY: {iss.velocity.toFixed(1)} KM/H</p>
      </div>:<p>WAITING FOR ISS DATA</p>}
    </>;
  }

  if(mode==="exoplanets"){
    const data=[
      ["Proxima Centauri b","4.24 light-years","Minimum mass ~1 Earth"],
      ["TRAPPIST-1 e","40.7 light-years","Rocky planet"],
      ["Kepler-186 f","~580 light-years","Near Earth size"],
      ["51 Pegasi b","~50 light-years","Hot Jupiter"],
      ["HD 209458 b","~159 light-years","Gas giant"]
    ];

    return <>
      {data.map((p,i)=><div className="v4-record" key={p[0]}>
        <div className="v4-exoplanet" style={{
          background:`radial-gradient(circle at 30% 25%,${["#88b7c8","#bc9477","#8caa86","#db9b65","#b8a0d4"][i]},#10131c 75%)`
        }}/>
        <strong>{p[0]}</strong>
        <p>{p[1]} / {p[2]}</p>
      </div>)}
      <a href="https://exoplanetarchive.ipac.caltech.edu/"
        target="_blank" rel="noreferrer">NASA EXOPLANET ARCHIVE</a>
      <p>Approximate reference data / illustrative planet art.</p>
    </>;
  }

  if(mode==="stellar"){
    return <>
      <SpaceScene mode="star" stage={stage}/>
      <h3>{["NEBULA","MAIN SEQUENCE","RED GIANT","WHITE DWARF"][stage]}</h3>
      <input type="range" min="0" max="3" value={stage}
        onChange={e=>S(+e.target.value)}/>
      <p>Illustrative evolution of a Sun-like star.</p>
    </>;
  }

  if(mode==="warp"){
    const beta=value/100;
    const gamma=1/Math.sqrt(1-beta*beta);

    return <>
      <div className="v4-warp" style={{animationDuration:`${2-beta*1.8}s`}}/>
      <h3>VELOCITY: {value}% LIGHT SPEED</h3>
      <input type="range" min="1" max="99" value={value}
        onChange={e=>V(+e.target.value)}/>
      <p>DESTINATION: PROXIMA CENTAURI / 4.24 LY</p>
      <p>EARTH FRAME: {(4.24/beta).toFixed(2)} YEARS</p>
      <p>TRAVELER TIME: {(4.24/beta/gamma).toFixed(2)} YEARS</p>
      <small>Constant-speed special relativity model.</small>
    </>;
  }

  if(mode==="impact"){
    const diameter=value*10;
    const mass=4/3*Math.PI*(diameter/2)**3*3000;
    const energy=.5*mass*20000**2;

    return <>
      <svg viewBox="0 0 360 220">
        <circle cx="180" cy="175" r="65" fill="#356d96"/>
        <circle cx={40+progress*1.4} cy={20+progress*1.1}
          r={Math.max(3,value/5)} fill="#c6a083"/>
        {progress>=100 && <circle cx="180" cy="130" r="35"
          fill="#ff9d42" opacity=".8"/>}
      </svg>

      <p>ASTEROID DIAMETER: {diameter} M</p>
      <input type="range" min="1" max="100" value={value}
        onChange={e=>V(+e.target.value)}/>
      <p>IDEALIZED ENERGY: {energy.toExponential(2)} J</p>
      <button onClick={()=>{Q(0);P(true)}}>RUN SIMULATION</button>
      <p>Assumed density 3000 kg/m3, speed 20 km/s.</p>
      <small>Educational energy estimate, not a damage forecast.</small>
    </>;
  }

  return <SpaceScene mode="galaxy"/>;
}
