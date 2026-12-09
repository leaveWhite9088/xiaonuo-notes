class_name Towers
## Tower definitions.
##
## A tower has three base levels, then specialises into one of two branches with two more levels.
## Each level is a whole stat block (nothing is inherited between levels); the tower entry supplies
## the defaults a level does not mention.
##
## Common stats: dmg, rate (attacks per second), range (px). Attack types:
##   shot   homing projectile        proj, speed, impact, splash, multishot, crit [chance, mult], pierce (armor ignored)
##   lob    arcing flask, ground only  same as shot, plus pool [dps, seconds, radius, fx]
##   chain  lightning that jumps     chain (targets), decay (share of damage lost per jump), stun (seconds)
##   beam   continuous beam          beam [start dps, dps gained per second on one target, cap]
##   aura   support                  aura [dmg, range, rate], radius, smite [dmg, seconds], smite_chain
## onhit: burn [dps, s], poison [dps, s, stacks], slow [factor, s], freeze [chance, s], root [chance, s],
##        stun s, curse [amount, s], shred [armor, s], execute [hp fraction]

const ALL: Dictionary = {
	"ballista": {
		"name": "弩炮塔", "element": "phys", "cost": 60, "attack": "shot", "hotkey": "1",
		"desc": "射速快、价格低的单体物理输出。",
		"proj": "p_arrow", "speed": 240.0, "impact": "i_spark", "muzzle": Vector2(0, -24),
		"levels": [
			{"dmg": 9.0, "rate": 1.5, "range": 80.0},
			{"dmg": 15.0, "rate": 1.7, "range": 86.0, "cost": 55},
			{"dmg": 26.0, "rate": 2.0, "range": 92.0, "cost": 120},
		],
		"specs": {
			"a": {"name": "连弩", "desc": "一次射出多支箭。", "levels": [
				{"dmg": 24.0, "rate": 3.0, "range": 96.0, "multishot": 2, "cost": 200},
				{"dmg": 34.0, "rate": 3.4, "range": 100.0, "multishot": 3, "cost": 340},
			]},
			"b": {"name": "狙击弩", "desc": "射程极远、伤害极高，无视护甲。", "levels": [
				{"dmg": 120.0, "rate": 0.7, "range": 180.0, "crit": [0.3, 2.5], "pierce": 99.0, "impact": "i_crit", "cost": 210},
				{"dmg": 300.0, "rate": 0.8, "range": 210.0, "crit": [0.4, 3.0], "pierce": 99.0, "impact": "i_crit", "cost": 360},
			]},
		},
	},
	"pyre": {
		"name": "烈焰祭坛", "element": "fire", "cost": 100, "attack": "shot", "hotkey": "2",
		"desc": "投出火球造成范围伤害，并点燃敌人。",
		"proj": "p_fireball", "speed": 150.0, "impact": "x_small", "muzzle": Vector2(0, -26),
		"levels": [
			{"dmg": 14.0, "rate": 0.7, "range": 78.0, "splash": 22.0, "onhit": {"burn": [4.0, 3.0]}},
			{"dmg": 24.0, "rate": 0.75, "range": 84.0, "splash": 26.0, "onhit": {"burn": [7.0, 3.0]}, "cost": 90},
			{"dmg": 40.0, "rate": 0.8, "range": 90.0, "splash": 30.0, "onhit": {"burn": [12.0, 3.5]}, "cost": 180},
		],
		"specs": {
			"a": {"name": "爆燃", "desc": "爆炸范围更大；燃烧中的敌人死亡时炸开。", "levels": [
				{"dmg": 60.0, "rate": 0.85, "range": 94.0, "splash": 38.0, "onhit": {"burn": [18.0, 4.0]}, "pyre": true, "cost": 260},
				{"dmg": 90.0, "rate": 0.9, "range": 98.0, "splash": 46.0, "onhit": {"burn": [26.0, 4.5]}, "pyre": true, "cost": 420},
			]},
			"b": {"name": "熔火", "desc": "在落点留下熔岩池，融化护甲。", "levels": [
				{"dmg": 50.0, "rate": 0.8, "range": 92.0, "splash": 30.0, "onhit": {"burn": [12.0, 3.5]}, "pool": [20.0, 4.0, 22.0, "n_puddle_lava"], "cost": 240},
				{"dmg": 75.0, "rate": 0.85, "range": 96.0, "splash": 32.0, "onhit": {"burn": [16.0, 4.0], "shred": [3.0, 4.0]}, "pool": [32.0, 6.0, 24.0, "n_puddle_lava"], "cost": 400},
			]},
		},
	},
	"frost": {
		"name": "霜晶碑", "element": "ice", "cost": 110, "attack": "shot", "hotkey": "3",
		"desc": "冰枪减速敌人，并有几率冻结。",
		"proj": "p_ice", "speed": 200.0, "impact": "c_snow", "muzzle": Vector2(0, -28),
		"levels": [
			{"dmg": 8.0, "rate": 0.9, "range": 82.0, "onhit": {"slow": [0.3, 2.0]}},
			{"dmg": 14.0, "rate": 1.0, "range": 88.0, "onhit": {"slow": [0.38, 2.2]}, "cost": 95},
			{"dmg": 24.0, "rate": 1.1, "range": 94.0, "onhit": {"slow": [0.45, 2.5], "freeze": [0.1, 1.0]}, "cost": 190},
		],
		"specs": {
			"a": {"name": "永冻", "desc": "冻结几率大幅提高；被冻结的敌人受到更多伤害。", "levels": [
				{"dmg": 34.0, "rate": 1.2, "range": 98.0, "onhit": {"slow": [0.5, 2.5], "freeze": [0.22, 1.4]}, "shatter": 0.25, "cost": 270},
				{"dmg": 48.0, "rate": 1.3, "range": 102.0, "onhit": {"slow": [0.55, 3.0], "freeze": [0.35, 1.8]}, "shatter": 0.4, "cost": 430},
			]},
			"b": {"name": "暴风雪", "desc": "改为周期性寒潮，减速范围内所有敌人。", "levels": [
				{"dmg": 20.0, "rate": 0.8, "range": 100.0, "pulse": true, "onhit": {"slow": [0.35, 2.0]}, "cost": 260},
				{"dmg": 32.0, "rate": 0.85, "range": 110.0, "pulse": true, "onhit": {"slow": [0.45, 2.4]}, "cost": 420},
			]},
		},
	},
	"tesla": {
		"name": "雷鸣线圈", "element": "bolt", "cost": 130, "attack": "chain", "hotkey": "4",
		"desc": "释放连锁闪电，在多个敌人间跳跃。",
		"impact": "i_zap", "muzzle": Vector2(0, -30),
		"levels": [
			{"dmg": 12.0, "rate": 0.9, "range": 80.0, "chain": 3, "decay": 0.25, "stun": 0.15},
			{"dmg": 20.0, "rate": 1.0, "range": 86.0, "chain": 4, "decay": 0.25, "stun": 0.2, "cost": 110},
			{"dmg": 34.0, "rate": 1.1, "range": 92.0, "chain": 5, "decay": 0.25, "stun": 0.25, "cost": 210},
		],
		"specs": {
			"a": {"name": "连锁", "desc": "闪电跳得更远，伤害几乎不衰减。", "levels": [
				{"dmg": 46.0, "rate": 1.15, "range": 96.0, "chain": 6, "decay": 0.1, "stun": 0.25, "cost": 290},
				{"dmg": 58.0, "rate": 1.2, "range": 100.0, "chain": 8, "decay": 0.05, "stun": 0.3, "cost": 460},
			]},
			"b": {"name": "过载", "desc": "眩晕更久，并周期性释放雷暴打击范围内所有敌人。", "levels": [
				{"dmg": 50.0, "rate": 1.1, "range": 94.0, "chain": 4, "decay": 0.2, "stun": 0.5, "clap": [60.0, 6.0], "cost": 280},
				{"dmg": 72.0, "rate": 1.15, "range": 98.0, "chain": 5, "decay": 0.2, "stun": 0.8, "clap": [110.0, 5.0], "cost": 450},
			]},
		},
	},
	"arcane": {
		"name": "奥术尖塔", "element": "arcane", "cost": 140, "attack": "shot", "hotkey": "5",
		"desc": "奥术弹无视护甲，擅长对付重甲敌人。",
		"proj": "p_plasma_arcane", "speed": 170.0, "impact": "x_small_arcane", "muzzle": Vector2(0, -30),
		"levels": [
			{"dmg": 16.0, "rate": 0.8, "range": 90.0, "pierce": 99.0},
			{"dmg": 28.0, "rate": 0.9, "range": 98.0, "pierce": 99.0, "cost": 120},
			{"dmg": 46.0, "rate": 1.0, "range": 106.0, "pierce": 99.0, "cost": 230},
		],
		"specs": {
			"a": {"name": "裂解光束", "desc": "持续照射同一目标，伤害不断攀升。", "levels": [
				{"dmg": 0.0, "rate": 0.0, "range": 110.0, "pierce": 99.0, "beam": [60.0, 40.0, 240.0], "cost": 300},
				{"dmg": 0.0, "rate": 0.0, "range": 116.0, "pierce": 99.0, "beam": [90.0, 60.0, 400.0], "cost": 480},
			]},
			"b": {"name": "奥术弹幕", "desc": "一次发射多枚追踪奥术弹。", "levels": [
				{"dmg": 40.0, "rate": 0.9, "range": 112.0, "pierce": 99.0, "multishot": 3, "cost": 300},
				{"dmg": 56.0, "rate": 0.95, "range": 118.0, "pierce": 99.0, "multishot": 5, "cost": 480},
			]},
		},
	},
	"chapel": {
		"name": "圣光礼拜堂", "element": "holy", "cost": 150, "attack": "aura", "hotkey": "6",
		"desc": "强化范围内的友方防御塔，并定期降下圣光裁决。",
		"impact": "h_smite", "muzzle": Vector2(0, -30),
		"levels": [
			{"aura": [0.10, 0.0, 0.0], "radius": 70.0, "smite": [30.0, 2.5]},
			{"aura": [0.15, 0.05, 0.0], "radius": 78.0, "smite": [55.0, 2.4], "cost": 120},
			{"aura": [0.22, 0.08, 0.0], "radius": 86.0, "smite": [95.0, 2.2], "cost": 220},
		],
		"specs": {
			"a": {"name": "裁决", "desc": "圣光更频繁、更强力，并会在敌人间弹射。", "levels": [
				{"aura": [0.30, 0.10, 0.0], "radius": 92.0, "smite": [110.0, 2.2], "smite_chain": 1, "cost": 280},
				{"aura": [0.38, 0.12, 0.0], "radius": 98.0, "smite": [170.0, 2.0], "smite_chain": 2, "cost": 450},
			]},
			"b": {"name": "圣歌", "desc": "光环大幅增强，并提升范围内防御塔的攻击速度。", "levels": [
				{"aura": [0.35, 0.12, 0.15], "radius": 96.0, "smite": [95.0, 2.4], "tithe": 1, "cost": 260},
				{"aura": [0.50, 0.15, 0.25], "radius": 104.0, "smite": [120.0, 2.2], "tithe": 2, "cost": 420},
			]},
		},
	},
	"umbral": {
		"name": "暗影祭坛", "element": "shadow", "cost": 160, "attack": "shot", "hotkey": "7",
		"desc": "诅咒敌人，使其承受更多伤害。",
		"proj": "p_fireball_shadow", "speed": 150.0, "impact": "x_small_shadow", "muzzle": Vector2(0, -26),
		"levels": [
			{"dmg": 10.0, "rate": 0.6, "range": 84.0, "splash": 26.0, "onhit": {"curse": [0.15, 4.0]}},
			{"dmg": 18.0, "rate": 0.65, "range": 90.0, "splash": 28.0, "onhit": {"curse": [0.22, 4.0]}, "cost": 130},
			{"dmg": 30.0, "rate": 0.7, "range": 96.0, "splash": 30.0, "onhit": {"curse": [0.30, 4.5], "root": [0.15, 1.2]}, "cost": 240},
		],
		"specs": {
			"a": {"name": "噬魂", "desc": "直接处决生命值低于阈值的敌人。", "levels": [
				{"dmg": 44.0, "rate": 0.75, "range": 100.0, "splash": 32.0, "onhit": {"curse": [0.35, 5.0], "execute": [0.15]}, "cost": 310},
				{"dmg": 62.0, "rate": 0.8, "range": 104.0, "splash": 34.0, "onhit": {"curse": [0.45, 5.0], "execute": [0.22]}, "cost": 490},
			]},
			"b": {"name": "深渊之手", "desc": "周期性召唤暗影之手，束缚范围内所有敌人。", "levels": [
				{"dmg": 30.0, "rate": 0.7, "range": 96.0, "splash": 30.0, "onhit": {"curse": [0.30, 4.5]}, "hands": [40.0, 5.0, 2.2], "cost": 300},
				{"dmg": 40.0, "rate": 0.75, "range": 100.0, "splash": 32.0, "onhit": {"curse": [0.35, 5.0]}, "hands": [80.0, 5.0, 3.0], "cost": 470},
			]},
		},
	},
	"alchemist": {
		"name": "炼金坩埚", "element": "poison", "cost": 120, "attack": "lob", "hotkey": "8",
		"desc": "抛投毒瓶，叠加持续中毒；无法攻击飞行单位。",
		"proj": "p_fireball_poison", "speed": 130.0, "impact": "x_small_poison", "ground": true, "muzzle": Vector2(0, -24),
		"levels": [
			{"dmg": 6.0, "rate": 0.55, "range": 88.0, "splash": 24.0, "onhit": {"poison": [5.0, 4.0, 3]}},
			{"dmg": 10.0, "rate": 0.6, "range": 92.0, "splash": 26.0, "onhit": {"poison": [8.0, 4.0, 4]}, "cost": 100},
			{"dmg": 16.0, "rate": 0.65, "range": 96.0, "splash": 28.0, "onhit": {"poison": [13.0, 4.5, 5]}, "cost": 200},
		],
		"specs": {
			"a": {"name": "瘟疫", "desc": "中毒层数更高；敌人死亡时把毒素传给周围敌人。", "levels": [
				{"dmg": 20.0, "rate": 0.7, "range": 100.0, "splash": 30.0, "onhit": {"poison": [20.0, 5.0, 6]}, "plague": true, "cost": 270},
				{"dmg": 28.0, "rate": 0.75, "range": 104.0, "splash": 32.0, "onhit": {"poison": [30.0, 5.0, 8]}, "plague": true, "cost": 440},
			]},
			"b": {"name": "腐蚀", "desc": "毒液留下腐蚀池，溶解护甲。", "levels": [
				{"dmg": 22.0, "rate": 0.65, "range": 98.0, "splash": 28.0, "onhit": {"poison": [13.0, 4.5, 5], "shred": [3.0, 5.0]}, "pool": [14.0, 5.0, 24.0, "n_puddle"], "cost": 260},
				{"dmg": 32.0, "rate": 0.7, "range": 102.0, "splash": 30.0, "onhit": {"poison": [18.0, 5.0, 6], "shred": [6.0, 6.0]}, "pool": [26.0, 8.0, 26.0, "n_puddle"], "cost": 430},
			]},
		},
	},
}

const ORDER: Array[String] = ["ballista", "pyre", "frost", "tesla", "arcane", "chapel", "umbral", "alchemist"]

## The stat block for a tower at a given build step: 0..2 are the base levels, 3..4 the chosen branch.
static func stats(id: String, step: int, spec: String) -> Dictionary:
	var d: Dictionary = ALL[id]
	var out: Dictionary = {}
	if step < 3:
		out = (d["levels"][step] as Dictionary).duplicate()
	else:
		out = (d["specs"][spec]["levels"][step - 3] as Dictionary).duplicate()
	for k: String in ["proj", "speed", "impact", "muzzle", "attack", "ground", "element"]:
		if d.has(k):
			out[k] = d[k]
	return out

## What the next purchase costs, and whether it is a branch choice. Empty when the tower is maxed.
static func next_step(id: String, step: int, spec: String) -> Dictionary:
	var d: Dictionary = ALL[id]
	if step < 2:
		return {"cost": d["levels"][step + 1]["cost"], "choice": false}
	if step == 2:
		return {"cost": d["specs"]["a"]["levels"][0]["cost"], "choice": true}
	if step < 4:
		return {"cost": d["specs"][spec]["levels"][step - 2]["cost"], "choice": false}
	return {}
