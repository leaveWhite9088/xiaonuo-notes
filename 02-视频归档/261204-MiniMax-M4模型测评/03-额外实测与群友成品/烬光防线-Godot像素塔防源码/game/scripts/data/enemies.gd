class_name Enemies
## Enemy definitions. hp is the wave-1 value; the battle scales it by wave and difficulty.
##
## resist: damage type -> multiplier (0.5 halves it, 0 is immune, 1.5 is a weakness). armor is flat
## reduction against physical and blast damage. leak is how much heart-fire a leak costs.

const ALL: Dictionary = {
	"slime": {
		"name": "史莱姆", "fx": "e_slime", "hp": 30.0, "speed": 27.0, "armor": 0.0, "bounty": 4, "leak": 1,
		"radius": 9.0, "threat": 1.0, "unlock": 1,
		"desc": "最常见的入侵者，成群结队地涌来。",
	},
	"bat": {
		"name": "夜蝠", "fx": "e_bat", "hp": 18.0, "speed": 48.0, "armor": 0.0, "bounty": 4, "leak": 1,
		"radius": 8.0, "flying": true, "threat": 1.1, "unlock": 2,
		"desc": "飞行单位，速度极快。",
	},
	"ghost": {
		"name": "幽灵", "fx": "e_ghost", "hp": 38.0, "speed": 30.0, "armor": 0.0, "bounty": 6, "leak": 1,
		"radius": 9.0, "resist": {"phys": 0.5, "blast": 0.5}, "threat": 1.5, "unlock": 4,
		"desc": "灵体：受到的物理与爆炸伤害减半。",
	},
	"frog": {
		"name": "跳蛙", "fx": "e_frog", "hp": 46.0, "speed": 26.0, "armor": 0.0, "bounty": 5, "leak": 1,
		"radius": 9.0, "hop": [2.2, 0.35, 3.2], "threat": 1.4, "unlock": 3,
		"desc": "每隔一会儿就猛跳一段距离，瞬间拉开差距。",
	},
	"snake": {
		"name": "毒蛇", "fx": "e_snake", "hp": 34.0, "speed": 40.0, "armor": 0.0, "bounty": 6, "leak": 1,
		"radius": 8.0, "dodge": 0.2, "threat": 1.6, "unlock": 6,
		"desc": "有 20% 几率闪避物理弹道。",
	},
	"butterfly": {
		"name": "幻蝶", "fx": "e_butterfly", "hp": 11.0, "speed": 50.0, "armor": 0.0, "bounty": 2, "leak": 1,
		"radius": 7.0, "flying": true, "threat": 0.6, "unlock": 5,
		"desc": "成群出现的飞行单位，脆弱但数量众多。",
	},
	"bird": {
		"name": "掠鸟", "fx": "e_bird", "hp": 22.0, "speed": 54.0, "armor": 0.0, "bounty": 4, "leak": 1,
		"radius": 8.0, "flying": true, "threat": 1.2, "unlock": 7,
		"desc": "高速飞行的鸟群。",
	},
	"eyeball": {
		"name": "邪眼", "fx": "e_eyeball", "hp": 85.0, "speed": 21.0, "armor": 0.0, "bounty": 9, "leak": 1,
		"radius": 10.0, "gaze": [7.0, 56.0, 1.2], "threat": 2.6, "unlock": 8,
		"desc": "周期性凝视，使最近的两座防御塔暂时瘫痪。",
	},
	"wisp": {
		"name": "鬼火", "fx": "e_wisp", "hp": 36.0, "speed": 36.0, "armor": 0.0, "bounty": 7, "leak": 1,
		"radius": 8.0, "flying": true, "resist": {"fire": 0.5, "ice": 0.5, "bolt": 0.5, "holy": 1.5}, "threat": 1.9, "unlock": 9,
		"desc": "元素抗性，畏惧圣光。",
	},
	"fish": {
		"name": "鳞鱼群", "fx": "e_fish", "hp": 60.0, "speed": 34.0, "armor": 2.0, "bounty": 7, "leak": 1,
		"radius": 10.0, "resist": {"bolt": 1.5}, "threat": 2.0, "unlock": 10,
		"desc": "披着鳞片的鱼群，畏惧闪电。",
	},
	"jellyfish": {
		"name": "水母", "fx": "e_jellyfish", "hp": 130.0, "speed": 16.0, "armor": 0.0, "bounty": 10, "leak": 1,
		"radius": 11.0, "flying": true, "regen": 0.02, "resist": {"bolt": 1.5}, "threat": 3.0, "unlock": 12,
		"desc": "缓慢而坚韧，会不断再生，畏惧闪电。",
	},
	"skull": {
		"name": "烈焰颅骨", "fx": "e_skull", "hp": 110.0, "speed": 24.0, "armor": 4.0, "bounty": 12, "leak": 1,
		"radius": 11.0, "flying": true, "resist": {"fire": 0.5, "ice": 1.5}, "threat": 3.2, "unlock": 14,
		"desc": "燃烧的飞行颅骨，护甲厚重，畏惧冰霜。",
	},
	# elites: recoloured, tougher, each with one trick
	"slime_void": {
		"name": "虚空史莱姆", "fx": "e_slime_void", "hp": 95.0, "speed": 22.0, "armor": 0.0, "bounty": 10, "leak": 2,
		"radius": 11.0, "resist": {"arcane": 0.5}, "split": ["slime", 3], "elite": true, "threat": 4.0, "unlock": 11,
		"desc": "死亡时分裂成三只史莱姆。",
	},
	"slime_lava": {
		"name": "熔岩史莱姆", "fx": "e_slime_lava", "hp": 75.0, "speed": 25.0, "armor": 1.0, "bounty": 9, "leak": 2,
		"radius": 10.0, "resist": {"fire": 0.0, "ice": 1.5}, "elite": true, "threat": 3.4, "unlock": 13,
		"desc": "免疫火焰，畏惧冰霜。",
	},
	"bat_frost": {
		"name": "霜翼蝠", "fx": "e_bat_frost", "hp": 42.0, "speed": 52.0, "armor": 0.0, "bounty": 7, "leak": 1,
		"radius": 8.0, "flying": true, "resist": {"ice": 0.0}, "slow_immune": true, "elite": true, "threat": 2.6, "unlock": 15,
		"desc": "免疫冰霜与减速。",
	},
	"ghost_shadow": {
		"name": "暗影幽灵", "fx": "e_ghost_shadow", "hp": 90.0, "speed": 32.0, "armor": 0.0, "bounty": 12, "leak": 2,
		"radius": 10.0, "resist": {"phys": 0.0, "blast": 0.0, "shadow": 0.5, "holy": 1.5}, "elite": true, "threat": 3.8, "unlock": 17,
		"desc": "免疫物理与爆炸伤害，畏惧圣光。",
	},
	"wisp_blood": {
		"name": "业火", "fx": "e_wisp_blood", "hp": 80.0, "speed": 40.0, "armor": 0.0, "bounty": 10, "leak": 1,
		"radius": 9.0, "flying": true, "resist": {"fire": 0.0, "poison": 0.5, "ice": 1.5}, "elite": true, "threat": 3.4, "unlock": 16,
		"desc": "免疫火焰的飞行单位，畏惧冰霜。",
	},
	"skull_frost": {
		"name": "寒霜颅骨", "fx": "e_skull_frost", "hp": 200.0, "speed": 24.0, "armor": 4.0, "bounty": 16, "leak": 2,
		"radius": 11.0, "flying": true, "resist": {"ice": 0.0, "fire": 1.5}, "elite": true, "threat": 5.0, "unlock": 19,
		"desc": "免疫冰霜的重甲颅骨，畏惧火焰。",
	},
	"skull_void": {
		"name": "虚空颅骨", "fx": "e_skull_void", "hp": 240.0, "speed": 22.0, "armor": 6.0, "bounty": 18, "leak": 2,
		"radius": 11.0, "flying": true, "resist": {"arcane": 0.5, "holy": 1.5}, "elite": true, "threat": 5.6, "unlock": 22,
		"desc": "厚甲飞行单位，畏惧圣光。",
	},
	"eyeball_volt": {
		"name": "雷瞳", "fx": "e_eyeball_volt", "hp": 160.0, "speed": 20.0, "armor": 0.0, "bounty": 14, "leak": 2,
		"radius": 11.0, "gaze": [6.0, 70.0, 1.6], "resist": {"bolt": 0.5}, "elite": true, "threat": 5.0, "unlock": 20,
		"desc": "更危险的邪眼：凝视范围更大，瘫痪更久。",
	},
	# bosses
	"gale": {
		"name": "飓风之灵", "fx": "b_gale", "hp": 1400.0, "speed": 14.0, "armor": 0.0, "bounty": 120, "leak": 10,
		"radius": 20.0, "flying": true, "boss": true, "threat": 60.0, "unlock": 10,
		"desc": "BOSS：卷着碎石与落叶的旋风。",
	},
	"blizzard": {
		"name": "凛冬之眼", "fx": "b_blizzard", "hp": 1600.0, "speed": 13.0, "armor": 0.0, "bounty": 150, "leak": 10,
		"radius": 20.0, "flying": true, "resist": {"ice": 0.0, "fire": 1.5}, "boss": true, "threat": 70.0, "unlock": 20,
		"desc": "BOSS：免疫冰霜的暴风雪，畏惧火焰。",
	},
	"firestorm": {
		"name": "烈焰龙卷", "fx": "b_firestorm", "hp": 1800.0, "speed": 15.0, "armor": 0.0, "bounty": 160, "leak": 10,
		"radius": 20.0, "flying": true, "resist": {"fire": 0.0, "ice": 1.5}, "boss": true, "threat": 70.0, "unlock": 20,
		"desc": "BOSS：免疫火焰的龙卷，畏惧冰霜。",
	},
	"void": {
		"name": "虚空之眼", "fx": "b_void", "hp": 4200.0, "speed": 10.0, "armor": 0.0, "bounty": 300, "leak": 15,
		"radius": 30.0, "flying": true, "resist": {"arcane": 0.5}, "summon": ["wisp", 3, 8.0], "boss": true, "threat": 120.0, "unlock": 30,
		"desc": "BOSS：吞噬一切的虚空，会不断召唤鬼火。",
	},
	"storm": {
		"name": "风暴之主", "fx": "b_storm", "hp": 5200.0, "speed": 11.0, "armor": 0.0, "bounty": 400, "leak": 15,
		"radius": 30.0, "flying": true, "resist": {"bolt": 0.0}, "gaze": [7.0, 90.0, 2.0], "boss": true, "threat": 140.0, "unlock": 30,
		"desc": "BOSS：免疫闪电的雷云，用落雷瘫痪防御塔。",
	},
	"eclipse": {
		"name": "蚀日", "fx": "b_eclipse", "hp": 7000.0, "speed": 9.0, "armor": 0.0, "bounty": 600, "leak": 15,
		"radius": 32.0, "flying": true, "resist": {"holy": 0.5, "shadow": 0.5}, "summon": ["ghost_shadow", 2, 9.0], "boss": true, "threat": 200.0, "unlock": 30,
		"desc": "BOSS：遮蔽太阳的黑月，召唤暗影幽灵。",
	},
}

## Where the middle of the body is (y from the feet, negative is up) and how far below it the shadow
## falls: [cy, lift]. Used to land shots, effects and health bars on the creature rather than the floor.
const BODY: Dictionary = {
	"slime": [-9.0, 0.0], "bat": [-2.0, 16.0], "ghost": [-26.0, 0.0], "frog": [-9.0, 0.0], "snake": [-6.0, 0.0],
	"butterfly": [-2.0, 16.0], "bird": [-2.0, 18.0], "eyeball": [-40.0, 0.0], "wisp": [-32.0, 0.0], "fish": [-8.0, 12.0],
	"jellyfish": [-46.0, 0.0], "skull": [-42.0, 0.0],
	"slime_void": [-10.0, 0.0], "slime_lava": [-10.0, 0.0], "bat_frost": [-2.0, 16.0], "ghost_shadow": [-26.0, 0.0],
	"skull_void": [-42.0, 0.0], "skull_frost": [-42.0, 0.0], "eyeball_volt": [-40.0, 0.0], "wisp_blood": [-32.0, 0.0],
	"gale": [-30.0, 0.0], "blizzard": [-26.0, 0.0], "firestorm": [-28.0, 0.0], "void": [-6.0, 30.0],
	"storm": [-108.0, 0.0], "eclipse": [-4.0, 30.0],
}

static func get_def(id: String) -> Dictionary:
	return ALL[id]
