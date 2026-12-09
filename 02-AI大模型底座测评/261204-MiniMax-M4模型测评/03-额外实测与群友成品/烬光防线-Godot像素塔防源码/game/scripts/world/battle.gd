class_name Battle
extends Node2D
## One battle: the world, the economy, the waves, and everything that reacts to them.
##
## Modifiers (mods) are plain numbers added up from the permanent upgrades and the relics held.
## BASE lists them with their starting values. A modifier that is an array is a chance and its
## parameters; the strongest of several is kept.

signal changed
signal selection_changed
signal offer_made(offer: Array)
signal ended(won: bool)
signal notice(text: String, color: Color)

const BASE: Dictionary = {
	"dmg_all": 0.0, "dmg_phys": 0.0, "dmg_fire": 0.0, "dmg_ice": 0.0, "dmg_bolt": 0.0, "dmg_arcane": 0.0,
	"dmg_holy": 0.0, "dmg_shadow": 0.0, "dmg_poison": 0.0,
	"range": 0.0, "rate": 0.0, "crit_chance": 0.0, "splash": 0.0,
	"bounty": 0.0, "interest": 0.03, "interest_cap": 40.0, "sell": 0.7, "start_gold": 0.0, "lives": 0.0,
	"enemy_speed": 0.0, "spell_cdr": 0.0, "spell_power": 0.0, "aura": 0.0, "boss_dmg": 0.0, "execute_bonus": 0.0,
	"wave_gold": 0.0, "free_leak": 0.0, "chainkill": 0.0, "proc_twin": 0.0, "heal_wave": 0.0, "free_cast": 0.0,
	"phoenix": 0.0, "reroll": 0.0, "start_relic": 0.0,
	"proc_ignite": null, "proc_poison": null, "proc_slow": null, "proc_shock": null, "goldkill": null,
}
const TOP := 20.0            # the top bar covers y < TOP, the dock y > BOTTOM
const BOTTOM := 316.0
const PATH_HALF := 14.0
const TOWER_R := 13.0
const LAST_WAVE := 30

var map_id := ""
var map: Dictionary = {}
var diff: Dictionary = {}
var diff_i := 0
var paths: Array[PathData] = []
var mods: Dictionary = {}
var relics: Array[String] = []
var rng := RandomNumberGenerator.new()

var gold := 0
var lives := 0
var max_lives := 0
var wave := 0
var state := "prep"          # prep, wave, choice, over
var won := false
var endless := false
var speed := 1
var auto := false
var enemies: Array[Enemy] = []
var towers: Array[Tower] = []
var spawn_queue: Array = []
var wave_time := 0.0
var kills := 0
var bosses := 0
var leaks := 0
var gold_earned := 0
var elapsed := 0.0
var leak_free := 0
var free_cast := 0
var phoenix_used := false
var rerolls := 0
var spells: Array[String] = []
var spell_cd: Dictionary = {}
var selected: Tower = null
var building := ""
var aiming := ""
var hover := Vector2.ZERO
var build_spots: Array[Vector2] = []
var offer: Array[String] = []
var boss_wave := false
var leak_log: Array = []      # [wave, enemy id] for every leak, for the tests and the result screen

var world: Node2D
var ground_fx: Node2D
var entities: Node2D
var air_fx: Node2D
var top_fx: Node2D
var overlay: Overlay
var _core: AnimatedSprite2D
var _pools: Array = []
var _pulls: Array = []
var _later: Array = []
var _shake := 0.0
var _auto_t := 0.0

func setup(p_map: String, p_diff: int, p_spells: Array) -> void:
	map_id = p_map
	map = Maps.ALL[p_map]
	diff_i = p_diff
	diff = Maps.DIFFS[p_diff]
	spells.assign(p_spells)
	rng.randomize()
	for p: Array in map["paths"]:
		paths.append(PathData.new(p))
	_recalc_mods()
	gold = int(map["gold"]) + int(mods["start_gold"])
	max_lives = int(map["lives"]) + int(mods["lives"])
	lives = max_lives
	rerolls = int(mods["reroll"])
	for s: String in spells:
		spell_cd[s] = 0.0
	_build_world()
	if int(mods["start_relic"]) > 0:
		var r := Relics.roll(relics, rng, 2.0)
		if not r.is_empty():
			relics.append(r[0])
			_recalc_mods()

func _build_world() -> void:
	world = Node2D.new()
	add_child(world)
	var bg := Sprite2D.new()
	bg.centered = false
	bg.texture = Art.terrain(map_id)
	world.add_child(bg)
	Art.liquid(map_id, world)
	Art.ambient(map_id, world)
	ground_fx = Node2D.new()
	world.add_child(ground_fx)
	entities = Node2D.new()
	entities.y_sort_enabled = true
	world.add_child(entities)
	air_fx = Node2D.new()
	world.add_child(air_fx)
	top_fx = Node2D.new()
	world.add_child(top_fx)
	overlay = Overlay.new()
	overlay.battle = self
	world.add_child(overlay)
	for p: PathData in paths:
		Fx.loop(ground_fx, "a_portal", p.pos_at(26.0))
	var c: Vector2 = map["core"]
	Fx.loop(ground_fx, "a_rune", c)
	_core = Fx.loop(air_fx, "u_shard", c)
	for x in range(24, 620, 16):
		for y in range(56, 308, 16):
			var p := Vector2(x, y)
			if can_place(p):
				build_spots.append(p)

func _recalc_mods() -> void:
	mods = BASE.duplicate()
	_merge(mods, Meta.mods(Game.save.get("meta", {})))
	for r: String in relics:
		_merge(mods, Relics.ALL[r]["mods"])

func _merge(into: Dictionary, from: Dictionary) -> void:
	for k: String in from:
		var v = from[k]
		if v is Array:
			if into[k] == null or v[0] > into[k][0]:
				into[k] = v
		else:
			into[k] = float(into.get(k, 0.0)) + float(v)

# ---------------------------------------------------------------- the clock

func _process(delta: float) -> void:
	elapsed += delta
	if state == "wave":
		wave_time += delta
		while not spawn_queue.is_empty() and float(spawn_queue[0][0]) <= wave_time:
			var s: Array = spawn_queue.pop_front()
			spawn(s[1], int(s[2]))
		if spawn_queue.is_empty() and enemies.is_empty():
			_wave_cleared()
	elif state == "prep" and auto:
		_auto_t -= delta
		if _auto_t <= 0.0:
			start_wave()
	for k: String in spell_cd:
		if spell_cd[k] > 0.0:
			spell_cd[k] = maxf(0.0, spell_cd[k] - delta)
	_tick_pools(delta)
	_tick_pulls(delta)
	for i in range(_later.size() - 1, -1, -1):
		_later[i][0] -= delta
		if _later[i][0] <= 0.0:
			var fn: Callable = _later[i][1]
			_later.remove_at(i)
			fn.call()
	if _shake > 0.0:
		_shake = maxf(0.0, _shake - delta * 14.0)
		world.position = Vector2(randf_range(-1.0, 1.0), randf_range(-1.0, 1.0)).round() * _shake
	elif world.position != Vector2.ZERO:
		world.position = Vector2.ZERO

## Run fn after a delay in battle time (pauses and fast-forward apply).
func after(delay: float, fn: Callable) -> void:
	_later.append([delay, fn])

func shake(amount: float) -> void:
	if Game.settings["shake"]:
		_shake = maxf(_shake, amount)

func set_speed(n: int) -> void:
	speed = n
	Engine.time_scale = float(n)

# ---------------------------------------------------------------- waves

func hp_mult() -> float:
	var x := float(maxi(1, wave) - 1)
	var curve := 1.0 + 0.13 * x + 0.009 * x * x
	if wave > LAST_WAVE:
		curve *= pow(1.07, wave - LAST_WAVE)
	return float(map["hp"]) * float(diff["hp"]) * curve

func speed_mult() -> float:
	return float(diff["speed"]) * float(map.get("speed", 1.0)) * (1.0 - float(mods["enemy_speed"]))

## Start the next wave. During a wave this is an early call: allowed once the current wave has
## finished spawning, and pays a bonus for the rush.
func start_wave() -> void:
	if state == "prep":
		wave += 1
	elif state == "wave" and spawn_queue.is_empty():
		gain(10 + wave * 2)
		wave += 1
	else:
		return
	state = "wave"
	wave_time = 0.0
	leak_free = int(mods["free_leak"])
	free_cast = int(mods["free_cast"])
	if int(mods["wave_gold"]) > 0:
		gain(int(mods["wave_gold"]))
	spawn_queue = Waves.build(wave, rng, paths.size())
	boss_wave = wave % 10 == 0
	if boss_wave:
		notice.emit("第 %d 波 · 首领来袭" % wave, Ui.BAD)
		Sfx.play("boss")
	else:
		notice.emit("第 %d 波" % wave, Ui.TEXT)
		Sfx.play("wave")
	changed.emit()

func can_call() -> bool:
	return state == "prep" or (state == "wave" and spawn_queue.is_empty())

func spawn(id: String, path_i: int) -> Enemy:
	var e := Enemy.new()
	entities.add_child(e)
	e.setup(self, id, paths[path_i % paths.size()], hp_mult(), speed_mult(), rng.randf_range(-5.0, 5.0))
	enemies.append(e)
	return e

func _wave_cleared() -> void:
	var interest := mini(int(gold * float(mods["interest"])), int(mods["interest_cap"]))
	gain(35 + wave * 7 + interest)
	if int(mods["heal_wave"]) > 0:
		lives = mini(max_lives, lives + int(mods["heal_wave"]))
	Sfx.play("clear")
	if wave >= LAST_WAVE and not endless:
		finish(true)
		return
	if wave % 3 == 0:
		var o := Relics.roll(relics, rng)
		if not o.is_empty():
			offer = o
			state = "choice"
			offer_made.emit(offer)
			changed.emit()
			return
	state = "prep"
	_auto_t = 1.5
	changed.emit()

## After a win: keep going past the last wave, with the budget and the bosses still climbing.
func continue_endless() -> void:
	if state != "over" or not won:
		return
	endless = true
	state = "prep"
	_auto_t = 1.5
	changed.emit()

func gain(n: int, at: Vector2 = Vector2.INF) -> void:
	gold += n
	gold_earned += n
	if at != Vector2.INF:
		FloatText.pop(top_fx, at + Vector2(0, -8), "+" + str(n), Ui.GOLD)
	changed.emit()

func leak(e: Enemy) -> void:
	e.alive = false
	enemies.erase(e)
	e.queue_free()
	leaks += 1
	leak_log.append([wave, e.id])
	if leak_free > 0:
		leak_free -= 1
		notice.emit("护符抵消了一次泄漏", Ui.ACCENT)
		changed.emit()
		return
	lives = maxi(0, lives - int(e.def["leak"]))
	Fx.play(top_fx, "u_heartlost", map["core"] + Vector2(0, -14))
	shake(3.0)
	Sfx.play("leak")
	changed.emit()
	if lives > 0:
		return
	if float(mods["phoenix"]) > 0.0 and not phoenix_used:
		phoenix_used = true
		lives = 10
		notice.emit("凤凰之羽：心火重燃！", Ui.GOLD)
		for o: Enemy in enemies.duplicate():
			if o.alive:
				o.take_damage(o.hp + 1.0, "fire", null, {"dot": true})
		Fx.play(top_fx, "x_barrel", Vector2(320, 170))
		shake(6.0)
		changed.emit()
		return
	finish(false)

# ---------------------------------------------------------------- damage

func on_damage(_e: Enemy, dealt: float, src: Node) -> void:
	if src is Tower:
		src.dealt += dealt

func on_kill(e: Enemy, src: Node) -> void:
	enemies.erase(e)
	kills += 1
	var pos := e.hit_pos()
	if src is Tower:
		src.kills += 1
		for c: Tower in towers:
			if c.stats.has("tithe") and c.position.distance_to(src.position) <= float(c.stats["radius"]):
				gain(int(c.stats["tithe"]), pos)
	gain(int(round(float(e.def["bounty"]) * float(diff["bounty"]) * (1.0 + float(mods["bounty"])))), pos)
	Fx.play(air_fx, "d_poof", pos)
	Sfx.play("die")
	if e.boss:
		bosses += 1
		Fx.play(top_fx, "x_barrel", e.position)
		shake(6.0)
		notice.emit("击败 " + str(e.def["name"]) + "！", Ui.GOLD)
	if e.def.has("split"):
		var n := int(e.def["split"][1])
		for i in n:
			var c := spawn(e.def["split"][0], paths.find(e.path))
			c.dist = maxf(0.0, e.dist - float(n - 1) * 5.0 + i * 10.0)
			c._place()
	if e.burn.y > 0.0 and e.pyre > 0.0:
		Fx.play(air_fx, "x_small", pos)
		for o: Enemy in enemies.duplicate():
			if o.alive and o.position.distance_to(e.position) <= 38.0:
				hit_enemy(o, e.pyre, "fire", null)
	if e.plague and not e.poison.is_empty():
		for o: Enemy in enemies.duplicate():
			if o.alive and o.position.distance_to(e.position) <= 44.0:
				for p: Vector2 in e.poison:
					o.apply_poison(p.x, 4.0, 6)
	if float(mods["chainkill"]) > 0.0:
		for o: Enemy in enemies.duplicate():
			if o.alive and o.position.distance_to(e.position) <= 40.0:
				hit_enemy(o, e.max_hp * float(mods["chainkill"]), "blast", null, {"quiet": true})
	if mods["proc_shock"] != null and randf() < float(mods["proc_shock"][0]):
		_shock(pos, float(mods["proc_shock"][1]), int(mods["proc_shock"][2]))
	if mods["goldkill"] != null and randf() < float(mods["goldkill"][0]):
		gain(int(mods["goldkill"][1]), pos)
		Fx.play(air_fx, "u_collect", pos)
	changed.emit()

## Damage one enemy. base is the raw stat value; tower bonuses, crits and relic procs are added here.
## flags: pierce, dodgeable, quiet (no numbers, no procs), stun (seconds).
func hit_enemy(e: Enemy, base: float, dtype: String, src: Node, flags: Dictionary = {}) -> float:
	if e == null or not is_instance_valid(e) or not e.alive:
		return 0.0
	var amount := base
	var crit := false
	if src is Tower:
		amount *= src.power()
		if not flags.get("quiet", false):
			var c: Array = src.stats.get("crit", [0.0, 2.0])
			if randf() < float(c[0]) + float(mods["crit_chance"]):
				crit = true
				amount *= float(c[1])
	else:
		amount *= 1.0 + float(mods["dmg_" + dtype])
	var dealt := e.take_damage(amount, dtype, src, flags)
	if flags.get("quiet", false):
		return dealt
	if dealt > 0.0:
		if mods["proc_ignite"] != null and randf() < float(mods["proc_ignite"][0]):
			e.apply_burn(float(mods["proc_ignite"][1]) * (1.0 + float(mods["dmg_fire"])), float(mods["proc_ignite"][2]))
		if mods["proc_poison"] != null and randf() < float(mods["proc_poison"][0]):
			e.apply_poison(float(mods["proc_poison"][1]) * (1.0 + float(mods["dmg_poison"])), float(mods["proc_poison"][2]), 3)
		if mods["proc_slow"] != null and randf() < float(mods["proc_slow"][0]):
			e.apply_slow(float(mods["proc_slow"][1]), float(mods["proc_slow"][2]))
		if flags.has("stun"):
			e.apply_stun(float(flags["stun"]), "stun")
		if crit:
			FloatText.pop(top_fx, e.hit_pos() + Vector2(0, -e.radius - 4), str(int(round(dealt))), Ui.GOLD)
		elif dealt >= 40.0:
			FloatText.pop(top_fx, e.hit_pos() + Vector2(0, -e.radius - 4), str(int(round(dealt))), Ui.TEXT)
	return dealt

func dot_damage(e: Enemy, amount: float, dtype: String) -> void:
	e.take_damage(amount * (1.0 + float(mods["dmg_" + dtype])), dtype, null, {"dot": true})

func apply_onhit(e: Enemy, onhit: Dictionary, st: Dictionary, tower: Node) -> void:
	if onhit.has("burn"):
		e.apply_burn(float(onhit["burn"][0]) * (1.0 + float(mods["dmg_fire"])), float(onhit["burn"][1]))
	if onhit.has("poison"):
		e.apply_poison(float(onhit["poison"][0]) * (1.0 + float(mods["dmg_poison"])), float(onhit["poison"][1]), int(onhit["poison"][2]))
	if onhit.has("slow"):
		e.apply_slow(float(onhit["slow"][0]), float(onhit["slow"][1]))
	if onhit.has("freeze") and randf() < float(onhit["freeze"][0]):
		e.apply_stun(float(onhit["freeze"][1]), "freeze")
		e.shatter = maxf(e.shatter, float(st.get("shatter", 0.0)))
	if onhit.has("root") and randf() < float(onhit["root"][0]):
		e.apply_stun(float(onhit["root"][1]), "root")
	if onhit.has("curse"):
		e.apply_curse(float(onhit["curse"][0]), float(onhit["curse"][1]))
	if onhit.has("shred"):
		e.apply_shred(float(onhit["shred"][0]), float(onhit["shred"][1]))
	if onhit.has("execute") and not e.boss and e.hp / e.max_hp <= float(onhit["execute"][0]):
		e.take_damage(e.hp + 1.0, "shadow", tower)
	if st.get("pyre", false):
		e.pyre = maxf(e.pyre, float(st["dmg"]))
	if st.get("plague", false):
		e.plague = true

func shoot(tower: Tower, e: Enemy, from: Vector2) -> void:
	var p := Projectile.new()
	air_fx.add_child(p)
	p.setup(self, tower, tower.stats, e, from)
	Sfx.play("shoot_" + str(tower.def["element"]))

## A projectile landing: its impact effect, splash and everything it applies on hit.
func impact(pos: Vector2, st: Dictionary, tower: Node, direct: Enemy) -> void:
	Fx.play(air_fx, st.get("impact", "i_spark"), pos)
	var onhit: Dictionary = st.get("onhit", {})
	var dtype: String = str(tower.def["element"])
	var pierce := float(st.get("pierce", 0.0)) >= 99.0
	if st.has("splash"):
		var r := float(st["splash"]) * (1.0 + float(mods["splash"]))
		for e: Enemy in enemies.duplicate():
			if not e.alive:
				continue
			var d := 0.0 if e == direct else pos.distance_to(e.hit_pos())
			if d > r + e.radius * 0.5:
				continue
			hit_enemy(e, float(st["dmg"]) * (1.0 - 0.5 * clampf(d / r, 0.0, 1.0)), dtype, tower, {"dodgeable": true})
			if e.alive:
				apply_onhit(e, onhit, st, tower)
	elif direct != null and is_instance_valid(direct) and direct.alive:
		hit_enemy(direct, float(st["dmg"]), dtype, tower, {"dodgeable": true, "pierce": pierce})
		if direct.alive:
			apply_onhit(direct, onhit, st, tower)
	if st.has("pool"):
		var pl: Array = st["pool"]
		add_pool(pos, float(pl[0]) * tower.power(), float(pl[1]), float(pl[2]), str(pl[3]), tower)
	Sfx.play("hit_" + dtype)

## An area hit centred on a tower (pulse, thunderclap).
func pulse(tower: Tower, radius: float, dmg: float, onhit: Dictionary, dtype: String, fx_key: String, stun: float = 0.0) -> void:
	Fx.play(air_fx, fx_key, tower.position + Vector2(0, -6))
	for e: Enemy in enemies.duplicate():
		if e.alive and tower.position.distance_to(e.position) <= radius + e.radius * 0.5:
			hit_enemy(e, dmg, dtype, tower)
			if e.alive:
				apply_onhit(e, onhit, tower.stats, tower)
				if stun > 0.0:
					e.apply_stun(stun, "stun")
	Sfx.play("pulse")

func smite(tower: Tower, e: Enemy, dmg: float, chain: int) -> void:
	Fx.play(air_fx, "h_smite", e.position)
	var seq: Array = [e]
	var cur := e
	for i in chain:
		var nxt: Enemy = null
		var bd := 70.0
		for o: Enemy in enemies:
			if o.alive and not seq.has(o):
				var d := o.position.distance_to(cur.position)
				if d < bd:
					nxt = o
					bd = d
		if nxt == null:
			break
		seq.append(nxt)
		cur = nxt
	after(0.54, func() -> void:
		var from := tower.muzzle()
		for o in seq:
			if not is_instance_valid(o) or not o.alive:
				continue
			if o != seq[0]:
				Bolt.strike(air_fx, from, o.hit_pos(), Color("ffe9a0"))
			hit_enemy(o, dmg, "holy", tower)
			from = o.hit_pos())

func hands(tower: Tower, radius: float, dmg: float, dur: float) -> void:
	var n := 0
	for e: Enemy in enemies.duplicate():
		if not e.alive or e.flying or tower.position.distance_to(e.position) > radius + e.radius * 0.5:
			continue
		if n < 8:
			Fx.play(ground_fx, "s_hands", e.position)
			n += 1
		hit_enemy(e, dmg, "shadow", tower)
		if e.alive:
			e.apply_stun(dur, "root")
	if n > 0:
		Sfx.play("hands")
		shake(2.0)

## An enemy that stops towers from working for a while. Only the two nearest towers are caught:
## a stare should cost a moment, not the whole line.
func gaze(e: Enemy, radius: float, dur: float) -> void:
	var near: Array = []
	for t: Tower in towers:
		var d := t.position.distance_to(e.position)
		if d <= radius:
			near.append([d, t])
	near.sort_custom(func(a: Array, b: Array) -> bool: return a[0] < b[0])
	var n := 0
	for i in mini(near.size(), 2):
		var t: Tower = near[i][1]
		t.stun_t = maxf(t.stun_t, dur)
		Bolt.strike(air_fx, e.hit_pos(), t.muzzle(), Color("c070ff"), 0.8)
		n += 1
	if n > 0:
		FloatText.pop(top_fx, e.hit_pos() + Vector2(0, -e.radius - 6), "凝视", Color("c070ff"))
		Sfx.play("gaze")

func summon(boss: Enemy, id: String, n: int) -> void:
	Fx.play(ground_fx, "d_portal", boss.position)
	for i in n:
		var c := spawn(id, paths.find(boss.path))
		c.dist = maxf(0.0, boss.dist - 14.0 + i * 14.0)
		c._place()

func add_pool(pos: Vector2, dps: float, dur: float, radius: float, fx_key: String, tower: Tower) -> void:
	_pools.append({"pos": pos, "dps": dps, "t": dur, "tick": 0.0, "r": radius, "node": Fx.loop(ground_fx, fx_key, pos), "src": tower})

func _tick_pools(delta: float) -> void:
	for i in range(_pools.size() - 1, -1, -1):
		var p: Dictionary = _pools[i]
		p["t"] = float(p["t"]) - delta
		p["tick"] = float(p["tick"]) + delta
		if float(p["t"]) <= 0.0:
			_pools.remove_at(i)
			var node: AnimatedSprite2D = p["node"]
			if is_instance_valid(node):
				var tw := node.create_tween()
				tw.tween_property(node, "modulate:a", 0.0, 0.5)
				tw.tween_callback(node.queue_free)
			continue
		if float(p["tick"]) >= 0.5:
			p["tick"] = float(p["tick"]) - 0.5
			var src = p["src"]
			if not is_instance_valid(src):
				continue
			for e: Enemy in enemies.duplicate():
				if e.alive and not e.flying and e.position.distance_to(p["pos"]) <= float(p["r"]) + e.radius * 0.5:
					hit_enemy(e, float(p["dps"]) * 0.5, str(src.def["element"]), src, {"quiet": true})

func _shock(pos: Vector2, dmg: float, jumps: int) -> void:
	var hits: Array = []
	var cur := pos
	for i in jumps:
		var nxt: Enemy = null
		var bd := 70.0
		for e: Enemy in enemies:
			if e.alive and not hits.has(e):
				var d := e.position.distance_to(cur)
				if d < bd:
					nxt = e
					bd = d
		if nxt == null:
			break
		hits.append(nxt)
		cur = nxt.position
	var from := pos
	for e: Enemy in hits:
		Bolt.strike(air_fx, from, e.hit_pos())
		hit_enemy(e, dmg, "bolt", null, {"quiet": true})
		from = e.hit_pos()

# ---------------------------------------------------------------- spells

func spell_ready(id: String) -> bool:
	return float(spell_cd.get(id, 0.0)) <= 0.0

func aim(id: String) -> void:
	building = ""
	aiming = "" if aiming == id else id
	selection_changed.emit()

## Cast at a point. Returns false when the spell is on cooldown.
func cast(id: String, pos: Vector2) -> bool:
	if (state != "prep" and state != "wave") or not spell_ready(id):
		return false
	var d: Dictionary = Spells.ALL[id]
	if free_cast > 0:
		free_cast -= 1
	else:
		spell_cd[id] = float(d["cd"]) * (1.0 - float(mods["spell_cdr"]))
	var power := (1.0 + 0.09 * wave) * (1.0 + float(mods["spell_power"]))
	var r := float(d["radius"])
	match id:
		"meteor":
			Fx.play(top_fx, "f_meteor", pos)
			after(float(d["delay"]), func() -> void:
				_blast(pos, r, float(d["dmg"]) * power, "fire", {"burn": [20.0 * power, 4.0]})
				shake(5.0))
		"nova":
			Fx.play(top_fx, "c_nova", pos)
			after(0.62, func() -> void: _blast(pos, r, float(d["dmg"]) * power, "ice", {}, float(d["freeze"])))
		"storm":
			var mark := Fx.loop(ground_fx, "a_rune", pos)
			after(1.8, func() -> void:
				if is_instance_valid(mark):
					mark.queue_free())
			for i in int(d["strikes"]):
				after(0.3 + i * 0.12, func() -> void: _strike(pos, r, float(d["dmg"]) * power, float(d["stun"])))
		"stasis":
			Fx.play(top_fx, "a_time", Vector2(320, 170))
			for e: Enemy in enemies.duplicate():
				if e.alive:
					hold(e, float(d["freeze"]))
		"hole":
			var n := Fx.loop(top_fx, "b_blackhole", pos)
			var dur := float(d["pull"])
			_pulls.append({"pos": pos, "r": r, "t": dur, "tick": 0.0, "dps": float(d["dmg"]) * power * 0.3 / dur})
			after(dur, func() -> void:
				if is_instance_valid(n):
					n.queue_free()
				_blast(pos, r, float(d["dmg"]) * power * 0.7, "shadow", {})
				Fx.play(top_fx, "s_dark", pos)
				shake(5.0))
	Sfx.play("spell")
	changed.emit()
	return true

func _blast(pos: Vector2, r: float, dmg: float, dtype: String, onhit: Dictionary, freeze: float = 0.0) -> void:
	for e: Enemy in enemies.duplicate():
		if not e.alive or e.position.distance_to(pos) > r + e.radius * 0.5:
			continue
		hit_enemy(e, dmg, dtype, null)
		if not e.alive:
			continue
		apply_onhit(e, onhit, {}, null)
		if freeze > 0.0:
			hold(e, freeze)

## Freeze an enemy; bosses are only slowed by it.
func hold(e: Enemy, dur: float) -> void:
	if e.boss:
		e.apply_slow(0.5, dur)
	else:
		e.apply_stun(dur, "freeze")

func _strike(pos: Vector2, r: float, dmg: float, stun: float) -> void:
	var near: Array = []
	for e: Enemy in enemies:
		if e.alive and e.position.distance_to(pos) <= r:
			near.append(e)
	if near.is_empty():
		return
	var e: Enemy = near[randi() % near.size()]
	Bolt.strike(top_fx, e.hit_pos() + Vector2(randf_range(-30.0, 30.0), -220.0), e.hit_pos(), Color("9fd8ff"), 1.6)
	Fx.play(air_fx, "i_zap", e.hit_pos())
	hit_enemy(e, dmg, "bolt", null)
	if e.alive:
		e.apply_stun(stun, "stun")
	shake(1.5)
	Sfx.play("zap")

func _tick_pulls(delta: float) -> void:
	for i in range(_pulls.size() - 1, -1, -1):
		var p: Dictionary = _pulls[i]
		p["t"] = float(p["t"]) - delta
		p["tick"] = float(p["tick"]) + delta
		if float(p["t"]) <= 0.0:
			_pulls.remove_at(i)
			continue
		var tick := float(p["tick"]) >= 0.5
		if tick:
			p["tick"] = float(p["tick"]) - 0.5
		for e: Enemy in enemies.duplicate():
			if not e.alive or e.position.distance_to(p["pos"]) > float(p["r"]) + e.radius * 0.5:
				continue
			if e.boss:
				e.apply_slow(0.6, 0.7)
			else:
				e.apply_stun(0.7, "stun")
			if tick:
				hit_enemy(e, float(p["dps"]) * 0.5, "shadow", null, {"quiet": true})

# ---------------------------------------------------------------- towers

func snap(p: Vector2) -> Vector2:
	return Vector2(roundf(p.x / 8.0) * 8.0, roundf(p.y / 8.0) * 8.0)

func can_place(pos: Vector2) -> bool:
	if pos.x < 20.0 or pos.x > 620.0 or pos.y < TOP + 34.0 or pos.y > BOTTOM - 8.0:
		return false
	for p: PathData in paths:
		if p.distance_to(pos) < PATH_HALF + TOWER_R - 3.0:
			return false
	if pos.distance_to(map["core"]) < 36.0:
		return false
	for t: Tower in towers:
		if t.position.distance_to(pos) < TOWER_R * 2.0 + 2.0:
			return false
	return not Art.blocked(map_id, pos)

func build_range(id: String) -> float:
	return float(Towers.stats(id, 0, "").get("range", 60.0)) * (1.0 + float(mods["range"]))

func begin_build(id: String) -> void:
	aiming = ""
	building = "" if building == id else id
	select(null)
	selection_changed.emit()

func place(id: String, pos: Vector2) -> Tower:
	var cost := int(Towers.ALL[id]["cost"])
	if gold < cost or not can_place(pos):
		return null
	gold -= cost
	var t := Tower.new()
	t.position = pos
	entities.add_child(t)
	t.setup(self, id)
	towers.append(t)
	recalc_buffs()
	Fx.play(air_fx, "d_poof", pos + Vector2(0, -10), {"mod": Color(0.8, 0.9, 1.0, 0.8)})
	Sfx.play("build")
	changed.emit()
	return t

func tower_at(p: Vector2) -> Tower:
	var best: Tower = null
	var bd := 20.0
	for t: Tower in towers:
		var d := p.distance_to(t.position + Vector2(0, -16))
		if d < bd:
			best = t
			bd = d
	return best

func select(t: Tower) -> void:
	selected = t
	selection_changed.emit()

func upgrade(t: Tower, spec: String) -> bool:
	var nx := Towers.next_step(t.id, t.step, t.spec)
	if nx.is_empty() or gold < int(nx["cost"]):
		return false
	if nx["choice"]:
		if spec != "a" and spec != "b":
			return false
		t.spec = spec
	gold -= int(nx["cost"])
	t.invested += int(nx["cost"])
	t.step += 1
	t.refresh()
	Art.refresh_tower(t)
	recalc_buffs()
	Fx.play(air_fx, "u_collect", t.position + Vector2(0, -18))
	Sfx.play("upgrade")
	changed.emit()
	return true

func sell_value(t: Tower) -> int:
	return mini(t.invested, int(round(t.invested * float(mods["sell"]))))

func sell(t: Tower) -> void:
	var back := sell_value(t)
	gold += back
	FloatText.pop(top_fx, t.position + Vector2(0, -20), "+" + str(back), Ui.GOLD)
	towers.erase(t)
	if selected == t:
		selected = null
	t.queue_free()
	recalc_buffs()
	Sfx.play("sell")
	changed.emit()
	selection_changed.emit()

func cycle_mode(t: Tower) -> void:
	t.mode = (t.mode + 1) % Tower.MODES.size()
	changed.emit()

## Give every tower the best chapel aura in its reach (auras do not stack with each other).
func recalc_buffs() -> void:
	for t: Tower in towers:
		t.buff = Vector3.ZERO
	var k := 1.0 + float(mods["aura"])
	for c: Tower in towers:
		if c.stats["attack"] != "aura":
			continue
		var a: Array = c.stats["aura"]
		var r := float(c.stats["radius"]) * (1.0 + float(mods["range"]))
		for t: Tower in towers:
			if t != c and t.stats["attack"] != "aura" and t.position.distance_to(c.position) <= r:
				t.buff.x = maxf(t.buff.x, float(a[0]) * k)
				t.buff.y = maxf(t.buff.y, float(a[1]) * k)
				t.buff.z = maxf(t.buff.z, float(a[2]) * k)

# ---------------------------------------------------------------- relics and the end

func take_relic(id: String) -> void:
	if state != "choice" or not offer.has(id):
		return
	relics.append(id)
	_recalc_mods()
	var m: Dictionary = Relics.ALL[id]["mods"]
	if m.has("lives"):
		max_lives += int(m["lives"])
		lives += int(m["lives"])
	rerolls = int(mods["reroll"])
	recalc_buffs()
	offer = []
	state = "prep"
	_auto_t = 1.5
	Sfx.play("relic")
	changed.emit()

func reroll_offer() -> bool:
	if state != "choice" or rerolls <= 0:
		return false
	rerolls -= 1
	offer = Relics.roll(relics, rng)
	offer_made.emit(offer)
	changed.emit()
	return true

func finish(p_won: bool) -> void:
	if state == "over":
		return
	state = "over"
	won = p_won
	set_speed(1)
	var reward := Meta.reward(wave if won else maxi(0, wave - 1), bosses, won, float(diff["reward"]))
	var sv: Dictionary = Game.save
	sv["stardust"] = int(sv.get("stardust", 0)) + reward
	var st: Dictionary = sv.get("stats", {})
	st["runs"] = int(st.get("runs", 0)) + 1
	if won:
		st["wins"] = int(st.get("wins", 0)) + 1
	st["kills"] = int(st.get("kills", 0)) + kills
	var best: Dictionary = st.get("best_wave", {})
	best[map_id] = maxi(int(best.get(map_id, 0)), wave)
	st["best_wave"] = best
	sv["stats"] = st
	Game.write_save()
	ended.emit(won)

## What the result screen shows.
func summary() -> Dictionary:
	var reward := Meta.reward(wave if won else maxi(0, wave - 1), bosses, won, float(diff["reward"]))
	return {"won": won, "wave": wave, "kills": kills, "leaks": leaks, "bosses": bosses, "time": elapsed, "gold": gold_earned, "reward": reward}

# ---------------------------------------------------------------- input

func cancel() -> void:
	if building != "" or aiming != "" or selected != null:
		building = ""
		aiming = ""
		selected = null
		selection_changed.emit()

func _unhandled_input(ev: InputEvent) -> void:
	if state == "over" or state == "choice":
		return
	if ev is InputEventMouseMotion:
		hover = get_global_mouse_position()
	elif ev is InputEventMouseButton and ev.pressed:
		hover = get_global_mouse_position()
		if ev.button_index == MOUSE_BUTTON_LEFT:
			_click(hover)
		elif ev.button_index == MOUSE_BUTTON_RIGHT:
			cancel()
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		_key(ev.keycode)

func _click(p: Vector2) -> void:
	if aiming != "":
		var id := aiming
		aiming = ""
		if not cast(id, p):
			Sfx.play("deny")
		selection_changed.emit()
		return
	if building != "":
		if place(building, snap(p)) == null:
			Sfx.play("deny")
		elif not Input.is_key_pressed(KEY_SHIFT):
			building = ""
			selection_changed.emit()
		return
	select(tower_at(p))

func _key(code: Key) -> void:
	if code >= KEY_1 and code <= KEY_8:
		begin_build(Towers.ORDER[code - KEY_1])
		return
	match code:
		KEY_ESCAPE:
			cancel()
		KEY_SPACE:
			start_wave()
		KEY_F:
			set_speed(speed % 3 + 1)
			changed.emit()
		KEY_A:
			auto = not auto
			changed.emit()
		KEY_U:
			if selected != null:
				upgrade(selected, "")
		KEY_X:
			if selected != null:
				sell(selected)
		KEY_TAB:
			if selected != null:
				cycle_mode(selected)
		_:
			var want := {KEY_Q: 0, KEY_W: 1, KEY_E: 2}
			if want.has(code) and want[code] < spells.size():
				aim(spells[want[code]])
