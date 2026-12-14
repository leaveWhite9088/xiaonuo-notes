extends Node
## Dev: plays a battle by itself, to shake out script errors and to tune the balance.
##
## It builds a mixed set of towers on the spots that cover the most path, upgrades them when it
## cannot find a better spot, casts spells on the thickest part of a wave and takes the first relic
## offered. Prints one line per wave.

var battle: Battle
var max_wave := 30
var _build: Array[String] = ["ballista", "pyre", "ballista", "frost", "tesla", "arcane", "alchemist", "chapel", "umbral", "pyre", "tesla", "arcane", "frost", "ballista", "alchemist", "umbral"]
var _last_wave := 0
var _last_lives := 0
var _last_t := 0.0
var _think := 0.0

var _frames := 0
var trace := false
var lanes := false        # on maps with several paths, only build where a tower covers more than one of them
var snap := ""
var snap_wave := 3
var select := false
var _snap_wait := 0

func _hud() -> Hud:
	for c: Node in battle.get_children():
		if c is Hud:
			return c
	return null

func _process(delta: float) -> void:
	_frames += 1
	if trace and _frames % 300 == 0:
		print("  t=%.1f state=%s wave=%d enemies=%d queue=%d gold=%d towers=%d lives=%d" % [battle.elapsed, battle.state, battle.wave, battle.enemies.size(), battle.spawn_queue.size(), battle.gold, battle.towers.size(), battle.lives])
	if _snap_wait > 0:
		_snap_wait -= 1
		if _snap_wait == 0:
			var hud := _hud()
			if hud:
				print("hud: wave text '", hud.get("_wave").text, "' gold '", hud.get("_gold").text, "' btn '", hud.get("_wave_btn").text, "' state ", battle.state)
			get_viewport().get_texture().get_image().save_png(snap)
			print("snap ", snap, " wave ", battle.wave, " enemies ", battle.enemies.size())
			get_tree().quit()
		return
	if snap != "" and battle.state == "wave" and (battle.enemies.size() >= 6 or battle.wave > snap_wave) and battle.wave >= snap_wave:
		if select and not battle.towers.is_empty():
			battle.select(battle.towers[battle.towers.size() - 1])
		_snap_wait = 3
		return
	if battle.state == "over":
		_report()
		get_tree().quit()
		return
	if battle.state == "choice":
		var hud := _hud()
		if hud:
			hud.call("_take", battle.offer[0])
		else:
			battle.take_relic(battle.offer[0])
		return
	if battle.wave != _last_wave:
		if _last_wave > 0:
			print("wave %2d  lives %2d/%d  gold %4d  towers %2d  kills %4d  leaks %2d  %.0fs" % [_last_wave, battle.lives, battle.max_lives, battle.gold, battle.towers.size(), battle.kills, battle.leaks, battle.elapsed - _last_t])
			if trace:
				var ids: Array = []
				for l: Array in battle.leak_log:
					if l[0] == _last_wave:
						ids.append(l[1])
				print("     leaked: ", ids)
		_last_wave = battle.wave
		_last_lives = battle.lives
		_last_t = battle.elapsed
	if battle.wave > max_wave:
		_report()
		get_tree().quit()
		return
	battle.auto = true
	_think -= delta
	if _think <= 0.0:
		_think = 0.25
		_spend()
		_cast()

func _spend() -> void:
	# keep a little back for the next wave; try a new tower first, then upgrades
	if battle.towers.size() < _build.size() and battle.gold >= int(Towers.ALL[_build[battle.towers.size()]]["cost"]):
		var spot := _best_spot()
		if spot != Vector2.INF:
			battle.place(_build[battle.towers.size()], spot)
			return
	var cheapest: Tower = null
	var cost := 999999
	for t: Tower in battle.towers:
		var nx := Towers.next_step(t.id, t.step, t.spec)
		if nx.is_empty():
			continue
		var c := int(nx["cost"])
		if c < cost:
			cheapest = t
			cost = c
	if cheapest != null and battle.gold >= cost:
		var spec := ""
		if cheapest.step == 2:
			spec = "a"
		battle.upgrade(cheapest, spec)

## The free spot that has the most path within reach of the next tower.
func _best_spot() -> Vector2:
	var reach := battle.build_range(_build[battle.towers.size()])
	var best := Vector2.INF
	var best_v := 0.0
	for p: Vector2 in battle.build_spots:
		if not battle.can_place(p):
			continue
		var v := 0.0
		var covered := 0
		for path: PathData in battle.paths:
			var d := 0.0
			var n := 0
			while d < path.length:
				if path.pos_at(d).distance_to(p) <= reach * 0.8:
					v += 1.0
					n += 1
				d += 16.0
			if n >= 3:
				covered += 1
		if lanes and battle.paths.size() > 1 and covered < 2:
			continue
		for t: Tower in battle.towers:
			var gap := t.position.distance_to(p)
			if gap < 44.0:
				v -= (44.0 - gap) * 0.4
		if v > best_v:
			best = p
			best_v = v
	return best

func _cast() -> void:
	if battle.enemies.size() < 5:
		return
	for s: String in battle.spells:
		if battle.spell_ready(s):
			var e: Enemy = battle.enemies[battle.enemies.size() / 2]
			battle.cast(s, e.position)
			return

func _report() -> void:
	var s := battle.summary()
	print("RESULT %s on %s: wave %d, kills %d, leaks %d, bosses %d, reward %d, %.0fs" % ["WON" if s["won"] else ("LOST" if battle.state == "over" else "STOPPED"), battle.map_id, s["wave"], s["kills"], s["leaks"], s["bosses"], s["reward"], s["time"]])
	var best: Tower = null
	for t: Tower in battle.towers:
		if best == null or t.dealt > best.dealt:
			best = t
	if best != null:
		print("top tower: %s step %d%s dealt %d" % [best.id, best.step, best.spec, int(best.dealt)])
	if trace:
		for t: Tower in battle.towers:
			print("   tower %-10s step %d%s at (%d, %d) dealt %d kills %d" % [t.id, t.step, t.spec, t.position.x, t.position.y, int(t.dealt), t.kills])
		var band := 0
		for p: Vector2 in battle.build_spots:
			if p.x >= 170.0 and p.x <= 350.0 and p.y >= 160.0 and p.y <= 180.0:
				band += 1
		print("   build spots: ", battle.build_spots.size(), " in the middle band: ", band)
