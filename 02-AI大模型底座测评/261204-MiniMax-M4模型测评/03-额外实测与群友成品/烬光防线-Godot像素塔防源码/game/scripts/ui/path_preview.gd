class_name PathPreview
extends Control
## Draws a map's paths and heart-fire over its preview.

var map_id := ""

func _draw() -> void:
	var m: Dictionary = Maps.ALL[map_id]
	for p: Array in m["paths"]:
		var path := PathData.new(p)
		draw_polyline(path.points, Color(0.03, 0.03, 0.07, 0.9), 7.0)
		draw_polyline(path.points, Color(1.0, 0.83, 0.35, 0.95), 3.0)
	var c: Vector2 = m["core"]
	draw_circle(c, 9.0, Color(0.03, 0.03, 0.07, 0.9))
	draw_circle(c, 7.0, Color(1.0, 0.45, 0.55))
	draw_circle(c, 3.0, Color(1.0, 0.95, 0.8))
