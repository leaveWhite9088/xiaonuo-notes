class_name TitleScreen
extends Screen
## The title: a quiet night scene, the logo, and the way in.

func build() -> void:
	backdrop("meadow", 0.35)
	for e: Array in [["f_campfire", Vector2(92, 306)], ["c_crystal", Vector2(150, 300)], ["l_tesla", Vector2(492, 300)], ["a_rune", Vector2(556, 306)], ["u_shard", Vector2(556, 300)], ["f_spirit", Vector2(214, 306)]]:
		Fx.loop(self, e[0], e[1], {"always": true})
	var logo := Ui.label("烬光防线", Ui.GOLD, 36)
	logo.position = Vector2(2, 40)
	logo.size = Vector2(640, 40)
	logo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(logo)
	var shade := Ui.label("烬光防线", Color("1a0f08"), 36)
	shade.position = Vector2(0, 38)
	shade.size = Vector2(640, 40)
	shade.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	shade.show_behind_parent = true
	add_child(shade)
	var sub := Ui.label("E M B E R L I G H T   B A S T I O N", Ui.TEXT)
	sub.position = Vector2(0, 84)
	sub.size = Vector2(640, 14)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(sub)
	var tag := Ui.label("用光与火守住最后一簇心火", Ui.DIM)
	tag.position = Vector2(0, 102)
	tag.size = Vector2(640, 14)
	tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(tag)
	var v := VBoxContainer.new()
	v.position = Vector2(250, 140)
	v.add_theme_constant_override("separation", 6)
	add_child(v)
	for item: Array in [["开始作战", "show_maps"], ["圣所", "show_sanctum"], ["图鉴", "show_codex"], ["设置", "show_settings"], ["退出", "quit"]]:
		v.add_child(Ui.button(item[0], func() -> void: main.call(item[1]), Vector2(140, 24)))
	stardust()
	var foot := Ui.label("特效美术来自 pixelfx（MIT）· 像素字体 Fusion Pixel（OFL）", Ui.DIM)
	foot.position = Vector2(0, 342)
	foot.size = Vector2(640, 14)
	foot.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(foot)
