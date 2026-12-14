class_name Codex
extends Screen
## Everything in the game, for the curious: towers, enemies, relics, spells.

var _tab := "towers"
var _list: GridContainer
var _tabs: Dictionary = {}

func build() -> void:
	backdrop("frost", 0.75)
	heading("图鉴")
	var row := HBoxContainer.new()
	row.position = Vector2(150, 46)
	row.add_theme_constant_override("separation", 6)
	add_child(row)
	for item: Array in [["防御塔", "towers"], ["敌人", "enemies"], ["遗物", "relics"], ["法术", "spells"]]:
		var b := Ui.button(item[0], func() -> void:
			_tab = item[1]
			_refresh(), Vector2(80, 22))
		row.add_child(b)
		_tabs[item[1]] = b
	var scroll := ScrollContainer.new()
	scroll.position = Vector2(20, 76)
	scroll.size = Vector2(600, 248)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	add_child(scroll)
	_list = GridContainer.new()
	_list.columns = 2
	_list.add_theme_constant_override("h_separation", 8)
	_list.add_theme_constant_override("v_separation", 6)
	scroll.add_child(_list)
	var back := Ui.button("返回", func() -> void: main.call("show_title"), Vector2(80, 22))
	back.position = Vector2(280, 330)
	add_child(back)
	_refresh()

func _entry(icon: Texture2D, title: String, color: Color, body: String) -> void:
	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(292, 0)
	card.add_theme_stylebox_override("panel", Ui.box(Color("141828"), Color("343c5c"), 5))
	_list.add_child(card)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	card.add_child(h)
	var t := TextureRect.new()
	t.texture = icon
	t.custom_minimum_size = Vector2(36, 36)
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(t)
	var v := VBoxContainer.new()
	v.custom_minimum_size = Vector2(236, 0)
	v.add_theme_constant_override("separation", 1)
	h.add_child(v)
	v.add_child(Ui.label(title, color))
	var l := Ui.label(body, Ui.TEXT)
	l.autowrap_mode = TextServer.AUTOWRAP_ARBITRARY
	l.custom_minimum_size = Vector2(236, 0)
	v.add_child(l)

func _refresh() -> void:
	for c in _list.get_children():
		_list.remove_child(c)
		c.queue_free()
	for k: String in _tabs:
		(_tabs[k] as Button).modulate = Ui.GOLD if k == _tab else Color.WHITE
	match _tab:
		"towers":
			for id: String in Towers.ORDER:
				var d: Dictionary = Towers.ALL[id]
				var s := Towers.stats(id, 0, "")
				var body := "%s\n%s" % [d["desc"], _stats(s)]
				if d["attack"] == "aura":
					body = "%s\n光环 伤害+%d%% 范围+%d%%  裁决 %d" % [d["desc"], s["aura"][0] * 100.0, s["aura"][1] * 100.0, s["smite"][0]]
				body += "\n专精：%s / %s" % [d["specs"]["a"]["name"], d["specs"]["b"]["name"]]
				_entry(Art.tower_icon(id), "%s  %d 金" % [d["name"], d["cost"]], Ui.GOLD, body)
		"enemies":
			for id: String in Enemies.ALL:
				var d: Dictionary = Enemies.ALL[id]
				var col := Ui.BAD if d.get("boss", false) else (Color("c070ff") if d.get("elite", false) else Ui.TEXT)
				var tags: Array[String] = []
				if d.get("flying", false):
					tags.append("飞行")
				if float(d["armor"]) > 0.0:
					tags.append("护甲 %d" % d["armor"])
				for r: String in d.get("resist", {}):
					tags.append("%s %s" % [Ui.HIT_NAMES.get(r, r), "免疫" if d["resist"][r] <= 0.0 else ("弱点" if d["resist"][r] > 1.0 else "抗性")])
				_entry(Art.icon("enemy_" + id), d["name"], col, "%s\n生命 %d  速度 %d  赏金 %d  %s" % [d["desc"], d["hp"], d["speed"], d["bounty"], " ".join(tags)])
		"relics":
			for id: String in Relics.ALL:
				var d: Dictionary = Relics.ALL[id]
				_entry(Art.icon("relic_" + id), "%s  ·  %s" % [d["name"], Relics.RARITY_NAMES[d["rar"]]], Relics.RARITY_COLORS[d["rar"]], d["desc"])
		"spells":
			for id: String in Spells.ORDER:
				var d: Dictionary = Spells.ALL[id]
				_entry(Art.icon("spell_" + id), "%s  冷却 %d 秒" % [d["name"], d["cd"]], Ui.ACCENT, d["desc"])

func _stats(s: Dictionary) -> String:
	return "伤害 %d  攻速 %.1f  射程 %d" % [s.get("dmg", 0), s.get("rate", 0), s.get("range", 0)]
