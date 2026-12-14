const THREE = typeof window !== 'undefined' ? window.THREE : require('three');

const vs = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const fs = `
  uniform sampler2D tDiffuse;
  uniform float focus;
  uniform float coc;
  uniform float range;
  uniform float nearK;
  uniform float bloom;
  uniform float bloomAt;
  uniform float sat;
  uniform float contrast;
  uniform float lift;
  uniform float gain;
  uniform vec3 tint;
  uniform float vignette;
  uniform float vigSize;
  uniform float grain;
  uniform float flash;
  uniform float fade;
  varying vec2 vUv;
  float sampleDepth(vec2 uv) { return texture2D(tDiffuse, uv).a; }
  float cocBlur(float depth) { return coc * smoothstep(focus - range, focus + range, depth) * (1.0 + nearK * step(depth, focus)); }
  vec3 satCol(vec3 c, float s) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return mix(vec3(l), c, s); }
  vec3 contrastCol(vec3 c, float con) { return (c - 0.5) * con + 0.5; }
  vec3 liftGain(vec3 c, float l, float g) { return c * g + l; }
  float rand(vec2 co) { return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec4 color = texture2D(tDiffuse, vUv);
    float depth = color.a;
    float blur = cocBlur(depth);
    vec3 col = color.rgb;
    if (blur > 0.001) {
      vec2 offset = blur * vec2(1.0, 1.0) / vec2(textureSize(tDiffuse, 0));
      vec3 sum = col;
      float w = 1.0;
      for (int i = 1; i <= 4; i++) {
        float fi = float(i);
        vec2 o = offset * fi * 0.25;
        vec4 s1 = texture2D(tDiffuse, vUv + o);
        vec4 s2 = texture2D(tDiffuse, vUv - o);
        float w1 = exp(-fi * fi * 0.5);
        float w2 = w1;
        sum += (s1.rgb + s2.rgb) * w1;
        w += w1 + w2;
      }
      col = sum / w;
    }
    if (bloom > 0.0) {
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      if (luma > bloomAt) {
        col += (col - bloomAt) * bloom * 2.0;
      }
    }
    col = satCol(col, sat);
    col = contrastCol(col, contrast);
    col = liftGain(col, lift, gain);
    col *= tint;
    float vig = 1.0 - vignette * smoothstep(vigSize, 1.0, length(vUv - 0.5) * 2.0);
    col *= vig;
    col += vec3(grain) * (rand(vUv * 1000.0 + float(gl_FragCoord.x * gl_FragCoord.y)) - 0.5) * 0.01;
    col = mix(col, vec3(1.0), flash);
    col = mix(col, vec3(0.0), fade);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const PostMaterial = new THREE.ShaderMaterial({
  vertexShader: vs,
  fragmentShader: fs,
  uniforms: {
    tDiffuse: { value: null },
    focus: { value: 10 },
    coc: { value: 0 },
    range: { value: 2 },
    nearK: { value: 0.5 },
    bloom: { value: 0 },
    bloomAt: { value: 0.95 },
    sat: { value: 1 },
    contrast: { value: 1 },
    lift: { value: 0 },
    gain: { value: 1 },
    tint: { value: new THREE.Color(1, 1, 1) },
    vignette: { value: 0.5 },
    vigSize: { value: 0.5 },
    grain: { value: 1.5 },
    flash: { value: 0 },
    fade: { value: 0 },
  },
});

export function applyLook(mat, look) {
  if (look.bg !== undefined) mat.uniforms.tint.value.setStyle(look.bg);
  if (look.focus !== undefined) mat.uniforms.focus.value = look.focus;
  if (look.coc !== undefined) mat.uniforms.coc.value = look.coc;
  if (look.range !== undefined) mat.uniforms.range.value = look.range;
  if (look.nearK !== undefined) mat.uniforms.nearK.value = look.nearK;
  if (look.bloom !== undefined) mat.uniforms.bloom.value = look.bloom;
  if (look.bloomAt !== undefined) mat.uniforms.bloomAt.value = look.bloomAt;
  if (look.sat !== undefined) mat.uniforms.sat.value = look.sat;
  if (look.contrast !== undefined) mat.uniforms.contrast.value = look.contrast;
  if (look.lift !== undefined) mat.uniforms.lift.value = look.lift;
  if (look.gain !== undefined) mat.uniforms.gain.value = look.gain;
  if (look.tint !== undefined) mat.uniforms.tint.value.set(look.tint);
  if (look.vignette !== undefined) mat.uniforms.vignette.value = look.vignette;
  if (look.vigSize !== undefined) mat.uniforms.vigSize.value = look.vigSize;
  if (look.grain !== undefined) mat.uniforms.grain.value = look.grain;
  if (look.flash !== undefined) mat.uniforms.flash.value = look.flash;
  if (look.fade !== undefined) mat.uniforms.fade.value = look.fade;
}