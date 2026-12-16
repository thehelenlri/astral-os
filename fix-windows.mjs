import fs from "node:fs";

const file = "src/main.tsx";
let code = fs.readFileSync(file, "utf8");

code = code.replaceAll(
  "z:Date.now()",
  "z:Math.max(10,...old.map(item=>item.z))+1"
);

code = code.replace(
  "if((e.target as HTMLElement).tagName==='BUTTON')return;",
  "if((e.target as HTMLElement).closest('button'))return;"
);

code = code.replace(
  "Math.min(innerWidth-120,ev.clientX-x)",
  "Math.min(Math.max(0,innerWidth-600),ev.clientX-x)"
);

code = code.replace(
  "Math.min(innerHeight-150,ev.clientY-y)",
  "Math.min(Math.max(0,innerHeight-280),ev.clientY-y)"
);

code = code.replace(
  "<button onClick={()=>W(old=>old.filter(v=>v.id!==w.id))}>",
  "<button onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();W(old=>old.filter(v=>v.id!==w.id))}}>"
);

code = code.replace(
  "<button onClick={()=>W(old=>old.map(v=>v.id===w.id?{...v,min:true}:v))}>",
  "<button onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();W(old=>old.map(v=>v.id===w.id?{...v,min:true}:v))}}>"
);

fs.writeFileSync(file, code, "utf8");
console.log("ASTRAL / WINDOW MANAGER PATCHED");
