package amaguri.mega;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.minecraft.core.BlockPos;
import net.minecraft.core.particles.BlockParticleOption;
import net.minecraft.core.particles.DustParticleOptions;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.Mth;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;
import net.minecraft.world.entity.boss.enderdragon.EnderDragonPart;
import net.minecraft.world.entity.boss.enderdragon.phases.EnderDragonPhase;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.ClipContext;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;

/**
 * メガシンカしたドラゴンの地上戦。元の飛び回る動きの代わりに毎tick呼ばれる。
 * 向きの注意: ドラゴンの yRot は普通のmobと前後が逆で、正面は (sin, -cos)。
 */
public final class GroundDragonAi {
	private static final float RAD = (float) (Math.PI / 180);
	private static final DustParticleOptions VIOLET = new DustParticleOptions(0xC04CFF, 2f);

	/** mixin がドラゴンに持たせる口。 */
	public interface Body {
		GroundDragonAi mega3c$ai();

		void mega3c$parts(double[][] at);

		boolean mega3c$smash(ServerLevel level, AABB box);
	}

	private final EnderDragon d;
	private final Set<UUID> hit = new HashSet<>();
	private int cool = 40, last, repeat;
	private boolean moving;
	private Vec3 landing;
	private double fall;
	private boolean landed, leaping;
	private Vec3 lastPlace;
	private int trying;
	private int walked;

	public GroundDragonAi(EnderDragon d) {
		this.d = d;
	}

	public static boolean isGround(EnderDragon d) {
		return Boolean.TRUE.equals(((AttachmentTarget) d).getAttached(MegaMod.GROUND));
	}

	public static boolean isShed(EnderDragon d) {
		return Boolean.TRUE.equals(((AttachmentTarget) d).getAttached(Moves.SHEDDED));
	}

	/** サーバー側の1tick。 */
	public void tick(ServerLevel level) {
		if (d.getDragonFight() == null && level.getDragonFight() != null && d.getUUID().equals(level.getDragonFight().dragonUUID())) {
			d.setDragonFight(level.getDragonFight());
		}
		if (d.getDragonFight() != null) d.getDragonFight().updateDragon(d);
		d.nearestCrystal = null;
		// 元の動きの「死ぬ前に祭壇へ飛ぶ」に入ったら、その場で倒れさせる
		if (d.getPhaseManager().getCurrentPhase().getPhase() == EnderDragonPhase.DYING) {
			Moves.stop(d);
			d.setHealth(0);
			return;
		}
		if (d.getPhaseManager().getCurrentPhase().getPhase() != EnderDragonPhase.HOVERING) d.getPhaseManager().setPhase(EnderDragonPhase.HOVERING);
		d.setDeltaMovement(Vec3.ZERO);

		int id = Moves.id(d);
		if (id == Moves.NONE && moving) {
			moving = false;
			Moves.stop(d);
			cool = isShed(d) ? 14 : 28;
		}
		if (gravity(level) && !d.isNoAi() && id == Moves.NONE) {
			Player p = target(level);
			if (p != null) think(level, p);
		} else if (id != Moves.NONE) {
			moving = true;
			run(level, id, Moves.time(d), target(level));
		}
		placeParts();
	}

	private Player target(ServerLevel level) {
		return level.getNearestPlayer(d.getX(), d.getY(), d.getZ(), 96, true);
	}

	public void begin(int id) {
		hit.clear();
		moving = true;
		repeat = id == last ? repeat + 1 : 0;
		last = id;
		Moves.start(d, id, d.level().getGameTime(), Moves.beamParam(15, d.getRandom().nextBoolean()));
		if (id == Moves.CHARGE || id == Moves.BEAM || id == Moves.SHED) sound(SoundEvents.ENDER_DRAGON_GROWL, 5, id == Moves.SHED ? .6f : 1);
		else if (id == Moves.STOMP) sound(SoundEvents.ENDER_DRAGON_FLAP, 4, .7f);
		else sound(SoundEvents.RAVAGER_AMBIENT, 3, .6f);
	}

	// ---- 立つ・歩く ----

	/** その場所の地面の高さ。足より少し上から下へ探す。無ければ NaN。 */
	private double floor(ServerLevel level, double x, double y, double z) {
		BlockHitResult r = level.clip(new ClipContext(new Vec3(x, y + 3, z), new Vec3(x, y - 100, z), ClipContext.Block.COLLIDER, ClipContext.Fluid.NONE, d));
		return r.getType() == HitResult.Type.MISS ? Double.NaN : r.getLocation().y;
	}

	/** 空中なら着地点へ降りる。地面に立っていれば true。 */
	private boolean gravity(ServerLevel level) {
		double y = d.getY(), g = floor(level, d.getX(), y, d.getZ());
		if (landed) {
			if (!Double.isNaN(g) && Math.abs(y - g) < 3.1) {
				if (g != y) d.setPos(d.getX(), g > y ? Math.min(g, y + .5) : Math.max(g, y - .4), d.getZ());
				return true;
			}
			landed = false; // 足場が無くなった
			landing = null;
		}
		if (landing == null) landing = landingSpot(level);
		if (landing == null) return false;
		double dx = landing.x - d.getX(), dz = landing.z - d.getZ(), l = Math.sqrt(dx * dx + dz * dz), s = Math.min(l, .8);
		// 読み込み直した時など、もう着地点と同じ高さの近くに立っているなら、そのまま続ける
		if (fall == 0 && !leaping && l < 20 && !Double.isNaN(g) && Math.abs(y - g) < .1 && Math.abs(g - landing.y) < 8 && !onAltar()) {
			landed = true;
			landing = null;
			return true;
		}
		// 着地点までの途中にある柱や塔は、地面とみなさずに越えていく
		if (l > .01) {
			turn(dx, dz, 6);
			d.setPos(d.getX() + dx / l * s, d.getY(), d.getZ() + dz / l * s);
		}
		if (l < 5) fall = Math.min(1.4, fall + .06);
		else if (y < landing.y + 7) d.setPos(d.getX(), y + .45, d.getZ());
		y = d.getY() - fall;
		if (y <= landing.y && l < 1) {
			d.setPos(d.getX(), landing.y, d.getZ());
			touchDown(level);
			return true;
		}
		d.setPos(d.getX(), Math.max(y, landing.y), d.getZ());
		return false;
	}

	private boolean onAltar() {
		if (d.getDragonFight() == null) return false;
		BlockPos o = d.getFightOrigin();
		return sq(d.getX() - o.getX()) + sq(d.getZ() - o.getZ()) < 81;
	}

	/** 穴や壁で進めない時は、相手のそばへひと跳びする。 */
	private void leap(ServerLevel level, Player p) {
		double dx = d.getX() - p.getX(), dz = d.getZ() - p.getZ(), l = Math.max(.1, Math.sqrt(dx * dx + dz * dz));
		double x = p.getX() + dx / l * 5, z = p.getZ() + dz / l * 5, g = floor(level, x, p.getY(), z);
		if (Double.isNaN(g) || Math.abs(g - p.getY()) > 12) return;
		landing = new Vec3(x, g, z);
		landed = false;
		leaping = true;
		fall = 0;
		sound(SoundEvents.ENDER_DRAGON_FLAP, 5, .7f);
	}

	private void touchDown(ServerLevel level) {
		boolean dropped = fall > .3;
		leaping = false;
		fall = 0;
		landed = true;
		landing = null;
		if (!dropped) return;
		// 降り立った衝撃は、踏みつけの衝撃波として広がる
		begin(Moves.STOMP);
		Moves.start(d, Moves.STOMP, level.getGameTime() - Moves.STOMP_AT, 0);
		last = Moves.NONE;
	}

	/** 降りる場所。エンドでは、島の中央の祭壇と外周の柱を避けた輪の中にする。 */
	private Vec3 landingSpot(ServerLevel level) {
		double x = d.getX(), z = d.getZ(), top = d.getY();
		if (d.getDragonFight() != null) {
			BlockPos o = d.getFightOrigin();
			double dx = x - o.getX(), dz = z - o.getZ(), l = Math.sqrt(dx * dx + dz * dz);
			if (l < .1) {
				dx = 1;
				l = 1;
			}
			double r = Mth.clamp(l, 14, 28);
			x = o.getX() + dx / l * r;
			z = o.getZ() + dz / l * r;
			top = Math.max(top, level.getMinY() + 90);
		}
		double g = floor(level, x, top, z);
		if (Double.isNaN(g)) {
			Player p = target(level);
			if (p == null) return null;
			x = p.getX();
			z = p.getZ();
			g = floor(level, x, p.getY(), z);
			if (Double.isNaN(g)) return null;
		}
		return new Vec3(x, g, z);
	}

	private float turn(double dx, double dz, float max) {
		float diff = Mth.wrapDegrees((float) (Mth.atan2(dx, -dz) / RAD) - d.getYRot());
		d.setYRot(Mth.wrapDegrees(d.getYRot() + Mth.clamp(diff, -max, max)));
		return diff;
	}

	private float face(Player p, float max) {
		return turn(p.getX() - d.getX(), p.getZ() - d.getZ(), max);
	}

	private Vec3 forward(float extra) {
		float a = (d.getYRot() + extra) * RAD;
		return new Vec3(Mth.sin(a), 0, -Mth.cos(a));
	}

	/** 進む。段差は1.6ブロックまで登り降りし、崖と壁では止まる。 */
	private boolean walk(ServerLevel level, float angle, double speed) {
		if (++walked % 4 == 0) {
			Vec3 f = forward(angle);
			// 元のドラゴンと同じく、ぶつかった建物を壊す（mobGriefing に従い、エンドストーンや黒曜石は壊さない）
			double x = d.getX() + f.x * 2, z = d.getZ() + f.z * 2;
			((Body) d).mega3c$smash(level, new AABB(x - 1.6, d.getY() + 1.7, z - 1.6, x + 1.6, d.getY() + 6, z + 1.6));
		}
		if (walked % 11 == 0) sound(SoundEvents.RAVAGER_STEP, 2.5f, .5f);
		for (float side : new float[] {0, 35, -35, 75, -75}) {
			Vec3 f = forward(angle + side);
			double x = d.getX() + f.x * speed, z = d.getZ() + f.z * speed;
			// 薄い壁や細い溝を見落とさないように、体の先まで何か所か調べる
			boolean open = true;
			for (double ahead = 0; open && ahead < 1.9; ahead += .45) {
				double g = floor(level, x + f.x * ahead, d.getY(), z + f.z * ahead);
				open = !Double.isNaN(g) && Math.abs(g - d.getY()) <= 1.6;
			}
			if (!open) continue;
			d.setPos(x, d.getY(), z);
			return true;
		}
		return false;
	}

	// ---- 技を選ぶ ----

	private void think(ServerLevel level, Player p) {
		boolean shed = isShed(d);
		if (!shed && d.getHealth() <= d.getMaxHealth() / 2) {
			begin(Moves.SHED);
			return;
		}
		double dist = Math.sqrt(sq(p.getX() - d.getX()) + sq(p.getZ() - d.getZ()));
		float off = face(p, shed ? 7 : 5);
		if (dist > 5 && Math.abs(off) < 70) walk(level, Mth.clamp(off, -20, 20), shed ? .32 : .22);
		// 追いかけているのに同じ所から動けていなければ、跳び越える
		if (dist > 9) {
			if (trying++ == 0) lastPlace = d.position();
			else if (trying > 40) {
				boolean stuck = lastPlace.distanceTo(d.position()) < 3;
				trying = 0;
				if (stuck) {
					leap(level, p);
					return;
				}
			}
		} else trying = 0;
		if (--cool > 0) return;
		double up = p.getY() - d.getY();
		boolean high = up > 5.5;
		int id = Moves.NONE;
		for (int i = 0; i < 6 && (id == Moves.NONE || id == last && repeat > 0); i++) {
			int r = d.getRandom().nextInt(100);
			if (high) id = Moves.ORBS;
			// 少し高い足場には、尾も衝撃波も届かないので爪で払う
			else if (up > 2 && dist < 8.5) id = d.getRandom().nextBoolean() ? Moves.CLAW : Moves.ORBS;
			else if (dist < 8.5) id = Math.abs(off) > 90 ? Moves.TAIL : r < 50 ? Moves.CLAW : r < 75 ? Moves.TAIL : Moves.STOMP;
			else if (dist < 20) id = r < 45 ? Moves.CHARGE : r < 70 ? Moves.STOMP : r < 88 ? Moves.ORBS : Moves.BEAM;
			else id = r < 55 || dist > 44 ? Moves.ORBS : Moves.BEAM;
		}
		// 真横や後ろを向いたまま撃たない
		if (id != Moves.TAIL && id != Moves.STOMP && Math.abs(off) > 40) return;
		if (id == Moves.STOMP && (dist > 15 || up > 2)) id = Moves.CHARGE;
		begin(id);
	}

	// ---- 技を動かす ----

	private void run(ServerLevel level, int id, int t, Player p) {
		boolean see = p != null && !d.isNoAi();
		switch (id) {
			case Moves.CLAW -> {
				if (see && t < Moves.CLAW_2 - 4) {
					float off = face(p, 6);
					if (d.distanceToSqr(p) > 25 && Math.abs(off) < 40) walk(level, 0, .2);
				}
				if (t == Moves.CLAW_1 || t == Moves.CLAW_2) {
					hit.clear();
					sound(SoundEvents.WARDEN_ATTACK_IMPACT, 3, .8f);
					Vec3 f = forward(0);
					for (Player o : near(level, 9)) {
						if (reach(o) < 8.5 && Math.abs(angleTo(o)) < 65 && o.getY() - d.getY() < 6) strike(level, o, 8, f, .7, .25);
					}
					for (int i = -5; i <= 5; i++) {
						Vec3 q = forward(i * 9).scale(6);
						level.sendParticles(ParticleTypes.SWEEP_ATTACK, true, true, d.getX() + q.x, d.getY() + 2.4 + (t == Moves.CLAW_1 ? i : -i) * .2, d.getZ() + q.z, 1, 0, 0, 0, 0);
					}
				}
			}
			case Moves.TAIL -> {
				int k = t - Moves.TAIL_FROM;
				if (k == 0) sound(SoundEvents.ENDER_DRAGON_FLAP, 5, .5f);
				if (k >= 0 && k < Moves.TAIL_TICKS) {
					d.setYRot(Mth.wrapDegrees(d.getYRot() + 360f / Moves.TAIL_TICKS));
					for (Player o : near(level, 13)) {
						if (reach(o) < 11 && o.getY() - d.getY() < 2.6 && Math.abs(Mth.wrapDegrees(angleTo(o) + 180)) < 35) {
							Vec3 out = new Vec3(o.getX() - d.getX(), 0, o.getZ() - d.getZ()).normalize();
							strike(level, o, 8, out, 1.6, .5);
						}
					}
					Vec3 b = forward(180);
					for (int i = 3; i < 11; i += 2) dust(level, d.getX() + b.x * i, d.getY() + .2, d.getZ() + b.z * i, 3);
				}
			}
			case Moves.CHARGE -> {
				if (see && t < Moves.CHARGE_FROM - 4) face(p, 8);
				int k = t - Moves.CHARGE_FROM;
				if (k == 0) sound(SoundEvents.RAVAGER_ROAR, 5, .7f);
				if (k >= 0 && k < Moves.CHARGE_TICKS) {
					boolean go = false;
					for (int i = 0; i < 2; i++) go = walk(level, 0, isShed(d) ? .5 : .42);
					if (go) dust(level, d.getX(), d.getY() + .1, d.getZ(), 8);
					Vec3 f = forward(0);
					for (Player o : near(level, 7)) {
						double rx = o.getX() - d.getX(), rz = o.getZ() - d.getZ(), along = rx * f.x + rz * f.z, across = Math.abs(rx * f.z - rz * f.x);
						if (along > -2 && along < 4.6 && across < 2.8 && o.getY() - d.getY() < 6.5) strike(level, o, 12, f, 1.9, .6);
					}
				}
			}
			case Moves.STOMP -> {
				if (see && t < Moves.STOMP_AT - 6) face(p, 5);
				int k = t - Moves.STOMP_AT;
				if (k == 0) {
					sound(SoundEvents.MACE_SMASH_GROUND_HEAVY, 6, .6f);
					sound(SoundEvents.GENERIC_EXPLODE.value(), 3, .6f);
				}
				if (k >= 0 && k < 26) {
					// 地面を走る輪。ジャンプで越えられる
					double r = 2 + k * .62;
					int n = (int) (r * 5);
					for (int i = 0; i < n; i++) {
						double a = i * Math.PI * 2 / n, x = d.getX() + Math.cos(a) * r, z = d.getZ() + Math.sin(a) * r;
						level.sendParticles(VIOLET, true, true, x, d.getY() + .3, z, 1, .05, .15, .05, 0);
						if (i % 4 == 0) dust(level, x, d.getY() + .1, z, 2);
					}
					for (Player o : near(level, 20)) {
						if (Math.abs(reach(o) - r) < .85 && Math.abs(o.getY() - d.getY()) < .75) {
							strike(level, o, 8, new Vec3(o.getX() - d.getX(), 0, o.getZ() - d.getZ()).normalize(), .8, .55);
						}
					}
				}
			}
			case Moves.ORBS -> {
				if (see) face(p, 6);
				int k = t - Moves.ORB_FROM;
				if (k >= 0 && k % Moves.ORB_EVERY == 0 && k / Moves.ORB_EVERY < Moves.ORB_COUNT) {
					Vec3 f = forward(0), from = d.position().add(f.scale(1.6)).add(forward(k / Moves.ORB_EVERY % 2 == 0 ? 90 : -90).scale(1.7)).add(0, 4.3, 0);
					Vec3 to = see ? p.getBoundingBox().getCenter().add(p.getKnownMovement().multiply(6, 0, 6)) : from.add(f.scale(20)).add(0, -2, 0);
					MegaBall.shoot(level, d, MegaBall.ORB, from, to.subtract(from).normalize().scale(1.05), (float) (6 * MegaMod.dragonDamage()));
					sound(SoundEvents.ENDER_DRAGON_SHOOT, 4, 1.2f);
				}
			}
			case Moves.BEAM -> beam(level, t, see ? p : null);
			case Moves.SHED -> {
				if (t < Moves.SHED_AT) level.sendParticles(ParticleTypes.ELECTRIC_SPARK, true, true, d.getX(), d.getY() + 3.5, d.getZ(), 10, 1.8, 2, 1.8, .3);
				if (t == Moves.SHED_AT) {
					((AttachmentTarget) d).setAttached(Moves.SHEDDED, true);
					sound(SoundEvents.GLASS_BREAK, 6, .5f);
					sound(SoundEvents.WARDEN_ROAR, 5, 1.1f);
					BlockState shell = net.minecraft.world.level.block.Blocks.PURPUR_BLOCK.defaultBlockState();
					level.sendParticles(new BlockParticleOption(ParticleTypes.BLOCK, shell), true, true, d.getX(), d.getY() + 4, d.getZ(), 260, 2.2, 2.4, 2.2, .4);
					level.sendParticles(ParticleTypes.END_ROD, true, true, d.getX(), d.getY() + 4, d.getZ(), 90, 1.5, 2, 1.5, .5);
					for (Player o : near(level, 9)) {
						Vec3 out = new Vec3(o.getX() - d.getX(), 0, o.getZ() - d.getZ()).normalize();
						o.push(out.x * 1.3, .5, out.z * 1.3);
						o.hurtMarked = true;
					}
				}
			}
			default -> { }
		}
	}

	/** 口の位置（見た目の頭に合わせてある）。 */
	private Vec3 mouth(float yaw) {
		return d.position().add(forward(0).scale(1.8)).add(forward(yaw).scale(1.2)).add(0, 5.7, 0);
	}

	private void beam(ServerLevel level, int t, Player p) {
		if (p != null && t < Moves.BEAM_FROM - 6) face(p, 7);
		if (t < Moves.BEAM_FROM) {
			Vec3 m = mouth(0);
			level.sendParticles(ParticleTypes.REVERSE_PORTAL, true, true, m.x, m.y, m.z, 8, .5, .5, .5, .05);
		}
		if (t == Moves.BEAM_FROM - 6 && p != null) {
			Vec3 m = mouth(0);
			double flat = Math.sqrt(sq(p.getX() - m.x) + sq(p.getZ() - m.z));
			float pitch = (float) (Mth.atan2(m.y - p.getY() - .6, flat) / RAD);
			Moves.start(d, Moves.BEAM, level.getGameTime() - t, Moves.beamParam(pitch, (Moves.param(d) & 128) != 0));
		}
		int k = t - Moves.BEAM_FROM;
		if (k == 0) {
			sound(SoundEvents.WARDEN_SONIC_BOOM, 5, .7f);
			sound(SoundEvents.ENDER_DRAGON_GROWL, 5, 1.4f);
		}
		if (k < 0 || k >= Moves.BEAM_TICKS) return;
		int param = Moves.param(d);
		float yaw = Moves.beamYaw(param, t), pitch = Moves.beamPitch(param) * RAD;
		Vec3 a = mouth(yaw), f = forward(yaw), dir = new Vec3(f.x * Mth.cos(pitch), -Mth.sin(pitch), f.z * Mth.cos(pitch)), b = a.add(dir.scale(48));
		BlockHitResult r = level.clip(new ClipContext(a, b, ClipContext.Block.COLLIDER, ClipContext.Fluid.NONE, d));
		if (r.getType() != HitResult.Type.MISS) {
			b = r.getLocation();
			level.sendParticles(VIOLET, true, true, b.x, b.y + .2, b.z, 6, .4, .2, .4, 0);
			level.sendParticles(ParticleTypes.ELECTRIC_SPARK, true, true, b.x, b.y + .3, b.z, 5, .3, .2, .3, .6);
		}
		for (Player o : near(level, 50)) {
			if (o.getBoundingBox().inflate(.7).clip(a, b).isPresent() || o.getBoundingBox().inflate(.7).contains(b)) {
				// 当たり続けても、無敵時間で0.5秒に1回になる
				o.hurtServer(level, d.damageSources().mobProjectile(d, d), (float) (5 * MegaMod.dragonDamage()));
			}
		}
	}

	// ---- 小道具 ----

	private static double sq(double v) {
		return v * v;
	}

	private double reach(Player o) {
		return Math.sqrt(sq(o.getX() - d.getX()) + sq(o.getZ() - d.getZ()));
	}

	private float angleTo(Player o) {
		return Mth.wrapDegrees((float) (Mth.atan2(o.getX() - d.getX(), -(o.getZ() - d.getZ())) / RAD) - d.getYRot());
	}

	private Iterable<Player> near(ServerLevel level, double r) {
		return level.getEntitiesOfClass(Player.class, new AABB(d.position(), d.position()).inflate(r, r, r), o -> o.isAlive() && !o.isSpectator() && !o.isCreative());
	}

	private void strike(ServerLevel level, Player o, float damage, Vec3 dir, double push, double up) {
		if (!hit.add(o.getUUID())) return;
		DamageSource s = d.damageSources().mobAttack(d);
		if (!o.hurtServer(level, s, (float) (damage * MegaMod.dragonDamage()))) return;
		// 攻撃そのものの吹き飛ばしと重ならないように、速さを決め直す
		o.setDeltaMovement(dir.x * push, up, dir.z * push);
		o.hurtMarked = true;
	}

	private void dust(ServerLevel level, double x, double y, double z, int n) {
		BlockState s = level.getBlockState(BlockPos.containing(x, y - .5, z));
		if (!s.isAir()) level.sendParticles(new BlockParticleOption(ParticleTypes.BLOCK, s), true, true, x, y, z, n, .5, .1, .5, .15);
	}

	private void sound(SoundEvent s, float volume, float pitch) {
		if (!d.isSilent()) d.level().playSound(null, d.getX(), d.getY() + 3, d.getZ(), s, SoundSource.HOSTILE, volume, pitch);
	}

	/** 当たり判定を立ち姿に合わせる。{前, 上, 右} は head, neck, body, tail1, tail2, tail3, wing1, wing2 の順。 */
	private static final double[][] PARTS = {{2, 5.5, 0}, {.4, 3.4, 0}, {-.8, .1, 0}, {-3.6, .4, 0}, {-5.5, .2, 0}, {-7.4, .1, 0}, {-.8, 4.2, 3.6}, {-.8, 4.2, -3.6}};

	public void placeParts() {
		Vec3 f = forward(0), r = forward(90);
		double[][] at = new double[8][];
		for (int i = 0; i < 8; i++) {
			double[] q = PARTS[i];
			at[i] = new double[] {f.x * q[0] + r.x * q[2], q[1], f.z * q[0] + r.z * q[2]};
		}
		((Body) d).mega3c$parts(at);
	}

	public static EnderDragonPart headOf(EnderDragon d) {
		return d.head;
	}
}
