import {useState} from "react";
import {read,save,beep} from "./engine";

export default function Story({mode,reward}:{
  mode:string;
  reward:(n:number)=>void;
}){
  const [answer,A]=useState("");
  const [result,R]=useState("");
  const [mission,M]=useState(()=>read("mission",0));
  const [notes,N]=useState(()=>read("notes",""));
  const [messages,C]=useState([
    "ASTRA: Observatory assistant online. Ask about planets, ISS, missions or signals."
  ]);

  function ask(){
    const q=answer.toLowerCase();
    let response="Available topics: planets, moon, ISS, signals, missions.";

    if(/planet|سیاره/.test(q))response="There are eight planets in the Solar System.";
    if(/moon|ماه/.test(q))response="The Moon orbits Earth. Open Lunar Observatory for its current phase.";
    if(/iss|ایستگاه/.test(q))response="ISS is a crewed laboratory in low Earth orbit.";
    if(/signal|سیگنال/.test(q))response="The fictional incoming signal uses Morse code.";
    if(/mission|ماموریت|مأموریت/.test(q))response="Open Mission Log to continue Project The Unknown.";

    C(old=>[...old,"OPERATOR: "+answer,"ASTRA: "+response]);
    A("");
    beep(600);
  }

  if(mode==="notes"){
    return <>
      <h3>RESEARCHER NOTEBOOK</h3>
      <textarea className="v4-notes" value={notes}
        onChange={e=>{
          N(e.target.value);
          save("notes",e.target.value);
        }}/>
      <p>AUTOSAVE / LOCAL DEVICE</p>
    </>;
  }

  if(mode==="assistant"){
    return <>
      <small>LOCAL RULE-BASED ASSISTANT</small>
      <div className="v4-chat">
        {messages.map((m,i)=><p key={i}>{m}</p>)}
      </div>
      <form onSubmit={e=>{e.preventDefault();ask()}}>
        <input value={answer} onChange={e=>A(e.target.value)}
          placeholder="Ask ASTRA..."/>
        <button>TRANSMIT</button>
      </form>
    </>;
  }

  if(mode==="classified"){
    return <>
      <h2>PROJECT THE UNKNOWN</h2>
      <p>FICTIONAL RESEARCH ARCHIVE</p>
      {[
        ["FILE 001","A repeating signal has been detected in Sector 06."],
        ["FILE 002","The transmission appears to contain a Morse sequence."],
        ["FILE 003","An abandoned research probe may be connected to the anomaly."]
      ].map((f,i)=><details key={i} className="v4-record">
        <summary>{f[0]} / RESTRICTED</summary>
        <p>{f[1]}</p>
      </details>)}
    </>;
  }

  if(mode==="decoder"){
    return <>
      <h3>UNKNOWN SIGNAL / MORSE</h3>
      <div className="v4-code">... --- ...</div>
      <p>DOTS AND DASHES / ENTER DECODED MESSAGE</p>
      <input value={answer} onChange={e=>A(e.target.value)}/>
      <button onClick={()=>{
        if(answer.trim().toUpperCase()==="SOS"){
          R("SIGNAL DECODED");
          if(!read("decoded",false)){
            save("decoded",true);
            reward(150);
          }
          beep(800,.3);
        }else R("INVALID SEQUENCE");
      }}>DECODE</button>
      <p>{result}</p>
    </>;
  }

  if(mode==="missions"){
    const missions=[
      "Review the classified archive.",
      "Decode the unknown Morse signal.",
      "Acknowledge the fictional emergency transmission.",
      "Complete Project The Unknown."
    ];

    return <>
      <h3>MISSION {Math.min(mission+1,4)} / 04</h3>
      <p>{missions[mission] || "ALL MISSIONS COMPLETE"}</p>

      <button disabled={mission>=4} onClick={()=>{
        if(mission===1 && !read("decoded",false)){
          R("Decode the signal first.");
          return;
        }

        if(mission===2 && !read("ack",false)){
          R("Acknowledge the emergency first.");
          return;
        }

        const next=mission+1;
        M(next);
        save("mission",next);
        reward(100);
        R("MISSION UPDATED");
      }}>COMPLETE OBJECTIVE</button>

      <p>{result}</p>
    </>;
  }

  return <>
    <div className="v4-warning">EMERGENCY TRANSMISSION</div>
    <p>FICTIONAL STATION ALERT / SECTOR 06</p>
    <p>Communication anomaly detected. Awaiting operator response.</p>
    <button onClick={()=>{beep(220,.5)}}>TEST ALARM</button>
    <button onClick={()=>{
      if(!read("ack",false)){
        save("ack",true);
        reward(50);
      }
      R("ALERT ACKNOWLEDGED");
    }}>ACKNOWLEDGE</button>
    <p>{result}</p>
  </>;
}
