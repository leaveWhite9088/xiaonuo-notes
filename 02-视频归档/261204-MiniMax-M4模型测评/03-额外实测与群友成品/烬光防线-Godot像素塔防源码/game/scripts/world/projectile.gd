class_name Projectile
extends Node2D
## A shot in flight: homing on a target, or lobbed in an arc at a spot on the ground.

var battle: Node
var tower: Node
var stats: Dictionary = {}
var target: Enemy
var kind := "shot"
var from := Vector2.ZERO
var to := Vector2.ZERO
var speed := 200.0
var t := 0.0
var dur := 1.0
var _sprite: AnimatedSprite2D
var _spin := 0.0

func setup(p_battle: Node, p_tower: Node, p_stats: Dictionary, p_target: Enemy, p_from: Vector2) -> void:
	battle = p_battle
	tower = p_tower
	stats = p_stats
	target = p_target
	kind = stats["attack"]
	from = p_from
	speed = float(stats.get("speed", 200.0))
	_sprite = Fx.loop(self, stats["proj"], Vector2.ZERO)
	position = from
	if kind == "lob":
		dur = maxf(0.35, from.distance_to(target.position) / speed)
		to = target.pos_after(dur)
		_spin = randf_range(-9.0, 9.0)
	else:
		to = target.hit_pos()

func _process(delta: float) -> void:
	if kind == "lob":
		t += delta / dur
		var u := minf(t, 1.0)
		var h := 24.0 + from.distance_to(to) * 0.2
		position = from.lerp(to, u) + Vector2(0.0, -h * 4.0 * u * (1.0 - u))
		_sprite.rotation += _spin * delta
		if t >= 1.0:
			battle.impact(to, stats, tower, null)
			queue_free()
		return
	if target != null and is_instance_valid(target) and target.alive:
		to = target.hit_pos()
	var step := speed * delta
	var d := to - position
	if d.length() <= step + 4.0:
		position = to
		battle.impact(to, stats, tower, target if (target != null and is_instance_valid(target) and target.alive) else null)
		queue_free()
		return
	var v := d.normalized()
	position += v * step
	_sprite.rotation = v.angle()
