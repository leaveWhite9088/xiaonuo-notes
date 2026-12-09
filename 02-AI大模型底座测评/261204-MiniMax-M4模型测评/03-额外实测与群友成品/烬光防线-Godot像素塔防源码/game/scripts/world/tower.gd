class_name Tower
extends Node2D
## A tower: picks targets, attacks on its own clock, and keeps the bookkeeping for upgrades.

const MODES: Array[String] = ["first", "last", "strong", "weak", "close"]
const MODE_NAMES: Dictionary = {"first": "最前", "last": "最后", "strong": "最强", "weak": "最弱", "close": "最近"}

var battle: Node
var id := ""
var def: Dictionary = {}
var step := 0                 # 0..2 base levels, 3..4 the chosen branch
var spec := ""                # "", "a" or "b"
var stats: Dictionary = {}
var cd := 0.3
var mode := 0
var invested := 0
var kills := 0
var dealt := 0.0
var stun_t := 0.0
var buff := Vector3.ZERO      # x: damage, y: range, z: rate, from nearby chapels

var _target: Enemy
var _beam_t := 0.0
var _beam_pts := PackedVector2Array()
var _beam_jag := 0.0
var _aux := 2.5
var _smite := 1.0
var _kick := 0.0
var _spin := 0.0
var _base: Sprite2D

func setup(p_battle: Node, p_id: String) -> void:
	battle = p_battle
	id = p_id
	def = Towers.ALL[p_id]
	invested = int(def["cost"])
	refresh()
	set_base(Art.build_tower(self))

func set_base(s: Sprite2D) -> void:
	_base = s

func refresh() -> void:
	stats = Towers.stats(id, step, spec)
	cd = minf(cd, 0.3)
	_beam_t = 0.0
	_target = null

func reach() -> float:
	return float(stats.get("range", stats.get("radius", 60.0))) * (1.0 + float(battle.mods["range"]) + buff.y)

func power() -> float:
	return 1.0 + float(battle.mods["dmg_all"]) + float(battle.mods["dmg_" + str(def["element"])]) + buff.x

func pace() -> float:
	return float(stats.get("rate", 1.0)) * (1.0 + float(battle.mods["rate"]) + buff.z)

func title() -> String:
	return str(def["name"]) if step < 3 else str(def["specs"][spec]["name"])

func muzzle() -> Vector2:
	return position + (stats["muzzle"] as Vector2)

func _process(delta: float) -> void:
	_kick = maxf(0.0, _kick - delta * 7.0)
	_base.scale = Vector2(1.0 + 0.14 * _kick, 1.0 - 0.14 * _kick)
	if stun_t > 0.0:
		stun_t -= delta
		_spin += delta
		queue_redraw()
		return
	cd -= delta
	var atk: String = stats["attack"]
	if stats.get("pulse", false):
		if cd <= 0.0 and not battle.enemies.is_empty():
			battle.pulse(self, reach(), float(stats["dmg"]), stats.get("onhit", {}), "ice", "c_nova")
			cd = 1.0 / pace()
	elif atk == "shot" or atk == "lob":
		if cd <= 0.0:
			var tgt := pick()
			if tgt != null:
				_fire(tgt)
				cd = 1.0 / pace()
				if randf() < float(battle.mods["proc_twin"]):
					cd = 0.08
			else:
				cd = 0.12
	elif atk == "chain":
		if cd <= 0.0:
			var tgt := pick()
			if tgt != null:
				_chain(tgt)
				cd = 1.0 / pace()
				if randf() < float(battle.mods["proc_twin"]):
					cd = 0.08
			else:
				cd = 0.12
	elif atk == "beam":
		_beam(delta)
	elif atk == "aura":
		_smite -= delta
		if _smite <= 0.0:
			var keep := mode
			mode = 2
			var tgt := pick()
			mode = keep
			if tgt != null:
				battle.smite(self, tgt, float(stats["smite"][0]), int(stats.get("smite_chain", 0)))
				_smite = float(stats["smite"][1])
			else:
				_smite = 0.2
	if stats.has("clap"):
		_aux -= delta
		if _aux <= 0.0:
			_aux = float(stats["clap"][1])
			battle.pulse(self, reach(), float(stats["clap"][0]), {}, "bolt", "l_clap", 0.35)
	elif stats.has("hands"):
		_aux -= delta
		if _aux <= 0.0:
			_aux = float(stats["hands"][1])
			battle.hands(self, reach(), float(stats["hands"][0]), float(stats["hands"][2]))
	queue_redraw()

## The best target in range for the current targeting mode.
func pick() -> Enemy:
	var best: Enemy = null
	var best_v := 0.0
	var r := reach()
	var ground: bool = def.get("ground", false)
	for e: Enemy in battle.enemies:
		if not e.alive or (ground and e.flying):
			continue
		var d := position.distance_to(e.position)
		if d > r + e.radius * 0.5:
			continue
		var v := 0.0
		match MODES[mode]:
			"first":
				v = e.dist / e.path.length
			"last":
				v = -e.dist / e.path.length
			"strong":
				v = e.hp
			"weak":
				v = -e.hp
			_:
				v = -d
		if best == null or v > best_v:
			best = e
			best_v = v
	return best

func _fire(tgt: Enemy) -> void:
	var n := int(stats.get("multishot", 1))
	var list: Array = [tgt]
	if n > 1:
		var others: Array = []
		var ground: bool = def.get("ground", false)
		for e: Enemy in battle.enemies:
			if e != tgt and e.alive and not (ground and e.flying) and position.distance_to(e.position) <= reach():
				others.append(e)
		others.sort_custom(func(a: Enemy, b: Enemy) -> bool:
			return a.position.distance_squared_to(tgt.position) < b.position.distance_squared_to(tgt.position))
		list.append_array(others.slice(0, n - 1))
	if id == "ballista":
		_base.flip_h = tgt.position.x < position.x
	for e: Enemy in list:
		battle.shoot(self, e, muzzle())
	_kick = 1.0

func _chain(tgt: Enemy) -> void:
	var hits: Array = [tgt]
	var cur := tgt
	for i in int(stats["chain"]):
		var nxt: Enemy = null
		var bd := 72.0
		for e: Enemy in battle.enemies:
			if e.alive and not hits.has(e):
				var d := e.position.distance_to(cur.position)
				if d < bd:
					nxt = e
					bd = d
		if nxt == null:
			break
		hits.append(nxt)
		cur = nxt
	var from := muzzle()
	var dmg := float(stats["dmg"])
	for e: Enemy in hits:
		Bolt.strike(battle.air_fx, from, e.hit_pos())
		Fx.play(battle.air_fx, stats["impact"], e.hit_pos())
		battle.hit_enemy(e, dmg, "bolt", self, {"stun": float(stats["stun"])})
		dmg *= 1.0 - float(stats["decay"])
		from = e.hit_pos()
	Sfx.play("zap")
	_kick = 1.0

func _beam(delta: float) -> void:
	var tgt: Enemy = _target if is_instance_valid(_target) else null
	if tgt == null or not tgt.alive or position.distance_to(tgt.position) > reach() + 8.0:
		tgt = pick()
		if tgt != _target:
			_beam_t = 0.0
		_target = tgt
	if tgt == null:
		_beam_pts = PackedVector2Array()
		return
	_beam_t += delta
	var b: Array = stats["beam"]
	var dps := minf(float(b[2]), float(b[0]) + float(b[1]) * _beam_t)
	battle.hit_enemy(tgt, dps * delta, "arcane", self, {"pierce": true, "quiet": true})
	_beam_jag -= delta
	if _beam_jag <= 0.0:
		_beam_jag = 0.05
		_beam_pts = Bolt.jag(stats["muzzle"], tgt.hit_pos() - position, 2.5)
		if randf() < 0.3:
			Fx.play(battle.air_fx, "i_spark", tgt.hit_pos(), {"mod": Color(0.8, 0.6, 1.0)})

func _draw() -> void:
	if stun_t > 0.0:
		for i in 3:
			var a := _spin * 6.0 + i * TAU / 3.0
			draw_rect(Rect2(cos(a) * 7.0 - 1.0, -42.0 + sin(a) * 2.5, 2, 2), Color("ffe98a"))
	if stun_t <= 0.0 and _beam_pts.size() > 1:
		draw_polyline(_beam_pts, Color(0.55, 0.3, 1.0, 0.35), 5.0)
		draw_polyline(_beam_pts, Color(0.75, 0.5, 1.0, 0.85), 3.0)
		draw_polyline(_beam_pts, Color.WHITE, 1.0)
