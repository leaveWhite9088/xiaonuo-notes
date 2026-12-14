class_name PathData
## A path enemies walk: control points with their corners rounded off, and lookups by distance.

var points := PackedVector2Array()
var cum := PackedFloat32Array()
var length := 0.0

func _init(ctrl: Array) -> void:
	var raw := PackedVector2Array()
	for i in ctrl.size():
		var p: Vector2 = ctrl[i]
		if i == 0 or i == ctrl.size() - 1:
			raw.append(p)
			continue
		var a: Vector2 = ctrl[i - 1]
		var b: Vector2 = ctrl[i + 1]
		var r := minf(24.0, minf(p.distance_to(a), p.distance_to(b)) * 0.45)
		var p1 := p - (p - a).normalized() * r
		var p2 := p + (b - p).normalized() * r
		for k in 7:
			var t := k / 6.0
			raw.append(p1 * (1.0 - t) * (1.0 - t) + p * 2.0 * t * (1.0 - t) + p2 * t * t)
	points = raw
	cum.append(0.0)
	for i in range(1, points.size()):
		cum.append(cum[i - 1] + points[i - 1].distance_to(points[i]))
	length = cum[cum.size() - 1]

func _seg(d: float) -> int:
	var lo := 0
	var hi := cum.size() - 1
	while hi - lo > 1:
		@warning_ignore("integer_division")
		var mid := (lo + hi) / 2
		if cum[mid] <= d:
			lo = mid
		else:
			hi = mid
	return lo

## The point at distance d along the path. Past the start it carries on straight back off the map.
func pos_at(d: float) -> Vector2:
	if d <= 0.0:
		return points[0] + (points[0] - points[1]).normalized() * -d
	if d >= length:
		return points[points.size() - 1]
	var i := _seg(d)
	var span := cum[i + 1] - cum[i]
	return points[i].lerp(points[i + 1], (d - cum[i]) / span if span > 0.0 else 0.0)

## The direction of travel at distance d.
func dir_at(d: float) -> Vector2:
	var i := _seg(clampf(d, 0.0, length))
	return (points[i + 1] - points[i]).normalized()

## The shortest distance from a point to the path.
func distance_to(p: Vector2) -> float:
	var best := INF
	for i in points.size() - 1:
		var a := points[i]
		var b := points[i + 1]
		var q := a + (b - a) * clampf((p - a).dot(b - a) / maxf(0.0001, (b - a).length_squared()), 0.0, 1.0)
		best = minf(best, p.distance_to(q))
	return best
