extends Node2D
## Dev view: a grid of effects, each frozen on one frame, to check sheets, pivots and crops.

const CW := 80
const CH := 72

var _keys: Array = []

func setup(prefixes: String) -> void:
	var bg := ColorRect.new()
	bg.color = Color("141824")
	bg.size = Vector2(640, 360)
	add_child(bg)
	var list: Array = prefixes.split(",") if prefixes != "" else PackedStringArray()
	for k: String in FxManifest.FX:
		if list.is_empty() or list.any(func(p: String) -> bool: return k.begins_with(p)):
			_keys.append(k)
	var i := 0
	for k: String in _keys:
		var m: Dictionary = FxManifest.FX[k]
		var col := i % 8
		var row := i / 8
		var pos := Vector2(col * CW + 40, row * CH + 46)
		var opts := {"speed": 0.0, "frame": int(m["n"] * 0.22)}
		var s: AnimatedSprite2D = Fx.play(self, k, pos, opts)
		s.z_index = 1
		# the pivot: a tick where the effect's own origin sits
		var tick := ColorRect.new()
		tick.color = Color(1, 1, 1, 0.35)
		tick.size = Vector2(1, 1)
		tick.position = pos
		tick.z_index = 2
		add_child(tick)
		var l := Ui.label(k + " " + str(m["w"]) + "x" + str(m["h"]), Ui.DIM)
		l.position = Vector2(col * CW + 3, row * CH + 60)
		add_child(l)
		i += 1
	print("gallery: ", _keys.size(), " effects")
