import{A as sn,C as uo,D as un,E as cn,F as dn,G as fn,H as hn,I as pn,M as mn,N as vn,O as it,P as wn,Q as gn,R as Ht,S as xn,U as yn,W as bn,X as En,Y as Tn,b as $o,d as Qo,e as Xo,f as Zo,g as Jo,h as en,i as tn,k as on,l as nn,m as Et,n as re,o as Tt,p as io,q as w,r as Ve,s as an,t as ro,u as rn,v as I,w as Rt,x as lo,y as so,z as ln}from"./chunk-OHJUA5VL.js";import"./chunk-WOT6VMZA.js";var xe=-.42,Zn=80*3.2/734/2,Jn=.2,Rn=.3,ea=`
varying vec2 vUv; varying vec3 vWorld; varying vec3 vN; varying vec3 vLocal;
uniform float uBelow;
#ifdef USE_INSTANCING
attribute vec4 aHome;   // where a block sits in the whole cube, and how far it has left it (0 to 1)
#endif
void main(){
  vUv = uv; vLocal = position; mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = M * instanceMatrix; vLocal = mix(aHome.xyz + position / 3.0, position, aHome.w);
  #endif
  vec4 w = M * vec4(position, 1.0);
  vWorld = w.xyz; vN = normalize(mat3(M) * normal);
  // The walls are drawn a second time for the floor's mirror, upside down below the floor and lit as the wall above is.
  // What the mirror shows then carries on past the foot of the wall, so blurring it there mixes wall with wall.
  if (uBelow > .5) w.y = -w.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,ta=`
precision highp float;
varying vec2 vUv; varying vec3 vWorld; varying vec3 vN; varying vec3 vLocal;
uniform sampler2D tKey, tFill, tTeal, tAO, tRefl, tDetail;
uniform float sKey, sFill, sTeal, uTexSize;
uniform float uKey, uFill, uTeal, uReveal, uWave, uWaveAmp, uPointerAmp, uGlow, uReflAmp, uClip, uExposure, uTime;
uniform float uEnv, uHaze, uSweep, uSweepAmp, uCubeRot, uCubeShadow, uLetter, uSunE, uBlur, uAniso, uGd, uPaneH, uSideAmt, uCubeKey;
uniform vec3 uKeyTint, uFillTint, cKey, cFill, cTeal, uCube, uPointer, uEye, uSun, uAlbedo, uEmit, uGc, uGu, uGv;
uniform vec4 uPanes, uBackAt, uPane3, uWire;   // uPane3: a third pane, [from, to, strength]   uWire: Developer Mode's wireframe, [how far across, its left edge, its width, its line]
uniform vec3 uSweepTint, uNightTint;
uniform float uGloss, uNight, uRun, uOpen, uLag, uQuiet;   // uQuiet: how much of the light the wall behind the page's text keeps   // uOpen: how far the blind in front of the window is up, along the window's own height
uniform vec4 uGrade;   // how strongly the walls take the light, how thick the lit air is, the polish of the stone, how much of the wide pane the wall takes
uniform float uBack;
uniform vec2 uRes, uReflRes;
uniform int uKind;   // 0 walls, 1 the plinth's top, 2 ceramic, 3 cube, 4 the plinth's sides and the lower floor
const float WALL_Z = -2.4;   // where the pier stands (build.py, WZ)
const vec2 PLINTH = vec2(-2.62, 1.92);   // the plinth's left side and front along the sculpture's own axes (build.py, PL and PF)
uniform int uTaps;
uniform int uDbg;    // diagnostic views (?debug): 1 normals 2 window light 3 room light 4 openness 5 texel grid 6 mirror only 7 mirror, unblurred

const float ROT = ${xe.toFixed(4)}; const float HALF = ${Zn.toFixed(5)}; const float S = ${(3.2/734).toFixed(7)};
const vec3 RIM = vec3(3.3, 2.6, -1.3);   // the cool light behind the sculpture, to the right (build.py)
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec3 turn(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }   // into the frame of something turned by a
float dec(sampler2D t){ float v = texture2D(t, vUv).r; return v * v; }                                                // the maps are stored as square roots

// gloss: how much of a light a surface of roughness a*a sends toward the eye
float ggx(float nh, float a){ float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.14159265 * d * d); }
float smith(float nl, float nv, float a){ float k = a * .5; return .25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); }

// What a glossy surface sees of this room: the dark floor, dim walls, the wall the window lights, the window itself,
// a cool light to the right. A few soft shapes, so the glaze can blur them by widening their edges.
vec3 room(vec3 R, float soft){
  vec3 c = mix(vec3(.004, .005, .007), vec3(.024, .027, .034), smoothstep(-.35, .55, R.y)) * uFill;
  c += vec3(.075, .07, .064) * uKey * smoothstep(.15, .95, -R.z) * smoothstep(-.25, .2, R.y) * (1.0 - smoothstep(.5, .95, R.y));
  float f = dot(R, uSun);
  if (f > .05) {
    vec2 w = vec2(dot(R, uGu), dot(R, uGv)) / f * uGd; float e = (.05 + soft * .5) * uGd;
    float panes = (smoothstep(uPanes.x - e, uPanes.x + e, w.x) - smoothstep(uPanes.y - e, uPanes.y + e, w.x)) * uSideAmt
                + (smoothstep(uPanes.z - e, uPanes.z + e, w.x) - smoothstep(uPanes.w - e, uPanes.w + e, w.x));
    c += vec3(1.0, .94, .86) * panes * (1.0 - smoothstep(uPaneH - e, uPaneH + e, abs(w.y))) * uKey * 2.4 / (1.0 + soft * 3.0);
  }
  vec2 az = normalize(R.xz + 1e-5);
  c += vec3(.56, .72, 1.0) * smoothstep(.86 - soft * .3, .99, dot(az, vec2(.93, -.37))) * smoothstep(-.25, .1, R.y) * (1.0 - smoothstep(.5, .9, R.y)) * .5 * uFill;
  return c;
}

// How far along its strand a point of a letter is, 0 to 1. The P runs up its stem, over the arch, round the bowl and back;
// the D is one loop. Light can then travel along the strands, the way the eye follows the weave.
float strand(){
  vec3 u = turn(vWorld, ROT); float x = u.x / S + 382.5, y = 734.0 - u.y / S;
  if (uLetter < .5) return atan(y - 267.0, x - 280.0) / 6.2831853 + .5;
  float s;
  if (y > 366.0 && x < 276.0) s = 734.0 - y;
  else if (x <= 330.0 && y <= 366.0) s = 368.0 + 113.0 * atan(366.0 - y, 330.0 - x);
  else if (x > 565.0) s = 780.5 + 147.0 * atan(x - 565.0, 400.0 - y);
  else if (y < 366.0) s = 545.5 + (x - 330.0);
  else s = 1242.3 + (565.0 - x);
  return s / 1525.0;
}

// The cube's shadow on the floor, worked out here so it follows the cube when it turns.
float sdBox(vec3 p){ vec3 q = abs(p) - vec3(HALF); return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float cubeShade(vec3 p){
  vec3 ro = turn(p - uCube, uCubeRot), rd = turn(uSun, uCubeRot);
  float res = 1.0, t = .012;
  for (int i = 0; i < 16; i++) { float h = sdBox(ro + rd * t); res = min(res, 22.0 * h / t); t += clamp(h, .012, .16); if (res < .004 || t > 1.6) break; }
  return clamp(res, 0.0, 1.0);
}

// The lit air in front of the window: how much of the eye's ray passes through the light of one pane.
float through(float U0, float dU, float V0, float dV, float T, float a0, float a1){
  float iu = 1.0 / (abs(dU) > 1e-4 ? dU : 1e-4), iv = 1.0 / (abs(dV) > 1e-4 ? dV : 1e-4);
  float ua = (a0 - U0) * iu, ub = (a1 - U0) * iu, va = (-uPaneH - V0) * iv, vb = (min(uPaneH, uOpen) - V0) * iv;
  float t0 = max(max(0.0, min(ua, ub)), min(va, vb)), t1 = min(min(T, max(ua, ub)), max(va, vb));
  return max(0.0, t1 - t0);
}

// The floor's mirror. Polished stone is not a perfect mirror: what touches it is mirrored sharply, and the further a
// thing is from the floor the more its image is drawn out, mostly along the line of sight (up and down the screen).
// The mirrored scene's alpha says how far along that is, 0 at the floor. Each tap reads a copy of the image already
// averaged to the spacing between taps, so the blur is even: no steps, no doubled outlines, nothing moved sideways.
vec3 mirror(vec2 uv){
  float k = textureLod(tRefl, uv, 2.0).a;
  float sig = uBlur * k * uReflRes.y, n = float(uTaps - 1), lod = max(0.0, log2(max(6.0 * sig / n, 1.0)) + uAniso);
  vec3 acc = vec3(0.0); float ws = 0.0;
  for (int i = 0; i < 15; i++) {
    if (i >= uTaps) break;
    float x = float(i) / n * 2.0 - 1.0, w = exp(-4.5 * x * x);
    acc += textureLod(tRefl, uv + vec2(0.0, x * 3.0 * sig / uReflRes.y), lod).rgb * w; ws += w;
  }
  return uDbg == 7 ? textureLod(tRefl, uv, 0.0).rgb : acc / ws;
}

void main(){
  if (uClip > .5 && vWorld.y < (uKind >= 2 ? .0008 : 0.0)) discard;   // the mirror holds only what stands above the plinth's top
  if ((uKind == 2 || uKind == 3) && uWire.x > 0.0 && dot(vWorld.xz, vec2(.913, .408)) - uWire.y < uWire.x * uWire.z) discard;   // Developer Mode: this side is shown as its wireframe instead
  if ((uKind == 2 || uKind == 3) && gl_FrontFacing == (uClip > .5)) discard;   // the inside of a solid is never seen (the mirrored scene is drawn with its faces reversed)
  vec3 N = normalize(vN), toEye = cameraPosition - vWorld; float dist = length(toEye); vec3 V = toEye / dist;
  float key = 0.0, fill = 0.0, teal = 0.0, ao = 1.0;
  float d = distance(vWorld, uCube), reveal = smoothstep(uReveal, uReveal - 1.4, d);
  if (uKind == 3) {
    // the cube turns, so its light is worked out, not baked: the window, the cool light behind it, the little the room returns
    vec3 Lr = RIM - vWorld; float rr = dot(Lr, Lr); Lr *= inversesqrt(rr);
    float low = smoothstep(-HALF, HALF * .4, vLocal.y);                       // its sides are darker toward the floor
    key = uSunE * uCubeKey * max(dot(N, uSun), 0.0) + .07 * (.5 + .5 * N.y);
    fill = (.035 * (.6 + .4 * N.y) + 1.1 * max(dot(N, Lr), 0.0) / rr) * mix(1.0, .45 + .55 * low, 1.0 - abs(N.y));
  } else {
    key = dec(tKey) * sKey; fill = dec(tFill) * sFill; teal = dec(tTeal) * sTeal;
    if (uKind == 2) ao = dec(tAO);
  }
  if (uKind == 1 && uCubeShadow > .01 && distance(vWorld.xz, uCube.xz) < 1.7) {
    key *= mix(1.0, cubeShade(vWorld), uCubeShadow);
    vec3 q = abs(turn(vWorld - vec3(uCube.x, 0.0, uCube.z), uCubeRot)); float edge = max(q.x, q.z) - HALF;   // the dark line where it stands
    fill *= 1.0 - .8 * uCubeShadow * (1.0 - smoothstep(-.02, .11, edge));
  }
  key *= 1.0 - smoothstep(uOpen - .9, uOpen + .5, dot(vWorld - uGc, uGv));   // the blind goes up and the light climbs the room with it
  // concrete and stone: one tile of real surface detail, laid at two sizes so it never reads as a repeat
  vec3 det = vec3(.5);
  if (uKind == 0 || uKind == 1 || uKind == 4) {
    vec2 dp = abs(N.y) > .5 ? vWorld.xz : abs(N.x) > .85 ? vWorld.zy : vec2(vWorld.x * .97 + vWorld.z * .25, vWorld.y);
    det = texture2D(tDetail, dp * .17).rgb * .62 + texture2D(tDetail, dp.yx * vec2(.43, -.43) + .37).rgb * .38;
    key *= 1.0 + (det.g - .5) * (uKind == 0 ? 2.1 : .9);
    // the wide pane is there to light the sculpture: on the wall behind it, it is held back, so the narrow blades of light
    // stand out. The change happens in the dark between two panes, where it cannot be seen
    if (uKind == 0) { float gu = dot(vWorld - uGc, uGu); key *= mix(uGrade.w, 2.0, smoothstep(uPanes.w + .15, uPanes.x - .1, gu)); fill *= .5;
      if (vWorld.x < -1.94) { key *= N.x < -.5 ? uQuiet * uQuiet : uQuiet; fill *= mix(.7, 1.0, uQuiet); } }
    if (uKind == 4) { key *= .8; fill *= .8; }
  }
  vec3 light = key * uKey * uKeyTint * cKey + fill * uFill * uFillTint * cFill + teal * uTeal * reveal * cTeal;
  vec3 alb = uAlbedo;

  // The background light of the closing scene: a lamp on the floor behind the sculpture, turned on the back wall. It
  // fills the sculpture's own shadow on that wall, and a little of it spills on the floor at the wall's foot.
  if (uBack > .001 && uKind <= 1 && N.x > -.5) {
    vec2 dw = (vWorld.xy - uBackAt.xy) / vec2(uBackAt.z * uBackAt.w, uBackAt.z);
    float pool = uKind == 0 ? exp(-dot(dw, dw)) * max(N.z, 0.0) : .32 * exp(-dw.x * dw.x) * exp(-(vWorld.z - WALL_Z) / 2.2);
    light += vec3(.93, .97, 1.0) * uBack * pool;
  }

  // a ring of the cube's light that travels outward from it when it is pressed
  float ring = exp(-pow((d - uWave) / .42, 2.0)) * uWaveAmp / (1.0 + d * d * .1);
  light += vec3(.06, .95, .82) * ring * (uKind == 2 ? .8 : 1.6);

  // the light under the cursor: a soft beam from the eye through the pointer. Whatever is under it comes up (wall, floor,
  // ceramic) and what is far from it sits back a little, so moving the cursor relights the room
  vec3 L = uPointer - vWorld; float r2 = dot(L, L); L *= inversesqrt(r2);
  float a2 = 2.0 * (1.0 - dot(normalize(uPointer - uEye), normalize(vWorld - uEye)));
  float beam = exp(-a2 / .0075), wide = exp(-a2 / .06);
  float att = uPointerAmp * (beam * .85 + wide * .3 + .12 / (1.0 + r2 * .2));
  light *= 1.0 + uPointerAmp * .8 * (wide * .13 - .09);
  light += vec3(1.0, .93, .82) * max(dot(N, L) * .6 + .4, 0.0) * att * mix(.4, 1.0, ao) * (uKind == 0 ? 2.0 * (1.0 + (det.g - .5) * 1.4) : uKind == 1 ? 1.8 : uKind == 4 ? 1.4 : .6);

  vec3 col;
  if (uKind == 2 || uKind == 3) {
    // glazed ceramic, satin: ivory for the letters, teal and a little glossier for the cube
    bool cube = uKind == 3;
    vec2 sp = vWorld.xy + vWorld.z * vec2(.7, .4);
    float var = noise(sp * 5.5) * .65 + noise(sp * 23.0) * .35;                                 // the glaze is not perfectly even
    float rough = clamp(((cube ? .3 : .46) + (var - .5) * .07) * uGloss, .08, 1.0), a = rough * rough;
    // On a rounded edge the surface can turn so fast that a highlight is thinner than a pixel, and then it breaks into
    // dashes. The gloss is widened by however much the surface turns across one pixel, so the highlight is always whole.
    vec3 dnx = dFdx(N), dny = dFdy(N);
    float ag = sqrt(min(a * a + min(.5 * (dot(dnx, dnx) + dot(dny, dny)), .18), 1.0));
    vec3 Nw = normalize(N + (vec3(noise(sp * 9.0 + 1.7), noise(sp * 9.0 + 5.3), noise(sp * 9.0 + 9.1)) - .5) * .014);
    alb *= 1.0 + (noise(sp * 2.1 + 3.0) - .5) * .03;
    float nv = max(dot(Nw, V), .04), nlg = max(dot(N, uSun), 0.0), nl = max(dot(Nw, uSun), 0.0);
    // the window's light on the glaze, where the sculpture does not shade it
    float seen = cube ? 1.0 : smoothstep(.2, .7, key / (uSunE * max(nlg, .08) + .02));
    vec3 H = normalize(uSun + V); float vh = max(dot(V, H), 0.0);
    vec3 spec = uKeyTint * cKey * (ggx(max(dot(Nw, H), 0.0), ag + .03) * smith(nl, nv, a) * (.045 + .955 * pow(1.0 - vh, 5.0)) * nl * uSunE * 3.14159265 * seen * uKey);
    // the cursor's light on it
    vec3 Hp = normalize(L + V); float nlp = max(dot(Nw, L), 0.0);
    spec += vec3(1.0, .95, .88) * ggx(max(dot(Nw, Hp), 0.0), ag) * smith(nlp, nv, a) * .045 * nlp * att * 6.0 * mix(.4, 1.0, ao);
    // and the room around it
    float F = .045 + (max(1.0 - rough, .045) - .045) * pow(1.0 - nv, 5.0);
    spec += room(reflect(-V, Nw), rough) * F * mix(.3, 1.0, ao) * mix(.55, 1.0, seen) * uEnv;
    // light that runs along the strands once, as the room opens; and, on a press of the cube, a bright head with a tail
    if (!cube) { float ds = strand() - uSweep + (uLetter < .5 ? uLag : 0.0); if (uLetter < .5 && uLag < .01) ds = fract(ds + .5) - .5;   // the D is a closed loop: no seam where its count starts over
      float band = (uLag > .01 ? ds > 0.0 ? exp(-ds * ds / .003) : exp(ds * 8.0) : exp(-ds * ds / .01)) * uSweepAmp; light += uSweepTint * .55 * band * mix(.5, 1.0, ao); spec += uSweepTint * pow(nv, 3.0) * .1 * band; }
    col = alb * light + spec;
    // the lights are out and the weave carries its own: a slow current along both strands, brighter where they are open
    if (uNight > .001 && !cube) { float st = strand(), r1 = fract(st - uRun), r2 = fract(st - uRun + .5);
      col += uNightTint * uNight * (.035 + .8 * pow(r1, 8.0) * (1.0 - smoothstep(.9, 1.0, r1)) + .8 * pow(r2, 8.0) * (1.0 - smoothstep(.9, 1.0, r2))) * mix(.3, 1.0, ao) * (.35 + .65 * nv) + uNightTint * uNight * .16 * pow(1.0 - nv, 3.0); }
    if (cube) {
      // lit from inside: strongest through the middle of each face, none of it a hard line
      vec3 q = abs(turn(vLocal, ROT)) / HALF; float mx = max(q.x, max(q.y, q.z)), mn = min(q.x, min(q.y, q.z)), mid = q.x + q.y + q.z - mx - mn;
      float core = 1.0 - smoothstep(0.0, 1.05, mid);
      col += uEmit * uGlow * (.55 + .6 * core * core);
    }
  } else if (uKind == 1 || uKind == 4) {
    // dark stone, polished: clouded and scuffed, never rippled. Its long edges are eased, and that narrow curve is what
    // catches the window and draws the plinth's outline
    vec3 pl = turn(vWorld, ROT); float side = pl.x - PLINTH.x, front = PLINTH.y - pl.z;
    float e = uKind == 1 ? min(side, front) : -vWorld.y; vec3 out3 = uKind == 4 ? vec3(0.0, 1.0, 0.0) : side < front ? vec3(-cos(ROT), 0.0, sin(ROT)) : vec3(sin(ROT), 0.0, cos(ROT));
    if (uKind == 4 && abs(N.y) > .5) e = 9.0;                                          // the lower floor has no edge
    if (uKind == 4 && abs(N.y) < .5) { float c = abs(side) < .002 ? front : side; if (c < e && c < .04) { e = c; out3 = abs(side) < .002 ? vec3(sin(ROT), 0.0, cos(ROT)) : vec3(-cos(ROT), 0.0, sin(ROT)); } }
    float eased = 1.0 - smoothstep(0.0, .034 * (.55 + det.r * .9), e);
    vec3 Ns = normalize(N + out3 * eased * .95);
    alb *= (.5 + det.r) * vec3(.88, 1.0, 1.06);
    col = alb * light;
    float nv = max(dot(Ns, V), .03), fres = .04 + .96 * pow(1.0 - nv, 5.0), polish = clamp(.55 + (det.b - .5) * 2.4, .12, 1.0);
    vec3 H = normalize(uSun + V); float nl = max(dot(Ns, uSun), 0.0);
    col += uKeyTint * cKey * key * uKey * ggx(max(dot(Ns, H), 0.0), .16 + .1 * det.b) * smith(max(nl, .05), nv, .2) * .05 * 3.14159 * (.4 + .6 * polish);   // the window in the polish
    if (uKind == 1 && uReflAmp > 0.0) {
      vec3 refl = mirror(gl_FragCoord.xy / uRes) * (1.0 - eased);
      col += refl * (fres + .02) * mix(.62, 1.12, polish) * uReflAmp * uGrade.z / uExposure;
      if (uDbg >= 6) col = refl * fres * 3.0 / uExposure;
    }
    float open = uKind == 1 ? (uReflAmp > 0.0 ? eased : 1.0) : 1.0;
    if (open > 0.0) col += room(reflect(-V, Ns), .5) * fres * uEnv * open * (1.0 + eased * 2.0) * polish * mix(.4, 1.0, smoothstep(0.0, .3, fill + key));
  } else {
    // concrete: cloudy, pitted, lit from the side
    alb *= (.42 + det.r * 1.16) * uGrade.x * vec3(.86, 1.0, 1.07);
    col = alb * light;
  }
  // air: light from the two panes on its way to the wall, and a little depth further back
  if (uHaze > 0.0 && uClip < .5) {
    vec3 ro = cameraPosition - uGc, rd = -V;
    float U0 = dot(ro, uGu), dU = dot(rd, uGu), V0 = dot(ro, uGv), dV = dot(rd, uGv);
    float narrow = through(U0, dU, V0, dV, dist, uPanes.x, uPanes.y), wide = through(U0, dU, V0, dV, dist, uPanes.z, uPanes.w), far = through(U0, dU, V0, dV, dist, uPane3.x, uPane3.y);
    vec3 mp = ro + rd * dist * .6; float streak = .68 + .32 * noise(vec2(dot(mp, uGu) * 2.3, dot(mp, uGv) * .7));
    col += vec3(.88, .98, 1.0) * uKey * uHaze * streak * (narrow * .016 * uSideAmt + wide * .0022 + far * .017 * uPane3.z) * uGrade.y;
    col = mix(col, vec3(.02, .026, .038) * uFill, (1.0 - exp(-dist * .012)) * uHaze * .32);
  }
  if (uWire.x > 0.0 && (uKind == 2 || uKind == 3)) { float dw = dot(vWorld.xz, vec2(.913, .408)) - uWire.y - uWire.x * uWire.z; col += vec3(.18, .83, .75) * exp(-dw * dw / .0009) * uWire.w; }   // the line where solid turns into wire
  if (uDbg == 1) col = N * .5 + .5;
  if (uDbg == 2) col = vec3(key) / (1.0 + dot(vec3(key), vec3(.333)) * 1.9) * vec3(.92, .86, .74);
  if (uDbg == 3) col = vec3(fill * 1.7) * vec3(.74, .9, 1.0);
  if (uDbg == 4) col = vec3(ao * .6);
  if (uDbg == 5) { vec2 c = floor(vUv * uTexSize / 8.0); col = vec3(mod(c.x + c.y, 2.0) * .7 + .1); }
  if (uDbg >= 6 && uKind != 1 && uClip < .5) col = vec3(0.0);
  if (uDbg == 4 && uKind != 2) col = vec3(clamp(fill * 2.4, 0.0, .55));
  if (uDbg >= 1 && uDbg <= 5) col /= uExposure;
  // while the mirrored scene is drawn, alpha carries how far from the floor each point's image is: 0 where it touches
  gl_FragColor = vec4(col * uExposure, uClip > .5 ? vWorld.y / (vWorld.y - cameraPosition.y) : 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  if (uClip < .5) gl_FragColor.rgb += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 17.17) - 1.0) / 255.0;   // breaks up banding in the dark gradients
}`,g=(f,s,x)=>Math.min(x,Math.max(s,f)),rt=f=>1-Math.pow(1-g(f,0,1),3),$=f=>(f=g(f,0,1),f*f*(3-2*f)),H=(f,s,x)=>f+(s-f)*x,S=class{constructor(s=0,x=120,M=16){this.x=s,this.v=0,this.to=s,this.k=x,this.c=M}step(s){let x=(this.to-this.x)*this.k-this.v*this.c;return this.v+=x*s,this.x+=this.v*s,this.x}get moving(){return Math.abs(this.to-this.x)>4e-4||Math.abs(this.v)>4e-4}set(s){this.x=this.to=s,this.v=0}},ge=[{dpr:2,refl:.75,samples:4,taps:13,air:!0},{dpr:1.5,refl:.66,samples:4,taps:11,air:!0},{dpr:1.25,refl:.5,samples:2,taps:9,air:!0},{dpr:1,refl:.5,samples:0,taps:7,air:!1},{dpr:1,refl:0,samples:0,taps:0,air:!1}],oa=["sculpt_key","sculpt_fill","sculpt_ao","floor_key","floor_fill","room_key"];async function ra(f,s){let x=matchMedia("(prefers-reduced-motion:reduce)").matches,M=!1,ye=(e,t)=>{console.error("[hero] "+e,t||""),M=!0,s.onFail&&s.onFail(e)},v;try{v=new yn({canvas:f,antialias:!0,powerPreference:"high-performance"})}catch(e){return ye("WebGL could not start",e),null}v.toneMapping=Xo,v.toneMappingExposure=1,v.info.autoReset=!1,v.autoClear=!1,v.debug.checkShaderErrors=!!s.debug;let F=v.getContext(),Q=En(F),Ge=NaN,Hn=!(s.debug&&/[?&]mirror8\b/.test(location.search))&&(v.extensions.has("EXT_color_buffer_float")||v.extensions.has("EXT_color_buffer_half_float")),q=new Rt;q.background=new I("#040506");let co=new wn,fo=Math.min(8,v.capabilities.getMaxAnisotropy()),Mn=e=>co.loadAsync(s.base+e+(s.lowPower&&oa.includes(e)?".s":"")+".webp").then(t=>(t.flipY=!1,t.colorSpace=Et,t.format=nn,t.anisotropy=fo,t),t=>{throw new Error("texture "+e+".webp did not load")}),ho=["sculpt_key","sculpt_fill","sculpt_teal","sculpt_ao","floor_key","floor_fill","floor_teal","room_key","room_fill","room_teal"],Mt,L,po,be={};try{let[e,t,n,...a]=await Promise.all([new bn().loadAsync(s.base+"hero.glb"),fetch(s.base+"layers.json").then(r=>{if(!r.ok)throw new Error("layers.json "+r.status);return r.json()}),co.loadAsync(s.base+"concrete.webp").then(r=>(r.wrapS=r.wrapT=Zo,r.colorSpace=Et,r.anisotropy=fo,r)),...ho.map(Mn)]);Mt=e,L=t,po=n,ho.forEach((r,u)=>be[r]=a[u])}catch(e){return ye("the model did not load",e),v.dispose(),null}let Sn=new w(...L.cube),mo=new w(...L.sun),C=L.gobo,St=mo.clone().negate(),At=new w(0,1,0).cross(St).normalize(),vo=St.clone().cross(At).normalize(),An=At.clone().multiplyScalar(Math.cos(C.angle)).addScaledVector(vo,Math.sin(C.angle)),kn=At.clone().multiplyScalar(-Math.sin(C.angle)).addScaledVector(vo,Math.cos(C.angle)),Pn=new w(...C.target).addScaledVector(St,-C.dist),wo=new un(new Uint8Array([255,255,255,255]),1,1);wo.needsUpdate=!0;let i={uKey:{value:0},uFill:{value:.1},uTeal:{value:0},uReveal:{value:0},uWave:{value:0},uWaveAmp:{value:0},uPointerAmp:{value:0},uGlow:{value:0},uClip:{value:0},uExposure:{value:.56},uTime:{value:0},uEnv:{value:0},uHaze:{value:0},uSweep:{value:-1},uSweepAmp:{value:0},uCubeRot:{value:xe},uCubeShadow:{value:1},uOpen:{value:9.6},uLag:{value:0},uGrade:{value:new Ve(1.9,3,2.3,.56)},uKeyTint:{value:new I(1,1,1)},uFillTint:{value:new I(1,1,1)},uEye:{value:new w(0,2,12)},uCube:{value:Sn.clone()},uPointer:{value:new w(0,3,4)},uSun:{value:mo},uSunE:{value:L.sunE||1.5915},uGc:{value:Pn},uGu:{value:An},uGv:{value:kn},uGd:{value:C.dist},uPaneH:{value:C.half},uPanes:{value:new Ve(C.side[0],C.side[1],C.main[0],C.main[1])},uSideAmt:{value:C.side[2]},uCubeKey:{value:L.cubeKey},tDetail:{value:po},uPane3:{value:new Ve(...C.far||[0,0,0],0)},uWire:{value:new Ve(0,-1.95,4.1,0)},uSweepTint:{value:new I(1,.97,.92)},uNightTint:{value:new I(.05,.9,.78)},uGloss:{value:1},uQuiet:{value:.8},uNight:{value:0},uRun:{value:0},uEmit:{value:new I(...L.tealEmit)},uRes:{value:new Tt(1,1)},uReflRes:{value:new Tt(1,1)},uBack:{value:0},uBackAt:{value:new Ve(-1.2,2.4,4.6,1.6)},tRefl:{value:null},uReflAmp:{value:0},uBlur:{value:.034},uAniso:{value:0},uTaps:{value:13},uDbg:{value:0}},kt=e=>new I(...L.tint[e]||[1,1,1]),le=(e,t,n,a=0)=>new it({vertexShader:ea,fragmentShader:ta,side:$o,uniforms:{...i,tKey:{value:be[e+"_key"]},tFill:{value:be[e+"_fill"]},tTeal:{value:be[e+"_teal"]},tAO:{value:be[e+"_ao"]||wo},sKey:{value:L.scale[e+"_key"]},sFill:{value:L.scale[e+"_fill"]},sTeal:{value:L.scale[e+"_teal"]},cKey:{value:kt(e+"_key")},cFill:{value:kt(e+"_fill")},cTeal:{value:kt(e+"_teal")},uTexSize:{value:be[e+"_key"].image.width},uBelow:{value:0},uKind:{value:t},uLetter:{value:a},uAlbedo:{value:new I(...n)}}}),c={};Mt.scene.traverse(e=>{e.isMesh&&(c[e.name]=e)});for(let e of["D","P","cube","floor","room","plinth"])if(!c[e])return ye('the model is missing "'+e+'"'),null;let se=L.albedo;c.room.material=le("room",0,se.wall),c.floor.material=le("floor",1,se.stone),c.plinth.material=le("room",4,se.stone),c.D.material=le("sculpt",2,se.ceramic,0),c.P.material=le("sculpt",2,se.ceramic,1),c.cube.material=le("sculpt",3,se.teal);let Ee=new uo(c.room.geometry,le("room",0,se.wall));Ee.material.uniforms.uBelow.value=1,Ee.frustumCulled=!1,Ee.visible=!1,c.room.add(Ee),q.add(Mt.scene);let lt=c.cube.position.clone(),Ne=27,Ke=(e=>()=>(e=e*16807%2147483647)/2147483647)(91),Pt=c.cube.geometry.clone(),zt=new Float32Array(Ne*4),st=[];for(let e=0;e<Ne;e++){let t=[e%3-1,(e/3|0)%3-1,(e/9|0)-1].map(n=>n*L.cubeHalf*2/3);zt.set([...t,0],e*4),st.push({home:new w(...t),r:[Ke(),Ke(),Ke(),Ke()],q0:new io})}st.map((e,t)=>[e.home.y*1.4-e.home.z*.7+(e.r[0]-.5)*.24,t]).sort((e,t)=>e[0]-t[0]).forEach(([,e],t)=>st[e].turn=t/(Ne-1)),Pt.setAttribute("aHome",new cn(zt,4));let ue=new dn(Pt,c.cube.material,Ne);ue.visible=!1,ue.frustumCulled=!1,ue.quaternion.copy(c.cube.quaternion),q.add(ue);let zn=new ro,go=new io,xo=new rn,ce=new w,Te=new w,yo=new w,Ln=new w,De=new w;function Cn(e,t){let n=$(e/.3),a=1+.34*$(e/.34),r=.34*n;for(let u=0;u<Ne;u++){let h=st[u],p=g((e-.2-h.turn*.36)/.44,0,1),m=p*p*(2.2-1.2*p);ce.copy(h.home).multiplyScalar(a).applyEuler(xo.set(0,r,0)),ce.y+=n*(t?.3:.42),ce.add(lt),De.set((t?.1:bo*2-1)+(h.r[1]-.5)*.1,t?1.25:-1.22,.5).unproject(l).sub(l.position).normalize().multiplyScalar(l.position.distanceTo(lt)*(t?1:.86)+(h.r[2]-.5)*.9).add(l.position),Te.copy(ce),Te.y+=t?1.1:.5,Te.lerp(De,.16);let T=(1-m)*(1-m),y=2*m*(1-m),b=m*m;yo.set(ce.x*T+Te.x*y+De.x*b,ce.y*T+Te.y*y+De.y*b,ce.z*T+Te.z*y+De.z*b),go.setFromEuler(xo.set(m*(h.r[1]-.5)*3.2,r+m*(h.r[2]-.5)*3.6,m*(h.r[3]-.5)*2.4)),ue.setMatrixAt(u,zn.compose(yo,go,Ln.setScalar(1/3))),zt[u*4+3]=g(e*5,0,1)}ue.instanceMatrix.needsUpdate=Pt.attributes.aHome.needsUpdate=!0}let bo=.72,j=null,Lt=new Rt,Ct=new Rt,Eo=new gn,To=s.lowPower?130:300,Wt=new Float32Array(To*4);for(let e=0;e<Wt.length;e++)Wt[e]=Ke();let Ft=new ln;Ft.setAttribute("position",new so(new Float32Array(To*3),3)),Ft.setAttribute("aSeed",new so(Wt,4));let ut=new it({transparent:!0,depthTest:!1,depthWrite:!1,blending:Qo,uniforms:{...i,uDrift:{value:0},uPx:{value:1},uAmt:{value:0},uFinale:{value:0}},vertexShader:`attribute vec4 aSeed; uniform vec3 uGc, uGu, uGv; uniform vec4 uPanes, uPane3; uniform float uDrift, uPx, uOpen, uPaneH, uSideAmt, uFinale; varying float vL;
float pane(float u, float a, float b){ return smoothstep(a - .12, a + .12, u) * (1.0 - smoothstep(b - .12, b + .12, u)); }
void main(){
  vec3 box = vec3(12.0, 4.6, 5.6), lo = vec3(-7.2, .15, 1.3);
  vec3 p = aSeed.xyz * box + uDrift * vec3(.05 + .05 * aSeed.w, -.028 + .02 * aSeed.x, .03 * (aSeed.y - .5));
  p += .12 * vec3(sin(uDrift * .21 + aSeed.w * 40.0), sin(uDrift * .17 + aSeed.x * 40.0), 0.0);
  p = mod(p, box) + lo;
  vec3 r = p - uGc; float u = dot(r, uGu), v = dot(r, uGv);
  vL = (pane(u, uPanes.z, uPanes.w) * .6 + pane(u, uPanes.x, uPanes.y) * uSideAmt + pane(u, uPane3.x, uPane3.y) * uPane3.z) * (1.0 - smoothstep(uOpen - .9, uOpen + .5, v));
  vec3 f = abs((p - lo) / box - .5) * 2.0; vL *= (1.0 - smoothstep(.8, 1.0, max(f.x, max(f.y, f.z))));
  vec4 q = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q;
  float big = step(.93, aSeed.w), size = mix(.006 + .011 * aSeed.w * aSeed.w, .05, big);
  gl_PointSize = max(1.0, size * uPx / -q.z); vL *= mix(.9, .09, big) * min(1.0, size * uPx / -q.z);
}`,fragmentShader:"uniform float uAmt; varying float vL; void main(){ float d = length(gl_PointCoord - .5) * 2.0; gl_FragColor = vec4(vec3(1.0, .93, .82) * vL * uAmt * (1.0 - smoothstep(.35, 1.0, d)), 1.0); }"}),Ro=new hn(Ft,ut);Ro.frustumCulled=!1,Lt.add(Ro);let Ho=new it({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{t:{value:null}},vertexShader:"varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:"uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb, 1.0); }"}),Mo=new uo(new mn(2,2),Ho);Mo.frustumCulled=!1,Ct.add(Mo);let ct=null,Wn=new it({transparent:!0,depthWrite:!1,uniforms:{...i,uInk:{value:new I(.62,.95,.9)},uAlpha:{value:.3}},vertexShader:"varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",fragmentShader:"uniform vec4 uWire; uniform vec3 uInk, uEye; uniform float uAlpha; varying vec3 w; void main(){ if (dot(w.xz, vec2(.913, .408)) - uWire.y > uWire.x * uWire.z) discard; float near = clamp(1.0 - (distance(w, uEye) - 11.4) * .28, .25, 1.0); gl_FragColor = vec4(uInk, uAlpha * near); }"});function Fn(){ct=["D","P","cube"].map(e=>{let t=new fn(new vn(c[e].geometry),Wn);return t.frustumCulled=!1,t.renderOrder=5,c[e].add(t),t})}let Vn=new ro().makeScale(1,-1,1),te=new Ht;te.matrixAutoUpdate=!1,te.matrixWorldAutoUpdate=!1;let E=null,B=0,V=ge[0],dt=1,l=new Ht(24,1,.1,140),oe=new w,W=new w,_e=new w,Be=new w(0,1,0),Gn=new w(0,0,1),Ue=new w,Vt=new w(Math.sin(xe),0,Math.cos(xe)),Nn=new w(Math.cos(xe),0,-Math.sin(xe)),de=1,_=!1,k="hero",ft=1,Gt=[],Re=new Ht,X=new w;for(let e of["D","P","cube"]){let t=c[e],n=t.geometry.attributes.position;t.updateWorldMatrix(!0,!1);for(let a=0,r=Math.max(1,n.count>>8);a<n.count;a+=r)Gt.push(new w().fromBufferAttribute(n,a).applyMatrix4(t.matrixWorld))}function So(e,t){Re.copy(l),Re.position.copy(W).addScaledVector(X.copy(oe).sub(W),t),Re.lookAt(W),Re.updateMatrixWorld(),Re.updateProjectionMatrix();let n=1/0,a=-1/0;for(let r of Gt)X.copy(r).project(Re),X.x<n&&(n=X.x),X.x>a&&(a=X.x);return[(n*.5+.5)*e,(a*.5+.5)*e]}let Ao=1,Oe=1;function fe(){let e=f.clientWidth,t=f.clientHeight;if(!e||!t)return;Ao=e,Oe=t,de=e/t,dt=Math.min(devicePixelRatio||1,Math.max(1,Math.min(V.dpr,Math.sqrt(62e5/(e*t))))),j&&(j.dispose(),j=null),v.setPixelRatio(dt),v.setSize(e,t,!1);let n=v.domElement.width,a=v.domElement.height;if(i.uRes.value.set(n,a),i.uTaps.value=Math.max(2,V.taps),V.refl){let h=Math.max(2,Math.round(n*V.refl)),p=Math.max(2,Math.round(a*V.refl));(!E||E.width!==h||E.height!==p||E.samples!==V.samples)&&(E&&E.dispose(),E=new an(h,p,{type:Hn?on:tn,generateMipmaps:!0,minFilter:en,magFilter:Jo,depthBuffer:!0,samples:V.samples})),i.uReflRes.value.set(h,p)}else E&&(E.dispose(),E=null);l.aspect=de;let r=s.layout?s.layout(k):{left:0,right:e};_=r.stacked===void 0?de<1.15:r.stacked;let u=h=>{if(l.clearViewOffset(),k==="finale"){let m=Math.max(17.6,15.2/de)*h,T=_?e*.5:g(r.left+(r.right-r.left)*.76,e*.4,e*.83);l.fov=17,W.set(0,1.52,0).addScaledVector(Nn,.1),oe.copy(W).addScaledVector(Vt,m),oe.y=1.95,l.setViewOffset(e,t,Math.round(e/2-T),Math.round(-t*(_?.02:.06)),e,t)}else if(_){let p=Math.tan(re.degToRad(14)),m=3.35,T=g((r.bottom||t*.5)+t*.04,t*.3,t*.64),y=t*.885,b=Math.max(m/(2*p*de*.86),m/(2*p*(y-T)/t));l.fov=28,oe.set(-.2,1.85,b),W.set(.12,1.45,0),l.setViewOffset(e,t,0,-Math.round(y-t*(.5+1.45/(2*b*p))),e,t)}else{let p=r.left+(r.right-r.left)*.715,m=g(p/e*2-1,-.2,.62),T=12.5*(1+.2*g((1.5-de)/.35,0,1))*h,y=.3-m*T*Math.tan(re.degToRad(12))*de;l.fov=24,oe.set(y,2,T),W.set(y,1.62,0)}};if(u(1),ft=1,!_&&r.text!==void 0){let h=k==="finale"?.965:1,p=Math.max(14,e*.025),m=r.text+p,T=e-p*.5,[y,b]=So(e,h),P=0;if(y<m){b-y>T-m&&(u((b-y)/(T-m)),[y,b]=So(e,h)),P=Math.min(m-y,Math.max(0,T-b));let z=l.view,K=z&&z.enabled;P>.5&&l.setViewOffset(e,t,(K?z.offsetX:0)-Math.round(P),K?z.offsetY:0,e,t)}ft=g((y+P-m)/(t/(2*Math.tan(re.degToRad(l.fov/2))*oe.distanceTo(W))),0,1)}l.updateProjectionMatrix(),Kn()}let ht=e=>{B=g(e,0,ge.length-1),V=ge[B],fe()},pt=null,Y=null;function Kn(){Y=null,Nt=1;let e=f.clientWidth,t=f.clientHeight,n=l.view&&l.view.enabled?l.view:{offsetX:0,offsetY:0};if(!pt)return;l.position.copy(oe),l.lookAt(W),l.updateMatrixWorld();let a=1e9,r=-1e9,u=1e9,h=-1e9;for(let b of Gt.concat([lt])){X.copy(b).project(l);let P=(X.x*.5+.5)*e,z=(-X.y*.5+.5)*t;a=Math.min(a,P),r=Math.max(r,P),u=Math.min(u,z),h=Math.max(h,z)}h+=(h-u)*.13;let p=pt,m=g(Math.max((r-a)/(p[2]-p[0]),(h-u)/(p[3]-p[1])),.7,2.4),T=(p[0]+p[2])/2,y=(p[1]+p[3])/2;Y={from:[n.offsetX,n.offsetY,1],to:[(a+r)/2+n.offsetX-T*m,(u+h)/2+n.offsetY-y*m,m],w:e,h:t},ko()}function ko(){if(!Y)return;let e=o.inset.x,t=Y.from,n=Y.to,a=H(t[2],n[2],e);l.setViewOffset(Y.w,Y.h,H(t[0],n[0],e),H(t[1],n[1],e),Y.w*a,Y.h*a),Nt=a}let Nt=1,o={inset:new S(0,60,15.5),px:new S(0,46,12),py:new S(0,46,12),cubeSpin:new S(0,46,12.5),cubeGlow:new S(1,80,14),cubeYaw:new S(0,60,14),on:new S(1,60,15.5),lit:new S(0,34,10),ptr:new S(0,60,16),fly:new S(0,70,16.7),turn:new S(0,62,14.5),nod:new S(0,62,14.5),press:new S(0,420,30),night:new S(0,22,9),wire:new S(0,14,7.4)},Ie=.62,qe=new w(.1,1.62,0),je=new w,d={id:null,on:!1,x:0,y:0,a:0,n:0,v:0,t:0},ne={key:1,fill:1,cube:1,gloss:1,air:1,dust:1},Kt=(e,t)=>Math.abs(e)<=t?e:Math.sign(e)*(t+(1-1/((Math.abs(e)-t)*2.6+1))*.16),ae=0,Ye=0,He=0,Me=0,ie=!0,Dt=!1,U=0,Z=!1,he=!1,Se=0,_t=!1,$e=-1e9,O=null,Bt=!1,Ae=0,Ut=0,ke=0,Pe=14,Ot=0,mt=!1,vt=-1e9,Qe=0,Xe=0,Po=-1e9,zo=-1e9,Ze=0,Lo=0,It=0,qt=0,Je=0,wt=[],jt=0,Yt=60,gt=1,xt=!1,J=!1,yt=-1e9,ze=x?"none":s.intro||"full";ze==="full"?o.cubeGlow.set(.08):Z=he=!0;let Le=new xn,Ce=new Tt(9,9),$t=new sn(new w(0,0,1),-2.2),Qt=new w,Dn=[c.D,c.P,c.cube],pe=new w,Co=Object.values(o);function ee(e){Y&&(ko(),!o.inset.to&&!o.inset.moving&&(pt=null,fe()));let t=Math.min(.05,(e-He)/1e3||.016);He=e,(!Ye||Ut<2)&&(Ye=e),U=(e-Ye)/1e3;let n=ze==="full",a=k==="finale",r=ze==="none",u=r?1:rt(U/(n?.7:.3)),h=r?1:rt((U-(n?.25:0))/(n?.5:.6));n&&!Z&&(!he&&U>1.15&&(he=!0,$e=e,gt=.4,o.cubeGlow.to=1,o.cubeGlow.v=4),U>2.5&&(Z=!0)),i.uSweep.value=n?H(-.2,1.25,$((U-.3)/1.3)):-1,i.uLag.value=0,i.uSweepTint.value.setRGB(1,.97,.92),i.uSweepAmp.value=n&&!Z?Math.sin(Math.PI*g((U-.3)/1.3,0,1))*1.5:0;let p=(e-vt)/1e3;p>0&&p<2.1&&(i.uSweep.value=p*1.05-.08,i.uLag.value=.42,i.uSweepTint.value.setRGB(.08,1.5,1.28),i.uSweepAmp.value=1.5*Math.min(1,p*6)*(1-$((p-1.5)/.6)));let m=o.px.step(t),T=o.py.step(t);for(let D of Co)D!==o.px&&D!==o.py&&D.step(t);let y=O===c.cube;o.cubeGlow.to=he?y?1.7:1:o.cubeGlow.to,o.ptr.to=Bt?1:0,o.cubeYaw.to=y?g(m*.3,-.14,.14):0,Qe&&e>Qe&&(Qe=0,o.press.to=0),ve&&e>ve&&(ve=0,o.night.to=0),c.cube.position.copy(lt),c.cube.position.y-=o.press.x,c.cube.rotation.set(0,o.cubeSpin.x+o.cubeYaw.x,0);let b=g(o.fly.x,0,1),P=b>.004;c.cube.visible=!P,ue.visible=P;let z=g(o.on.x,0,1);o.on.to=a&&o.fly.to>.02?0:1,a&&o.on.to>0&&!J&&b<.02&&(J=!0,yt=$e=e,gt=.55,s.onLand&&s.onLand()),a&&o.on.to<=0&&(J&&s.onLeave&&s.onLeave(),J=!1),o.lit.to=a?o.on.to>0?1:0:1;let K=(e-$e)/1e3;i.uWave.value=K*5.2,i.uWaveAmp.value=K<1.9?Math.pow(1-K/1.9,1.5)*gt:0;let we=K<.7?Math.pow(1-K/.7,2):0,R=a?0:ae,ot,nt,at,ao;if(a){let D=Math.max(o.lit.x,.74*$(1.15-b*1.15)),Xn=(e-yt)/1e3;ot=H(.5,.96,D),nt=H(.7,1.25,D),at=o.cubeGlow.x*1.1,ao=J?1.4+rt(Xn/1.2)*15:Math.max(0,i.uReveal.value-t*30),i.uFillTint.value.setRGB(H(.72,.82,D),H(1.16,1.12,D),H(.96,.98,D)),i.uQuiet.value=.38,i.uEnv.value=H(.75,1,D),i.uHaze.value=V.air?H(.35,1,D):0,i.uBack.value=Jn*D,i.uOpen.value=H(-3.4,9.6,D)}else ot=h*(1-.5*R),nt=H(.1,1,u)*(1+.5*R),at=(he?1:.08)*o.cubeGlow.x*(1+.3*R),ao=n?he?1.4+rt(K/1.1)*15:0:16,i.uFillTint.value.setRGB(H(.82,.5,R),H(1.12,1.1,R),H(.98,1.24,R)),i.uEnv.value=u,i.uHaze.value=V.air?h*(1-R*.6):0,i.uBack.value=0,i.uQuiet.value=_?.5:.8,i.uOpen.value=Math.min(n?H(-8.5,9.6,$((U-.25)/1.9)):9.6,H(9.6,-3.6,$((R-.12)/.8)));let Fe=g(o.night.x,0,1);Fe>.002&&(ot*=1-.985*Fe,nt*=1-.62*Fe,i.uHaze.value*=1-Fe,i.uEnv.value*=1-.6*Fe,x||(i.uRun.value=(i.uRun.value+t*.16)%1)),i.uNight.value=Fe,i.uGloss.value=ne.gloss,i.uHaze.value*=ne.air,ot*=ne.key,nt*=ne.fill,at*=ne.cube,i.uWire.value.x=g(o.wire.x,0,1),i.uWire.value.w=o.wire.moving||o.wire.x>.002&&o.wire.x<.998?1:0,i.uKey.value=ot*(1+m*.08),i.uFill.value=nt,i.uKeyTint.value.setRGB(1+m*.03,1,1-m*.04),i.uReveal.value=ao,i.uGlow.value=Rn*at*(1+we*.9),i.uTeal.value=Rn*at*1.6*(1+we*.8)*(1-$(b/.42)),i.uCube.value.copy(c.cube.position),i.uCube.value.y+=$(b/.3)*.42,i.uCubeRot.value=xe+c.cube.rotation.y,i.uCubeShadow.value=1-$((b-.08)/.3),i.uPointerAmp.value=g(o.ptr.x,0,1)*H(0,_?.6:1,a?1:h)*(1-.6*R),i.uReflAmp.value=E?1:0,i.uTime.value=e/1e3;let Yo=r||a?1:rt(U/2.3);_e.copy(oe).sub(W);let Yn=(a?.1:_?.05:.15)*m-(1-Yo)*.07,$n=(a?.035:.06)*T*(_?.35:1)*(1-.6*R);_e.applyAxisAngle(Be,Yn),Ue.crossVectors(Be,_e).normalize(),_e.applyAxisAngle(Ue,$n);let Qn=1+(1-Yo)*.075-(a?o.lit.x*.035:0);l.position.copy(W).addScaledVector(_e,Qn),l.position.x+=R*(_?.15:.9*ft),l.position.y-=R*.95,l.position.z-=R*(_?1.2:3.2),l.position.y<.5&&(l.position.y=.5),je.set(W.x+R*(_?.2:1*ft),W.y-R*.95,W.z),(o.turn.x||o.nod.x)&&(l.position.sub(qe).applyAxisAngle(Be,o.turn.x),je.sub(qe).applyAxisAngle(Be,o.turn.x),Ue.crossVectors(Be,l.position).normalize(),l.position.applyAxisAngle(Ue,o.nod.x),je.applyAxisAngle(Ue,o.nod.x),l.position.add(qe),je.add(qe),l.position.y<.5&&(l.position.y=.5)),l.lookAt(je),l.updateMatrixWorld(),i.uEye.value.copy(l.position),P&&Cn(b,a),Ce.x<2&&(Le.setFromCamera(Ce,l),a?$t.setFromNormalAndCoplanarPoint(Vt,Qt.copy(Vt).multiplyScalar(2.2)):$t.set(Gn,-2.2),Le.ray.intersectPlane($t,Qt)&&i.uPointer.value.lerp(Qt,.22))}let _n=()=>V.air&&!M;function Wo(e){ut.uniforms.uDrift.value=Lo,ut.uniforms.uPx.value=f.height/(2*Math.tan(re.degToRad(l.fov/2))),ut.uniforms.uAmt.value=.85*i.uKey.value*ne.dust*(k==="finale"?o.lit.x:Z?1:g((U-.5)/1.2,0,1)),v.render(Lt,l)}function A(){if(v.info.reset(),ct)for(let e of ct)e.visible=i.uWire.value.x>0;E&&(te.projectionMatrix.copy(l.projectionMatrix),te.projectionMatrixInverse.copy(l.projectionMatrixInverse),te.matrixWorld.multiplyMatrices(Vn,l.matrixWorld),te.matrixWorldInverse.copy(te.matrixWorld).invert(),i.uClip.value=1,c.floor.visible=!1,Ee.visible=!0,i.tRefl.value=null,v.setRenderTarget(E),v.render(q,te),v.setRenderTarget(null),i.uClip.value=0,c.floor.visible=!0,Ee.visible=!1,i.tRefl.value=E.texture),v.render(q,l),It=v.info.render.calls,qt=v.info.render.triangles,_n()&&(j||(j=new pn(f.width,f.height),j.colorSpace=Et,Ho.uniforms.t.value=j),v.copyFramebufferToTexture(j),Wo())}async function Bn(){try{await Tn(v,[q,l,E],[Lt,l],[Ct,Eo])}catch{}let e=v.info.programs.find(u=>!F.getProgramParameter(u.program,F.LINK_STATUS));if(e)return ye("a shader did not compile on this graphics card: "+(F.getProgramInfoLog(e.program)||"").trim());if(Q)for(ee(performance.now()),A();;){await Q.one(A);let u=await Q.one(A);for(let h=0;h<2&&u>7;h++)u=Math.min(u,await Q.one(A));if(jt=Ge=u,!(u>7)||B>=ge.length-1)return;ht(B+1),A()}let t=new Uint8Array(4),n=()=>new Promise(u=>setTimeout(u,60)),a=()=>{let u=1e9;for(let h=0;h<5;h++){let p=performance.now();A(),F.readPixels(0,0,1,1,F.RGBA,F.UNSIGNED_BYTE,t),h&&(u=Math.min(u,performance.now()-p))}return u};ee(performance.now());let r=a();for(;r>9&&B<ge.length-1&&(await n(),r=a(),!(r<=9));)ht(B+1),r=a();jt=r}let Xt=0;function Un(e){if(Me=0,M)return;Q&&Q.poll();let t=performance.now(),n=e-Math.max(Ae,Ye+2500);if(Je&&(wt.push(e-Je),wt.length>90&&wt.shift()),Je=e,Ze+=((n<5e3&&!x?1:0)-Ze)*Math.min(1,(e-Se)/900),Lo+=Math.min(.05,(e-Se)/1e3||0)*Ze,j&&Dt&&!me&&!Jt()&&n>1200){Se=He=e,_t=!1,v.info.reset(),v.render(Ct,Eo),Wo(),s.debug&&qo(performance.now()-t),Ze>.02?G():(Je=0,Fo(e));return}me=!1,ee(e);let a=Q&&Q.begin(u=>{u>=0&&(Ge=Ge>=0?Ge*.7+u*.3:u)});A(),a&&Q.end();let r=performance.now()-t;if(Ut++,Xt=Xt*.8+r*.2,_t&&e-Se<200){let u=e-Se;if(Pe=Pe*.92+u*.08,ke=Pe>26?ke+1:Math.max(0,ke-1),Yt=Yt*.995+(u<20?1:0),ke>50&&Yt>20){if(B<ge.length-1)mt=!0;else if(Pe>50&&++ke>170){ye("too slow to draw even at the lowest level");return}}}Se=e,_t=Jt(),Dt||(Dt=!0,s.onReady&&s.onReady()),Zt(),s.debug&&qo(r),Fo(e)}let We={x:0,y:0,s:0};function Zt(){pe.copy(c.cube.position).project(l),We.x=(pe.x*.5+.5)*Ao,We.y=(-pe.y*.5+.5)*Oe,We.s=Oe*(L.cubeHalf*2)/(2*Math.tan(re.degToRad(l.fov/2))*l.position.distanceTo(c.cube.position))/Nt,s.onTurn&&s.onTurn(-o.turn.x/Ie),s.onCube&&s.onCube(We.x,We.y,We.s,{mode:k,there:o.fly.x<.03})}let me=!0,ve=0,Jt=()=>!Z||d.on||Qe>0||ve>0||performance.now()-vt<2200||o.night.x>.01&&!x||Co.some(e=>e.moving)||i.uWaveAmp.value>0||k==="finale"&&J&&performance.now()-yt<1400;function Fo(e){if(!(!ie||eo||document.hidden)){if(Jt()||e-Ae<1200||j&&Ze>.02)return G();Je=0,mt&&B<ge.length-1&&(mt=!1,ke=0,Pe=14,ht(B+1),et())}}let eo=document.body.classList.contains("sheet-on");addEventListener("dp:cover",e=>{eo=e.detail,me=!0,G()});let G=()=>{xt&&!M&&!Me&&ie&&!eo&&!document.hidden&&(Me=requestAnimationFrame(Un))},et=()=>{M||(ee(performance.now()),A(),Zt())},Vo=e=>{let t=f.getBoundingClientRect(),n=(e.clientX-t.left)/t.width*2-1,a=(e.clientY-t.top)/t.height*2-1;return Math.abs(n)>1.05||a<-1.05||a>1.3?!1:(o.px.to=g(n,-1,1),o.py.to=g(a,-1,1),Ce.set(n,-a),Bt=!0,Ae=performance.now(),!0)},Go=()=>{Le.setFromCamera(Ce,l);let e=Le.intersectObjects(Dn,!1)[0];return e?e.object:null},No=new lo().setFromObject(c.D).union(new lo().setFromObject(c.P)),Ko=()=>{o.turn.x=o.turn.to=d.a,o.nod.x=o.nod.to=d.n,o.turn.v=o.nod.v=0,N()},On=e=>{if(!ie||M||d.id!==null||e.pointerType==="mouse"&&e.button)return;let t=e.target;if(!(f.closest("section")||f.parentElement).contains(t)||t.closest("a,button,input,[role=slider]"))return;let a=f.getBoundingClientRect();Ce.set((e.clientX-a.left)/a.width*2-1,1-(e.clientY-a.top)/a.height*2),!(Go()===c.cube||!Le.ray.intersectsBox(No))&&(d.id=e.pointerId,d.on=!1,d.x=e.clientX,d.y=e.clientY,d.a0=o.turn.x,d.n0=o.nod.x,d.v=0,d.t=performance.now(),d.k=1/(1.45*f.clientHeight/(2*Math.tan(re.degToRad(l.fov/2))*l.position.distanceTo(qe))))},In=e=>{if(e.pointerId!==d.id)return!1;let t=e.clientX-d.x,n=e.clientY-d.y;if(!d.on)return Math.abs(t)<6&&(e.pointerType!=="mouse"||Math.abs(n)<6)?!1:(d.on=!0,d.x=e.clientX,d.y=e.clientY,s.onDrag&&s.onDrag(!0),!0);let a=Kt(d.a0-t*d.k,Ie),r=performance.now();return d.v=H(d.v,(a-d.a)/Math.max(.008,(r-d.t)/1e3),.4),d.t=r,d.a=a,d.n=e.pointerType==="mouse"?g(Kt(d.n0+n*d.k*.5,.2),-.1,.3):d.n0,Ko(),!0},Do=e=>{e.pointerId===d.id&&(d.id=null,d.on&&(d.on=!1,o.turn.to=o.nod.to=0,x?(o.turn.set(0),o.nod.set(0)):o.turn.v=performance.now()-d.t<80?g(d.v,-3,3):0,s.onDrag&&s.onDrag(!1),N()))};addEventListener("pointerup",Do),addEventListener("pointercancel",Do),document.addEventListener("selectstart",e=>{d.id!==null&&e.preventDefault()});let qn=e=>{if(!In(e)&&!(x||!ie)){if(!Vo(e)){O&&(O=null,s.onHover&&s.onHover(null));return}if(e.pointerType==="mouse"){let t=e.target,n=f.closest("section")||f.parentElement,a=t===f||t.dataset&&t.dataset.heroCube!==void 0||n.contains(t)&&!t.closest("a,button"),r=t.dataset&&t.dataset.heroCube!==void 0?c.cube:a?Go():null;!r&&a&&Le.ray.intersectsBox(No)&&(r=c.D),r!==O&&(O=r,s.onHover&&s.onHover(r?r.name:null))}G()}};addEventListener("pointermove",qn,{passive:!0}),addEventListener("pointerdown",e=>{On(e),!x&&ie&&Vo(e)&&G()},{passive:!0});let _o=0,to=scrollY,Bo=0,bt=()=>{if(x)return 0;if(k==="hero")return g((scrollY/Oe-.03)/.52,0,1);let e=Math.max(1,innerHeight),t=f.getBoundingClientRect().top,n=document.documentElement.scrollHeight-e-scrollY;return g(((t-Math.max(0,t-n))/e-.04)/.74,0,1)},Uo=(e,t)=>{e!==o.fly.to&&(o.fly.k=t?26:70,o.fly.c=t?10.2:16.7,o.fly.to=e,Ae=performance.now(),G())},Oo=()=>_o*(k==="hero"?1:-1),jn=()=>{M||Uo(bt()>(Oo()>=0?.25:.75)?1:0,!0)},oo=()=>{clearTimeout(Bo),o.fly.to>0&&o.fly.to<1&&(Bo=setTimeout(jn,260))},no=()=>{if(M)return;let e=scrollY,t=bt();if(e!==to&&(_o=Math.sign(e-to)),to=e,Uo(t<=0||t>=1?t:Oo()>0?Math.max(o.fly.to,t):Math.min(o.fly.to,t)),oo(),k!=="hero")return;let n=x?0:g(scrollY/Oe,0,1);n!==ae&&(ae=n,Ae=performance.now(),G())};addEventListener("scroll",no,{passive:!0}),new IntersectionObserver(e=>{ie=e[e.length-1].isIntersecting,ie||(o.on.set(o.on.to),o.fly.set(o.fly.to)),me=!0,G()}).observe(f),document.addEventListener("visibilitychange",()=>{He=performance.now(),me=!0,G()}),new ResizeObserver(()=>{xt&&(fe(),et(),G())}).observe(f),f.addEventListener("webglcontextlost",e=>{e.preventDefault(),ye("the graphics context was lost")});let tt,Io=0;function qo(e){tt||(tt=document.createElement("pre"),tt.style.cssText="position:fixed;left:8px;bottom:8px;z-index:99;margin:0;padding:8px 10px;font:11px/1.45 ui-monospace,monospace;color:#9ff;background:#000c;border-radius:6px;pointer-events:none",document.body.append(tt));let t=performance.now();Ot=Ot*.9+1e3/Math.max(1,t-Io)*.1,Io=t,tt.textContent=`${k}  ${Ot.toFixed(0)} fps  frame ${e.toFixed(1)} ms
level ${B}  dpr ${dt.toFixed(2)}  buffer ${f.width}x${f.height}
mirror ${E?E.width+"x"+E.height+" x"+E.samples:"off"}  air ${V.air?"on":"off"}
calls ${It}  tris ${qt}
intro ${ze} ${Z?"done":U.toFixed(2)}  hover ${O?O.name:"-"}
scroll ${ae.toFixed(2)}  light ${o.on.x.toFixed(2)}  build 4ea0125aeb`}fe(),o.fly.set(bt()),await Bn(),xt=!0,no(),oo(),He=performance.now(),G();let N=()=>{Ae=performance.now(),me=!0,G()},jo={pulse(){if(M||o.fly.x>.03)return;let e=performance.now();Xe=e-Po<2600?Xe+1:1,Po=e;let t=o.night.to>.5;(t||Xe>=3)&&e-zo>1200?(zo=e,o.night.to=t?0:1,Xe=ve=0,x&&o.night.set(o.night.to),s.onNight&&s.onNight(!t)):Xe===2&&!x&&(o.night.to=.42,ve=e+520),x||($e=e+60,gt=.8,vt=e+90,o.press.to=.11,Qe=e+130,o.cubeGlow.v+=7),N()},held(e){x||M||(o.press.to=e?.06:0,N())},turn(e){return M?0:(o.turn.to=-g(e,-1,1)*Ie,x&&o.turn.set(o.turn.to),N(),Math.round(re.radToDeg(-o.turn.to)))},grab(e){M||(d.a=Kt(-e*Ie,Ie),d.n=0,Ko())},release(){o.turn.to=o.nod.to=0,x&&o.turn.set(0),N()},exit(e){bo=e,me=!0},wire(e){M||(e&&!ct&&Fn(),o.wire.to=e?1:0,x&&o.wire.set(o.wire.to),N())},adjust(e,t){e in ne&&(ne[e]=t,N())},layer(e){i.uDbg.value=e,N()},night:e=>(e!==void 0&&(o.night.to=e?1:0,x&&o.night.set(o.night.to),N()),o.night.to>.5),project:e=>e.map(t=>(pe.set(...t).project(l),[(pe.x*.5+.5)*f.clientWidth,(-pe.y*.5+.5)*f.clientHeight])),cubePlace:()=>c.cube.position.toArray(),inset(e){M||(e?(pt=e,o.inset.to=1):o.inset.to=0,x&&o.inset.set(o.inset.to),e&&(fe(),et()),N())},onStrand:(e,t)=>c[e].localToWorld(pe.set(...t)).toArray(),hoverCube(e){O=e?c.cube:O===c.cube?null:O,N()},mode(e,t){e===k||M||(k=e,O=null,o.turn.set(0),o.nod.set(0),d.id=null,d.on=!1,o.night.set(0),ve=0,e==="hero"?(J=!1,o.lit.set(1),ae=-1,no()):(o.lit.set(0),o.on.set(0)),o.fly.set(bt()),e!=="hero"&&(t||o.fly.x<.02)&&(o.fly.set(t?0:o.fly.x),o.on.set(1),J=!0,yt=-1e9,o.lit.set(1),i.uReveal.value=16,s.onLand&&s.onLand()),oo(),o.px.set(0),o.py.set(0),Ce.set(9,9),Bt=!1,fe(),et(),N())},reframe(){xt&&(fe(),et(),G())},state:()=>({mode:k,fly:o.fly.x,turn:o.turn.x,night:o.night.to>.5,wire:o.wire.to>.5,landed:J}),seek(e,t="full"){cancelAnimationFrame(Me),Me=-1,ze=t,Ut=9,Z=he=t!=="full",$e=-1e9;for(let n in o)o[n].set(n==="cubeGlow"?t==="full"?.08:1:n==="lit"||n==="on"?1:0);vt=-1e9,Ye=He=1e6;for(let n=1e6;n<=1e6+e*1e3+.5;n+=1e3/60)ee(n);A(),Zt()},info:()=>({level:B,dpr:dt,canvas:[f.width,f.height],mirror:E?[E.width,E.height,E.samples]:null,air:V.air,intro:ze,introDone:Z,firstMs:jt,gpu:Ge,frameMs:Pe,calls:It,triangles:qt,drawing:!!Me,ms:Xt,gaps:wt.slice(),visible:ie,exposure:i.uExposure.value,textures:v.info.memory.textures,build:"4ea0125aeb"})};return s.debug&&(jo.dbg={G:i,S:o,part:c,camera:l,scene:q,view(e){i.uDbg.value=e,A()},wire(e){for(let t in c)c[t].material.wireframe=e;A()},level(e){ht(e),ee(performance.now()),A()},less(){mt=!0},redraw(){ee(performance.now()),A()},cover(e,t,n){let a=q.background,r=ae;q.background=new I(60,0,60),o.px.set(e),o.py.set(t),n!=null&&k==="hero"&&(ae=n),ee(performance.now()),A();let u=f.width,h=f.height,p=new Uint8Array(u*h*4);F.readPixels(0,0,u,h,F.RGBA,F.UNSIGNED_BYTE,p);let m=0,T=u,y=-1,b=h,P=-1;for(let z=0,K=0;z<p.length;z+=4,K++)if(p[z]-p[z+1]>40&&p[z+2]-p[z+1]>40){m++;let we=K%u,R=h-1-(K/u|0);we<T&&(T=we),we>y&&(y=we),R<b&&(b=R),R>P&&(P=R)}return q.background=a,ae=r,o.px.set(0),o.py.set(0),ee(performance.now()),A(),m?{n:m,box:[T,b,y,P],of:[u,h]}:0},time(e=30){let t=new Uint8Array(4),n=[];for(let a=0;a<e;a++){let r=performance.now();A(),F.readPixels(0,0,1,1,F.RGBA,F.UNSIGNED_BYTE,t),n.push(performance.now()-r)}return n.sort((a,r)=>a-r),{median:n[e>>1],p95:n[Math.floor(e*.95)],min:n[0]}}}),jo}export{ra as mount};
