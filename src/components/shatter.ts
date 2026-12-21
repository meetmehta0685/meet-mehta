/* Breaks a line of text into a thousand triangles and puts it back together.
   The triangles tile the text exactly, so the picture at rest is the text itself. Positions are worked out here and
   drawn in one instanced WebGL call. Nothing runs while the text is whole. */

/* across the name, left to right: the colours of the projects */
const HUES = ['#ffcf33', '#ff9d86', '#e58bb0', '#7fa2ff', '#9fd2ff', '#7fdcb0'];
const DEPTH = 900; // distance from the eye to the page, in pixels
const HOME = 0, LOOSE = 1, HEAL = 2, ORBIT = 3;
const TURN = 2.7; // seconds for the cloud to go once around
const STATIC = 11, MOVING = 7;

type Letter = { text: string; x: number; y: number };
export type Layout = { w: number; h: number; floor: number; font: string; size: number; letters: Letter[]; box: { x: number; y: number; w: number; h: number } };

type Shard = {
  hx: number; hy: number; x: number; y: number; z: number; vx: number; vy: number; vz: number;
  a: number; b: number; c: number; va: number; vb: number; vc: number;
  mode: number; from: number; until: number; heavy: boolean; rest: number;
  /* in orbit: how far out it goes, and how it is turned out there */
  ox: number; oy: number; oz: number; oa: number; ob: number; oc: number;
};

const VERT = `#version 300 es
layout(location=0) in vec2 home; layout(location=1) in vec4 ab; layout(location=2) in vec2 cc; layout(location=3) in vec3 hue;
layout(location=4) in vec3 off; layout(location=5) in vec3 rot; layout(location=6) in float heat;
uniform vec2 view; uniform vec2 eye; uniform vec4 box;
out vec2 uv; out vec3 tint; out float hot; out float lit; out vec2 at; out float homeX;
void main() {
  vec2 v = gl_VertexID == 0 ? ab.xy : gl_VertexID == 1 ? ab.zw : cc;
  vec3 s = sin(rot), c = cos(rot);
  mat3 X = mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x), Y = mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y), Z = mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.);
  mat3 R = Z * Y * X;
  vec3 p = vec3(home + off.xy, off.z) + R * vec3(v, 0.);
  float k = ${DEPTH}. / max(120., ${DEPTH}. - p.z);
  vec2 q = eye + (p.xy - eye) * k;
  vec3 n = R * vec3(0., 0., 1.);
  lit = abs(n.z) * .7 + .3 + pow(max(0., abs(dot(n, normalize(vec3(.45, -.6, .66))))), 24.) * heat * .9;
  uv = (home + v - box.xy) / box.zw; tint = hue; hot = heat; at = q; homeX = (home.x + v.x - box.x) / box.z;
  gl_Position = vec4(q.x / view.x * 2. - 1., 1. - q.y / view.y * 2., 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec3 tint; in float hot; in float lit; in vec2 at; in float homeX;
uniform sampler2D ink; uniform vec2 view; uniform float sweep;
out vec4 o;
void main() {
  float a = texture(ink, uv).a * smoothstep(view.y, view.y - 140., at.y);
  vec3 c = mix(vec3(.961, .965, .973), tint, hot);
  /* a band of colour runs through the name once it is whole again */
  float band = smoothstep(.2, 0., abs(homeX - sweep));
  c = mix(c, tint, band * (1. - hot));
  c = min(c * mix(1., lit, hot), 1.);
  o = vec4(c * a, a);
}`;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 5;
const wrap = (r: number) => r - Math.round(r / (Math.PI * 2)) * Math.PI * 2;

export class Shatter {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private fixed: WebGLBuffer;
  private moving: WebGLBuffer;
  private data = new Float32Array(0);
  private shards: Shard[] = [];
  private layout: Layout | null = null;
  private frame = 0;
  private last = 0;
  private clock = 0; // seconds of simulated time
  private sweep = -1;
  private start = 0; // when the cloud set off
  private owed = false; // the band of colour is due when everything is home

  /* `onLive(true)` when the canvas takes over from the page's own text, `false` when it hands it back */
  constructor(private canvas: HTMLCanvasElement, private onLive: (live: boolean) => void) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('no webgl2');
    this.gl = gl;
    const program = (this.program = gl.createProgram()!);
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
    gl.useProgram(program);
    for (const u of ['view', 'eye', 'box', 'sweep']) this.at[u] = gl.getUniformLocation(program, u);
    const bind = (buffer: WebGLBuffer, stride: number, parts: [number, number][]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      let o = 0;
      for (const [loc, n] of parts) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, o * 4);
        gl.vertexAttribDivisor(loc, 1);
        o += n;
      }
    };
    bind((this.fixed = gl.createBuffer()!), STATIC, [[0, 2], [1, 4], [2, 2], [3, 3]]);
    bind((this.moving = gl.createBuffer()!), MOVING, [[4, 3], [5, 3], [6, 1]]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  get broken() { return this.frame !== 0; }

  /* cut the text at its current size and place. A new size starts from whole text. */
  measure(l: Layout) {
    const gl = this.gl, dpr = Math.min(devicePixelRatio || 1, 2);
    this.layout = l;
    this.canvas.width = Math.round(l.w * dpr); this.canvas.height = Math.round(l.h * dpr);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    const page = document.createElement('canvas');
    page.width = Math.ceil(l.box.w * dpr); page.height = Math.ceil(l.box.h * dpr);
    const ctx = page.getContext('2d', { willReadFrequently: true })!;
    ctx.scale(dpr, dpr); ctx.font = l.font; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic';
    for (const t of l.letters) ctx.fillText(t.text, t.x - l.box.x, t.y - l.box.y);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    const px = ctx.getImageData(0, 0, page.width, page.height).data;
    const inked = (x0: number, y0: number, x1: number, y1: number) => {
      const step = 2;
      for (let y = Math.max(0, Math.floor(y0 * dpr)); y < Math.min(page.height, y1 * dpr); y += step)
        for (let x = Math.max(0, Math.floor(x0 * dpr)); x < Math.min(page.width, x1 * dpr); x += step) if (px[(y * page.width + x) * 4 + 3]! > 0) return true;
      return false;
    };

    /* a grid with every inner corner nudged, each cell cut along one diagonal */
    const cell = Math.max(5.5, l.size / 10), cols = Math.ceil(l.box.w / cell), rows = Math.ceil(l.box.h / cell);
    const cw = l.box.w / cols, ch = l.box.h / rows;
    const corners: [number, number][] = [];
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
      const edgeX = x === 0 || x === cols, edgeY = y === 0 || y === rows;
      corners.push([x * cw + (edgeX ? 0 : rnd(-0.36, 0.36) * cw), y * ch + (edgeY ? 0 : rnd(-0.36, 0.36) * ch)]);
    }
    const at = (x: number, y: number) => corners[y * (cols + 1) + x]!;
    const rgb = HUES.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
    const hue = (t: number) => {
      const p = clamp(t) * (rgb.length - 1), i = Math.min(rgb.length - 2, Math.floor(p)), lift = rnd(0.72, 1.12);
      return rgb[i]!.map((v, k) => Math.min(1, (v + (rgb[i + 1]![k]! - v) * (p - i)) * lift));
    };
    const fixed: number[] = [];
    this.shards = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const p = [at(x, y), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)] as const;
      const cuts = Math.random() < 0.5 ? [[p[0], p[1], p[2]], [p[0], p[2], p[3]]] : [[p[0], p[1], p[3]], [p[1], p[2], p[3]]];
      for (const t of cuts) {
        const xs = t.map((q) => q![0]), ys = t.map((q) => q![1]);
        if (!inked(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))) continue;
        const mx = (xs[0]! + xs[1]! + xs[2]!) / 3, my = (ys[0]! + ys[1]! + ys[2]!) / 3;
        fixed.push(mx + l.box.x, my + l.box.y, xs[0]! - mx, ys[0]! - my, xs[1]! - mx, ys[1]! - my, xs[2]! - mx, ys[2]! - my, ...hue(mx / l.box.w + rnd(-0.1, 0.1)));
        this.shards.push({ hx: mx + l.box.x, hy: my + l.box.y, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, c: 0, va: 0, vb: 0, vc: 0, mode: HOME, from: 0, until: 0, heavy: false, rest: 0, ox: 0, oy: 0, oz: 0, oa: 0, ob: 0, oc: 0 });
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fixed);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fixed), gl.STATIC_DRAW);
    this.data = new Float32Array(this.shards.length * MOVING);
    gl.uniform2f(this.at.view!, l.w, l.h);
    gl.uniform2f(this.at.eye!, l.box.x + l.box.w / 2, l.box.y + l.box.h / 2);
    gl.uniform4f(this.at.box!, l.box.x, l.box.y, l.box.w, l.box.h);
    if (this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; this.sweep = -1; this.owed = false; this.onLive(false); }
  }

  /* The name opens into a cloud with real depth and the cloud goes once around. From the side it is only pieces;
     as it comes back to the front they line up and it can be read again, and then the depth closes. A few strays
     fly wide, to give the space around it some scale. */
  burst() {
    const l = this.layout;
    if (!l) return;
    const w = l.box.w, cx = l.box.x + w / 2, cy = l.box.y + l.box.h / 2;
    for (const s of this.shards) {
      const dx = s.hx - cx, dy = s.hy - cy, stray = Math.random() < 0.13, far = stray ? rnd(0.2, 0.9) : rnd(0, 0.02), way = rnd(0, Math.PI * 2);
      s.mode = ORBIT;
      s.from = this.clock + (Math.hypot(dx, dy) / w) * 0.16;
      s.until = this.clock + TURN - 0.72 + ((dx / w) + 0.5) * 0.3 + rnd(0, 0.08);
      s.ox = dx * 0.1 + Math.cos(way) * far * w * 0.6; s.oy = dy * 0.3 - l.size * 0.1 + Math.sin(way) * far * w * 0.55;
      s.oz = rnd(-1, 1) * w * (stray ? 0.5 : 0.11);
      const roll = stray ? 3.1 : 0.55;
      s.oa = rnd(-roll, roll); s.ob = rnd(-roll, roll); s.oc = rnd(-roll, roll) * 0.6;
      s.vx = s.vy = s.vz = s.va = s.vb = s.vc = 0;
    }
    this.start = this.clock;
    this.owed = true;
    this.wake();
  }

  /* cracked from one point: the pieces drop onto the line, lie there, then climb back */
  drop(px: number, py: number) {
    const l = this.layout;
    if (!l) return;
    for (const s of this.shards) {
      const dx = s.hx + s.x - px, dy = s.hy + s.y - py, d = Math.hypot(dx, dy) || 1, near = Math.exp(-d / (l.size * 1.4)), power = Math.min(1, l.w / 1100) * 0.75 + 0.25;
      s.from = this.clock + d / 2400;
      s.until = this.clock + 1.55 + ((s.hx - l.box.x) / l.box.w) * 0.55 + rnd(0, 0.18);
      this.kick(s, ((dx / d) * (120 + 620 * near) + rnd(-190, 190)) * power, (dy / d) * 420 * near - rnd(120, 560), rnd(-60, 420) + 500 * near, 11);
      s.heavy = true; s.rest = Math.random() ** 2 * 16;
    }
    this.owed = true;
    this.wake();
  }

  /* the pointer passing through tears pieces off along its way */
  brush(px: number, py: number, vx: number, vy: number) {
    const l = this.layout;
    if (!l) return;
    const r = l.size * 0.5, speed = Math.min(1, Math.hypot(vx, vy) / 900);
    let hit = false;
    for (const s of this.shards) {
      const dx = s.hx + s.x - px, dy = s.hy + s.y - py, d = Math.hypot(dx, dy);
      if (d > r || (s.mode === LOOSE && s.heavy)) continue;
      const near = 1 - d / r, push = near * (60 + 300 * speed);
      hit = true;
      s.from = 0; s.heavy = false;
      s.until = this.clock + 0.22 + near * 0.35 + rnd(0, 0.25);
      this.kick(s, (dx / (d || 1)) * push + vx * 0.16 * near, (dy / (d || 1)) * push + vy * 0.16 * near, near * (160 + 420 * speed), 6 * near);
    }
    if (hit) this.wake();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.gl.deleteProgram(this.program); this.gl.deleteBuffer(this.fixed); this.gl.deleteBuffer(this.moving);
  }

  private kick(s: Shard, vx: number, vy: number, vz: number, spin: number) {
    if (s.mode === ORBIT) { s.a = wrap(s.a); s.b = wrap(s.b); s.c = wrap(s.c); }
    s.mode = LOOSE;
    s.vx += vx; s.vy += vy; s.vz += vz;
    s.va += rnd(-spin, spin); s.vb += rnd(-spin, spin); s.vc += rnd(-spin, spin) * 0.6;
  }

  private wake() {
    if (this.frame) return;
    this.last = 0;
    this.draw();
    this.onLive(true);
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = Math.min(0.033, this.last ? (now - this.last) / 1000 : 0.016);
    this.last = now;
    /* two small steps keep the springs steady at any frame rate */
    let busy = this.step(dt / 2);
    busy = this.step(dt / 2) || busy;
    if (!busy && this.owed) { this.owed = false; this.sweep = -0.25; }
    if (this.sweep > -1) { this.sweep += dt * 2.2; if (this.sweep > 1.3) this.sweep = -1; else busy = true; }
    this.draw();
    if (busy) this.frame = requestAnimationFrame(this.tick);
    else { this.frame = 0; this.onLive(false); }
  };

  private step(dt: number) {
    this.clock += dt;
    const { floor, box, w: wide } = this.layout!, cx = box.x + box.w / 2;
    const gone = clamp((this.clock - this.start) / TURN), spin = inOut(gone) * Math.PI * 2, cos = Math.cos(spin), sin = Math.sin(spin), lean = Math.sin(gone * Math.PI);
    let busy = false;
    for (const s of this.shards) {
      if (s.mode === HOME) continue;
      busy = true;
      if (this.clock < s.from) continue;
      if (s.mode === ORBIT) {
        const back = clamp((this.clock - s.until) / 0.72);
        if (back === 1) { s.mode = HOME; s.x = s.y = s.z = s.a = s.b = s.c = 0; continue; }
        const open = out(clamp((this.clock - s.from) / 0.75)) * (1 - inOut(back));
        const x = s.hx - cx + s.ox * open, y = s.oy * open, z = s.oz * open;
        s.x = x * cos + z * sin - (s.hx - cx); s.z = -x * sin + z * cos;
        /* the axis leans, so near pieces pass low and far ones high */
        s.y = y + s.z * 0.16 * lean;
        s.a = s.oa * open; s.b = s.ob * open + spin; s.c = s.oc * open;
        continue;
      }
      if (s.mode === LOOSE) {
        if (this.clock > s.until) { s.mode = HEAL; s.a = wrap(s.a); s.b = wrap(s.b); s.c = wrap(s.c); continue; }
        if (s.heavy) {
          const px = s.hx + s.x;
          if ((px < 6 && s.vx < 0) || (px > wide - 6 && s.vx > 0)) s.vx *= -0.5;
          s.vy += 2900 * dt; s.vz += (-26 * s.z - 6 * s.vz) * dt;
          const low = floor - 3 - s.rest - s.hy;
          if (s.y + s.vy * dt > low) {
            s.y = low; s.vy = s.vy > 220 ? -s.vy * rnd(0.18, 0.42) : 0;
            s.vx *= 0.62; s.va *= 0.5; s.vb *= 0.5; s.vc *= 0.5;
          }
        } else {
          /* thick air: a hard start, then a slow drift that turns as it goes */
          const drag = Math.exp(-3.1 * dt), turn = 0.55 * dt;
          const vx = s.vx * drag, vy = s.vy * drag;
          s.vx = vx - vy * turn; s.vy = vy + vx * turn; s.vz *= drag;
          s.va *= Math.exp(-0.9 * dt); s.vb *= Math.exp(-0.9 * dt);
        }
      } else {
        const k = 74, c = 12.4, bend = 3.4;
        const ax = -k * s.x - c * s.vx - bend * s.vy, ay = -k * s.y - c * s.vy + bend * s.vx;
        s.vx += ax * dt; s.vy += ay * dt; s.vz += (-k * s.z - c * s.vz) * dt;
        s.va += (-k * s.a - c * s.va) * dt; s.vb += (-k * s.b - c * s.vb) * dt; s.vc += (-k * s.c - c * s.vc) * dt;
        if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.z) < 0.25 && Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.vz) < 5 && Math.abs(s.a) + Math.abs(s.b) + Math.abs(s.c) < 0.02) {
          s.mode = HOME; s.x = s.y = s.z = s.vx = s.vy = s.vz = s.a = s.b = s.c = s.va = s.vb = s.vc = 0;
          continue;
        }
      }
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.a += s.va * dt; s.b += s.vb * dt; s.c += s.vc * dt;
    }
    return busy;
  }

  private draw() {
    const gl = this.gl, d = this.data;
    let i = 0;
    for (const s of this.shards) {
      d[i++] = s.x; d[i++] = s.y; d[i++] = s.z; d[i++] = s.a; d[i++] = s.b; d[i++] = s.c;
      d[i++] = 1 - Math.exp(-(Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.z)) / 60);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.moving);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    gl.uniform1f(this.at.sweep!, this.sweep);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, this.shards.length);
  }
}
