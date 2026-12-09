class_name Meta
## Permanent upgrades bought with stardust between battles. Each level adds its mods once.

const ALL: Dictionary = {
	"gold": {"name": "丰饶", "desc": "起始金币 +25", "max": 5, "cost": [30, 60, 110, 180, 280], "mods": {"start_gold": 25.0}},
	"lives": {"name": "坚韧", "desc": "心火上限 +2", "max": 5, "cost": [40, 80, 140, 220, 340], "mods": {"lives": 2.0}},
	"dmg": {"name": "锋锐", "desc": "所有防御塔伤害 +3%", "max": 5, "cost": [50, 100, 180, 280, 420], "mods": {"dmg_all": 0.03}},
	"range": {"name": "远望", "desc": "所有防御塔射程 +2%", "max": 5, "cost": [40, 80, 150, 240, 360], "mods": {"range": 0.02}},
	"rate": {"name": "迅捷", "desc": "所有防御塔攻速 +2%", "max": 5, "cost": [50, 100, 180, 280, 420], "mods": {"rate": 0.02}},
	"bounty": {"name": "赏金", "desc": "击杀赏金 +3%", "max": 5, "cost": [40, 80, 150, 240, 360], "mods": {"bounty": 0.03}},
	"interest": {"name": "生息", "desc": "利息上限 +10", "max": 5, "cost": [30, 60, 110, 180, 280], "mods": {"interest_cap": 10.0}},
	"cdr": {"name": "冥想", "desc": "法术冷却 -4%", "max": 5, "cost": [40, 80, 150, 240, 360], "mods": {"spell_cdr": 0.04}},
	"sell": {"name": "精算", "desc": "出售返还 +5%", "max": 4, "cost": [30, 70, 130, 220], "mods": {"sell": 0.05}},
	"crit": {"name": "洞察", "desc": "暴击率 +2%", "max": 5, "cost": [50, 100, 180, 280, 420], "mods": {"crit_chance": 0.02}},
	"reroll": {"name": "占卜", "desc": "遗物选择可重随 +1 次", "max": 3, "cost": [60, 140, 300], "mods": {"reroll": 1.0}},
	"relic": {"name": "博学", "desc": "开局额外获得 1 个随机遗物", "max": 1, "cost": [400], "mods": {"start_relic": 1.0}},
}

const ORDER: Array[String] = ["gold", "lives", "dmg", "range", "rate", "bounty", "interest", "cdr", "sell", "crit", "reroll", "relic"]

## Every modifier the owned levels add up to.
static func mods(levels: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for id: String in ALL:
		var lv: int = int(levels.get(id, 0))
		var m: Dictionary = ALL[id]["mods"]
		for k: String in m:
			out[k] = float(out.get(k, 0.0)) + float(m[k]) * lv
	return out

## Stardust for a finished battle.
static func reward(wave: int, bosses: int, won: bool, mult: float) -> int:
	return int(round((wave * 2 + bosses * 15 + (100 if won else 0)) * mult))
