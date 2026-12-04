import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import fontData from 'three/examples/fonts/helvetiker_bold.typeface.json';

const descriptions = {
  ribbon: 'Interactive three-dimensional laptop displaying colorful code',
  stack: 'Interactive three-dimensional stack of floating violet and gold modules',
  rings: 'Rotating extruded 3D lettering reading S R CHANTHURU',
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
      // A small open laptop: the hero message is literally a little code and a
      // new perspective, with a readable code editor on the screen.
      const laptop = new THREE.Group();
      sculpture.add(laptop);
      const laptopMesh = (geometry, material, position = [0, 0, 0]) => {
        const object = new THREE.Mesh(geometry, material);
        object.position.set(...position);
        laptop.add(object);
        return object;
      };
      const deck = laptopMesh(new RoundedBoxGeometry(3.45, .16, 2.05, 3, .07), lavender, [0, -.45, .15]);
      deck.rotation.x = -.08;
      laptopMesh(new THREE.BoxGeometry(3.15, .055, 1.72), new THREE.MeshPhysicalMaterial({ color: '#211642', metalness: .2, roughness: .3 }), [0, -.34, .16]);
      laptopMesh(new THREE.BoxGeometry(.62, .025, .45), new THREE.MeshPhysicalMaterial({ color: '#ff006e', metalness: .35, roughness: .22 }), [0, -.29, .83]);

      const screen = new THREE.Group();
      screen.position.set(0, .63, -.78);
      screen.rotation.x = -.12;
      laptop.add(screen);
      screen.add(new THREE.Mesh(new RoundedBoxGeometry(3.35, 2.18, .14, 3, .065), lavender));
      const display = new THREE.Mesh(new RoundedBoxGeometry(2.98, 1.78, .035, 2, .015), new THREE.MeshBasicMaterial({ color: '#10182d' }));
      display.position.z = .09;
      screen.add(display);
      const codeMaterial = new THREE.MeshBasicMaterial({ color: '#fb5607' });
      const mintMaterial = new THREE.MeshBasicMaterial({ color: '#ff006e' });
      const paleMaterial = new THREE.MeshBasicMaterial({ color: '#3a86ff' });
      const addCode = (width, height, x, y, material) => {
        const line = new THREE.Mesh(new THREE.BoxGeometry(width, height, .025), material);
        line.position.set(x, y, .12);
        screen.add(line);
      };
      addCode(.22, .055, -1.18, .62, codeMaterial); addCode(1.13, .055, -.73, .62, mintMaterial);
      addCode(.72, .055, -.84, .32, paleMaterial); addCode(.48, .055, .02, .32, codeMaterial);
      addCode(1.55, .055, -.43, .02, mintMaterial); addCode(.93, .055, -.73, -.28, codeMaterial);
      addCode(.55, .055, -.94, -.58, paleMaterial); addCode(1.02, .055, -.17, -.58, mintMaterial);
      addCode(.25, .055, -1.18, -.88, codeMaterial); addCode(1.15, .055, -.7, -.88, paleMaterial);
      for (let row = 0; row < 4; row++) for (let col = 0; col < 10; col++) {
        const key = laptopMesh(new THREE.BoxGeometry(.18, .035, .13), row % 2 ? peach : silver, [-.88 + col * .195, -.23, -.25 + row * .19]);
        key.rotation.x = -.08;
      }
      for (let i = 0; i < 3; i++) laptopMesh(new THREE.BoxGeometry(.34 + i * .1, .035, .13), silver, [-.7 + i * .6, -.23, .58]);
      laptopMesh(new THREE.BoxGeometry(.7, .025, .38), lavender, [0, -.22, .79]);
      laptop.rotation.set(.28, -.27, -.05);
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
      // Actual extruded letters only: no canvas plane, plate, or decoration.
      const font = new FontLoader().parse(fontData);
      const addNameLine = (label, width, y) => {
        const geometry = new TextGeometry(label, {
          font, size: 1, depth: .18, curveSegments: 8,
          bevelEnabled: true, bevelThickness: .025, bevelSize: .018, bevelSegments: 3,
        });
        geometry.computeBoundingBox();
        const scale = width / (geometry.boundingBox.max.x - geometry.boundingBox.min.x);
        geometry.scale(scale, scale, scale);
        geometry.center();
        mesh(geometry, [peach, lavender], [0, y, 0]);
      };
      addNameLine('S R', 1.75, .55);
      addNameLine('CHANTHURU', 3.7, -.48);
      sculpture.rotation.x = -.08;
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
            // Keep the code screen facing the visitor while gently changing perspective.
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

  return <div ref={host} className={`sculpture sculpture-${variant}${unavailable ? ' sculpture-unavailable' : ''}`} role="img" aria-label={descriptions[variant]}>{unavailable && (variant === 'ribbon' ? <div className="laptop-fallback" aria-hidden="true"><div className="laptop-fallback-screen"><i/><i/><i/><i/></div><div className="laptop-fallback-deck"/></div> : variant === 'rings' ? <div className="identity-fallback" aria-hidden="true"><strong>S R</strong><span>CHANTHURU</span></div> : <div className="sculpture-fallback" aria-hidden="true"><i/><i/></div>)}</div>;
}
