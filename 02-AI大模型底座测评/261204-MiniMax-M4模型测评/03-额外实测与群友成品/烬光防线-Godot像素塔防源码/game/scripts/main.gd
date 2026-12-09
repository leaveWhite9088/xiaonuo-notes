extends Node
## Root: swaps screens, and runs the automated checks asked for on the command line.
##
##   --gallery[=prefix,prefix]   every effect whose key starts with a prefix, frozen mid-animation
##   --shot=path                 save a screenshot and quit once the scene has settled
##   --sim[=map,diff]            a bot plays a battle at full speed and prints how it went
##   --waves=N  --seed=N  --snap=path  --snap-wave=N  --trace      options for --sim
##   --battle=map,diff           jump straight into a battle (for screenshots)

var _screen: Node = null
var _shot_path := ""
var _frames := 0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	var args := OS.get_cmdline_user_args()
	print("args: ", args)
	var gallery := ""
	var sim := ""
	var battle := ""
	var screen := ""
	for a: String in args:
		if a.begins_with("--shot="):
			_shot_path = a.substr(7)
		elif a.begins_with("--gallery"):
			gallery = a.get_slice("=", 1) if a.contains("=") else ""
		elif a.begins_with("--sim"):
			sim = a.get_slice("=", 1) if a.contains("=") else "meadow,0"
		elif a.begins_with("--screen="):
			screen = a.substr(9)
		elif a.begins_with("--battle"):
			battle = a.get_slice("=", 1) if a.contains("=") else "meadow,0"
	if sim != "":
		_sim(sim, args)
		return
	if battle != "":
		var parts := battle.split(",")
		start_battle(parts[0], int(parts[1]) if parts.size() > 1 else 0, ["meteor", "nova", "storm"])
		return
	if "--gallery" in args:
		swap(load("res://scripts/dev/gallery.gd").new())
		_screen.call("setup", gallery)
		return
	Game.apply_settings()
	Sfx.music(true)
	match screen:
		"maps":
			show_maps()
		"sanctum":
			show_sanctum()
		"codex":
			show_codex()
		"settings":
			show_settings()
		_:
			show_title()

func swap(node: Node) -> void:
	if _screen:
		_screen.queue_free()
	_screen = node
	add_child(node)

func _show(screen: Screen) -> void:
	screen.main = self
	swap(screen)

func show_title() -> void:
	_leave_battle()
	_show(TitleScreen.new())

func show_maps() -> void:
	_show(MapSelect.new())

func show_sanctum() -> void:
	_show(Sanctum.new())

func show_codex() -> void:
	_show(Codex.new())

func show_settings() -> void:
	_show(SettingsScreen.new())

func quit() -> void:
	get_tree().quit()

func start_battle(map_id: String, diff: int, spells: Array) -> void:
	_leave_battle()
	var b := Battle.new()
	add_child(b)
	b.setup(map_id, diff, spells)
	var h := Hud.new()
	h.name = "Hud"
	h.battle = b
	b.add_child(h)
	h.quit_requested.connect(show_title)
	h.restart_requested.connect(func() -> void: start_battle(map_id, diff, spells))
	_screen = b

func _leave_battle() -> void:
	get_tree().paused = false
	Engine.time_scale = 1.0

func _sim(spec: String, args: PackedStringArray) -> void:
	Game.persist = false
	var parts := spec.split(",")
	var b := Battle.new()
	add_child(b)
	b.setup(parts[0], int(parts[1]) if parts.size() > 1 else 0, ["meteor", "nova", "storm"])
	for a: String in args:
		if a.begins_with("--seed="):
			b.rng.seed = int(a.substr(7))
			seed(int(a.substr(7)))
	b.set_speed(4)
	var bot: Node = load("res://scripts/dev/bot.gd").new()
	bot.battle = b
	for a: String in args:
		if a.begins_with("--waves="):
			bot.max_wave = int(a.substr(8))
		elif a.begins_with("--snap="):
			bot.snap = a.substr(7)
		elif a.begins_with("--snap-wave="):
			bot.snap_wave = int(a.substr(12))
		elif a == "--trace":
			bot.trace = true
		elif a == "--lanes":
			bot.lanes = true
		elif a == "--select":
			bot.select = true
	add_child(bot)
	if "--hud" in args:
		var h := Hud.new()
		h.battle = b
		b.add_child(h)
	_screen = b

func _process(_delta: float) -> void:
	if _shot_path == "":
		return
	_frames += 1
	if _frames == 20:
		var img := get_viewport().get_texture().get_image()
		img.save_png(_shot_path)
		print("shot ", _shot_path, " ", img.get_size())
		get_tree().quit()
