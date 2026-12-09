class_name Maps
## Battlefields. Paths are lists of points from the rift (off the left edge) to the heart-fire.
## The play area is y 20..316: the top bar and the bottom dock cover the rest.
## hp and speed scale the enemies; gold and lives are what the player starts with.

const ALL: Dictionary = {
	"meadow": {
		"name": "萤火草甸", "theme": "meadow", "seed": 11, "stars": 1,
		"desc": "一条蜿蜒的小路穿过萤火虫飞舞的草甸。适合初学。",
		"paths": [[Vector2(-14, 80), Vector2(130, 80), Vector2(130, 240), Vector2(300, 240), Vector2(300, 90), Vector2(460, 90), Vector2(460, 220), Vector2(580, 220)]],
		"core": Vector2(580, 220), "gold": 220, "lives": 20, "hp": 1.0,
	},
	"frost": {
		"name": "霜语峡谷", "theme": "frost", "seed": 23, "stars": 2,
		"desc": "两处裂隙在峡谷中汇合。敌人会从上下两路同时涌来。",
		"paths": [
			[Vector2(-14, 70), Vector2(150, 70), Vector2(150, 220), Vector2(500, 220), Vector2(500, 110), Vector2(590, 110)],
			[Vector2(-14, 280), Vector2(240, 280), Vector2(240, 220), Vector2(500, 220), Vector2(500, 110), Vector2(590, 110)],
		],
		"core": Vector2(590, 110), "gold": 240, "lives": 20, "hp": 1.05,
	},
	"forge": {
		"name": "熔火锻炉", "theme": "forge", "seed": 37, "stars": 3,
		"desc": "熔岩横流的锻造厂。路不长，敌人来得更凶。",
		"paths": [[Vector2(-14, 250), Vector2(200, 250), Vector2(200, 110), Vector2(380, 110), Vector2(380, 200), Vector2(560, 200)]],
		"core": Vector2(560, 200), "gold": 250, "lives": 20, "hp": 1.12,
	},
	"void": {
		"name": "虚空回廊", "theme": "void", "seed": 53, "stars": 4,
		"desc": "两条回廊从上下夹击心火。守在中间，才能同时照看两路。",
		"paths": [
			[Vector2(-14, 70), Vector2(170, 70), Vector2(170, 130), Vector2(350, 130), Vector2(350, 70), Vector2(540, 70), Vector2(540, 170)],
			[Vector2(-14, 290), Vector2(170, 290), Vector2(170, 210), Vector2(350, 210), Vector2(350, 290), Vector2(540, 290), Vector2(540, 170)],
		],
		"core": Vector2(540, 170), "gold": 300, "lives": 20, "hp": 0.95, "speed": 0.8,
	},
}

const ORDER: Array[String] = ["meadow", "frost", "forge", "void"]

const DIFFS: Array[Dictionary] = [
	{"name": "普通", "hp": 1.0, "speed": 1.0, "bounty": 1.0, "reward": 1.0},
	{"name": "困难", "hp": 1.35, "speed": 1.06, "bounty": 0.95, "reward": 1.5},
	{"name": "噩梦", "hp": 1.8, "speed": 1.12, "bounty": 0.9, "reward": 2.2},
]
