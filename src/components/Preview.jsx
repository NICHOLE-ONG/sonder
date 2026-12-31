import React, { useEffect, useRef, useState } from 'react';
import { emotions, galleryDescriptions } from '../analysis/emotion-model.js';
import { faces, defaultFace } from '../visuals/faces.js';
import { renderScene } from '../visuals/scenes.js';
import PixelDetails from './PixelDetails.jsx';
import Brand from './Brand.jsx';
import '../styles/preview.css';

function EmotionPreview({id, running}) {
  const face=useRef(null), scene=useRef(null), clock=useRef(0);
  useEffect(()=>{
    let frame, previous=0, lastDraw=0;
    const draw=now=>{
      if(!previous)previous=now;
      if(running)clock.current+=Math.min(.1,(now-previous)/1000);
      previous=now;
      if(now-lastDraw>=40){
        const definition=id==='default'?defaultFace:{...emotions[id],face:faces[id]};
        renderScene(face.current.getContext('2d'),800,560,clock.current,id,definition,false);
        if(scene.current) renderScene(scene.current.getContext('2d'),800,560,clock.current,id,definition,true);
        lastDraw=now;
      }
      frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(frame);
  },[id,running]);
  const name=id==='default'?defaultFace.name:emotions[id].name;
  return <section className="preview-card">
    <h2>{name}</h2>
    <p className="preview-description">{id==='default'?defaultFace.description:galleryDescriptions[id]}</p>
    <div className="preview-pair">
      <figure><canvas ref={face} width="800" height="560" aria-label={name+' face'} /><figcaption>Emotion face</figcaption></figure>
      {id!=='default' && <figure><canvas ref={scene} width="800" height="560" aria-label={name+' scene'} /><figcaption>Animated scene</figcaption></figure>}
    </div>
  </section>;
}

export default function Preview() {
  const [running,setRunning]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches);
  return <>
    <header className="header"><Brand /><a className="preview-link" href="./">Back to studio</a></header>
    <main className="preview-main">
      <div className="intro"><PixelDetails/><div className="overline"><i></i> SONDER COLLECTION</div><h1>Emotion gallery<span>.</span></h1><p>Explore all six pixel faces and their matching scenes.</p></div>
      <button className="secondary preview-toggle" onClick={()=>setRunning(v=>!v)}>{running?'Pause animations':'Resume animations'}</button>
      <div className="preview-grid">{['default',...Object.keys(emotions)].map(id=><EmotionPreview key={id} id={id} running={running}/>)}</div>
    </main>
  </>;
}
