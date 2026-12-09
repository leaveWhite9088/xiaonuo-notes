(function () {
  'use strict';
  var DB = window.DB, G = DB.glScenes;

  // 1 · bird: warm grey evening sky, pale pink puff, dark cloud streaks low in the frame
  G.sky = {
    post: [0.62, 0.085],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 c = mix(vec3(0.385, 0.36, 0.315), vec3(0.685, 0.64, 0.535), smoothstep(-0.5, 0.5, p.y));',
      '  float d = uTime * 0.014;',
      '  float n1 = gfbm(vec2(p.x * 1.15 + d + 2.0, p.y * 3.6 + 1.0));',
      '  float band = smoothstep(-0.32, 0.02, p.y) * smoothstep(0.5, 0.2, p.y);',
      '  float cl = smoothstep(0.4, 0.66, n1) * band;',
      '  c = mix(c, vec3(0.345, 0.325, 0.285), cl * 0.82);',
      '  float n1b = gfbm(vec2(p.x * 2.3 - d * 1.3 + 8.0, p.y * 6.5 + 4.0));',
      '  c = mix(c, vec3(0.30, 0.285, 0.25), smoothstep(0.55, 0.8, n1b) * band * 0.55);',
      '  vec2 q = (p - vec2(0.02, -0.26)) * vec2(1.25, 3.0);',
      '  float puff = exp(-dot(q, q) * 1.6);',
      '  float pn = gfbm(p * 4.2 + 9.0);',
      '  c = mix(c, vec3(0.80, 0.70, 0.585), puff * smoothstep(0.24, 0.6, pn) * 0.95);',
      '  vec2 q2 = (p - vec2(0.3, -0.13)) * vec2(2.2, 5.0);',
      '  c = mix(c, vec3(0.74, 0.65, 0.545), exp(-dot(q2, q2) * 2.6) * smoothstep(0.36, 0.66, pn) * 0.6);',
      '  float n2 = gfbm(vec2(p.x * 1.8 - d * 1.4 + 5.0, p.y * 5.0 + 13.0));',
      '  float low = smoothstep(0.2, 0.42, p.y) * smoothstep(0.5, 0.76, n2);',
      '  c = mix(c, vec3(0.40, 0.375, 0.32), low * 0.6);',
      '  float n3 = gfbm(vec2(p.x * 3.1 + d * 2.0, p.y * 7.0 + 31.0));',
      '  c *= 0.94 + 0.12 * n3;',
      '  return c;',
      '}'
    ].join('\n')
  };
})();
