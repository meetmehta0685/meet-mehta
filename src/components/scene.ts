import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Project } from '@/data/site';

/* The 3D stage. Each project is a stack of plates on four steel posts. Nothing here holds meaning on its
   own: the page text and buttons say the same things, so the canvas is hidden from assistive tech. */

export type Phase = 'idle' | 'broken' | 'recovered';
export type Scene = {
  /* position 0 is the first project; below 0 it waits under the frame. */
  setView(position: number): void;
  setFault(project: number, layer: string | null, phase: Phase): void;
  turn(dx: number): void;
  release(): void;
  resize(): void;
  setActive(on: boolean): void;
  dispose(): void;
};

const W = 6.2, D = 3.88, H = 0.13, GAP = 1.3, YAW = 0.66, FOV = 24;
const INK = '#14181a', RED = '#ff5a36';

function roundedRect(w: number, d: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r)
    .lineTo(x + w, y + d - r).quadraticCurveTo(x + w, y + d, x + w - r, y + d)
    .lineTo(x + r, y + d).quadraticCurveTo(x, y + d, x, y + d - r)
    .lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* Critically damped follow: quick, no bounce, safe to interrupt. */
const follow = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

export function createScene(canvas: HTMLCanvasElement, projects: Project[], opts: { reduced: boolean; font: string; single: boolean }): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight('#ffffff', 3.2);
  key.position.set(-5, 13, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 1, far: 34 });
  key.shadow.radius = 7;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  scene.add(key, key.target);

  /* shared geometry */
  const plateGeo = new THREE.ExtrudeGeometry(roundedRect(W, D, 0.17), { depth: H, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 10 });
  plateGeo.rotateX(-Math.PI / 2);
  const faceGeo = new THREE.ShapeGeometry(roundedRect(W, D, 0.17), 10);
  const uv = faceGeo.attributes.uv!, pos = faceGeo.attributes.position!;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / D + 0.5);
  faceGeo.rotateX(-Math.PI / 2);
  const postGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 16);
  const pulseGeo = new THREE.CapsuleGeometry(0.075, 0.2, 4, 12);
  const steel = new THREE.MeshStandardMaterial({ color: '#c9ced1', metalness: 0.9, roughness: 0.28 });
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const stopMat = new THREE.MeshBasicMaterial({ color: RED, toneMapped: false });
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [steel, pulseMat, stopMat];

  function texture(draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    const el = document.createElement('canvas');
    el.width = 1240; el.height = 776;
    draw(el.getContext('2d')!, el.width, el.height);
    const t = new THREE.CanvasTexture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(t);
    return t;
  }
  /* Labels run along the front edge, the strip that stays visible under the plate above. */
  const label = (name: string, role: string, colour = '#ffffff') => texture((c, _w, h) => {
    c.textBaseline = 'alphabetic';
    c.fillStyle = colour;
    c.font = `800 92px ${opts.font}`;
    c.fillText(name, 118, h - 50);
    const x = 118 + c.measureText(name).width + 34;
    c.font = `500 44px ${opts.font}`;
    c.globalAlpha = 0.78;
    c.fillText(role, x, h - 52);
  });
  const faceOf = (lines: string[]) => texture((c, w, h) => {
    c.fillStyle = '#eef1f2'; c.fillRect(0, 0, w, h);
    c.fillStyle = INK;
    lines.forEach((l, i) => {
      c.font = i ? '500 50px ui-monospace, Menlo, monospace' : `800 78px ${opts.font}`;
      c.fillText(l, 64, 140 + i * 96);
    });
  });

  type Plate = { id: string; root: THREE.Group; face: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; body: THREE.MeshPhysicalMaterial; spare?: Plate; x: number; drop: number; tilt: number };
  function makePlate(id: string, map: THREE.Texture, transparent: boolean): Plate {
    const body = new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.42, metalness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.35, emissive: RED, emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(plateGeo, body);
    mesh.castShadow = mesh.receiveShadow = true;
    const faceMat = new THREE.MeshBasicMaterial({ map, transparent, toneMapped: false });
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.y = H + 0.032;
    materials.push(body, faceMat);
    const root = new THREE.Group();
    root.add(mesh, face);
    return { id, root, face, body, x: 0, drop: 0, tilt: 0 };
  }

  const loader = new THREE.TextureLoader();
  const stacks = projects.map((p) => {
    const group = new THREE.Group();
    const plates = p.layers.map((l, i) => {
      let plate: Plate;
      if (i === 0) {
        const map = p.shot ? loader.load(p.shot.src, wake) : faceOf(p.face ?? [p.name]);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        if (p.shot) textures.push(map);
        plate = makePlate(l.id, map, false);
      } else plate = makePlate(l.id, label(l.name, l.role), true);
      group.add(plate.root);
      if (l.fault) {
        plate.spare = makePlate(`${l.id}-spare`, label(l.fault.spare, ''), true);
        plate.spare.x = 1;
        plate.spare.root.visible = false;
        group.add(plate.spare.root);
      }
      return plate;
    });
    const posts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => {
      const m = new THREE.Mesh(postGeo, steel);
      m.position.set(x! * (W / 2 - 0.24), 0, z! * (D / 2 - 0.24));
      m.castShadow = true;
      group.add(m);
      return m;
    });
    const pulses = opts.reduced ? [] : posts.flatMap((post, i) => [0, 0.5].map((o) => {
      const m = new THREE.Mesh(pulseGeo, pulseMat);
      m.position.copy(post.position);
      group.add(m);
      return { m, at: o + i * 0.17, dir: i % 2 ? 1 : -1 };
    }));
    scene.add(group);
    return { group, plates, posts, pulses, layer: null as string | null, phase: 'idle' as Phase, spread: 0.1 };
  });

  const view = { position: opts.single ? 0 : -1 };
  const now = { position: view.position, yaw: 0, yawTo: 0 };
  let width = 1, height = 1, raf = 0, last = 0, active = true;

  function wake() { if (active && !raf) { last = 0; raf = requestAnimationFrame(frame); } }

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    width = r.width; height = r.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 900 ? 1.75 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    wake();
  }

  function place() {
    const narrow = width < 900;
    const a = width / height;
    const tall = opts.single ? Math.max(7.2 / 0.88, 7.6 / (0.94 * a)) : narrow ? Math.max(7.2 / 0.46, 7.6 / (0.94 * a)) : Math.max(7.2 / 0.76, 7.6 / (0.5 * a));
    const dist = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const el = 0.56;
    camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist);
    camera.lookAt(0, 0, 0);
    const cx = opts.single || narrow ? 0.5 : 0.735;
    const cy = opts.single ? 0.5 : narrow ? 0.275 : 0.5;
    camera.setViewOffset(width, height, (0.5 - cx) * width, (0.5 - cy) * height, width, height);
  }

  function frame(t: number) {
    raf = 0;
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
    last = t;
    const snap = opts.reduced;
    const to = (v: number, g: number, rate: number) => (snap ? g : follow(v, g, rate, dt));
    now.position = to(now.position, view.position, 9);
    now.yaw = to(now.yaw, now.yawTo, 8);

    stacks.forEach((s, i) => {
      const away = now.position - i;
      s.group.visible = Math.abs(away) < 0.98;
      if (!s.group.visible) return;
      s.group.position.y = away * 15;
      s.group.rotation.y = YAW + now.yaw + away * 0.5;
      /* plates close up while a stack travels and separate once it arrives */
      s.spread = to(s.spread, Math.max(0.16, 1 - Math.abs(away) * 2.2), 5);
      const n = s.plates.length, gap = GAP * s.spread, top = ((n - 1) / 2) * gap;
      const stop = s.phase === 'broken' ? s.plates.findIndex((p) => p.id === s.layer) : -1;

      s.plates.forEach((p, k) => {
        const hit = p.id === s.layer ? s.phase : 'idle';
        const y = top - k * gap;
        p.x = to(p.x, hit === 'idle' ? 0 : 1, hit === 'idle' ? 5 : 7);
        p.drop = to(p.drop, hit === 'recovered' ? 1 : 0, 3.2);
        p.tilt = to(p.tilt, hit === 'idle' ? 0 : 1, 6);
        p.root.position.set(-p.x * 1.15, y - p.x * 0.18 - p.drop * 13, p.x * 1.5);
        p.root.rotation.set(p.tilt * 0.1 + p.drop * 0.7, 0, p.tilt * 0.13 + p.drop * 0.5);
        p.root.visible = p.drop < 0.97;
        /* white words on red are hard to read, so a broken plate prints in ink */
        if (p !== s.plates[0]) p.face.material.color.set(hit === 'idle' ? '#ffffff' : INK);
        p.body.emissiveIntensity = to(p.body.emissiveIntensity, hit === 'idle' ? 0 : 0.9, 10);
        if (p.spare) {
          const q = p.spare;
          q.x = to(q.x, hit === 'recovered' ? 0 : 1, hit === 'recovered' ? 5 : 8);
          q.root.visible = q.x < 0.985;
          q.root.position.set(q.x * 13, y, -q.x * 9);
        }
      });
      const len = (n - 1) * gap + 0.9;
      for (const p of s.posts) p.scale.y = len;
      for (const p of s.pulses) {
        p.at = (p.at + dt * 0.24) % 1;
        const y = (p.at - 0.5) * len * p.dir;
        const wall = stop < 0 ? 0 : top - stop * gap;
        /* a pulse cannot pass a broken plate: those beyond it wait at the gap */
        const blocked = stop >= 0 && (p.dir > 0 ? y > wall - 0.3 : y < wall + 0.3);
        p.m.position.y = blocked ? wall - p.dir * 0.3 : y;
        p.m.material = blocked ? stopMat : pulseMat;
      }
    });
    place();
    renderer.render(scene, camera);
    if (active && !snap) raf = requestAnimationFrame(frame);
  }

  resize();
  return {
    setView(position) { view.position = position; wake(); },
    setFault(i, layer, phase) { const s = stacks[i]; if (s) { s.layer = layer; s.phase = phase; wake(); } },
    turn(dx) { now.yawTo = THREE.MathUtils.clamp(now.yawTo + dx * 0.005, -0.55, 0.6); wake(); },
    release() { now.yawTo = 0; wake(); },
    resize,
    setActive(on) { active = on; if (on) wake(); else { cancelAnimationFrame(raf); raf = 0; } },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      for (const g of [plateGeo, faceGeo, postGeo, pulseGeo]) g.dispose();
      for (const t of textures) t.dispose();
      for (const m of materials) m.dispose();
      scene.environment?.dispose();
      room.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
