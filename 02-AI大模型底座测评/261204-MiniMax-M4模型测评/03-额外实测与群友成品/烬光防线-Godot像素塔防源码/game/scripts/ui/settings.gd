class_name SettingsScreen
extends Screen
## Volumes, screen shake, fullscreen.

func build() -> void:
	backdrop("forge", 0.75)
	heading("设置")
	var v := VBoxContainer.new()
	v.position = Vector2(200, 70)
	v.add_theme_constant_override("separation", 10)
	add_child(v)
	for item: Array in [["总音量", "master"], ["音乐", "music"], ["音效", "sfx"]]:
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 10)
		var l := Ui.label(item[0], Ui.TEXT)
		l.custom_minimum_size = Vector2(70, 0)
		h.add_child(l)
		var sl := HSlider.new()
		sl.min_value = 0.0
		sl.max_value = 1.0
		sl.step = 0.05
		sl.value = float(Game.settings[item[1]])
		sl.custom_minimum_size = Vector2(150, 18)
		sl.focus_mode = Control.FOCUS_NONE
		sl.value_changed.connect(func(x: float) -> void:
			Game.settings[item[1]] = x
			Game.apply_settings())
		h.add_child(sl)
		v.add_child(h)
	for item: Array in [["画面震动", "shake"], ["全屏", "fullscreen"]]:
		var b := Ui.button("", func() -> void:
			Game.settings[item[1]] = not Game.settings[item[1]]
			Game.apply_settings()
			_refresh(), Vector2(240, 24))
		b.set_meta("key", item[1])
		v.add_child(b)
		_toggles.append(b)
	var back := Ui.button("返回", func() -> void: main.call("show_title"), Vector2(80, 22))
	back.position = Vector2(280, 300)
	add_child(back)
	_refresh()

var _toggles: Array[Button] = []

func _refresh() -> void:
	for b in _toggles:
		var on: bool = Game.settings[b.get_meta("key")]
		b.text = "%s：%s" % ["画面震动" if b.get_meta("key") == "shake" else "全屏", "开" if on else "关"]
		b.modulate = Ui.GOLD if on else Color.WHITE
