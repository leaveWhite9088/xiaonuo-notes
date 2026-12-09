extends Node
## Sfx: sound effects and music. Autoload.
##
## Effects are looked up by name in assets/audio and played through a small pool of players, with a
## little pitch variation and a guard so one sound cannot start twice in the same instant.

const MIN_GAP_MS := 45
## How loud each kind of sound is, in decibels: by full name, else by the part before the first underscore.
const LEVEL := {"shoot": -13.0, "hit": -12.0, "die": -14.0, "zap": -11.0, "pulse": -9.0, "hands": -9.0}

var _streams: Dictionary = {}
var _players: Array[AudioStreamPlayer] = []
var _music: AudioStreamPlayer
var _last: Dictionary = {}
var _next := 0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_add_bus("Music")
	_add_bus("SFX")
	for i in 12:
		var p := AudioStreamPlayer.new()
		p.bus = "SFX"
		add_child(p)
		_players.append(p)
	_music = AudioStreamPlayer.new()
	_music.bus = "Music"
	add_child(_music)
	apply_volumes()

func _add_bus(bus: String) -> void:
	var i := AudioServer.bus_count
	AudioServer.add_bus(i)
	AudioServer.set_bus_name(i, bus)
	AudioServer.set_bus_send(i, "Master")

func apply_volumes() -> void:
	for bus: String in ["Music", "SFX"]:
		var v := float(Game.settings[bus.to_lower()])
		var i := AudioServer.get_bus_index(bus)
		AudioServer.set_bus_volume_db(i, linear_to_db(maxf(0.0001, v)))
		AudioServer.set_bus_mute(i, v <= 0.0)

func stream(id: String) -> AudioStream:
	if not _streams.has(id):
		var path := "res://assets/audio/%s.wav" % id
		_streams[id] = load(path) if ResourceLoader.exists(path) else null
	return _streams[id]

func play(id: String, pitch: float = 1.0) -> void:
	var now := Time.get_ticks_msec()
	if int(_last.get(id, -1000)) + MIN_GAP_MS > now:
		return
	var s := stream(id)
	if s == null:
		return
	_last[id] = now
	var p := _players[_next]
	_next = (_next + 1) % _players.size()
	p.stream = s
	p.pitch_scale = pitch * randf_range(0.94, 1.06)
	var kind := id.split("_")[0]
	p.volume_db = float(LEVEL.get(id, LEVEL.get(kind, -7.0)))
	p.play()

## Start or stop the looping music.
func music(on: bool) -> void:
	if not on:
		_music.stop()
		return
	if _music.playing:
		return
	var s := stream("music") as AudioStreamWAV
	if s == null:
		return
	s.loop_mode = AudioStreamWAV.LOOP_FORWARD
	s.loop_begin = 0
	s.loop_end = int(round(s.get_length() * s.mix_rate))
	_music.stream = s
	_music.volume_db = -8.0
	_music.play()
