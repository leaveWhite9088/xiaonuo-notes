extends Node
## Ui: the pixel theme, colours and small helpers for building screens in code. Autoload.

const TEXT := Color("ece8f4")
const DIM := Color("9c96b4")
const GOLD := Color("ffd35a")
const HEART := Color("ff5a7a")
const GOOD := Color("7be08a")
const BAD := Color("ff6a5a")
const ACCENT := Color("6fe3ff")
const BG := Color("0e111c")
const PANEL := Color("171c2e")
const PANEL_HI := Color("232a44")
const LINE := Color("3b4468")

var font: FontFile
var theme: Theme

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	# A bitmap font baked by tools/bake_font.gd: every glyph the game uses is rendered once, ahead of time.
	font = load("res://assets/fonts/pixel-font.res")
	theme = _build()
	get_tree().root.theme = theme

func box(fill: Color, border: Color = Color(0, 0, 0, 0), pad: int = 2, bw: int = 1) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = fill
	sb.border_color = border
	sb.set_border_width_all(bw if border.a > 0 else 0)
	sb.set_content_margin_all(pad)
	sb.anti_aliasing = false
	return sb

func _build() -> Theme:
	var t := Theme.new()
	t.default_font = font
	t.default_font_size = 12
	t.set_font("font", "TooltipLabel", font)
	t.set_color("font_color", "Label", TEXT)
	t.set_stylebox("panel", "Panel", box(PANEL, LINE, 3))
	t.set_stylebox("panel", "PanelContainer", box(PANEL, LINE, 3))
	t.set_color("font_color", "Button", TEXT)
	t.set_color("font_hover_color", "Button", Color.WHITE)
	t.set_color("font_pressed_color", "Button", GOLD)
	t.set_color("font_focus_color", "Button", TEXT)
	t.set_color("font_disabled_color", "Button", Color(DIM, 0.55))
	t.set_stylebox("normal", "Button", box(PANEL_HI, LINE, 3))
	t.set_stylebox("hover", "Button", box(Color("2e3760"), ACCENT, 3))
	t.set_stylebox("pressed", "Button", box(Color("121626"), GOLD, 3))
	t.set_stylebox("disabled", "Button", box(Color("141827"), Color("272c42"), 3))
	t.set_stylebox("focus", "Button", box(Color(0, 0, 0, 0), Color(ACCENT, 0.6), 3))
	t.set_stylebox("panel", "TooltipPanel", box(Color("0b0d16"), LINE, 3))
	t.set_color("font_color", "TooltipLabel", TEXT)
	return t

## Names for the things a tower applies when it hits, used when describing an upgrade.
const HIT_NAMES: Dictionary = {"burn": "点燃", "poison": "中毒", "slow": "减速", "freeze": "冻结", "root": "束缚", "curse": "诅咒", "shred": "破甲", "execute": "处决"}

func label(text: String, color: Color = TEXT, size: int = 12) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", font)
	l.add_theme_color_override("font_color", color)
	l.add_theme_font_size_override("font_size", size)
	return l

func button(text: String, on_press: Callable = Callable(), min_size: Vector2 = Vector2.ZERO) -> Button:
	var b := Button.new()
	b.text = text
	b.add_theme_font_override("font", font)
	b.focus_mode = Control.FOCUS_NONE
	b.custom_minimum_size = min_size
	if on_press.is_valid():
		b.pressed.connect(on_press)
	return b
