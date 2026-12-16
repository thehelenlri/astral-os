import {useEffect,useRef,useState} from "react";
import {beep} from "./engine";

export function Radio(){
  const audio=useRef<AudioContext|null>(null);
  const [playing,P]=useState(false);

  function stop(){
    void audio.current?.close();
    audio.current=null;
    P(false);
  }

  function start(){
    if(audio.current)return;

    try{
      const ctx=new AudioContext();
      audio.current=ctx;

      const gain=ctx.createGain();
      gain.gain.value=.035;
      gain.connect(ctx.destination);

      [55,82.41,110,164.81,220].forEach((freq,i)=>{
        const osc=ctx.createOscillator();
        osc.type="sine";
        osc.frequency.value=freq;
        osc.detune.value=i*1.5;
        osc.connect(gain);
        osc.start();
      });

      const lfo=ctx.createOscillator();
      const depth=ctx.createGain();

      lfo.frequency.value=.13;
      depth.gain.value=.012;

      lfo.connect(depth);
      depth.connect(gain.gain);
      lfo.start();

      P(true);
    }catch{}
  }

  useEffect(()=>()=>{void audio.current?.close()},[]);

  return <>
    <h3>ASTRAL RADIO / CHANNEL 06</h3>
    <div className={"v4-equalizer "+(playing?"active":"")}>
      {Array.from({length:32},(_,i)=>
        <i key={i} style={{animationDelay:`${i*.07}s`}}/>)}
    </div>
    <button onClick={playing?stop:start}>
      {playing?"STOP AMBIENT":"PLAY AMBIENT"}
    </button>
    <button onClick={()=>{
      if("speechSynthesis" in window){
        const msg=new SpeechSynthesisUtterance(
          "Astral control. This is observation station zero six. Communication check complete."
        );

        msg.rate=.85;
        msg.pitch=.7;
        speechSynthesis.speak(msg);
      }
    }}>SIMULATED RADIO VOICE</button>
    <a href="https://www.nasa.gov/connect/sounds/"
      target="_blank" rel="noreferrer">NASA SOUND ARCHIVE</a>
    <p>Original synthesized ambient audio / fictional voice.</p>
  </>;
}

export function Motherboard(){
  return <>
    <svg viewBox="0 0 420 300">
      {Array.from({length:48},(_,i)=>{
        const y=20+i*5.5;
        return <g key={i}>
          <path d={`M0 ${y} H${90+i%5*10} L180 ${100+i%15*7}`}
            stroke="#49665c" fill="none"/>
          <path className="v4-trace"
            style={{animationDelay:`${i*.09}s`}}
            d={`M420 ${y} H${330-i%5*10} L240 ${100+i%15*7}`}
            stroke="#8adfc0" fill="none"/>
        </g>;
      })}
      <rect x="150" y="90" width="120" height="120"
        fill="#333d3e" stroke="#8b9b95"/>
      <text x="210" y="145" textAnchor="middle"
        fill="#a9e5d1" fontSize="18">ASTRAL</text>
      <text x="210" y="165" textAnchor="middle"
        fill="#e6bb7c" fontSize="10">CORE / V4</text>
      {Array.from({length:20},(_,i)=>
        <rect key={i} x={10+i*20} y="265" width="10" height="12"
          fill={i%3?"#354d43":"#8affbf"} className="v4-led"/>)}
    </svg>
    <p>PROCESSOR VISUALIZATION / SIMULATED TELEMETRY</p>
  </>;
}

export function Shorts(){
  const [clip,C]=useState(0);
  const names=["LUNAR CAT","ROCKET EXPRESS","SLEEPY MOON","ALIEN COFFEE"];

  return <>
    <div className="v4-short">
      <div className="v4-short-object">
        {["🐈","🚀","🌙","👽"][clip]}
      </div>
    </div>
    <h3>{names[clip]}</h3>
    <button onClick={()=>C(i=>(i+3)%4)}>PREV</button>
    <button onClick={()=>C(i=>(i+1)%4)}>NEXT</button>
  </>;
}

export function PixelCat({reward}:{reward:(n:number)=>void}){
  const [happy,H]=useState(false);

  return <button className="v4-cat" title="Pet the space cat"
    onClick={()=>{
      H(true);
      beep(700,.12);

      if(!sessionStorage.getItem("astral-cat")){
        sessionStorage.setItem("astral-cat","1");
        reward(25);
      }

      setTimeout(()=>H(false),1800);
    }}>
    <svg viewBox="0 0 80 65" shapeRendering="crispEdges">
      <path d="M12 8 H24 V20 H48 V8 H60 V44 H52 V56 H20 V44 H12Z"
        fill="#e3ae79"/>
      <rect x="20" y="25" width="8" height="8" fill="#141b20"/>
      <rect x="44" y="25" width="8" height="8" fill="#141b20"/>
      <rect x="32" y="36" width="8" height="4" fill="#86524a"/>
      <path d="M60 44 H72 V28 H78 V50 H60" fill="#e3ae79"/>
      <rect x="18" y="48" width="38" height="6" fill="#87c7c0"/>
    </svg>
    <span>{happy?"MEOW! + XP":"COSMO"}</span>
  </button>;
}
