// The pixelfx effects the game ships, as [key, id, options?].
// options: { options: effect options (palette, size, reach...), seed, cut: seconds, full/half: thinning, step }
import { PAL } from "../_vendor/pixelfx/src/core/color.js";

export const FX = [
  // enemies
  ["e_slime", "critters/slime"], ["e_bat", "critters/bat"], ["e_ghost", "critters/ghost"], ["e_eyeball", "critters/eyeball"],
  ["e_frog", "critters/frog"], ["e_snake", "critters/snake"], ["e_wisp", "critters/wisp"], ["e_jellyfish", "critters/jellyfish"],
  ["e_butterfly", "critters/butterfly"], ["e_bird", "critters/bird"], ["e_fish", "critters/fish-school"], ["e_skull", "critters/flying-skull"],
  // elite recolours
  ["e_slime_void", "critters/slime", { options: { palette: PAL.arcane } }], ["e_slime_lava", "critters/slime", { options: { palette: PAL.fire } }],
  ["e_bat_frost", "critters/bat", { options: { palette: PAL.ice } }], ["e_ghost_shadow", "critters/ghost", { options: { palette: PAL.shadow } }],
  ["e_skull_void", "critters/flying-skull", { options: { palette: PAL.arcane } }], ["e_skull_frost", "critters/flying-skull", { options: { palette: PAL.ice } }],
  ["e_eyeball_volt", "critters/eyeball", { options: { palette: PAL.volt, iris: PAL.electric } }], ["e_wisp_blood", "critters/wisp", { options: { palette: PAL.blood } }],
  // bosses: three at creature scale through their height knob, four at full size for the late waves
  ["b_gale", "nature/tornado", { options: { height: 64 } }], ["b_firestorm", "fire/fire-tornado", { options: { height: 58 } }], ["b_blizzard", "ice/blizzard-vortex", { options: { height: 52 } }],
  ["b_storm", "lightning/storm-cloud"], ["b_void", "shadow/void-orb"], ["b_eclipse", "shadow/eclipse"], ["b_blackhole", "shadow/black-hole"],
  // projectiles
  ["p_arrow", "projectiles/arrow"], ["p_tracer", "projectiles/bullet-tracer"], ["p_fireball", "fire/fireball"], ["p_ice", "ice/ice-lance"],
  ["p_laser", "projectiles/laser-bolt"], ["p_plasma", "projectiles/plasma-shot"], ["p_disc", "projectiles/energy-disc"], ["p_rocket", "projectiles/rocket"],
  ["p_plasma_arcane", "projectiles/plasma-shot", { options: { palette: PAL.arcane } }], ["p_plasma_bolt", "projectiles/plasma-shot", { options: { palette: PAL.electric } }],
  ["p_fireball_poison", "fire/fireball", { options: { palette: PAL.poison } }], ["p_fireball_shadow", "fire/fireball", { options: { palette: PAL.shadow } }], ["p_fireball_holy", "fire/fireball", { options: { palette: PAL.holy } }],
  // impacts
  ["i_spark", "impacts/hit-spark"], ["i_blunt", "impacts/blunt-hit"], ["i_crit", "impacts/crit-hit"], ["i_bullet", "impacts/bullet-impact"],
  ["i_zap", "lightning/zap-hit"], ["i_parry", "impacts/parry"], ["i_ricochet", "impacts/ricochet"],
  // fire
  ["f_ring", "fire/fire-ring"], ["f_pillar", "fire/flame-pillar"], ["f_meteor", "fire/meteor"], ["f_breath", "fire/fire-breath"], ["f_thrower", "fire/flamethrower"],
  ["f_tornado", "fire/fire-tornado"], ["f_spirit", "fire/spirit-flame"], ["f_torch", "fire/torch"], ["f_brazier", "fire/brazier"], ["f_campfire", "fire/campfire"],
  // explosions: a small one for ordinary splash hits, a bigger one for the heavy stuff
  ["x_small", "explosions/small-explosion", { options: { size: 0.45 }, cut: 2.2 }],
  ["x_blast", "explosions/small-explosion", { options: { size: 0.8 }, cut: 3.2 }],
  ["x_barrel", "explosions/barrel-explosion", { cut: 3.6 }], ["x_grenade", "explosions/grenade", { cut: 3.4 }], ["x_plasma", "explosions/plasma-explosion"],
  ["x_implode", "explosions/implosion"], ["x_pow", "explosions/cartoon-pow"], ["x_dirt", "explosions/dirt-explosion", { cut: 2.8 }], ["x_smoke", "explosions/smoke-bomb", { cut: 3.4 }],
  ["x_firework", "explosions/firework-burst", { cut: 3.0 }],
  ["x_small_ice", "explosions/small-explosion", { options: { size: 0.4, palette: PAL.ice }, cut: 1.8 }], ["x_small_arcane", "explosions/small-explosion", { options: { size: 0.4, palette: PAL.arcane }, cut: 1.8 }],
  ["x_small_shadow", "explosions/small-explosion", { options: { size: 0.4, palette: PAL.shadow }, cut: 1.8 }], ["x_small_poison", "explosions/small-explosion", { options: { size: 0.4, palette: PAL.poison }, cut: 1.8 }],
  ["x_small_holy", "explosions/small-explosion", { options: { size: 0.4, palette: PAL.holy }, cut: 1.8 }],
  // ice
  ["c_snow", "ice/snowflake-burst", { cut: 2.4 }], ["c_nova", "ice/frost-nova", { cut: 2.8 }], ["c_spikes", "ice/ice-spikes"], ["c_shatter", "ice/ice-shatter"], ["c_icicle", "ice/icicle-fall"],
  ["c_blizzard", "ice/blizzard-vortex"], ["c_crystal", "ice/ice-crystal"], ["c_breath", "ice/frost-breath"],
  // lightning
  ["l_strike", "lightning/lightning-strike", { cut: 2.6 }], ["l_clap", "lightning/thunderclap"], ["l_ball", "lightning/ball-lightning"], ["l_tesla", "lightning/tesla-coil"],
  ["l_arc", "lightning/spark-arc"], ["l_charge", "lightning/charge-up"], ["l_plasma", "lightning/plasma-ball"],
  // arcane
  ["a_orb", "arcane/arcane-orb"], ["a_rune", "arcane/rune-circle"], ["a_portal", "arcane/portal"], ["a_charge", "arcane/spell-charge"], ["a_burst", "arcane/mana-burst"],
  ["a_stars", "arcane/star-fall"], ["a_circle", "arcane/magic-circle-cast"], ["a_time", "arcane/time-stop"], ["a_beam", "arcane/arcane-beam"], ["a_missiles", "arcane/arcane-missiles"],
  // holy
  ["h_smite", "holy/smite", { cut: 2.4 }], ["h_pillar", "holy/holy-pillar"], ["h_heal", "holy/heal-aoe"], ["h_sun", "holy/sunburst"], ["h_halo", "holy/halo"], ["h_bless", "holy/blessing"],
  ["h_shield", "holy/divine-shield"], ["h_feather", "holy/feather-burst"],
  // shadow
  ["s_hands", "shadow/grasping-hands"], ["s_tendrils", "shadow/shadow-tendrils"], ["s_hex", "shadow/hex-sigil"], ["s_skulls", "shadow/necro-skulls"], ["s_flames", "shadow/shadow-flames"],
  ["s_dark", "shadow/dark-explosion", { cut: 3.2 }],
  // nature
  ["n_puddle_lava", "nature/toxic-puddle", { options: { palette: PAL.lava } }],
  ["n_acid", "nature/acid-splash", { cut: 2.4 }], ["n_cloud", "nature/poison-cloud"], ["n_puddle", "nature/toxic-puddle"], ["n_spore", "nature/spore-burst"], ["n_thorns", "nature/thorns"],
  ["n_spike", "nature/earth-spike"], ["n_quake", "nature/quake"], ["n_bloom", "nature/healing-bloom"], ["n_vine", "nature/vine-whip"],
  // spawn and death
  ["d_poof", "spawn/poof"], ["d_coins", "spawn/coin-drop", { cut: 2.2 }], ["d_portal", "spawn/spawn-portal", { cut: 3.2 }], ["d_summon", "spawn/summon-rise"], ["d_egg", "spawn/egg-hatch"],
  // pickups and ui
  ["u_coin", "pickups/coin-spin"], ["u_gem", "pickups/gem-spin"], ["u_heart", "pickups/heart-pickup"], ["u_shard", "pickups/crystal-shard"], ["u_potion", "pickups/potion"],
  ["u_star", "pickups/power-star"], ["u_xp", "pickups/xp-orb"], ["u_key", "pickups/key-glint"], ["u_chest", "pickups/chest-open", { cut: 3.6 }], ["u_loot", "pickups/loot-beam"],
  ["u_collect", "pickups/collect-burst"], ["u_confetti", "ui/confetti"], ["u_exclaim", "ui/exclamation"], ["u_heartlost", "ui/heart-lost"], ["u_coincollect", "ui/coin-collect"],
  // sci-fi
  ["sc_core", "scifi/energy-core"], ["sc_field", "scifi/force-field"], ["sc_emp", "scifi/emp-blast"], ["sc_laser", "scifi/laser-grid"], ["sc_pad", "scifi/teleporter-pad"],
  ["sc_holo", "scifi/hologram"], ["sc_scan", "scifi/scanner"], ["sc_tractor", "scifi/tractor-beam"], ["sc_warpout", "scifi/warp-out"],
  // water
  ["w_whirl", "water/whirlpool"], ["w_splash", "water/splash"], ["w_orb", "water/water-orb"], ["w_fountain", "water/fountain"], ["w_fall", "water/waterfall"],
  ["w_ripples", "water/ripples"], ["w_bubbles", "water/bubbles"], ["w_wave", "water/wave-crash"], ["w_jet", "water/water-jet"],
  // melee
  ["m_slash", "melee/sword-slash"], ["m_claw", "melee/claw-swipe"], ["m_thrust", "melee/thrust"],
  // tower cores, written for this game in tools/fx with the pixelfx toolkit
  ["core_flame", "custom:core_flame"], ["core_flame_big", "custom:core_flame", { options: { height: 21 } }], ["core_flame_lava", "custom:core_flame", { options: { palette: PAL.lava, height: 15 } }],
  ["core_crystal", "custom:core_crystal"], ["core_flake", "custom:core_crystal", { options: { flake: true } }],
  ["core_spark", "custom:core_spark"], ["core_spark_big", "custom:core_spark", { options: { big: true } }],
  ["core_orb", "custom:core_orb"], ["core_orb_big", "custom:core_orb", { options: { big: true } }],
  ["core_halo", "custom:core_halo"], ["core_shadow", "custom:core_shadow"],
  ["core_brew", "custom:core_brew"], ["core_brew_arcane", "custom:core_brew", { options: { palette: PAL.arcane } }],
  // transitions
  ["t_iris", "transitions/iris"], ["t_diamond", "transitions/diamond-wipe"], ["t_dissolve", "transitions/pixel-dissolve"], ["t_star", "transitions/star-iris"],
];
