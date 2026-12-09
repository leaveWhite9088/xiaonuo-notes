class_name Waves
## Builds the spawn list of a wave: [[time, enemy_id, path_index], ...], sorted by time.
##
## The first five waves are written out so each new enemy is met on its own. After that a wave is
## drawn from the enemies unlocked so far against a threat budget that grows with the wave number,
## which makes every run a different mix. Every tenth wave is a boss wave. Past wave 30 the budget
## keeps growing and the bosses come back in pairs.

const EARLY: Dictionary = {
	1: [["slime", 8, 1.1]],
	2: [["slime", 12, 0.9]],
	3: [["slime", 8, 0.9], ["bat", 5, 0.7, 4.0]],
	4: [["frog", 6, 1.2], ["slime", 10, 0.8, 3.0]],
	5: [["ghost", 5, 1.3], ["butterfly", 12, 0.35, 4.0]],
}
const BOSSES: Dictionary = {10: ["gale"], 20: ["blizzard", "firestorm"], 30: ["void", "storm", "eclipse"]}
const ALL_BOSSES: Array[String] = ["gale", "blizzard", "firestorm", "void", "storm", "eclipse"]

static func build(w: int, rng: RandomNumberGenerator, n_paths: int) -> Array:
	var out: Array = []
	if EARLY.has(w):
		var i := 0
		for g: Array in EARLY[w]:
			_add(out, g[0], int(g[1]), float(g[2]), float(g[3]) if g.size() > 3 else 0.0, i, n_paths, false)
			i += 1
		return _sorted(out)
	var budget := 9.0 + 5.2 * w + 0.55 * w * w
	if w % 10 == 0:
		var bosses: Array = BOSSES.get(w, ALL_BOSSES)
		var n := 1 if w <= 30 else mini(4, w / 10 - 2)
		for i in n:
			_add(out, bosses[rng.randi() % bosses.size()], 1, 1.0, 2.0 + i * 6.0, i, n_paths)
		budget *= 0.6
	var pool: Array[String] = []
	for id: String in Enemies.ALL:
		var d: Dictionary = Enemies.ALL[id]
		if not d.get("boss", false) and int(d["unlock"]) <= w:
			pool.append(id)
	var picks: Array[String] = []
	var types := mini(pool.size(), 2 + rng.randi() % 3)
	while picks.size() < types:
		var id: String = pool[rng.randi() % pool.size()]
		if not picks.has(id):
			picks.append(id)
	var share := budget / picks.size()
	var gap := clampf(1.5 - 0.03 * w, 0.3, 1.5)
	for i in picks.size():
		var threat := float(Enemies.ALL[picks[i]]["threat"])
		var count := clampi(int(round(share / threat)), 2, 40)
		_add(out, picks[i], count, gap * (0.6 if threat < 1.0 else 1.0), rng.randf_range(0.0, 3.0) + i * 1.5, i, n_paths)
	return _sorted(out)

## A group of count enemies on one path; when split, on maps with several paths a group of four or more
## is shared between two of them. The first waves are not split: they take one path each, in turn.
static func _add(out: Array, id: String, count: int, gap: float, delay: float, i: int, n_paths: int, split: bool = true) -> void:
	if split and n_paths > 1 and count >= 4:
		@warning_ignore("integer_division")
		var half := count / 2
		for k in half:
			out.append([delay + k * gap, id, i % n_paths])
		for k in count - half:
			out.append([delay + 1.0 + k * gap, id, (i + 1) % n_paths])
	else:
		for k in count:
			out.append([delay + k * gap, id, i % n_paths])

static func _sorted(out: Array) -> Array:
	out.sort_custom(func(a: Array, b: Array) -> bool: return a[0] < b[0])
	return out
