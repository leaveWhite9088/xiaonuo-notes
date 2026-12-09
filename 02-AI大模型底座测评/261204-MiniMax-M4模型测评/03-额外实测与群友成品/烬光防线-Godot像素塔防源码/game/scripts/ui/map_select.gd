class_name MapSelect
extends Screen
## Pick a battlefield, a difficulty and three spells.

var _map := "meadow"
var _diff := 0
var _spells: Array[String] = ["meteor", "nova", "storm"]
var _bg: TextureRect
var _preview: PathPreview
var _map_btns: Dictionary = {}
var _diff_btns: Array[Button] = []
var _spell_btns: Dictionary = {}
var _info: Label
var _best: Label
var _go: Button
var _count: Label

func build() -> void:
	_map = str(Game.save.get("last_map", "meadow"))
	_diff = int(Game.save.get("last_diff", 0))
	_bg = backdrop(_map, 0.5)
	_preview = PathPreview.new()
	_preview.map_id = _map
	_preview.size = Vector2(640, 360)
	_preview.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_preview)
	heading("选择战场")
	var left := VBoxContainer.new()
	left.position = Vector2(20, 52)
	left.add_theme_constant_override("separation", 5)
	add_child(left)
	var best: Dictionary = Game.save.get("stats", {}).get("best_wave", {})
	for id: String in Maps.ORDER:
		var m: Dictionary = Maps.ALL[id]
		var b := Ui.button("%s  %s\n最佳 第 %d 波" % [m["name"], "★".repeat(m["stars"]) + "☆".repeat(4 - m["stars"]), int(best.get(id, 0))], func() -> void:
			_map = id
			_refresh(), Vector2(150, 34))
		left.add_child(b)
		_map_btns[id] = b
	var right := panel(196, 48, 424, 262)
	_info = Ui.label("", Ui.TEXT)
	_info.position = Vector2(10, 8)
	_info.size = Vector2(404, 30)
	_info.autowrap_mode = TextServer.AUTOWRAP_ARBITRARY
	right.add_child(_info)
	_best = Ui.label("", Ui.DIM)
	_best.position = Vector2(10, 42)
	right.add_child(_best)
	var dl := Ui.label("难度", Ui.DIM)
	dl.position = Vector2(10, 66)
	right.add_child(dl)
	for i in Maps.DIFFS.size():
		var b := Ui.button(Maps.DIFFS[i]["name"], func() -> void:
			_diff = i
			_refresh(), Vector2(70, 22))
		b.position = Vector2(60 + i * 78, 62)
		b.tooltip_text = "敌人生命 ×%.2f  速度 ×%.2f  赏金 ×%.2f  星尘 ×%.1f" % [Maps.DIFFS[i]["hp"], Maps.DIFFS[i]["speed"], Maps.DIFFS[i]["bounty"], Maps.DIFFS[i]["reward"]]
		right.add_child(b)
		_diff_btns.append(b)
	_count = Ui.label("法术（选 3 个）", Ui.DIM)
	_count.position = Vector2(10, 100)
	right.add_child(_count)
	for i in Spells.ORDER.size():
		var id: String = Spells.ORDER[i]
		var d: Dictionary = Spells.ALL[id]
		var b := Ui.button("", func() -> void:
			_toggle_spell(id), Vector2(74, 58))
		b.position = Vector2(10 + i * 81, 120)
		b.tooltip_text = "%s  冷却 %d 秒\n%s" % [d["name"], int(d["cd"]), d["desc"]]
		var t := TextureRect.new()
		t.texture = Art.icon("spell_" + id)
		t.position = Vector2(17, 2)
		t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(t)
		var n := Ui.label(d["name"], Ui.TEXT)
		n.position = Vector2(0, 40)
		n.size = Vector2(74, 14)
		n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.add_child(n)
		right.add_child(b)
		_spell_btns[id] = b
	_go = Ui.button("出击", _start, Vector2(140, 28))
	_go.position = Vector2(142, 214)
	right.add_child(_go)
	var back := Ui.button("返回", func() -> void: main.call("show_title"), Vector2(100, 28))
	back.position = Vector2(292, 214)
	right.add_child(back)
	_refresh()

func _toggle_spell(id: String) -> void:
	if _spells.has(id):
		_spells.erase(id)
	elif _spells.size() < 3:
		_spells.append(id)
	Sfx.play("click")
	_refresh()

func _refresh() -> void:
	var m: Dictionary = Maps.ALL[_map]
	_bg.texture = Art.terrain(_map)
	_preview.map_id = _map
	_preview.queue_redraw()
	_info.text = "%s\n%s" % [m["name"], m["desc"]]
	_best.text = "初始金币 %d    心火 %d    敌人生命 ×%.2f    速度 ×%.2f" % [m["gold"], m["lives"], m["hp"], float(m.get("speed", 1.0))]
	for id: String in _map_btns:
		(_map_btns[id] as Button).modulate = Ui.GOLD if id == _map else Color.WHITE
	for i in _diff_btns.size():
		_diff_btns[i].modulate = Ui.GOLD if i == _diff else Color.WHITE
	for id: String in _spell_btns:
		(_spell_btns[id] as Button).modulate = Ui.GOLD if _spells.has(id) else Color.WHITE
	_count.text = "法术（已选 %d/3）" % _spells.size()
	_go.disabled = _spells.size() != 3

func _start() -> void:
	Game.save["last_map"] = _map
	Game.save["last_diff"] = _diff
	Game.save["last_spells"] = _spells
	Game.write_save()
	main.call("start_battle", _map, _diff, _spells)
