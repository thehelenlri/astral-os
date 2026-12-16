import {useEffect,useRef,useState} from "react";

export default function Game({mode,reward}:{
  mode:string;
  reward:(n:number)=>void;
}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const keys=useRef(new Set<string>());
  const [message,M]=useState("READY");
  const [round,R]=useState(0);
  const rewardRef=useRef(reward);
  rewardRef.current=reward;

  useEffect(()=>{
    const c=canvas.current!;
    const ctx=c.getContext("2d")!;

    let x=240,y=40,vx=0,vy=0,fuel=100;
    let time=0,ended=false,frame=0;

    const rocks=Array.from({length:9},(_,i)=>({
      x:(i*83)%480,
      y:-(i*95),
      r:12+i%4*5
    }));

    const down=(e:KeyboardEvent)=>{
      if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(e.key)){
        e.preventDefault();
        keys.current.add(e.key);
      }
    };

    const up=(e:KeyboardEvent)=>keys.current.delete(e.key);
    const blur=()=>keys.current.clear();

    c.addEventListener("keydown",down);
    c.addEventListener("keyup",up);
    c.addEventListener("blur",blur);

    function finish(win:boolean,text:string){
      if(ended)return;
      ended=true;
      M(text);
      if(win)rewardRef.current(100);
    }

    function draw(){
      frame=requestAnimationFrame(draw);

      if(ended)return;
      time++;

      ctx.fillStyle="#050810";
      ctx.fillRect(0,0,480,300);

      ctx.fillStyle="#8da8b4";

      for(let i=0;i<65;i++){
        ctx.fillRect((i*73)%480,(i*39+time*.15)%300,1,1);
      }

      if(mode==="lander"){
        vy+=.025;

        if(keys.current.has("ArrowUp") && fuel>0){
          vy-=.085;
          fuel-=.15;
        }

        if(keys.current.has("ArrowLeft"))vx-=.035;
        if(keys.current.has("ArrowRight"))vx+=.035;

        x+=vx;
        y+=vy;
        x=Math.max(12,Math.min(468,x));

        ctx.fillStyle="#727775";
        ctx.fillRect(0,270,480,30);

        ctx.fillStyle="#8affb9";
        ctx.fillRect(185,267,110,4);

        if(y>=258){
          y=258;
          const safe=x>185 && x<295 && Math.abs(vy)<1.5 && Math.abs(vx)<1;
          finish(safe,safe?"LANDING SUCCESS / +100 XP":"LANDING FAILED");
        }

        ctx.fillStyle="#e9bc76";
        ctx.fillText("FUEL "+Math.max(0,Math.floor(fuel)),12,18);
        ctx.fillText("V/S "+vy.toFixed(2),12,34);
      }else{
        y=250;

        if(keys.current.has("ArrowLeft"))x-=3.5;
        if(keys.current.has("ArrowRight"))x+=3.5;

        x=Math.max(12,Math.min(468,x));

        rocks.forEach(r=>{
          r.y+=2.2;

          if(r.y>330){
            r.y=-40;
            r.x=Math.random()*480;
          }

          ctx.fillStyle="#927c6c";
          ctx.beginPath();
          ctx.arc(r.x,r.y,r.r,0,Math.PI*2);
          ctx.fill();

          if(Math.hypot(x-r.x,y-r.y)<r.r+10){
            finish(false,"COLLISION / TRY AGAIN");
          }
        });

        if(time>1800)finish(true,"MISSION COMPLETE / +100 XP");
      }

      ctx.fillStyle="#d4e5db";
      ctx.beginPath();
      ctx.moveTo(x,y-12);
      ctx.lineTo(x-12,y+10);
      ctx.lineTo(x+12,y+10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle="#4a8ba9";
      ctx.fillRect(x-4,y-4,8,6);

      if(keys.current.has("ArrowUp") || mode!=="lander"){
        ctx.fillStyle="#ffae55";
        ctx.fillRect(x-3,y+10,6,6+Math.random()*8);
      }
    }

    draw();

    return ()=>{
      cancelAnimationFrame(frame);
      c.removeEventListener("keydown",down);
      c.removeEventListener("keyup",up);
      c.removeEventListener("blur",blur);
      keys.current.clear();
    };
  },[mode,round]);

  return <>
    <canvas ref={canvas} width={480} height={300}
      tabIndex={0} className="v4-game"/>
    <p>{message}</p>
    <p>CLICK GAME / ARROW KEYS TO CONTROL</p>
    <div className="v4-controls">
      {["ArrowLeft","ArrowUp","ArrowRight"].map(k=>
        <button key={k}
          onPointerDown={e=>{
            e.currentTarget.setPointerCapture(e.pointerId);
            keys.current.add(k);
          }}
          onPointerUp={()=>keys.current.delete(k)}
          onPointerCancel={()=>keys.current.delete(k)}
          onLostPointerCapture={()=>keys.current.delete(k)}>
          {k.replace("Arrow","")}
        </button>
      )}
      <button onClick={()=>{M("RUNNING");R(n=>n+1)}}>RESTART</button>
    </div>
  </>;
}
