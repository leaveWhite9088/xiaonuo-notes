shader_type canvas_item;
// Light moving over ponds and lava. The sprite's own texture is the mask: white is liquid.
uniform vec4 light : source_color = vec4(0.6, 0.85, 1.0, 1.0);
uniform float amount = 0.4;
uniform float speed = 0.6;

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}

void fragment() {
	if (texture(TEXTURE, UV).r < 0.5) {
		discard;
	}
	// work in screen pixels so the bands stay the size of the art's pixels
	vec2 px = floor(UV * vec2(640.0, 360.0));
	float t = TIME * speed;
	float n = vnoise(px * 0.11 + vec2(t, t * 0.6)) * 0.6 + vnoise(px * 0.23 - vec2(t * 1.3, t * 0.4)) * 0.4;
	float band = step(0.6, n) * 0.55 + step(0.72, n) * 0.45;
	COLOR = vec4(light.rgb, band * amount);
}
