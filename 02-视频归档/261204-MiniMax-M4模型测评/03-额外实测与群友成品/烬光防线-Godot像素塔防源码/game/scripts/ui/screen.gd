class_name Screen
extends Control
## Base for the menu screens: full-size root, backdrop, fade-in.

var main: Node

func _init() -> void:
	size = Vector2(640, 360)

func _ready() -> void:
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 0.25)
	build()

## Overridden by each screen.
func build() -> void:
	pass

func backdrop(map_id: String, dim: float) -> TextureRect:
	var t := TextureRect.new()
	t.texture = Art.terrain(map_id)
	t.size = Vector2(640, 360)
	add_child(t)
	var d := ColorRect.new()
	d.color = Color(0.03, 0.03, 0.07, dim)
	d.size = Vector2(640, 360)
	d.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(d)
	return t

func heading(text: String, color: Color = Ui.GOLD) -> void:
	var l := Ui.label(text, color, 24)
	l.position = Vector2(0, 14)
	l.size = Vector2(640, 28)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(l)

func back() -> void:
	add_child(Ui.button("返回", func() -> void: main.call("show_title"), Vector2(64, 22)))

func stardust() -> void:
	var h := HBoxContainer.new()
	h.position = Vector2(540, 6)
	h.add_theme_constant_override("separation", 3)
	var t := TextureRect.new()
	t.texture = Art.icon("ui_stardust")
	t.custom_minimum_size = Vector2(12, 12)
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	h.add_child(t)
	h.add_child(Ui.label(str(int(Game.save.get("stardust", 0))), Ui.ACCENT))
	add_child(h)

## A centred panel with a title.
func panel(x: float, y: float, w: float, h: float) -> Panel:
	var p := Panel.new()
	p.position = Vector2(x, y)
	p.size = Vector2(w, h)
	p.add_theme_stylebox_override("panel", Ui.box(Color(0.06, 0.07, 0.12, 0.9), Color("343c5c"), 6))
	add_child(p)
	return p
