class_name Spells
## Active spells. The player takes three into a battle. Damage scales with the wave so they stay worth casting.
##
## dmg is the wave-1 value. kind: meteor (delayed blast), nova (freeze), storm (random strikes),
## stasis (stop everything), hole (pull in, then burst).

const ALL: Dictionary = {
	"meteor": {
		"name": "陨星", "hotkey": "Q", "cd": 50.0, "radius": 60.0, "dmg": 260.0, "delay": 1.1,
		"desc": "召唤一颗陨星砸向目标区域，造成大量范围伤害并点燃敌人。",
	},
	"nova": {
		"name": "霜环", "hotkey": "W", "cd": 45.0, "radius": 92.0, "dmg": 40.0, "freeze": 3.0,
		"desc": "冻结目标区域内所有敌人 3 秒（Boss 改为减速）。",
	},
	"storm": {
		"name": "雷暴", "hotkey": "E", "cd": 40.0, "radius": 110.0, "dmg": 130.0, "strikes": 9, "stun": 1.0,
		"desc": "在目标区域内随机降下 9 道落雷，造成伤害并眩晕。",
	},
	"stasis": {
		"name": "时滞", "hotkey": "R", "cd": 70.0, "radius": 0.0, "freeze": 5.0,
		"desc": "让全场敌人停滞 5 秒（Boss 改为大幅减速）。",
	},
	"hole": {
		"name": "黑洞", "hotkey": "T", "cd": 60.0, "radius": 90.0, "dmg": 200.0, "pull": 3.5,
		"desc": "撕开一处黑洞，把敌人吸向中心，随后爆裂。",
	},
}

const ORDER: Array[String] = ["meteor", "nova", "storm", "stasis", "hole"]
