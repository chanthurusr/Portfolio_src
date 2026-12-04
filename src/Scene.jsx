import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
export default function Scene({ paused }) {
 const host=useRef(null), pause=useRef(paused); const [failed,setFailed]=useState(false);
 useEffect(()=>{pause.current=paused},[paused]);
 useEffect(()=>{
  const container=host.current; let renderer;
  try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})} catch {setFailed(true);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)); container.appendChild(renderer.domElement);
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(40,1,.1,100); camera.position.z=8;
  const group=new THREE.Group(); scene.add(group);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.32,1),new THREE.MeshPhysicalMaterial({color:'#173c48',metalness:.85,roughness:.23,flatShading:true,clearcoat:1}));group.add(core);
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(core.geometry),new THREE.LineBasicMaterial({color:'#7aebcf',transparent:true,opacity:.65})));
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.95+i*.2,.012,8,160),new THREE.MeshBasicMaterial({color:i===1?'#8293ed':'#5bf0c5',transparent:true,opacity:.6}));ring.rotation.set(.6+i*.6,i*.8,.3);group.add(ring)}
  const satellite=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,0),new THREE.MeshBasicMaterial({color:'#b6ffe7'}));satellite.position.set(2,.5,.4);group.add(satellite);
  const points=new Float32Array(720);for(let i=0;i<points.length;i++)points[i]=(Math.random()-.5)*11;
  scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(points,3)),new THREE.PointsMaterial({color:'#8eacc6',size:.018,transparent:true,opacity:.65})),new THREE.AmbientLight('#a9c9ff',1.8));
  const light=new THREE.PointLight('#6fffd6',70);light.position.set(3,3,4);scene.add(light);const purple=new THREE.PointLight('#7e78ff',55);purple.position.set(-3,-2,2);scene.add(purple);
  const pointer={x:0,y:0};const move=e=>{const r=container.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width-.5;pointer.y=(e.clientY-r.top)/r.height-.5};const reset=()=>{pointer.x=pointer.y=0};container.addEventListener('pointermove',move);container.addEventListener('pointerleave',reset);
  const resize=new ResizeObserver(()=>{const{width,height}=container.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix()});resize.observe(container);
  let visible=true;const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});observer.observe(container);
  let frame,last=0;const render=time=>{frame=requestAnimationFrame(render);const dt=Math.min((time-last)/1000,.04);last=time;if(!visible||document.hidden)return;if(!pause.current){group.rotation.y+=dt*.16;group.rotation.x+=dt*.06;camera.position.x+=(pointer.x*.8-camera.position.x)*.04;camera.position.y+=(-pointer.y*.8-camera.position.y)*.04}camera.lookAt(0,0,0);renderer.render(scene,camera)};frame=requestAnimationFrame(render);
  return()=>{cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();container.removeEventListener('pointermove',move);container.removeEventListener('pointerleave',reset);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.domElement.remove()};
 },[]);
 return <div className="scene" ref={host} role="img" aria-label="Interactive crystalline core with rotating orbital rings">{failed&&<div className="fallback-orb">✧</div>}</div>
}
