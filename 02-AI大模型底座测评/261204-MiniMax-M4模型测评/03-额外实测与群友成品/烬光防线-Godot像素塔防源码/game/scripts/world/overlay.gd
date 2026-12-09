class_name Overlay
extends Node2D
## Drawn above the battlefield: build preview, range rings, spell radius.

var battle: Battle

func _process(_delta: float) -> void:
	queue_redraw()

func _draw() -> void:
	if battle == null:
		return
	var b := battle
	if b.building != "":
		for p: Vector2 in b.build_spots:
			draw_rect(Rect2(p.x - 1.0, p.y - 1.0, 2.0, 2.0), Color(0.6, 0.9, 1.0, 0.2))
		var ok := b.gold >= int(Towers.ALL[b.building]["cost"]) and b.can_place(b.hover)
		_ring(b.hover, b.build_range(b.building), Color(0.5, 1.0, 0.6, 0.9) if ok else Color(1.0, 0.4, 0.4, 0.9))
		var t := Art.tower_icon(b.building)
		draw_texture(t, b.hover - Vector2(floorf(t.get_width() / 2.0), t.get_height() - 4.0), Color(1, 1, 1, 0.75) if ok else Color(1.0, 0.5, 0.5, 0.6))
	if b.selected != null and is_instance_valid(b.selected):
		_ring(b.selected.position, b.selected.reach(), Color(0.45, 0.9, 1.0, 0.85))
		var p := b.selected.position
		for c: Vector2 in [Vector2(-15, 3), Vector2(13, 3), Vector2(-15, -37), Vector2(13, -37)]:
			draw_rect(Rect2(p + c, Vector2(2, 2)), Color("ffe98a"))
	if b.aiming != "":
		_ring(b.hover, float(Spells.ALL[b.aiming]["radius"]), Color(1.0, 0.8, 0.4, 0.9))

func _ring(c: Vector2, r: float, col: Color) -> void:
	if r <= 0.0:
		return
	draw_circle(c, r, Color(col.r, col.g, col.b, 0.07))
	draw_arc(c, r, 0.0, TAU, 72, col, 1.0, false)
