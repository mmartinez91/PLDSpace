import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { benchCamera } from '../utils/benchCamera';

export default function BenchViewport({time,view,onFailure}) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const previous = useRef(null);
  const [revision,refresh] = useState(0);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(()=>{
    const node=canvas.current;
    const context=node.getContext('webgl2',{antialias:true}) || node.getContext('webgl2');
    if(!context) {
      onFailure(true);
      return;
    }
    let disposed=false;
    const lost=()=>onFailure(true);
    node.addEventListener('webglcontextlost',lost);
    const observer=new ResizeObserver(()=>refresh(n=>n+1));
    observer.observe(node);
    import('./teruelScene').then(({createTeruel})=>{
      if(disposed) return;
      scene.current=createTeruel(node,context);
      refresh(n=>n+1);
    }).catch(()=>{if(!disposed) lost();});
    return ()=>{
      disposed=true;
      node.removeEventListener('webglcontextlost',lost);
      observer.disconnect();
      scene.current?.dispose();
      scene.current=null;
    };
  },[onFailure]);
  const {name}=benchCamera(time,view,1,reduced);
  useLayoutEffect(()=>{
    scene.current?.draw(time,view,reduced);
    if(!reduced && previous.current && previous.current!==name){
      canvas.current.animate([{filter:'brightness(.52)'},{filter:'brightness(1)'}],{duration:270});
    }
    previous.current=name;
  },[time,view,reduced,revision,name]);
  return <div className="bench-viewport">
    <canvas ref={canvas} aria-label="Banco de ensayos de Teruel en 3D"/>
    <span>{sceneLabel(view,name)}</span>
  </div>;
}

function sceneLabel(view,name) {
  return view==='Cine' ? 'CINE · '+name : name;
}
