class_name Sanctum
extends Screen
## Permanent upgrades, bought with the stardust won in battle.

var _grid: GridContainer
var _dust: Label

func build() -> void:
	backdrop("void", 0.7)
	heading("圣所")
	var sub := Ui.label("用战斗赢得的星尘强化自己，效果永久生效", Ui.DIM)
	sub.position = Vector2(0, 42)
	sub.size = Vector2(640, 14)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(sub)
	_grid = GridContainer.new()
	_grid.columns = 4
	_grid.position = Vector2(20, 62)
	_grid.add_theme_constant_override("h_separation", 8)
	_grid.add_theme_constant_override("v_separation", 6)
	add_child(_grid)
	var back := Ui.button("返回", func() -> void: main.call("show_title"), Vector2(80, 22))
	back.position = Vector2(280, 330)
	add_child(back)
	_refresh()

func _refresh() -> void:
	for c in _grid.get_children():
		_grid.remove_child(c)
		c.queue_free()
	var levels: Dictionary = Game.save.get("meta", {})
	var dust := int(Game.save.get("stardust", 0))
	for id: String in Meta.ORDER:
		var m: Dictionary = Meta.ALL[id]
		var lv := int(levels.get(id, 0))
		var card := PanelContainer.new()
		card.custom_minimum_size = Vector2(144, 76)
		card.add_theme_stylebox_override("panel", Ui.box(Color("141828"), Color("343c5c"), 6))
		_grid.add_child(card)
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 2)
		card.add_child(v)
		var top := HBoxContainer.new()
		top.add_child(Ui.label(m["name"], Ui.GOLD))
		var sp := Control.new()
		sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top.add_child(sp)
		top.add_child(Ui.label("●".repeat(lv) + "○".repeat(int(m["max"]) - lv), Ui.ACCENT))
		v.add_child(top)
		v.add_child(Ui.label(m["desc"], Ui.TEXT))
		if lv >= int(m["max"]):
			v.add_child(Ui.label("已满级", Ui.DIM))
		else:
			var cost := int(m["cost"][lv])
			var b := Ui.button("强化  %d 星尘" % cost, func() -> void: _buy(id), Vector2(132, 20))
			b.disabled = dust < cost
			v.add_child(b)

func _buy(id: String) -> void:
	var m: Dictionary = Meta.ALL[id]
	var levels: Dictionary = Game.save.get("meta", {})
	var lv := int(levels.get(id, 0))
	var cost := int(m["cost"][lv])
	if lv >= int(m["max"]) or int(Game.save.get("stardust", 0)) < cost:
		return
	Game.save["stardust"] = int(Game.save["stardust"]) - cost
	levels[id] = lv + 1
	Game.save["meta"] = levels
	Game.write_save()
	Sfx.play("upgrade")
	_refresh()
