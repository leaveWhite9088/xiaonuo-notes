extends Node
## Game: save data, settings and meta progression. Autoload.

const SAVE_PATH := "user://save.json"

var save: Dictionary = {
	"stardust": 0,
	"meta": {},
	"stats": {"runs": 0, "wins": 0, "kills": 0, "best_wave": {}},
	"seen_intro": false,
}
## Tests turn this off so a bot's battles never reach the player's save file.
var persist := true
var settings: Dictionary = {
	"master": 0.8,
	"music": 0.6,
	"sfx": 0.8,
	"shake": true,
	"fullscreen": false,
}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	load_save()

## Push the settings into the engine (volumes, fullscreen).
func apply_settings() -> void:
	var master := float(settings["master"])
	AudioServer.set_bus_volume_db(0, linear_to_db(maxf(0.0001, master)))
	AudioServer.set_bus_mute(0, master <= 0.0)
	Sfx.apply_volumes()
	var want := DisplayServer.WINDOW_MODE_FULLSCREEN if settings["fullscreen"] else DisplayServer.WINDOW_MODE_WINDOWED
	if DisplayServer.window_get_mode() != want and DisplayServer.get_name() != "headless":
		DisplayServer.window_set_mode(want)

func load_save() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var parsed = JSON.parse_string(FileAccess.get_file_as_string(SAVE_PATH))
	if parsed is Dictionary:
		for k: String in parsed:
			save[k] = parsed[k]

func write_save() -> void:
	if not persist:
		return
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(save, "	"))
