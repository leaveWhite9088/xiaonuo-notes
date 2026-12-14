class_name Relics
## Relics: one is chosen after every third wave. Each entry carries the modifiers it adds to the battle.
##
## rar: 0 common, 1 rare, 2 epic, 3 legendary. mods keys are documented in battle.gd (BASE).

const ALL: Dictionary = {
	# common
	"whetstone": {"name": "磨刀石", "desc": "物理伤害 +12%", "rar": 0, "icon": "i_spark", "mods": {"dmg_phys": 0.12}},
	"ember": {"name": "余烬", "desc": "火焰伤害 +12%", "rar": 0, "icon": "f_torch", "mods": {"dmg_fire": 0.12}},
	"frostcore": {"name": "霜核", "desc": "冰霜伤害 +12%", "rar": 0, "icon": "c_crystal", "mods": {"dmg_ice": 0.12}},
	"capacitor": {"name": "电容", "desc": "闪电伤害 +12%", "rar": 0, "icon": "l_arc", "mods": {"dmg_bolt": 0.12}},
	"lens": {"name": "透镜", "desc": "奥术伤害 +12%", "rar": 0, "icon": "a_orb", "mods": {"dmg_arcane": 0.12}},
	"censer": {"name": "香炉", "desc": "神圣伤害 +12%", "rar": 0, "icon": "h_halo", "mods": {"dmg_holy": 0.12}},
	"grimoire": {"name": "魔典", "desc": "暗影伤害 +12%", "rar": 0, "icon": "s_hex", "mods": {"dmg_shadow": 0.12}},
	"toxin": {"name": "毒素", "desc": "毒素伤害 +12%", "rar": 0, "icon": "u_potion", "mods": {"dmg_poison": 0.12}},
	"scope": {"name": "瞄准镜", "desc": "所有防御塔射程 +8%", "rar": 0, "icon": "p_arrow", "mods": {"range": 0.08}},
	"gears": {"name": "齿轮组", "desc": "所有防御塔攻速 +8%", "rar": 0, "icon": "u_key", "mods": {"rate": 0.08}},
	"purse": {"name": "钱袋", "desc": "击杀赏金 +10%", "rar": 0, "icon": "u_coin", "mods": {"bounty": 0.10}},
	"boots": {"name": "泥沼靴", "desc": "敌人移动速度 -6%", "rar": 0, "icon": "n_thorns", "mods": {"enemy_speed": 0.06}},
	"wall": {"name": "城墙", "desc": "心火上限 +5，并立即恢复 5 点", "rar": 0, "icon": "h_shield", "mods": {"lives": 5}},
	"vault": {"name": "金库", "desc": "利息 +3%，利息上限 +30", "rar": 0, "icon": "u_chest", "mods": {"interest": 0.03, "interest_cap": 30.0}},
	# rare
	"hawkeye": {"name": "鹰眼", "desc": "所有攻击暴击率 +10%（暴击伤害 ×2）", "rar": 1, "icon": "i_crit", "mods": {"crit_chance": 0.10}},
	"ignite": {"name": "燃点", "desc": "所有攻击有 12% 几率点燃敌人", "rar": 1, "icon": "f_campfire", "mods": {"proc_ignite": [0.12, 10.0, 3.0]}},
	"venom": {"name": "毒囊", "desc": "所有攻击有 12% 几率使敌人中毒", "rar": 1, "icon": "n_acid", "mods": {"proc_poison": [0.12, 8.0, 3.0]}},
	"chill": {"name": "寒意", "desc": "所有攻击有 12% 几率减速敌人", "rar": 1, "icon": "c_snow", "mods": {"proc_slow": [0.12, 0.2, 2.0]}},
	"static": {"name": "静电", "desc": "敌人死亡时 15% 几率释放连锁闪电", "rar": 1, "icon": "l_ball", "mods": {"proc_shock": [0.15, 40.0, 3]}},
	"stipend": {"name": "军饷", "desc": "每波开始时获得 25 金币", "rar": 1, "icon": "d_coins", "mods": {"wave_gold": 25}},
	"hourglass": {"name": "沙漏", "desc": "法术冷却 -20%", "rar": 1, "icon": "a_time", "mods": {"spell_cdr": 0.20}},
	"contract": {"name": "契约", "desc": "出售返还 +20%", "rar": 1, "icon": "u_shard", "mods": {"sell": 0.20}},
	"ward": {"name": "护符", "desc": "每波第一个漏掉的敌人不消耗心火", "rar": 1, "icon": "h_bless", "mods": {"free_leak": 1}},
	"shrapnel": {"name": "破片", "desc": "范围伤害半径 +20%", "rar": 1, "icon": "x_small", "mods": {"splash": 0.20}},
	"reaper": {"name": "收割", "desc": "对生命低于 20% 的敌人伤害 +30%", "rar": 1, "icon": "s_hands", "mods": {"execute_bonus": 0.30}},
	# epic
	"chainkill": {"name": "连锁反应", "desc": "敌人死亡时对周围敌人造成其最大生命 6% 的伤害", "rar": 2, "icon": "x_plasma", "mods": {"chainkill": 0.06}},
	"greed": {"name": "贪婪", "desc": "击杀有 8% 几率额外掉落 10 金币", "rar": 2, "icon": "u_gem", "mods": {"goldkill": [0.08, 10]}},
	"twin": {"name": "双重射击", "desc": "所有防御塔 15% 几率额外攻击一次", "rar": 2, "icon": "a_missiles", "mods": {"proc_twin": 0.15}},
	"dominion": {"name": "统御", "desc": "光环效果 +30%", "rar": 2, "icon": "h_sun", "mods": {"aura": 0.30}},
	"godslayer": {"name": "弑神", "desc": "对 Boss 伤害 +35%", "rar": 2, "icon": "m_slash", "mods": {"boss_dmg": 0.35}},
	"mercy": {"name": "治愈", "desc": "每通过一波恢复 1 点心火", "rar": 2, "icon": "h_heal", "mods": {"heal_wave": 1}},
	"arcana": {"name": "奥能", "desc": "法术伤害 +40%", "rar": 2, "icon": "a_burst", "mods": {"spell_power": 0.40}},
	"rune": {"name": "符文", "desc": "每波第一次施放法术不进入冷却", "rar": 2, "icon": "a_rune", "mods": {"free_cast": 1}},
	# legendary
	"infinity": {"name": "无限火力", "desc": "所有防御塔攻速 +25%", "rar": 3, "icon": "l_charge", "mods": {"rate": 0.25}},
	"phoenix": {"name": "凤凰之羽", "desc": "心火归零时恢复 10 点并清除全屏敌人（每局一次）", "rar": 3, "icon": "f_spirit", "mods": {"phoenix": 1}},
	"midas": {"name": "点金术", "desc": "击杀赏金 +35%，利息上限 +50", "rar": 3, "icon": "u_loot", "mods": {"bounty": 0.35, "interest_cap": 50.0}},
	"overload": {"name": "超载", "desc": "所有防御塔伤害 +30%", "rar": 3, "icon": "b_storm", "mods": {"dmg_all": 0.30}},
}

const RARITY_NAMES: Array[String] = ["普通", "稀有", "史诗", "传说"]
const RARITY_COLORS: Array[Color] = [Color("c8c8d8"), Color("5aa8ff"), Color("c070ff"), Color("ffb030")]
const RARITY_WEIGHTS: Array[float] = [60.0, 30.0, 9.0, 1.0]

## Three distinct relics the player does not have yet, weighted by rarity. luck raises the odds of the rarer ones.
static func roll(owned: Array, rng: RandomNumberGenerator, luck: float = 0.0) -> Array[String]:
	var by_rar: Array = [[], [], [], []]
	for id: String in ALL:
		if not owned.has(id):
			by_rar[int(ALL[id]["rar"])].append(id)
	var pool: Array[String] = []
	var out: Array[String] = []
	for _i in 3:
		var r := _pick_rarity(rng, luck, by_rar)
		if r < 0:
			break
		var list: Array = by_rar[r]
		var id: String = list[rng.randi() % list.size()]
		list.erase(id)
		out.append(id)
	return out

static func _pick_rarity(rng: RandomNumberGenerator, luck: float, by_rar: Array) -> int:
	var total := 0.0
	var w: Array[float] = []
	for r in 4:
		var x: float = RARITY_WEIGHTS[r] * (1.0 + luck * r * 0.6)
		if (by_rar[r] as Array).is_empty():
			x = 0.0
		w.append(x)
		total += x
	if total <= 0.0:
		return -1
	var roll := rng.randf() * total
	for r in 4:
		roll -= w[r]
		if roll <= 0.0:
			return r
	return 0
