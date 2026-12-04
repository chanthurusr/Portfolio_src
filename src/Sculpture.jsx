import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const descriptions = {
  ribbon: 'Interactive three-dimensional S R Chanthuru identity mark',
  stack: 'Interactive three-dimensional stack of floating violet and gold modules',
  rings: 'Interactive interlocking gold and violet rings',
};

function disposeObjects(root) {
  const geometries = new Set();
  const materials = new Set();
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

export default function Sculpture({ variant = 'ribbon', paused, theme = 'dark' }) {
  const host = useRef(null);
  const pausedRef = useRef(paused);
  const themeRef = useRef(theme);
  const appearanceRef = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    themeRef.current = theme;
    appearanceRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const container = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 40);
    camera.position.z = 8;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, .04);
    scene.environment = environment.texture;
    disposeObjects(room);
    pmrem.dispose();

    const group = new THREE.Group();
    const sculpture = new THREE.Group();
    group.add(sculpture);
    scene.add(group);
    const lavender = new THREE.MeshPhysicalMaterial({ color: '#8338ec', metalness: .48, roughness: .19, clearcoat: 1 });
    const peach = new THREE.MeshPhysicalMaterial({ color: '#ffbe0b', metalness: .38, roughness: .22, clearcoat: 1 });
    const silver = new THREE.MeshPhysicalMaterial({ color: '#3a86ff', metalness: .7, roughness: .16 });
    const pieces = [];
    const mesh = (geometry, material, position = [0, 0, 0]) => {
      const object = new THREE.Mesh(geometry, material);
      object.position.set(...position);
      sculpture.add(object);
      return object;
    };

    if (variant === 'ribbon') {
      // Keep the hero sculpture intentionally minimal: only the personal mark.
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 620;
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = '700 300px Arial, sans-serif';
      context.fillStyle = '#ffbe0b';
      context.fillText('S R', canvas.width / 2, 220);
      context.font = '700 108px Arial, sans-serif';
      context.fillStyle = '#ffffff';
      context.fillText('CHANTHURU', canvas.width / 2, 440);
      const identityTexture = new THREE.CanvasTexture(canvas);
      identityTexture.colorSpace = THREE.SRGBColorSpace;
      const identityMaterial = new THREE.MeshBasicMaterial({ map: identityTexture, transparent: true, side: THREE.DoubleSide });
      mesh(new THREE.PlaneGeometry(3.9, 2.02), identityMaterial, [0, 0, .1]);
    } else if (variant === 'stack') {
      for (let i = 0; i < 5; i++) {
        const tile = mesh(new THREE.BoxGeometry(1.7, .22, 1.3), i % 2 ? peach : lavender, [0, (i - 2) * .48, 0]);
        const outline = new THREE.LineSegments(new THREE.EdgesGeometry(tile.geometry), new THREE.LineBasicMaterial({ color: '#f2dcff', transparent: true, opacity: .4 }));
        tile.add(outline);
        tile.rotation.y = i * .21;
        pieces.push(tile);
      }
      sculpture.rotation.set(.35, -.5, -.25);
    } else {
      // The final sculpture is a clean rotating SRC identity mark instead of
      // the old rings and floating dot.
      const badge = mesh(new RoundedBoxGeometry(3.45, .16, 1.95, 5, .12), lavender, [0, 0, -.08]);
      badge.rotation.x = -.12;
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 512;
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.font = '700 260px Arial, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#ffbe0b';
      context.fillText('SRC', canvas.width / 2, canvas.height / 2 + 12);
      const textTexture = new THREE.CanvasTexture(canvas);
      textTexture.colorSpace = THREE.SRGBColorSpace;
      const textMaterial = new THREE.MeshBasicMaterial({ map: textTexture, transparent: true, side: THREE.DoubleSide });
      const text = mesh(new THREE.PlaneGeometry(2.95, 1.48), textMaterial, [0, 0, .12]);
      text.rotation.x = -.12;
      sculpture.rotation.z = -.2;
    }

    const ambient = new THREE.AmbientLight('#ffffff', 1.5);
    scene.add(ambient);
    const key = new THREE.DirectionalLight('#ffffff', 4);
    key.position.set(3, 4, 5);
    scene.add(key);
    const fill = new THREE.PointLight('#a38aff', 20);
    fill.position.set(-3, -1, 3);
    scene.add(fill);
    const pointer = { x: 0, y: 0, dragging: false, lastX: 0, lastY: 0 };
    let visible = false, dirty = true, frame, last = 0, elapsed = 0;
    appearanceRef.current = mode => {
      const light = mode === 'light';
      renderer.toneMappingExposure = light ? 1.1 : 1.25;
      ambient.intensity = light ? 1.9 : 1.3;
      fill.intensity = light ? 12 : 22;
      key.intensity = light ? 3.5 : 4;
      dirty = true;
    };
    appearanceRef.current(themeRef.current);
    const move = event => {
      if (pausedRef.current) return;
      const rect = container.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width - .5;
      pointer.y = (event.clientY - rect.top) / rect.height - .5;
      if (pointer.dragging) {
        group.rotation.y += (event.clientX - pointer.lastX) * .006;
        group.rotation.x += (event.clientY - pointer.lastY) * .006;
        if (variant === 'ribbon') {
          group.rotation.y = THREE.MathUtils.clamp(group.rotation.y, -1, 1);
          group.rotation.x = THREE.MathUtils.clamp(group.rotation.x, -.4, .4);
        }
        pointer.lastX = event.clientX;
        pointer.lastY = event.clientY;
      }
      dirty = true;
    };
    const down = event => {
      if (pausedRef.current) return;
      pointer.dragging = true;
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      container.setPointerCapture(event.pointerId);
    };
    const up = () => { pointer.dragging = false; };
    const leave = () => { pointer.x = pointer.y = 0; };
    const lost = event => { event.preventDefault(); setUnavailable(true); };
    container.addEventListener('pointermove', move);
    container.addEventListener('pointerdown', down);
    container.addEventListener('pointerup', up);
    container.addEventListener('pointercancel', up);
    container.addEventListener('pointerleave', leave);
    renderer.domElement.addEventListener('webglcontextlost', lost);
    const resize = new ResizeObserver(() => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.position.z = Math.max(7.5, 5.3 / camera.aspect);
      camera.updateProjectionMatrix();
      dirty = true;
    });
    resize.observe(container);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; dirty = true; });
    observer.observe(container);
    const render = time => {
      frame = requestAnimationFrame(render);
      const dt = Math.min((time - last) / 1000, .04);
      last = time;
      if (!visible || document.hidden) return;
      if (!pausedRef.current) {
        elapsed += dt;
        if (!pointer.dragging) {
          if (variant === 'ribbon') {
            // Keep the identity mark facing the visitor while gently changing perspective.
            group.rotation.y += (Math.sin(elapsed * .35) * .18 - group.rotation.y) * dt * 1.5;
            group.rotation.x += (0 - group.rotation.x) * dt;
          } else group.rotation.y += dt * .13;
        }
        sculpture.position.y = Math.sin(elapsed * .65) * .11;
        pieces.forEach((piece, i) => { piece.rotation.y = i * .21 + Math.sin(elapsed * .5 + i * .3) * .16; });
        camera.position.x += (pointer.x * .6 - camera.position.x) * .04;
        camera.position.y += (-pointer.y * .6 - camera.position.y) * .04;
        dirty = true;
      }
      if (dirty) { camera.lookAt(0, 0, 0); renderer.render(scene, camera); dirty = false; }
    };
    frame = requestAnimationFrame(render);
    return () => {
      appearanceRef.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect(); observer.disconnect();
      container.removeEventListener('pointermove', move);
      container.removeEventListener('pointerdown', down);
      container.removeEventListener('pointerup', up);
      container.removeEventListener('pointercancel', up);
      container.removeEventListener('pointerleave', leave);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      disposeObjects(scene);
      lavender.dispose(); peach.dispose(); silver.dispose();
      environment.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [variant]);

  return <div ref={host} className={`sculpture sculpture-${variant}${unavailable ? ' sculpture-unavailable' : ''}`} role="img" aria-label={descriptions[variant]}>{unavailable && (variant === 'ribbon' ? <div className="identity-fallback" aria-hidden="true"><strong>S R</strong><span>CHANTHURU</span></div> : <div className="sculpture-fallback" aria-hidden="true"><i/><i/></div>)}</div>;
}
