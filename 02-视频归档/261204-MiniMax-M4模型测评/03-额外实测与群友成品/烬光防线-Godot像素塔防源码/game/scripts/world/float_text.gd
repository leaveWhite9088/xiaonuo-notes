class_name FloatText
extends Node2D
## A number or word that pops up, drifts and fades.

var text := ""
var color := Color.WHITE
var life := 0.8
var rise := 22.0
var t := 0.0

static func pop(parent: Node, pos: Vector2, text: String, color: Color, long: bool = false) -> FloatText:
	var f := FloatText.new()
	f.text = text
	f.color = color
	f.position = pos
	f.life = 1.1 if long else 0.75
	parent.add_child(f)
	return f

func _process(delta: float) -> void:
	t += delta
	if t >= life:
		queue_free()
		return
	position.y -= rise * (1.0 - t / life) * delta * 2.0
	queue_redraw()

func _draw() -> void:
	var a := clampf((life - t) / 0.3, 0.0, 1.0)
	var f := Ui.font
	var x := -floorf(f.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 12).x / 2.0)
	var dark := Color(0.03, 0.03, 0.07, a)
	for o: Vector2 in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(1, 1)]:
		draw_string(f, Vector2(x, 0) + o, text, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, dark)
	draw_string(f, Vector2(x, 0), text, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(color, a))
