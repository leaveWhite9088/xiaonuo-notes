extends SceneTree
## Prints what the baked font holds for a few characters.
func _init() -> void:
	var f: FontFile = load("res://assets/fonts/pixel-font.res")
	var src: FontFile = load("res://assets/fonts/fusion-pixel-12px-zh_hans.ttf")
	for c: int in [0x20, 0x41, 0x61, 0xB7, 0xFF08, 0xFF09, 0x70EC, 0x3002]:
		var gi := f.get_glyph_index(12, c, 0)
		var si := src.get_glyph_index(12, c, 0)
		src.render_glyph(0, Vector2i(12, 0), si)
		var r := src.get_glyph_uv_rect(0, Vector2i(12, 0), si)
		print("U+%04X baked has=%s idx=%d adv=%s | source idx=%d uv=%s adv=%s" % [c, f.has_char(c), gi, f.get_glyph_advance(0, 12, gi), si, r, src.get_glyph_advance(0, 12, si)])
	quit()
