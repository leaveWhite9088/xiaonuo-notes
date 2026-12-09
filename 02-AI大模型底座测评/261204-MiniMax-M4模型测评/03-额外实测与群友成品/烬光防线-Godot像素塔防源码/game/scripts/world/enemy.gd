class_name Enemy
extends Node2D
## One enemy walking a path: movement, health, statuses, and the sprite that shows them.

const SHADOW := Color(0.0, 0.0, 0.0, 0.28)

var battle: Node
var id := ""
var def: Dictionary = {}
var path: PathData
var dist := 0.0
var lane := 0.0
var hp := 1.0
var max_hp := 1.0
var armor := 0.0
var speed := 20.0
var radius := 9.0
var flying := false
var boss := false
var alive := true

var stun := 0.0
var stun_kind := ""            # freeze, stun or root
var slow := 0.0
var slow_t := 0.0
var burn := Vector2.ZERO       # x: damage per second, y: seconds left
var poison: Array = []         # of Vector2(damage per second, seconds left)
var curse := 0.0
var curse_t := 0.0
var shred := 0.0
var shred_t := 0.0
var shatter := 0.0             # extra damage taken while frozen
var pyre := 0.0                # blast damage on death while burning (pyre spec)
var plague := false            # passes its poison on when it dies

var _sprite: AnimatedSprite2D
var _mat: ShaderMaterial
var _m: Dictionary
var _cy := -8.0
var _lift := 0.0
var _flash := 0.0
var _bar_t := 0.0
var _face := 1.0
var _hop_t := 0.0
var _hop_left := 0.0
var _gaze_t := 0.0
var _summon_t := 0.0
var _dot := 0.0
var _immune_t := 0.0

func setup(p_battle: Node, p_id: String, p_path: PathData, hp_mult: float, speed_mult: float, p_lane: float) -> void:
	battle = p_battle
	id = p_id
	def = Enemies.ALL[p_id]
	path = p_path
	lane = p_lane
	max_hp = float(def["hp"]) * hp_mult
	hp = max_hp
	armor = float(def["armor"])
	speed = float(def["speed"]) * speed_mult
	radius = float(def["radius"])
	flying = def.get("flying", false)
	boss = def.get("boss", false)
	var body: Array = Enemies.BODY.get(p_id, [-8.0, 0.0])
	_cy = body[0]
	_lift = body[1]
	if def.has("hop"):
		_hop_t = float(def["hop"][0]) * randf_range(0.4, 1.0)
	if def.has("gaze"):
		_gaze_t = float(def["gaze"][0]) * 0.6
	if def.has("summon"):
		_summon_t = float(def["summon"][2]) * 0.6
	_mat = ShaderMaterial.new()
	_mat.shader = preload("res://shaders/flash.gdshader")
	_m = Fx.info(def["fx"])
	_sprite = Fx.loop(self, def["fx"], Vector2.ZERO, {"mat": _mat})
	_place()

## Where shots and effects should land: the middle of the body.
func hit_pos() -> Vector2:
	return position + Vector2(0.0, _cy)

func top_y() -> float:
	return _cy - radius

## Where the enemy will be after dt seconds at its current pace (for leading shots).
func pos_after(dt: float) -> Vector2:
	var d := dist + speed * (1.0 - slow) * (1.0 - float(battle.mods["enemy_speed"])) * dt
	var p := path.pos_at(d)
	var dir := path.dir_at(d)
	return p + Vector2(-dir.y, dir.x) * lane

func _place() -> void:
	var p := path.pos_at(dist)
	var dir := path.dir_at(dist)
	position = p + Vector2(-dir.y, dir.x) * lane
	if absf(dir.x) > 0.3:
		_face = signf(dir.x)
		_sprite.flip_h = _face < 0.0
		_sprite.offset.x = -(float(_m["w"]) - float(_m["ox"])) if _face < 0.0 else -float(_m["ox"])

func _process(delta: float) -> void:
	if not alive:
		return
	_tick(delta)
	queue_redraw()

func _tick(delta: float) -> void:
	if burn.y > 0.0:
		burn.y -= delta
		if burn.y <= 0.0:
			burn = Vector2.ZERO
	for i in range(poison.size() - 1, -1, -1):
		poison[i].y -= delta
		if poison[i].y <= 0.0:
			poison.remove_at(i)
	if slow_t > 0.0:
		slow_t -= delta
		if slow_t <= 0.0:
			slow = 0.0
	if curse_t > 0.0:
		curse_t -= delta
		if curse_t <= 0.0:
			curse = 0.0
	if shred_t > 0.0:
		shred_t -= delta
		if shred_t <= 0.0:
			shred = 0.0
	_dot += delta
	if _dot >= 0.5:
		_dot -= 0.5
		if burn.x > 0.0:
			battle.dot_damage(self, burn.x * 0.5, "fire")
		if alive and not poison.is_empty():
			var tox := 0.0
			for p: Vector2 in poison:
				tox += p.x
			battle.dot_damage(self, tox * 0.5, "poison")
		if not alive:
			return
	if stun > 0.0:
		stun -= delta
		if stun <= 0.0:
			stun_kind = ""
	else:
		var v := speed * (1.0 - slow) * (1.0 - float(battle.mods["enemy_speed"]))
		if def.has("hop"):
			if _hop_left > 0.0:
				_hop_left -= delta
				v *= float(def["hop"][2])
			else:
				_hop_t -= delta
				if _hop_t <= 0.0:
					_hop_t = float(def["hop"][0])
					_hop_left = float(def["hop"][1])
		dist += v * delta
		_place()
		if dist >= path.length:
			battle.leak(self)
			return
	if def.has("regen") and hp < max_hp:
		hp = minf(max_hp, hp + max_hp * float(def["regen"]) * delta)
	if def.has("gaze"):
		_gaze_t -= delta
		if _gaze_t <= 0.0:
			_gaze_t = float(def["gaze"][0])
			battle.gaze(self, float(def["gaze"][1]), float(def["gaze"][2]))
	if def.has("summon"):
		_summon_t -= delta
		if _summon_t <= 0.0:
			_summon_t = float(def["summon"][2])
			battle.summon(self, def["summon"][0], int(def["summon"][1]))
	_visual(delta)

func _visual(delta: float) -> void:
	_flash = maxf(0.0, _flash - delta * 7.0)
	_bar_t = maxf(0.0, _bar_t - delta)
	_immune_t = maxf(0.0, _immune_t - delta)
	var tint := Color.WHITE
	var amt := 0.0
	var frozen := stun > 0.0 and stun_kind == "freeze"
	if frozen:
		tint = Color("8fd8ff")
		amt = 0.7
	elif stun > 0.0:
		tint = Color("ffe98a")
		amt = 0.35
	elif burn.y > 0.0:
		tint = Color("ff8a3a")
		amt = 0.32
	elif not poison.is_empty():
		tint = Color("8be04a")
		amt = 0.35
	elif curse_t > 0.0:
		tint = Color("b070ff")
		amt = 0.3
	elif slow > 0.0:
		tint = Color("7fc8ff")
		amt = 0.28
	_mat.set_shader_parameter("flash", _flash)
	_mat.set_shader_parameter("tint", tint)
	_mat.set_shader_parameter("tint_amount", amt)
	_sprite.speed_scale = 0.0 if frozen else 1.0

## Apply damage. flags: dot (no flash, no numbers), pierce (ignore armor), dodgeable (can be dodged).
## Returns the health actually removed.
func take_damage(amount: float, dtype: String, src: Node = null, flags: Dictionary = {}) -> float:
	if not alive or amount <= 0.0:
		return 0.0
	var res: Dictionary = def.get("resist", {})
	var m := 1.0
	if res.has(dtype):
		m = float(res[dtype])
	elif dtype == "phys" or dtype == "blast":
		var a := maxf(0.0, armor - shred)
		if dtype == "blast":
			a *= 0.5
		if not flags.get("pierce", false):
			amount = maxf(amount - a, amount * 0.25)
	if m <= 0.0:
		if not flags.get("dot", false) and _immune_t <= 0.0:
			_immune_t = 0.6
			FloatText.pop(battle.top_fx, hit_pos() + Vector2(0, -6), "免疫", Ui.DIM)
		return 0.0
	if flags.get("dodgeable", false) and def.has("dodge") and randf() < float(def["dodge"]):
		FloatText.pop(battle.top_fx, hit_pos() + Vector2(0, -6), "闪避", Ui.ACCENT)
		return 0.0
	m *= 1.0 + curse
	if stun > 0.0 and stun_kind == "freeze":
		m *= 1.0 + shatter
	if boss:
		m *= 1.0 + float(battle.mods["boss_dmg"])
	if hp / max_hp < 0.2:
		m *= 1.0 + float(battle.mods["execute_bonus"])
	var dealt := minf(hp, amount * m)
	hp -= dealt
	if not flags.get("dot", false):
		_flash = 1.0
	_bar_t = 2.5
	battle.on_damage(self, dealt, src)
	if hp <= 0.0:
		alive = false
		battle.on_kill(self, src)
		queue_free()
	return dealt

func apply_burn(dps: float, dur: float) -> void:
	if float(def.get("resist", {}).get("fire", 1.0)) <= 0.0:
		return
	if burn.y <= 0.0 or dps >= burn.x:
		burn = Vector2(dps, dur)
	else:
		burn.y = maxf(burn.y, dur * 0.5)

func apply_poison(dps: float, dur: float, max_stacks: int) -> void:
	if float(def.get("resist", {}).get("poison", 1.0)) <= 0.0:
		return
	if poison.size() < max_stacks:
		poison.append(Vector2(dps, dur))
		return
	var weakest := 0
	for i in poison.size():
		if poison[i].x < poison[weakest].x:
			weakest = i
	if dps > poison[weakest].x:
		poison[weakest] = Vector2(dps, dur)

func apply_slow(factor: float, dur: float) -> void:
	if def.get("slow_immune", false):
		return
	if boss:
		factor *= 0.5
	if slow_t <= 0.0 or factor >= slow:
		slow = factor
		slow_t = dur

## kind: freeze, stun or root. Bosses shrug most of it off; roots do not catch anything flying.
func apply_stun(dur: float, kind: String) -> void:
	if kind == "root" and flying:
		return
	if boss:
		dur *= 0.3
	if dur > stun:
		stun = dur
		stun_kind = kind

func apply_curse(amount: float, dur: float) -> void:
	if amount >= curse or curse_t <= 0.0:
		curse = amount
		curse_t = dur

func apply_shred(amount: float, dur: float) -> void:
	shred = maxf(shred, amount)
	shred_t = dur

func _draw() -> void:
	draw_set_transform(Vector2(0.0, _lift + 1.0), 0.0, Vector2(1.0, 0.42))
	draw_circle(Vector2.ZERO, radius * 1.15, SHADOW)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if boss or hp < max_hp or _bar_t > 0.0:
		_bar()

func _bar() -> void:
	var w := 16.0 if not boss else clampf(radius * 2.2, 44.0, 72.0)
	var x := -floorf(w / 2.0)
	var y := floorf(_cy - radius - 8.0)
	var r := clampf(hp / max_hp, 0.0, 1.0)
	draw_rect(Rect2(x - 1, y - 1, w + 2, 5), Color("0b0d16"))
	draw_rect(Rect2(x, y, w, 3), Color("2a1f2e"))
	var c := Color("6fe07a") if r > 0.5 else (Color("ffd35a") if r > 0.25 else Color("ff5a5a"))
	draw_rect(Rect2(x, y, ceilf(w * r), 3), c)
	# one pip per status, in the order they were checked for the tint
	var pips: Array[Color] = []
	if stun > 0.0:
		pips.append(Color("8fd8ff") if stun_kind == "freeze" else Color("ffe98a"))
	if burn.y > 0.0:
		pips.append(Color("ff8a3a"))
	if not poison.is_empty():
		pips.append(Color("8be04a"))
	if curse_t > 0.0:
		pips.append(Color("b070ff"))
	if slow > 0.0:
		pips.append(Color("7fc8ff"))
	for i in pips.size():
		draw_rect(Rect2(x + i * 4, y - 4, 3, 2), pips[i])
