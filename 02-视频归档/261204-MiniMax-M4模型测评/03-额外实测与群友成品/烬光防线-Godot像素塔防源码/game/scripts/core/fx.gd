extends Node
## Fx: plays the pixelfx sprite sheets listed in FxManifest. Autoload.
##
## Sheets load on first use. The cache drops its least recently used entries once it grows past a
## budget; a sheet that is still on screen stays alive through its sprites, so this only bounds
## what nothing is showing any more.

const MANIFEST: Dictionary = FxManifest.FX
const BUDGET_PX := 64_000_000

var _cache: Dictionary = {}
var _tick := 0
var _px := 0
var additive: CanvasItemMaterial

func _exit_tree() -> void:
	_cache.clear()

func has(key: String) -> bool:
	return MANIFEST.has(key)

func info(key: String) -> Dictionary:
	return MANIFEST[key]

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	additive = CanvasItemMaterial.new()
	additive.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

func frames(key: String) -> SpriteFrames:
	_tick += 1
	if not _cache.has(key):
		_cache[key] = _load(key)
		_evict()
	_cache[key]["used"] = _tick
	return _cache[key]["frames"]

func _load(key: String) -> Dictionary:
	var m: Dictionary = MANIFEST[key]
	var tex: Texture2D = load(m["p"])
	var sf := SpriteFrames.new()
	sf.set_animation_speed("default", 1000.0)
	sf.set_animation_loop("default", m["loop"])
	var w: int = m["w"]
	var h: int = m["h"]
	var cols: int = m["cols"]
	var d = m["d"]
	for i in int(m["n"]):
		var at := AtlasTexture.new()
		at.atlas = tex
		@warning_ignore("integer_division")
		at.region = Rect2((i % cols) * w, (i / cols) * h, w, h)
		sf.add_frame("default", at, (d[i] if d is Array else d) / 1000.0)
	_px += tex.get_width() * tex.get_height()
	return {"frames": sf, "px": tex.get_width() * tex.get_height(), "used": _tick}

func _evict() -> void:
	if _px <= BUDGET_PX:
		return
	var keys := _cache.keys()
	keys.sort_custom(func(a: String, b: String) -> bool: return _cache[a]["used"] < _cache[b]["used"])
	for k: String in keys:
		if _px <= BUDGET_PX * 3 / 4:
			break
		_px -= _cache[k]["px"]
		_cache.erase(k)

## A configured sprite for an effect, not yet in the tree.
## opts: flip, angle (radians), z (z_index), mod (Color), speed, add (additive blending), mat (Material),
##       always (keep running while the tree is paused)
func make(key: String, opts: Dictionary = {}) -> AnimatedSprite2D:
	var m: Dictionary = MANIFEST[key]
	var s := AnimatedSprite2D.new()
	s.sprite_frames = frames(key)
	s.centered = false
	var ox: int = m["ox"]
	var oy: int = m["oy"]
	var w: int = m["w"]
	var flip: bool = opts.get("flip", false)
	s.flip_h = flip
	s.offset = Vector2(-(w - ox if flip else ox), -oy)
	if opts.has("angle"):
		s.rotation = opts["angle"]
	if opts.has("z"):
		s.z_index = opts["z"]
	if opts.has("mod"):
		s.modulate = opts["mod"]
	if opts.has("speed"):
		s.speed_scale = opts["speed"]
	if opts.get("add", false):
		s.material = additive
	if opts.has("mat"):
		s.material = opts["mat"]
	if opts.get("always", false):
		s.process_mode = Node.PROCESS_MODE_ALWAYS
	return s

## A one-shot effect: added to parent, plays once from the given frame, frees itself when it ends.
func play(parent: Node, key: String, pos: Vector2, opts: Dictionary = {}) -> AnimatedSprite2D:
	var s := make(key, opts)
	s.position = pos
	parent.add_child(s)
	s.play("default")
	if opts.has("frame"):
		s.frame = opts["frame"]
	if not s.sprite_frames.get_animation_loop("default"):
		s.animation_finished.connect(s.queue_free)
	return s

## A looping effect, started at a random frame so copies do not move in step.
func loop(parent: Node, key: String, pos: Vector2, opts: Dictionary = {}) -> AnimatedSprite2D:
	var s := make(key, opts)
	s.position = pos
	parent.add_child(s)
	s.play("default")
	var n: int = MANIFEST[key]["n"]
	s.set_frame_and_progress((opts["frame"] as int) if opts.has("frame") else randi() % n, 0.0)
	return s
