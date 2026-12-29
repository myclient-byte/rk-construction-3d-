// Shared sky model. Every surface fades into the exact sky colour behind it,
// so distance reads as real dusk haze instead of flat fog.
export const SKY = /* glsl */ `
uniform float uNight;
uniform vec3 uSun;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
vec3 skyBase(vec3 d){
  float h = max(d.y, 0.);
  vec2 az = normalize(d.xz + 1e-5);
  float a = dot(az, normalize(uSun.xz))*.5+.5;
  vec3 horWarm = mix(vec3(1.,.66,.30), vec3(.80,.36,.16), uNight);
  vec3 horCool = mix(vec3(.62,.76,.98), vec3(.12,.24,.62), uNight);
  vec3 mid     = mix(vec3(.20,.50,.95), vec3(.055,.15,.48), uNight);
  vec3 zen     = mix(vec3(.035,.20,.66), vec3(.02,.055,.25), uNight);
  float warm = pow(a, mix(1.6, 5., uNight));
  vec3 hor = mix(horCool, horWarm, warm);
  vec3 c = mix(hor, mid, smoothstep(0., mix(.24,.16,uNight), h));
  return mix(c, zen, smoothstep(.10,.62,h));
}
`;

export const skyVert = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.); gl_Position = p.xyww; }
`;
export const skyFrag = /* glsl */ `
precision highp float;
varying vec3 vDir;
${SKY}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyBase(d);
  float s = max(dot(d, normalize(uSun)), 0.);
  float day = 1. - uNight;
  c += vec3(1.,.52,.16) * pow(s, 9.) * .34 * day;
  c = mix(c, vec3(1.,.90,.62), smoothstep(.9988,.9993,s) * day);
  c += vec3(1.,.72,.34) * pow(s, 260.) * .55 * day;
  // thin evening cloud bars near the horizon
  float ang = atan(d.z, d.x);
  vec2 az = normalize(d.xz);
  float cl = noise(vec2(az.x*7.+az.y*2.+9., d.y*46.+az.y*3.)) * .6 + noise(vec2(az.y*13.-az.x*5., d.y*105.)) * .4;
  float band = smoothstep(.03,.10,d.y) * (1.-smoothstep(.20,.44,d.y));
  float m = smoothstep(.54,.80,cl) * band;
  vec3 cc = mix(vec3(.10,.30,.78), vec3(1.,.60,.26), pow(max(dot(normalize(d.xz),normalize(uSun.xz)),0.),2.));
  c = mix(c, mix(cc, vec3(.06,.13,.42), uNight), m*.55);
  // stars
  vec2 g = vec2(ang*90., d.y*110.); float st = step(.9965, hash(floor(g))) * smoothstep(.45,.0,length(fract(g)-.5));
  c += st * uNight * smoothstep(.16,.5,d.y) * .8;
  c += (hash(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor = vec4(c,1.);
}
`;

const HAZE = /* glsl */ `
vec3 haze(vec3 c, vec3 wp){
  vec3 v = wp - cameraPosition; float dist = length(v); vec3 d = v/dist;
  float f = 1. - exp(-pow(dist*uFog, 1.35));
  f *= mix(1., .45, smoothstep(0., 70., wp.y));
  return mix(c, skyBase(vec3(d.x, max(d.y,.004), d.z)), clamp(f,0.,1.));
}
`;

// Instanced solids: side-lit by a low sun, filled by blue sky.
export const solidVert = /* glsl */ `
attribute vec3 aCol; attribute float aGlow;
varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying float vGlow; varying vec2 vUv;
void main(){
  vec4 w = modelMatrix * instanceMatrix * vec4(position,1.);
  vN = normalize(mat3(instanceMatrix) * normal);
  vCol = aCol; vGlow = aGlow; vW = w.xyz; vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;
export const solidFrag = /* glsl */ `
precision highp float;
varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying float vGlow; varying vec2 vUv;
uniform float uFog; uniform float uHead; uniform float uTime;
${SKY} ${HAZE}
void main(){
  vec3 n = normalize(vN); vec3 sd = normalize(uSun + vec3(0.,.18,0.));
  float day = 1. - uNight*.94;
  float sun = max(dot(n, sd), 0.);
  float up = n.y*.5+.5;
  vec3 amb = mix(vec3(.36,.45,.72), vec3(.70,.85,1.08), up) * mix(1., .42, uNight);
  float front = max(dot(n, normalize(vec3(.35,.35,.9))),0.);
  vec3 c = vCol * (amb + front*vec3(.20,.24,.34)*mix(1.,.6,uNight));
  c += vCol * vec3(1.45,.74,.26) * sun * day * 1.25;
  c += vec3(1.,.50,.12) * pow(sun, 3.) * day * .16;
  vec3 v = normalize(cameraPosition - vW);
  #ifdef PANEL
    vec2 g = abs(fract(vUv*vec2(10.,4.))-.5); float line = smoothstep(.455,.485,max(g.x,g.y));
    float top = step(.5, n.y);
    vec3 r = reflect(-v, n); float fr = .30 + .70*pow(1.-max(dot(v,n),0.),2.2);
    vec3 refl = skyBase(normalize(vec3(r.x, abs(r.y), r.z)));
    vec3 p = mix(vec3(.03,.10,.42), refl, fr);
    vec2 sv = normalize(vW.xz - cameraPosition.xz); float gl = pow(max(dot(sv, normalize(uSun.xz)),0.), 9.);
    p = mix(p, vec3(1.,.58,.22), gl * .85 * (1.-uNight)); p += vec3(.95,.42,.12) * pow(max(dot(sv, normalize(uSun.xz)),0.), 3.) * .22 * (1.-uNight);
    p = mix(p, vec3(.62,.78,1.)*mix(.9,.3,uNight), line*.42);
    c = mix(c, p, top);
  #endif
  // lit parts switch on once the current has passed them
  float on = smoothstep(0., 10., uHead - vW.x);
  c = mix(c, vec3(1.,.70,.28)*1.05, clamp(vGlow,0.,1.) * on * mix(.72,1.,uNight));
  gl_FragColor = vec4(haze(c, vW), 1.);
}
`;

// Planar shadows: same instances flattened along the sun direction.
export const shadowVert = /* glsl */ `
uniform vec3 uShadowDir; varying vec3 vW;
void main(){
  vec4 w = modelMatrix * instanceMatrix * vec4(position,1.);
  float y = max(w.y - .1, 0.);
  w.xz += uShadowDir.xz * y; w.y = .1;
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}
`;
export const shadowFrag = /* glsl */ `
precision highp float; varying vec3 vW; uniform float uFog;
${SKY} ${HAZE}
void main(){ gl_FragColor = vec4(haze(mix(vec3(.035,.115,.42), vec3(.015,.045,.20), uNight), vW), 1. - uNight*.75); }
`;

export const groundVert = /* glsl */ `
varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }
`;
export const groundFrag = /* glsl */ `
precision highp float; varying vec3 vW; uniform float uFog;
${SKY} ${HAZE}
void main(){
  // farm plots, laid out like the Deccan plateau from the air
  vec2 p = vW.xz + vec2(noise(vW.xz*.008)*46., noise(vW.zx*.008+7.)*46.);
  vec2 cell = floor(p/vec2(62.,38.)); vec2 f = fract(p/vec2(62.,38.));
  float t = hash(cell);
  vec3 c = mix(vec3(.055,.185,.62), vec3(.10,.27,.74), t);
  float rows = sin((t>.5 ? p.x : p.y)*1.9)*.5+.5;
  float near = 1.-smoothstep(60.,170.,length(vW-cameraPosition));
  c *= 1. - rows*.05*near*step(.55,t);
  float edge = smoothstep(.0,.014,min(min(f.x,1.-f.x)*1.6,min(f.y,1.-f.y)));
  c = mix(c*.72, c, edge);
  c *= .92 + .16*noise(vW.xz*.35);
  vec3 v = normalize(vW - cameraPosition);
  vec3 s = normalize(vec3(uSun.x, 0., uSun.z));
  float glare = pow(max(dot(normalize(v.xz), s.xz),0.), 5.);
  c += vec3(1.,.50,.18) * glare * (1.-uNight) * (.10 + .30*smoothstep(40.,240.,length(vW-cameraPosition)));
  c *= mix(1., .40, uNight);
  gl_FragColor = vec4(haze(c, vW), 1.);
}
`;

// The live conductor. Keeps a minimum on-screen width at any distance.
export const lineVert = /* glsl */ `
attribute vec3 aCenter; attribute float aU; uniform float uMin; uniform float uRad; varying float vX; varying vec3 vW; varying float vU;
void main(){
  float dist = distance(cameraPosition, aCenter);
  vec3 p = aCenter + normal * max(uRad, dist*uMin);
  vX = aCenter.x; vW = p; vU = aU; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
export const lineFrag = /* glsl */ `
precision highp float; varying float vX; varying vec3 vW; varying float vU;
uniform float uHead, uTime, uFog;
${SKY} ${HAZE}
void main(){
  float on = smoothstep(0., 5., uHead - vX);
  float run = pow(fract(vU*.011 - uTime*.42), 7.);
  float tip = exp(-abs(uHead - vX)*.10);
  vec3 hot = mix(vec3(1.,.58,.06), vec3(1.,.95,.72), clamp(run*.9+tip,0.,1.));
  vec3 cold = haze(vec3(.05,.14,.46), vW);
  gl_FragColor = vec4(mix(cold, hot, on), 1.);
}
`;
