class_name Hud
extends CanvasLayer
## The battle interface: top bar, bottom dock (build bar or the selected tower's panel), spell
## buttons, wave banner, relic choice, pause menu and the result screen.

signal quit_requested
signal restart_requested

const BAR_H := 20.0
const DOCK_Y := 316.0
const DOCK_H := 44.0

var battle: Battle
var _lives: Label
var _gold: Label
var _wave: Label
var _relics: HBoxContainer
var _speed_btns: Array[Button] = []
var _auto_btn: Button
var _pause_btn: Button
var _build_bar: Control
var _tower_bar: Control
var _tower_btns: Dictionary = {}
var _spell_btns: Dictionary = {}
var _wave_btn: Button
var _wave_hint: Label
var _banner: Label
var _banner_t := 0.0
var _choice: Control
var _result: Control
var _pause: Control

func _ready() -> void:
	layer = 10
	process_mode = Node.PROCESS_MODE_ALWAYS
	_build_top()
	_build_dock()
	_banner = Ui.label("", Ui.TEXT, 24)
	_banner.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_banner.size = Vector2(640, 28)
	_banner.position = Vector2(0, 44)
	_banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_banner)
	battle.changed.connect(_refresh)
	battle.selection_changed.connect(_refresh_dock)
	battle.offer_made.connect(_show_choice)
	battle.ended.connect(_on_ended)
	battle.notice.connect(_say)
	_refresh()
	_refresh_dock()

# ---------------------------------------------------------------- top bar

func _build_top() -> void:
	var bar := Panel.new()
	bar.position = Vector2.ZERO
	bar.size = Vector2(640, BAR_H)
	bar.add_theme_stylebox_override("panel", Ui.box(Color("0b0d16"), Color("262c44"), 0))
	add_child(bar)
	var row := HBoxContainer.new()
	row.position = Vector2(6, 2)
	row.size = Vector2(628, 16)
	row.add_theme_constant_override("separation", 3)
	bar.add_child(row)
	row.add_child(_stat(Art.icon("ui_heart"), Ui.HEART, func(l: Label) -> void: _lives = l))
	row.add_child(_stat(Art.icon("ui_coin"), Ui.GOLD, func(l: Label) -> void: _gold = l))
	row.add_child(_stat(Art.icon("ui_wave"), Ui.TEXT, func(l: Label) -> void: _wave = l))
	_relics = HBoxContainer.new()
	_relics.add_theme_constant_override("separation", 1)
	_relics.custom_minimum_size = Vector2(180, 16)
	row.add_child(_relics)
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(spacer)
	_auto_btn = _small("自动", func() -> void:
		battle.auto = not battle.auto
		_refresh())
	_auto_btn.tooltip_text = "自动开始下一波 (A)"
	row.add_child(_auto_btn)
	_pause_btn = _small("暂停", _toggle_pause)
	_pause_btn.tooltip_text = "暂停 (P)"
	row.add_child(_pause_btn)
	for i in 3:
		var b := _small("%dx" % (i + 1), func() -> void:
			battle.set_speed(i + 1)
			_refresh())
		b.tooltip_text = "游戏速度 (F 切换)"
		_speed_btns.append(b)
		row.add_child(b)
	row.add_child(_small("菜单", func() -> void: _toggle_pause(true)))

func _stat(icon: Texture2D, color: Color, take: Callable) -> Control:
	var box := HBoxContainer.new()
	box.add_theme_constant_override("separation", 2)
	var t := TextureRect.new()
	t.texture = icon
	t.custom_minimum_size = Vector2(12, 12)
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	box.add_child(t)
	var l := Ui.label("0", color)
	l.custom_minimum_size = Vector2(30, 0)
	box.add_child(l)
	take.call(l)
	return box

func _small(text: String, on_press: Callable) -> Button:
	var b := Ui.button(text, on_press, Vector2(26, 15))
	b.add_theme_stylebox_override("normal", Ui.box(Color("1a2036"), Color("343c5c"), 0))
	b.add_theme_stylebox_override("hover", Ui.box(Color("2a3358"), Ui.ACCENT, 0))
	b.add_theme_stylebox_override("pressed", Ui.box(Color("10131f"), Ui.GOLD, 0))
	return b

# ---------------------------------------------------------------- dock

func _build_dock() -> void:
	var dock := Panel.new()
	dock.position = Vector2(0, DOCK_Y)
	dock.size = Vector2(640, DOCK_H)
	dock.add_theme_stylebox_override("panel", Ui.box(Color("0b0d16"), Color("262c44"), 0))
	add_child(dock)
	_build_bar = Control.new()
	dock.add_child(_build_bar)
	_tower_bar = HBoxContainer.new()
	_tower_bar.position = Vector2(6, 3)
	_tower_bar.size = Vector2(628, 38)
	_tower_bar.add_theme_constant_override("separation", 4)
	_tower_bar.visible = false
	dock.add_child(_tower_bar)
	var x := 4.0
	for id: String in Towers.ORDER:
		var d: Dictionary = Towers.ALL[id]
		var b := _slot(Art.tower_icon(id), func() -> void: battle.begin_build(id))
		b.position = Vector2(x, 3)
		b.tooltip_text = "%s  %d 金\n%s\n快捷键 %s" % [d["name"], d["cost"], d["desc"], d["hotkey"]]
		_build_bar.add_child(b)
		var cost := Ui.label(str(d["cost"]), Ui.GOLD)
		cost.position = Vector2(x + 1, 27)
		cost.add_theme_color_override("font_outline_color", Color("0b0d16"))
		cost.add_theme_constant_override("outline_size", 2)
		_build_bar.add_child(cost)
		var key := Ui.label(d["hotkey"], Ui.DIM)
		key.position = Vector2(x + 2, 1)
		_build_bar.add_child(key)
		_tower_btns[id] = b
		x += 42.0
	x += 6.0
	for i in battle.spells.size():
		var id: String = battle.spells[i]
		var d: Dictionary = Spells.ALL[id]
		var b := _slot(Art.icon("spell_" + id), func() -> void: battle.aim(id))
		b.position = Vector2(x, 3)
		b.tooltip_text = "%s  冷却 %d 秒\n%s\n快捷键 %s" % [d["name"], int(d["cd"]), d["desc"], ["Q", "W", "E"][i]]
		_build_bar.add_child(b)
		var cd := ColorRect.new()
		cd.color = Color(0.02, 0.03, 0.06, 0.78)
		cd.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(cd)
		var txt := Ui.label("", Ui.TEXT)
		txt.position = Vector2(0, 12)
		txt.size = Vector2(40, 14)
		txt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		txt.add_theme_color_override("font_outline_color", Color("0b0d16"))
		txt.add_theme_constant_override("outline_size", 2)
		b.add_child(txt)
		_spell_btns[id] = {"btn": b, "cd": cd, "txt": txt}
		x += 44.0
	_wave_btn = Ui.button("开始", func() -> void: battle.start_wave(), Vector2(120, 22))
	_wave_btn.position = Vector2(640 - 124, 18)
	_build_bar.add_child(_wave_btn)
	_wave_hint = Ui.label("", Ui.DIM)
	_wave_hint.position = Vector2(640 - 190, 3)
	_wave_hint.size = Vector2(186, 14)
	_wave_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_build_bar.add_child(_wave_hint)

func _slot(icon: Texture2D, on_press: Callable) -> Button:
	var b := Ui.button("", on_press, Vector2(40, 38))
	b.add_theme_stylebox_override("normal", Ui.box(Color("161b2e"), Color("343c5c"), 0))
	b.add_theme_stylebox_override("hover", Ui.box(Color("222b4a"), Ui.ACCENT, 0))
	b.add_theme_stylebox_override("pressed", Ui.box(Color("10131f"), Ui.GOLD, 0))
	var t := TextureRect.new()
	t.texture = icon
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.set_anchors_preset(Control.PRESET_FULL_RECT)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(t)
	return b

func _refresh_dock() -> void:
	var t := battle.selected
	_build_bar.visible = t == null
	_tower_bar.visible = t != null
	for id: String in _tower_btns:
		(_tower_btns[id] as Button).modulate = Color(1.0, 0.9, 0.55) if battle.building == id else Color.WHITE
	for id: String in _spell_btns:
		(_spell_btns[id]["btn"] as Button).modulate = Color(1.0, 0.9, 0.55) if battle.aiming == id else Color.WHITE
	if t == null:
		return
	for c in _tower_bar.get_children():
		_tower_bar.remove_child(c)
		c.queue_free()
	var pic := TextureRect.new()
	pic.texture = Art.tower_tex(t.id, t.step, t.spec)
	pic.custom_minimum_size = Vector2(40, 38)
	pic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_tower_bar.add_child(pic)
	var info := VBoxContainer.new()
	info.add_theme_constant_override("separation", 1)
	info.custom_minimum_size = Vector2(226, 38)
	info.add_child(Ui.label("%s  %s" % [t.title(), "Lv.%d" % (t.step + 1) if t.step < 3 else "★".repeat(t.step - 1)], Ui.TEXT))
	info.add_child(Ui.label(_stat_line(t), Ui.DIM))
	var tip := "%s\n%s" % [t.title(), _stat_line(t)]
	if t.step < 2:
		tip += "\n\n下一级：%s" % _diff_line(t.id, t.step + 1, t.spec)
	elif t.step == 2:
		tip += "\n\n选择专精：\n%s：%s\n%s：%s" % [t.def["specs"]["a"]["name"], t.def["specs"]["a"]["desc"], t.def["specs"]["b"]["name"], t.def["specs"]["b"]["desc"]]
	info.tooltip_text = tip
	_tower_bar.add_child(info)
	var nx := Towers.next_step(t.id, t.step, t.spec)
	if nx.is_empty():
		_tower_bar.add_child(Ui.label("已满级", Ui.GOLD))
	elif nx["choice"]:
		for s: String in ["a", "b"]:
			var sp: Dictionary = t.def["specs"][s]
			var cost := int(sp["levels"][0]["cost"])
			var b := Ui.button("%s\n%d" % [sp["name"], cost], func() -> void: battle.upgrade(t, s), Vector2(62, 36))
			b.disabled = battle.gold < cost
			b.tooltip_text = "%s\n%s\n%s" % [sp["name"], sp["desc"], _diff_line(t.id, 3, s)]
			_tower_bar.add_child(b)
	else:
		var cost := int(nx["cost"])
		var b := Ui.button("升级\n%d" % cost, func() -> void: battle.upgrade(t, ""), Vector2(62, 36))
		b.disabled = battle.gold < cost
		b.tooltip_text = "升级 (U)\n%s" % _diff_line(t.id, t.step + 1, t.spec)
		_tower_bar.add_child(b)
	var sell := Ui.button("出售\n+%d" % battle.sell_value(t), func() -> void: battle.sell(t), Vector2(52, 36))
	sell.tooltip_text = "出售 (X)"
	_tower_bar.add_child(sell)
	if t.stats["attack"] != "aura":
		var mode := Ui.button("目标\n%s" % Tower.MODE_NAMES[Tower.MODES[t.mode]], func() -> void: battle.cycle_mode(t), Vector2(52, 36))
		mode.tooltip_text = "切换攻击目标 (Tab)"
		_tower_bar.add_child(mode)
	_tower_bar.add_child(Ui.button("×", func() -> void: battle.select(null), Vector2(20, 36)))

func _stat_line(t: Tower) -> String:
	var s := t.stats
	var out := ""
	match str(s["attack"]):
		"beam":
			out = "光束 %d/s  递增 +%d  上限 %d  射程 %d" % [s["beam"][0], s["beam"][1], s["beam"][2], int(t.reach())]
		"aura":
			out = "光环 伤害+%d%% 范围+%d%% 攻速+%d%%  裁决 %d" % [s["aura"][0] * 100.0, s["aura"][1] * 100.0, s["aura"][2] * 100.0, s["smite"][0]]
		_:
			out = "伤害 %d  攻速 %.1f  射程 %d" % [s["dmg"], t.pace(), int(t.reach())]
			if s.has("splash"):
				out += "  溅射 %d" % s["splash"]
			if s.has("chain"):
				out += "  连锁 %d" % s["chain"]
			if s.has("multishot"):
				out += "  多重 %d" % s["multishot"]
	return out

## What a level changes, as short text for tooltips.
func _diff_line(id: String, step: int, spec: String) -> String:
	var a := Towers.stats(id, step - 1, spec)
	var b := Towers.stats(id, step, spec)
	var parts: Array[String] = []
	for k: String in b:
		if a.get(k) == b[k] or k == "cost":
			continue
		match k:
			"dmg":
				parts.append("伤害 %d→%d" % [a.get("dmg", 0), b["dmg"]])
			"rate":
				parts.append("攻速 %.1f→%.1f" % [a.get("rate", 0), b["rate"]])
			"range", "radius":
				parts.append("射程 %d→%d" % [a.get(k, 0), b[k]])
			"splash":
				parts.append("溅射 %d→%d" % [a.get("splash", 0), b["splash"]])
			"chain":
				parts.append("连锁 %d→%d" % [a.get("chain", 0), b["chain"]])
			"multishot":
				parts.append("多重 %d→%d" % [a.get("multishot", 1), b["multishot"]])
			"crit":
				parts.append("暴击 %d%%→%d%%" % [a.get("crit", [0, 0])[0] * 100.0, b["crit"][0] * 100.0])
			"onhit":
				for h: String in b["onhit"]:
					if a.get("onhit", {}).get(h) != b["onhit"][h]:
						parts.append("%s %s" % [Ui.HIT_NAMES.get(h, h), str(b["onhit"][h])])
			"beam":
				parts.append("光束 %d→%d/s，上限 %d" % [a.get("beam", [0, 0, 0])[0], b["beam"][0], b["beam"][2]])
			"aura":
				parts.append("光环 伤害+%d%% 范围+%d%% 攻速+%d%%" % [b["aura"][0] * 100.0, b["aura"][1] * 100.0, b["aura"][2] * 100.0])
			"smite":
				parts.append("裁决 %d→%d" % [a.get("smite", [0, 0])[0], b["smite"][0]])
			"pool":
				parts.append("留下腐蚀池")
			"hands":
				parts.append("深渊之手 %d 伤害" % b["hands"][0])
			"clap":
				parts.append("雷暴 %d 伤害" % b["clap"][0])
			"pulse":
				parts.append("改为范围寒潮")
			"impact":
				pass
			_:
				parts.append("%s %s" % [k, str(b[k])])
	return "，".join(parts) if not parts.is_empty() else "—"

# ---------------------------------------------------------------- refresh

func _refresh() -> void:
	_lives.text = str(battle.lives)
	_gold.text = str(battle.gold)
	if battle.endless:
		_wave.text = "第 %d 波 · 无尽" % maxi(1, battle.wave)
	else:
		_wave.text = "第 %d/%d 波" % [maxi(1, battle.wave), Battle.LAST_WAVE]
	_auto_btn.modulate = Ui.GOLD if battle.auto else Color.WHITE
	for i in _speed_btns.size():
		_speed_btns[i].modulate = Ui.GOLD if battle.speed == i + 1 else Color.WHITE
	if battle.state == "prep":
		_wave_btn.text = "开始第 %d 波" % (battle.wave + 1)
		_wave_btn.disabled = false
		_wave_hint.text = "空格键开始 · 准备阶段"
	elif battle.state == "wave" and battle.can_call():
		_wave_btn.text = "提前召唤 +%d" % (10 + battle.wave * 2)
		_wave_btn.disabled = false
		_wave_hint.text = "敌人仍在场 · 可提前召唤"
	elif battle.state == "wave":
		_wave_btn.text = "战斗中…"
		_wave_btn.disabled = true
		_wave_hint.text = "首领波！" if battle.boss_wave else ""
	else:
		_wave_btn.disabled = true
	for id: String in _tower_btns:
		(_tower_btns[id] as Button).disabled = battle.gold < int(Towers.ALL[id]["cost"])
	if battle.selected != null:
		_refresh_dock()
	_refresh_relics()

func _refresh_relics() -> void:
	if _relics.get_child_count() == battle.relics.size():
		return
	for c in _relics.get_children():
		_relics.remove_child(c)
		c.queue_free()
	for id: String in battle.relics:
		var r: Dictionary = Relics.ALL[id]
		var t := TextureRect.new()
		t.texture = Art.icon("relic_s_" + id)
		t.custom_minimum_size = Vector2(14, 14)
		t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		t.tooltip_text = "%s（%s）\n%s" % [r["name"], Relics.RARITY_NAMES[r["rar"]], r["desc"]]
		_relics.add_child(t)

func _process(delta: float) -> void:
	if _banner_t > 0.0:
		_banner_t -= delta / maxf(1.0, Engine.time_scale)
		_banner.modulate.a = clampf(_banner_t / 0.5, 0.0, 1.0)
	for id: String in _spell_btns:
		var e: Dictionary = _spell_btns[id]
		var left := float(battle.spell_cd.get(id, 0.0))
		var total := float(Spells.ALL[id]["cd"]) * (1.0 - float(battle.mods["spell_cdr"]))
		var cd: ColorRect = e["cd"]
		var txt: Label = e["txt"]
		var k := clampf(left / maxf(1.0, total), 0.0, 1.0)
		cd.position = Vector2(0, 38.0 * (1.0 - k))
		cd.size = Vector2(40, 38.0 * k)
		txt.text = str(int(ceil(left))) if left > 0.0 else ""
		(e["btn"] as Button).disabled = left > 0.0

func _say(text: String, color: Color) -> void:
	_banner.text = text
	_banner.add_theme_color_override("font_color", color)
	_banner.add_theme_color_override("font_outline_color", Color("0b0d16"))
	_banner.add_theme_constant_override("outline_size", 4)
	_banner_t = 2.4
	_banner.modulate.a = 1.0

# ---------------------------------------------------------------- overlays

func _dim(alpha: float = 0.72) -> ColorRect:
	var c := ColorRect.new()
	c.color = Color(0.02, 0.02, 0.05, alpha)
	c.size = Vector2(640, 360)
	return c

func _show_choice(offer: Array) -> void:
	if _choice:
		_choice.queue_free()
	_choice = Control.new()
	add_child(_choice)
	_choice.add_child(_dim())
	var title := Ui.label("选择一件遗物", Ui.TEXT, 24)
	title.position = Vector2(0, 44)
	title.size = Vector2(640, 28)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_choice.add_child(title)
	var row := HBoxContainer.new()
	row.position = Vector2(70, 96)
	row.add_theme_constant_override("separation", 16)
	_choice.add_child(row)
	for id: String in offer:
		var r: Dictionary = Relics.ALL[id]
		var col: Color = Relics.RARITY_COLORS[r["rar"]]
		var card := PanelContainer.new()
		card.custom_minimum_size = Vector2(150, 170)
		card.add_theme_stylebox_override("panel", Ui.box(Color("141828"), col, 8))
		row.add_child(card)
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 5)
		card.add_child(v)
		var icon := TextureRect.new()
		icon.texture = Art.icon("relic_" + id)
		icon.custom_minimum_size = Vector2(134, 52)
		icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		v.add_child(icon)
		var name := Ui.label(r["name"], col)
		name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(name)
		var rar := Ui.label(Relics.RARITY_NAMES[r["rar"]], Color(col, 0.75))
		rar.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(rar)
		var desc := Ui.label(r["desc"], Ui.TEXT)
		desc.autowrap_mode = TextServer.AUTOWRAP_ARBITRARY
		desc.custom_minimum_size = Vector2(134, 0)
		desc.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(desc)
		v.add_child(Ui.button("选择", func() -> void: _take(id), Vector2(134, 20)))
	if battle.rerolls > 0:
		var rr := Ui.button("重随（%d）" % battle.rerolls, func() -> void: battle.reroll_offer(), Vector2(90, 22))
		rr.position = Vector2(275, 282)
		_choice.add_child(rr)

func _take(id: String) -> void:
	if _choice:
		_choice.queue_free()
		_choice = null
	battle.take_relic(id)

func _on_ended(_won: bool) -> void:
	var t := create_tween()
	t.tween_interval(1.4)
	t.tween_callback(_show_result)

func _show_result() -> void:
	var s := battle.summary()
	_result = Control.new()
	add_child(_result)
	_result.add_child(_dim(0.8))
	var title := Ui.label("胜利" if s["won"] else "防线失守", Ui.GOLD if s["won"] else Ui.BAD, 24)
	title.position = Vector2(0, 50)
	title.size = Vector2(640, 30)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_result.add_child(title)
	var sub := Ui.label("%s · %s难度" % [battle.map["name"], battle.diff["name"]], Ui.DIM)
	sub.position = Vector2(0, 84)
	sub.size = Vector2(640, 14)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_result.add_child(sub)
	var secs_total := int(s["time"])
	var lines := [
		"坚持到第 %d 波" % s["wave"],
		"击杀 %d    漏怪 %d    击败首领 %d" % [s["kills"], s["leaks"], s["bosses"]],
		"用时 %d:%02d    累计金币 %d" % [secs_total / 60, secs_total % 60, s["gold"]],
		"获得星尘 +%d" % s["reward"],
	]
	for i in lines.size():
		var l := Ui.label(lines[i], Ui.GOLD if i == 3 else Ui.TEXT)
		l.position = Vector2(0, 116 + i * 20)
		l.size = Vector2(640, 16)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_result.add_child(l)
	var row := HBoxContainer.new()
	row.position = Vector2(0, 222)
	row.size = Vector2(640, 26)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 10)
	_result.add_child(row)
	if s["won"]:
		row.add_child(Ui.button("继续无尽模式", func() -> void:
			_result.queue_free()
			_result = null
			battle.continue_endless(), Vector2(104, 24)))
	row.add_child(Ui.button("再来一局", func() -> void: restart_requested.emit(), Vector2(84, 24)))
	row.add_child(Ui.button("返回标题", func() -> void: quit_requested.emit(), Vector2(84, 24)))
	if s["won"]:
		Fx.play(_result, "u_confetti", Vector2(320, 250), {"always": true})

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and not ev.echo and (ev.keycode == KEY_P or ev.keycode == KEY_ESCAPE):
		if _pause:
			_toggle_pause()
		elif ev.keycode == KEY_P or (battle.building == "" and battle.aiming == "" and battle.selected == null):
			_toggle_pause()
		else:
			battle.cancel()
		get_viewport().set_input_as_handled()

func _toggle_pause(force: bool = false) -> void:
	if _pause:
		get_tree().paused = false
		_pause.queue_free()
		_pause = null
		return
	if battle.state == "over" or (not force and battle.state == "choice"):
		return
	get_tree().paused = true
	_pause = Control.new()
	add_child(_pause)
	_pause.add_child(_dim())
	var title := Ui.label("暂停", Ui.TEXT, 24)
	title.position = Vector2(0, 60)
	title.size = Vector2(640, 30)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pause.add_child(title)
	var v := VBoxContainer.new()
	v.position = Vector2(250, 104)
	v.add_theme_constant_override("separation", 6)
	_pause.add_child(v)
	v.add_child(Ui.button("继续", _toggle_pause, Vector2(140, 22)))
	v.add_child(Ui.button("重新开始", func() -> void:
		get_tree().paused = false
		restart_requested.emit(), Vector2(140, 22)))
	for item: Array in [["音乐", "music"], ["音效", "sfx"], ["总音量", "master"]]:
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 6)
		h.add_child(Ui.label(item[0], Ui.DIM))
		var sl := HSlider.new()
		sl.min_value = 0.0
		sl.max_value = 1.0
		sl.step = 0.05
		sl.value = float(Game.settings[item[1]])
		sl.custom_minimum_size = Vector2(96, 16)
		sl.focus_mode = Control.FOCUS_NONE
		sl.value_changed.connect(func(x: float) -> void:
			Game.settings[item[1]] = x
			Game.apply_settings())
		h.add_child(sl)
		v.add_child(h)
	v.add_child(Ui.button("返回标题", func() -> void:
		get_tree().paused = false
		quit_requested.emit(), Vector2(140, 22)))
