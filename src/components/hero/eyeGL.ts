// A hero szeme WebGL-ben. A zoom nem CSS-nagyítás (az a kis raszterréteget húzza szét, ezért pixelesedett),
// hanem a GPU minden képkockán a natív, mipmapelt textúrából mintavételez. Két fotó lánca:
//   A: a teljes szem (3950 px), B: makró írisz (3780 px), pupillára igazítva, radiális maszkkal áttűnve.
// Ahol a natív felbontás elfogyna, a fotó finoman lágyul (mip-bias), és procedurális íriszrost-réteg ad részletet.
import * as THREE from "three";

export const EYE = {
  // pupilla középpont (a kép szélességéhez/magasságához mérve), pupilla- és íriszsugár a szélességhez mérve
  A: { aspect: 5250 / 3950, px: 0.5338, py: 0.4374, pr: 0.0706, ir: 0.171 },
  B: { aspect: 3375 / 3780, px: 0.5252, py: 0.4506, pr: 0.2087 },
};

export type Geo = {
  W: number;
  H: number;
  T: { x: number; y: number }; // a pupilla helye a képernyőn (CSS px)
  A: { x: number; y: number; w: number; h: number };
  B: { x: number; y: number; w: number; h: number };
  pupilR: number;
  irisR: number;
};

/** A szem elhelyezése: asztalon jobbra, nagyban; telefonon középen, a cím fölött. */
export function layout(W: number, H: number): Geo {
  const wide = W / H > 1.05;
  const a = EYE.A;
  let aw = wide ? Math.max(W * 1.2, (H / a.aspect) * 1.08) : Math.max(W, H / a.aspect) * 1.18;
  if (wide && W < 1100) aw = Math.max(aw, W * 1.45);
  const ah = aw * a.aspect;
  const want = wide ? { x: W * 0.62, y: H * 0.46 } : { x: W * 0.5, y: H * 0.34 };
  // a kép mindig takarja a képernyőt
  const ax = Math.min(0, Math.max(W - aw, want.x - a.px * aw));
  const ay = Math.min(0, Math.max(H - ah, want.y - a.py * ah));
  const T = { x: ax + a.px * aw, y: ay + a.py * ah };
  const pupilR = a.pr * aw;
  const b = EYE.B;
  const bw = pupilR / b.pr;
  const bh = bw * b.aspect;
  return {
    W,
    H,
    T,
    A: { x: ax, y: ay, w: aw, h: ah },
    B: { x: T.x - b.px * bw, y: T.y - b.py * bh, w: bw, h: bh },
    pupilR,
    irisR: a.ir * aw,
  };
}

const vert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA; uniform sampler2D uB;
uniform vec2 uRes;        // CSS px
uniform float uDpr;
uniform vec4 uRectA;      // x, y, w, h (CSS px, teljes képre)
uniform vec2 uCropA;      // a textúra a kép mely sávját tartalmazza (y0, y1)
uniform vec2 uTexA;       // textúra natív mérete
uniform vec4 uRectB;
uniform vec2 uTexB;
uniform vec2 uT;          // zoom középpont (pupilla)
uniform float uZoom;
uniform vec2 uPar;        // parallaxis eltolás
uniform float uFocus;     // életlenség (mip bias) az intróhoz
uniform float uMix;       // B megjelenése
uniform float uPupilR;
uniform float uIrisR;
uniform float uDark;
uniform float uExpo;
uniform float uTime;
uniform vec3 uGainB;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }

void main(){
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;           // képernyő, CSS px, fentről lefelé
  vec2 w = uT + (px - uT) / uZoom - uPar;               // „világ” koordináta a zoom előtt

  // A: teljes szem
  vec2 ua = (w - uRectA.xy) / uRectA.zw;
  ua.y = (ua.y - uCropA.x) / (uCropA.y - uCropA.x);
  float scaleA = (uRectA.z * uZoom * uDpr) / uTexA.x;   // >1 = nagyítás a natívhoz képest
  float d = length(w - uT);
  float dof = smoothstep(uIrisR * 1.0, uIrisR * 2.4, d) * clamp((uZoom - 1.0) * 1.2, 0.0, 1.8);
  float biasA = uFocus + max(0.0, log2(max(scaleA, 1e-3)) - 0.5) * 0.7 + dof;
  vec3 ca = texture2D(uA, vec2(ua.x, 1.0 - ua.y), biasA).rgb;

  // B: makró írisz, színben az A-hoz illesztve
  vec2 ub = (w - uRectB.xy) / uRectB.zw;
  float scaleB = (uRectB.z * uZoom * uDpr) / uTexB.x;
  float biasB = uFocus + max(0.0, log2(max(scaleB, 1e-3)) - 0.9) * 0.5;
  vec3 cb = texture2D(uB, vec2(ub.x, 1.0 - ub.y), biasB).rgb * uGainB;

  // maszk: B a pupillától kifelé nő, először csak az íriszen belül
  float edge = mix(uPupilR * 0.6, uIrisR * 1.02, smoothstep(0.0, 0.55, uMix)) + uIrisR * 4.0 * smoothstep(0.55, 1.0, uMix);
  float m = (1.0 - smoothstep(edge - uIrisR * 0.18, edge, d)) * step(0.001, uMix);
  vec3 col = mix(ca, cb, m);

  // procedurális íriszrostok a mély zoomhoz
  float ring = smoothstep(uPupilR * 0.98, uPupilR * 1.12, d) * (1.0 - smoothstep(uIrisR * 0.92, uIrisR * 1.02, d));
  float need = smoothstep(1.0, 2.2, mix(scaleA, scaleB, m));
  if (need * ring > 0.001) {
    float ang = atan(w.y - uT.y, w.x - uT.x);
    float rr = d / uPupilR;
    float fib = fbm(vec2(ang * 95.0, log(rr) * 9.0)) * 0.6 + fbm(vec2(ang * 260.0, log(rr) * 30.0)) * 0.4;
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col *= 1.0 + (fib - 0.5) * 0.7 * need * ring * smoothstep(0.03, 0.22, l);
  }

  // expozíció, vignetta, szemcse, sötétedés
  col *= uExpo;
  vec2 q = vUv - 0.5;
  col *= 1.0 - dot(q, q) * 0.55;
  col += (hash(px * 0.7 + fract(uTime) * 91.0) - 0.5) * 0.035;
  col = mix(col, vec3(0.047, 0.051, 0.059), uDark);
  gl_FragColor = vec4(col, 1.0);
}
`;

export type EyeState = { zoom: number; mix: number; focus: number; dark: number; expo: number; parX: number; parY: number };

export function createEyeGL(canvas: HTMLCanvasElement, geo: Geo) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const gl = renderer.getContext();
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  const big = maxTex >= 4096 && Math.min(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1) > 900;
  const srcA = big ? { url: "/img/eye-hd.jpg", w: 3950, h: 3675, crop: [0.1, 0.8] } : { url: "/img/eye-2k.jpg", w: 1536, h: 2042, crop: [0, 1] };
  const srcB = big ? { url: "/img/iris-macro.jpg", w: 3780, h: 3375 } : { url: "/img/iris-2k.jpg", w: 1890, h: 1688 };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  const uniforms = {
    uA: { value: null as THREE.Texture | null },
    uB: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2() },
    uDpr: { value: dpr },
    uRectA: { value: new THREE.Vector4() },
    uCropA: { value: new THREE.Vector2(srcA.crop[0], srcA.crop[1]) },
    uTexA: { value: new THREE.Vector2(srcA.w, srcA.h) },
    uRectB: { value: new THREE.Vector4() },
    uTexB: { value: new THREE.Vector2(srcB.w, srcB.h) },
    uT: { value: new THREE.Vector2() },
    uZoom: { value: 1 },
    uPar: { value: new THREE.Vector2() },
    uFocus: { value: 0 },
    uMix: { value: 0 },
    uPupilR: { value: 1 },
    uIrisR: { value: 1 },
    uDark: { value: 0 },
    uExpo: { value: 1 },
    uTime: { value: 0 },
    uGainB: { value: new THREE.Vector3(1.015, 1.052, 0.77) },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const cam = new THREE.Camera();

  const setGeo = (g: Geo) => {
    renderer.setSize(g.W, g.H, false);
    uniforms.uRes.value.set(g.W, g.H);
    uniforms.uRectA.value.set(g.A.x, g.A.y, g.A.w, g.A.h);
    uniforms.uRectB.value.set(g.B.x, g.B.y, g.B.w, g.B.h);
    uniforms.uT.value.set(g.T.x, g.T.y);
    uniforms.uPupilR.value = g.pupilR;
    uniforms.uIrisR.value = g.irisR;
  };
  setGeo(geo);

  const aniso = renderer.capabilities.getMaxAnisotropy();
  const load = (url: string) =>
    new Promise<THREE.Texture>((res, rej) =>
      new THREE.TextureLoader().load(
        url,
        (t) => {
          t.colorSpace = THREE.NoColorSpace;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.magFilter = THREE.LinearFilter;
          t.generateMipmaps = true;
          t.anisotropy = aniso;
          t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
          res(t);
        },
        undefined,
        rej,
      ),
    );

  const ready = Promise.all([load(srcA.url), load(srcB.url)]).then(([a, b]) => {
    uniforms.uA.value = a;
    uniforms.uB.value = b;
    renderer.initTexture(a);
    renderer.initTexture(b);
  });

  const set = (s: Partial<EyeState>) => {
    if (s.zoom !== undefined) uniforms.uZoom.value = s.zoom;
    if (s.mix !== undefined) uniforms.uMix.value = s.mix;
    if (s.focus !== undefined) uniforms.uFocus.value = s.focus;
    if (s.dark !== undefined) uniforms.uDark.value = s.dark;
    if (s.expo !== undefined) uniforms.uExpo.value = s.expo;
    if (s.parX !== undefined) uniforms.uPar.value.x = s.parX;
    if (s.parY !== undefined) uniforms.uPar.value.y = s.parY;
  };
  const render = (time: number) => {
    if (!uniforms.uA.value) return;
    uniforms.uTime.value = time;
    renderer.render(scene, cam);
  };
  const dispose = () => {
    uniforms.uA.value?.dispose();
    uniforms.uB.value?.dispose();
    mat.dispose();
    renderer.dispose();
  };
  return { ready, set, render, setGeo, dispose };
}
