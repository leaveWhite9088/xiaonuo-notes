class_name Bolt
extends Node2D
## A lightning arc between two points: jagged, bright for a moment, then gone.

var pts := PackedVector2Array()
var color := Color("9fd8ff")
var width := 1.0
var life := 0.16
var t := 0.0

static func strike(parent: Node, a: Vector2, b: Vector2, c: Color = Color("9fd8ff"), w: float = 1.0) -> Bolt:
	var n := Bolt.new()
	n.pts = jag(a, b, 4.0)
	n.color = c
	n.width = w
	parent.add_child(n)
	return n

## A jagged line from a to b.
static func jag(a: Vector2, b: Vector2, amp: float) -> PackedVector2Array:
	var out := PackedVector2Array([a])
	var d := b - a
	var dist := d.length()
	var steps := maxi(2, int(dist / 9.0))
	var perp := Vector2(-d.y, d.x).normalized()
	for i in range(1, steps):
		out.append(a + d * (float(i) / steps) + perp * randf_range(-amp, amp) * minf(1.0, dist / 40.0))
	out.append(b)
	return out

func _process(delta: float) -> void:
	t += delta
	if t >= life:
		queue_free()
		return
	queue_redraw()

func _draw() -> void:
	var k := 1.0 - t / life
	var c := color
	draw_polyline(pts, Color(c.r, c.g, c.b, 0.3 * k), 5.0 * width)
	draw_polyline(pts, Color(c.r, c.g, c.b, 0.8 * k), 3.0 * width)
	draw_polyline(pts, Color(1.0, 1.0, 1.0, k), 1.0)
