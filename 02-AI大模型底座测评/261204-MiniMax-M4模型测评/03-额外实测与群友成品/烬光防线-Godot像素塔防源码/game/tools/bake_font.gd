extends SceneTree
## Bakes the pixel font into a bitmap FontFile.
##
## Every character the game's scripts use is rendered once, here on the desktop, into a single
## texture. A bitmap font needs no FreeType at run time, so it draws the same on every platform.
##
##   godot --headless --path game -s res://tools/bake_font.gd

const SRC := "res://assets/fonts/fusion-pixel-12px-zh_hans.ttf"
const OUT := "res://assets/fonts/pixel-font.res"
const SIZE := Vector2i(12, 0)
const ATLAS := 512

func _init() -> void:
	var src: FontFile = load(SRC)
	var chars := {}
	_collect("res://scripts", chars)
	for c in range(0x20, 0x7f):
		chars[c] = true
	var keys: Array = chars.keys()
	keys.sort()
	var out := FontFile.new()
	out.antialiasing = TextServer.FONT_ANTIALIASING_NONE
	out.hinting = TextServer.HINTING_NONE
	out.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED
	out.generate_mipmaps = false
	out.allow_system_fallback = false
	out.oversampling = 1.0
	out.fixed_size = 12
	out.fixed_size_scale_mode = TextServer.FIXED_SIZE_SCALE_INTEGER_ONLY
	out.set_cache_ascent(0, 12, src.get_cache_ascent(0, 12))
	out.set_cache_descent(0, 12, src.get_cache_descent(0, 12))
	out.set_cache_underline_position(0, 12, src.get_cache_underline_position(0, 12))
	out.set_cache_underline_thickness(0, 12, src.get_cache_underline_thickness(0, 12))
	out.set_cache_scale(0, 12, 1.0)
	var atlas: Image = null
	var pages := {}
	var x := 1
	var y := 1
	var row_h := 0
	var n := 0
	for code: int in keys:
		var gi := src.get_glyph_index(12, code, 0)
		if gi == 0:
			continue
		src.render_glyph(0, SIZE, gi)
		var rect := src.get_glyph_uv_rect(0, SIZE, gi)
		var w := int(rect.size.x)
		var h := int(rect.size.y)
		if w <= 0 or h <= 0:
			# Nothing to draw (a space), but its advance still matters: register it so it is not "missing".
			out.set_glyph_texture_idx(0, SIZE, code, 0)
			out.set_glyph_uv_rect(0, SIZE, code, Rect2())
			out.set_glyph_size(0, SIZE, code, Vector2.ZERO)
			out.set_glyph_offset(0, SIZE, code, Vector2.ZERO)
			out.set_glyph_advance(0, 12, code, src.get_glyph_advance(0, 12, gi))
			n += 1
			continue
		var page := src.get_glyph_texture_idx(0, SIZE, gi)
		if not pages.has(page):
			pages[page] = src.get_texture_image(0, SIZE, page)
		var img: Image = pages[page]
		if atlas == null:
			atlas = Image.create(ATLAS, ATLAS, false, img.get_format())
			atlas.fill(Color(0, 0, 0, 1) if img.get_format() == Image.FORMAT_L8 else Color(1, 1, 1, 0))
			print("source atlas format ", img.get_format())
		if x + w + 1 > ATLAS:
			x = 1
			y += row_h + 2
			row_h = 0
		atlas.blit_rect(img, Rect2i(int(rect.position.x), int(rect.position.y), w, h), Vector2i(x, y))
		out.set_glyph_texture_idx(0, SIZE, code, 0)
		out.set_glyph_uv_rect(0, SIZE, code, Rect2(x, y, w, h))
		out.set_glyph_size(0, SIZE, code, src.get_glyph_size(0, SIZE, gi))
		out.set_glyph_offset(0, SIZE, code, src.get_glyph_offset(0, SIZE, gi))
		out.set_glyph_advance(0, 12, code, src.get_glyph_advance(0, 12, gi))
		x += w + 2
		row_h = maxi(row_h, h)
		n += 1
	out.set_texture_image(0, SIZE, 0, atlas)
	var err := ResourceSaver.save(out, OUT)
	print("baked ", n, " glyphs into ", OUT, " (err ", err, "), rows down to y=", y + row_h)
	quit()

## Every non-ASCII character in the scripts, so the baked font covers exactly what the game can show.
func _collect(dir: String, chars: Dictionary) -> void:
	for f: String in DirAccess.get_files_at(dir):
		if f.ends_with(".gd"):
			for c in FileAccess.get_file_as_string(dir + "/" + f):
				if c.unicode_at(0) > 0x7f:
					chars[c.unicode_at(0)] = true
	for d: String in DirAccess.get_directories_at(dir):
		_collect(dir + "/" + d, chars)
