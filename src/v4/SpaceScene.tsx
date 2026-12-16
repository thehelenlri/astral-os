import {useEffect,useRef} from "react";
import * as THREE from "three";

export default function SpaceScene({
  mode="galaxy",
  zoom=1,
  stage=0
}:{
  mode?:string;
  zoom?:number;
  stage?:number;
}) {
  const ref=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const el=ref.current!;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color("#050810");

    let renderer:THREE.WebGLRenderer;

    try {
      renderer=new THREE.WebGLRenderer({antialias:false});
    } catch {
      el.textContent="WEBGL UNAVAILABLE";
      return;
    }

    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    el.appendChild(renderer.domElement);

    const camera=new THREE.PerspectiveCamera(55,1,.1,1000);
    camera.position.set(0,5,12/zoom);
    camera.lookAt(0,0,0);

    const root=new THREE.Group();
    scene.add(root);

    scene.add(new THREE.AmbientLight(0xb9c9ff,1.5));

    const light=new THREE.DirectionalLight(0xffddb0,3);
    light.position.set(5,8,4);
    scene.add(light);

    let seed=43;
    const random=()=>{
      seed=(seed*16807)%2147483647;
      return seed/2147483647;
    };

    const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,glow=false)=>{
      const mesh=new THREE.Mesh(
        new THREE.BoxGeometry(w,h,d),
        new THREE.MeshStandardMaterial({
          color:c,
          emissive:glow?c:0,
          emissiveIntensity:glow?.7:0
        })
      );

      mesh.position.set(x,y,z);
      root.add(mesh);
      return mesh;
    };

    const stars=new Float32Array(1800*3);

    for(let i=0;i<stars.length;i++){
      stars[i]=(random()-.5)*100;
    }

    const starGeo=new THREE.BufferGeometry();
    starGeo.setAttribute("position",new THREE.BufferAttribute(stars,3));

    scene.add(new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({color:0xc9d8ff,size:.045})
    ));

    let alive=true;
    const lamps:THREE.Mesh[]=[];

    if(mode==="galaxy"){
      const positions=[];
      const colors=[];

      for(let i=0;i<12000;i++){
        const r=random()*7;
        const arm=i%4;
        const a=arm*Math.PI/2+r*.85+(random()-.5)*.8;

        positions.push(
          Math.cos(a)*r,
          (random()-.5)*(.8-r*.08),
          Math.sin(a)*r
        );

        const c=new THREE.Color(
          r<2?0xffdba0:r<4?0xb5b6ff:0x6888dc
        );

        colors.push(c.r,c.g,c.b);
      }

      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));

      root.add(new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size:.045,
          vertexColors:true,
          transparent:true,
          opacity:.9
        })
      ));
    }

    if(mode==="earth"){
      const mat=new THREE.MeshStandardMaterial({color:0x6899bb});

      const globe=new THREE.Mesh(
        new THREE.SphereGeometry(3,48,32),mat
      );

      root.add(globe);

      new THREE.TextureLoader().load(
        "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
        texture=>{
          if(!alive){texture.dispose();return;}
          texture.colorSpace=THREE.SRGBColorSpace;
          mat.map=texture;
          mat.color.set(0xffffff);
          mat.needsUpdate=true;
        }
      );
    }

    if(mode==="star"){
      const palette=[0x9d80ff,0xffdb79,0xff743b,0xf6f5ff];
      const sizes=[2.5,2,3.8,.65];

      root.add(new THREE.Mesh(
        new THREE.IcosahedronGeometry(sizes[stage%4],3),
        new THREE.MeshBasicMaterial({color:palette[stage%4]})
      ));

      const particles=new Float32Array(3000*3);

      for(let i=0;i<particles.length;i++){
        particles[i]=(random()-.5)*(stage===3?14:7);
      }

      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.BufferAttribute(particles,3));

      root.add(new THREE.Points(geo,new THREE.PointsMaterial({
        color:palette[stage%4],
        size:.06,
        transparent:true,
        opacity:.5
      })));
    }

    if(mode==="room" || mode==="server"){
      box(0,-.3,0,16,.5,16,0x293135);
      box(0,3,-6,16,7,.3,0x3e4547);

      for(let i=-7;i<=7;i++){
        box(i,0,0,.025,.02,16,0x12191d);
        box(0,0,i,16,.02,.025,0x12191d);
      }

      if(mode==="room"){
        box(0,1.2,-2,8,.25,2,0x73604b);

        for(let i=-1;i<=1;i++){
          box(i*2.4,2.4,-2,2,1.5,.65,0x98958b);
          box(i*2.4,2.4,-1.65,1.65,1.1,.04,0x174c45,true);
          box(i*2.4,1.4,-.9,1.5,.08,.6,0xa9a69a);

          for(let j=0;j<8;j++){
            box(i*2.4-.6+j*.16,2.1,-1.61,.08,.3+random()*.4,.02,0x86d5ac,true);
          }
        }

        box(0,4.5,-5.8,9,2.6,.1,0x101b38,true);

        const planet=new THREE.Mesh(
          new THREE.SphereGeometry(.9,24,16),
          new THREE.MeshBasicMaterial({color:0x6289bb})
        );

        planet.position.set(2,4.5,-5.65);
        root.add(planet);
      }

      if(mode==="server"){
        for(let i=-2;i<=2;i++){
          box(i*2.2,2.5,-3,1.8,5,1.4,0x18232a);

          for(let j=0;j<10;j++){
            box(i*2.2,0.5+j*.43,-2.25,1.5,.32,.1,0x303d42);

            const lamp=box(
              i*2.2+.55,.5+j*.43,-2.17,
              .09,.09,.04,0x6dffc1,true
            );

            lamps.push(lamp);
          }
        }
      }
    }

    if(mode==="telescope"){
      const tube=new THREE.Mesh(
        new THREE.CylinderGeometry(.65,.8,4,16),
        new THREE.MeshStandardMaterial({color:0xb8b8aa})
      );

      tube.rotation.z=Math.PI/3;
      tube.position.y=2;
      root.add(tube);

      for(let i=0;i<3;i++){
        const leg=new THREE.Mesh(
          new THREE.CylinderGeometry(.08,.1,3,8),
          new THREE.MeshStandardMaterial({color:0x888d91})
        );

        leg.position.set(Math.cos(i*2.094),-.2,Math.sin(i*2.094));
        leg.rotation.z=Math.cos(i*2.094)*.4;
        leg.rotation.x=Math.sin(i*2.094)*.4;
        root.add(leg);
      }
    }

    const resize=()=>{
      const w=Math.max(1,el.clientWidth);
      const h=Math.max(1,el.clientHeight);
      renderer.setSize(w,h);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    };

    const observer=new ResizeObserver(resize);
    observer.observe(el);
    resize();

    let drag=false,last=0;
    let rotation=0;

    const down=(e:PointerEvent)=>{
      drag=true;
      last=e.clientX;
      el.setPointerCapture(e.pointerId);
    };

    const move=(e:PointerEvent)=>{
      if(!drag)return;
      rotation+=(e.clientX-last)*.008;
      last=e.clientX;
    };

    const up=()=>{drag=false};

    el.addEventListener("pointerdown",down);
    el.addEventListener("pointermove",move);
    el.addEventListener("pointerup",up);
    el.addEventListener("pointercancel",up);
    el.addEventListener("lostpointercapture",up);

    let frame=0;

    function animate(){
      frame=requestAnimationFrame(animate);

      if(!drag && ["earth","galaxy","star"].includes(mode)){
        rotation+=.0015;
      }

      root.rotation.y=rotation;

      lamps.forEach((lamp,i)=>{
        const mat=lamp.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity=Math.sin(Date.now()*.004+i)>0?1.5:.05;
      });

      renderer.render(scene,camera);
    }

    animate();

    return ()=>{
      alive=false;
      cancelAnimationFrame(frame);
      observer.disconnect();

      el.removeEventListener("pointerdown",down);
      el.removeEventListener("pointermove",move);
      el.removeEventListener("pointerup",up);
      el.removeEventListener("pointercancel",up);
      el.removeEventListener("lostpointercapture",up);

      scene.traverse(obj=>{
        if(obj instanceof THREE.Mesh || obj instanceof THREE.Points){
          obj.geometry.dispose();

          const materials=Array.isArray(obj.material)?obj.material:[obj.material];

          materials.forEach(m=>{
            if(m instanceof THREE.MeshStandardMaterial)m.map?.dispose();
            m.dispose();
          });
        }
      });

      renderer.dispose();
      renderer.domElement.remove();
    };
  },[mode,zoom,stage]);

  return <div ref={ref} className="v4-scene"/>;
}
