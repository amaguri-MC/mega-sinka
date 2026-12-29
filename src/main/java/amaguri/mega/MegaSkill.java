package amaguri.mega;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.Mth;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityTypes;
import net.minecraft.world.entity.LightningBolt;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.Pose;
import net.minecraft.world.entity.animal.golem.CopperGolem;
import net.minecraft.world.entity.monster.Blaze;
import net.minecraft.world.entity.monster.Enemy;
import net.minecraft.world.entity.monster.breeze.Breeze;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.ClipContext;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;

/** メガ形態のmobが使う技。ブレイズ=炎の拳、銅のゴーレム=三連の稲妻、ブリーズ=追いかける竜巻。どれも予備動作があり、地形は壊さず火も付けない。 */
public final class MegaSkill {
	private static final double BOLT_RADIUS = 1.8;
	/** 稲妻の落ちる所と時刻。 */
	private record Mark(Vec3 at, int when) {}

	private int wait = 40;
	private LivingEntity aim;
	private boolean left, posed;
	/** 自分を殴った相手。1回やり返すか、15秒たつと忘れる。 */
	private LivingEntity grudge;
	private int hurtAt, forget;
	private final List<Mark> marks = new ArrayList<>();

	/** この種類のmobの技。無ければ NONE。 */
	public static int of(Mob m) {
		return m instanceof Blaze ? Moves.FIST : m instanceof CopperGolem ? Moves.BOLT : m instanceof Breeze ? Moves.TORNADO : Moves.NONE;
	}

	private static int every(int id) {
		return id == Moves.FIST ? 120 : id == Moves.BOLT ? 160 : 140; // ブリーズは跳び終わるのを待つので、実際は8秒前後になる
	}

	public void tick(ServerLevel level, Mob m) {
		int skill = of(m);
		// 技が途中で切れても、ブリーズの溜めや発射の姿勢を残さない
		if (posed && Moves.id(m) != skill) {
			posed = false;
			if (m.getPose() == Pose.INHALING || m.getPose() == Pose.SHOOTING) m.setPose(Pose.STANDING);
		}
		if (!m.isAlive() || !MegaMod.isMega(m) || ((AttachmentTarget) m).hasAttached(MegaMod.EVOLVING)) {
			marks.clear();
			return;
		}
		if (wait > 0) wait--;
		// 殴られた記憶は、ゲーム側では5秒で消えて技の間隔より短いので、自分で覚えておく
		if (skill == Moves.BOLT && m.getLastHurtByMob() != null && m.getLastHurtByMobTimestamp() != hurtAt) {
			hurtAt = m.getLastHurtByMobTimestamp();
			grudge = m.getLastHurtByMob();
			forget = 300;
		}
		if (forget > 0 && --forget == 0) grudge = null;
		if (Moves.id(m) == skill) {
			run(level, m, skill, Moves.time(m));
			return;
		}
		marks.clear();
		if (wait > 0 || m.isNoAi() || skill != Moves.TORNADO && m.tickCount % 5 != 0) return; // ブリーズは止まっている間が短いので毎回見る
		LivingEntity to = skill == Moves.BOLT ? foe(level, m) : m.getTarget();
		if (to == null || !to.isAlive()) return;
		double d = m.distanceTo(to), far = skill == Moves.FIST ? 24 : skill == Moves.BOLT ? 14 : 18;
		if (d > far || skill != Moves.BOLT && d < 4 || !m.getSensing().hasLineOfSight(to)) return;
		// ブリーズは跳んだり撃ったりしていない時だけ
		if (m instanceof Breeze && (!m.onGround() || m.getPose() != Pose.STANDING)) return;
		if (to == grudge) grudge = null;
		begin(level, m, to);
	}

	/** 銅のゴーレムの相手。自分を殴った相手が先、いなければ近くの怪物。 */
	private LivingEntity foe(ServerLevel level, Mob m) {
		LivingEntity by = grudge;
		if (by != null && by.isAlive() && by.level() == level && m.distanceTo(by) < 14 && m.getSensing().hasLineOfSight(by) && !(by instanceof Player p && (p.isCreative() || p.isSpectator()))) return by;
		return level.getEntitiesOfClass(Mob.class, m.getBoundingBox().inflate(12, 6, 12), e -> monster(e) && m.getSensing().hasLineOfSight(e))
			.stream().min(Comparator.comparingDouble(m::distanceToSqr)).orElse(null);
	}

	/** 変身の演出中は無敵なので狙わない。 */
	private static boolean monster(LivingEntity e) {
		return e instanceof Enemy && e.isAlive() && !((AttachmentTarget) e).hasAttached(MegaMod.EVOLVING);
	}

	/** to が null なら、近くのプレイヤーを狙う（コマンドでの試し用）。 */
	public void begin(ServerLevel level, Mob m, LivingEntity to) {
		int id = of(m);
		if (id == Moves.NONE) return;
		aim = to != null ? to : m.getTarget() != null ? m.getTarget() : level.getNearestPlayer(m, 32);
		wait = every(id);
		left = !left;
		marks.clear();
		Moves.start(m, id, level.getGameTime(), left ? 1 : 0);
		var sound = id == Moves.FIST ? SoundEvents.BLAZE_BURN : id == Moves.BOLT ? SoundEvents.COPPER_BULB_TURN_ON : SoundEvents.BREEZE_INHALE;
		level.playSound(null, m.getX(), m.getY(), m.getZ(), sound, SoundSource.HOSTILE, 2f, id == Moves.BOLT ? .6f : .8f);
		if (id == Moves.TORNADO) {
			m.setPose(Pose.INHALING);
			posed = true;
		}
		run(level, m, id, 0);
	}

	private void run(ServerLevel level, Mob m, int id, int t) {
		if (aim != null && (!aim.isAlive() || aim.level() != level)) aim = null;
		int act = id == Moves.FIST ? Moves.FIST_AT : id == Moves.BOLT ? Moves.BOLT_AT + 2 * Moves.BOLT_EVERY : Moves.TORNADO_AT;
		if (t <= act) {
			m.getNavigation().stop();
			m.setDeltaMovement(0, id == Moves.FIST ? 0 : Math.min(0, m.getDeltaMovement().y), 0);
			if (aim != null) {
				float yaw = (float) (Mth.atan2(aim.getZ() - m.getZ(), aim.getX() - m.getX()) * 180 / Math.PI) - 90;
				m.setYRot(Mth.approachDegrees(m.getYRot(), yaw, 14));
				m.yBodyRot = m.getYRot();
				m.getLookControl().setLookAt(aim, 30, 30);
			}
		}
		switch (id) {
			case Moves.FIST -> fist(level, m, t);
			case Moves.BOLT -> bolt(level, m, t);
			case Moves.TORNADO -> tornado(level, m, t);
			default -> {}
		}
	}

	private void fist(ServerLevel level, Mob m, int t) {
		float a = m.yBodyRot * Mth.DEG_TO_RAD;
		int s = left ? 1 : -1;
		Vec3 f = new Vec3(-Mth.sin(a), 0, Mth.cos(a)), hand = m.position().add(Mth.cos(a) * s * .98, 1.36, Mth.sin(a) * s * .98);
		if (t < Moves.FIST_AT) {
			Vec3 p = hand.subtract(f.scale(.2));
			level.sendParticles(ParticleTypes.FLAME, p.x, p.y, p.z, 2 + t / 6, .3, .3, .3, .02);
			if (t % 8 == 0) level.playSound(null, m.getX(), m.getY(), m.getZ(), SoundEvents.BLAZE_BURN, SoundSource.HOSTILE, 1f, .8f + t * .02f);
		} else if (t == Moves.FIST_AT) {
			Vec3 from = hand.add(f), mid = m.position().add(0, 1.36, 0);
			// 横や前がすぐ壁なら、壁の中に出ないように体の中心から打つ
			if (level.clip(new ClipContext(mid, from.add(f.scale(.3)), ClipContext.Block.COLLIDER, ClipContext.Fluid.NONE, m)).getType() != HitResult.Type.MISS) from = mid;
			Vec3 to = aim != null ? aim.position().add(0, aim.getBbHeight() * .5, 0) : from.add(f.scale(10));
			MegaBall.shoot(level, m, MegaBall.FIST, from, to.subtract(from).normalize().scale(.95), MegaMod.fistDamage());
			level.playSound(null, m.getX(), m.getY(), m.getZ(), SoundEvents.BLAZE_SHOOT, SoundSource.HOSTILE, 2f, .6f);
			level.sendParticles(ParticleTypes.LAVA, from.x, from.y, from.z, 8, .2, .2, .2, 0);
		}
	}

	private void bolt(ServerLevel level, Mob m, int t) {
		double top = m.getY() + m.getBbHeight() * 1.9;
		if (t < Moves.BOLT_AT + 2 * Moves.BOLT_EVERY) level.sendParticles(ParticleTypes.ELECTRIC_SPARK, m.getX(), top, m.getZ(), 5, .5, .4, .5, .3);
		if (t % Moves.BOLT_EVERY == 0 && t <= 2 * Moves.BOLT_EVERY) {
			Vec3 at = aim != null ? ground(level, aim) : null;
			if (at != null) {
				marks.add(new Mark(at, t + Moves.BOLT_AT));
				level.playSound(null, at.x, at.y, at.z, SoundEvents.COPPER_BULB_TURN_ON, SoundSource.HOSTILE, 1.4f, 1.5f);
			}
		}
		for (Mark k : List.copyOf(marks)) {
			Vec3 at = k.at;
			int left = k.when - t;
			if (left > 0) {
				// 落ちる所の輪。近づくほど縮み、速く光る
				double r = BOLT_RADIUS * (.35 + .65 * left / Moves.BOLT_AT);
				for (int i = 0; i < 10; i++) {
					double a = i * Math.PI / 5 + t * .25;
					level.sendParticles(ParticleTypes.ELECTRIC_SPARK, true, false, at.x + Math.cos(a) * r, at.y + .12, at.z + Math.sin(a) * r, 1, 0, 0, 0, 0);
				}
				continue;
			}
			marks.remove(k);
			LightningBolt b = EntityTypes.LIGHTNING_BOLT.create(level, EntitySpawnReason.TRIGGERED);
			if (b != null) {
				b.setVisualOnly(true);
				((MegaMod.Harmless) b).mega3c$harmless();
				b.snapTo(at);
				level.addFreshEntity(b);
			}
			for (LivingEntity e : level.getEntitiesOfClass(LivingEntity.class, new AABB(at, at).inflate(BOLT_RADIUS, 3, BOLT_RADIUS), e -> e != m && e.isAlive() && !e.isSpectator() && (e == aim || !(e instanceof Player) && monster(e)))) {
				if (e.position().subtract(at).horizontalDistance() <= BOLT_RADIUS + e.getBbWidth() * .3) e.hurtServer(level, m.damageSources().mobAttack(m), MegaMod.boltDamage());
			}
			level.sendParticles(ParticleTypes.ELECTRIC_SPARK, true, false, at.x, at.y + .3, at.z, 40, .5, .3, .5, .6);
		}
	}

	/** 相手の足元の地面。空中にいる時も、真下の地面に落とす。 */
	private static Vec3 ground(ServerLevel level, LivingEntity e) {
		Vec3 p = e.position();
		var hit = level.clip(new ClipContext(p.add(0, .5, 0), p.add(0, -5, 0), ClipContext.Block.COLLIDER, ClipContext.Fluid.NONE, e));
		return hit.getType() == HitResult.Type.MISS ? p : hit.getLocation();
	}

	private void tornado(ServerLevel level, Mob m, int t) {
		if (t < Moves.TORNADO_AT) {
			double r = 2.6 * (1 - t / (double) Moves.TORNADO_AT) + .5;
			for (int i = 0; i < 4; i++) {
				double a = t * .5 + i * Math.PI / 2;
				level.sendParticles(ParticleTypes.CLOUD, m.getX() + Math.cos(a) * r, m.getY() + .2 + i * .4, m.getZ() + Math.sin(a) * r, 1, 0, 0, 0, 0);
			}
		} else if (t == Moves.TORNADO_AT) {
			float a = m.yBodyRot * Mth.DEG_TO_RAD;
			MegaTwister.spawn(level, m, aim, m.position().add(-Mth.sin(a) * 1.4, 0, Mth.cos(a) * 1.4), MegaMod.twisterDamage());
			m.setPose(Pose.SHOOTING);
			level.playSound(null, m.getX(), m.getY(), m.getZ(), SoundEvents.BREEZE_SHOOT, SoundSource.HOSTILE, 2f, .6f);
		} else if (t == Moves.TORNADO_AT + 8) {
			if (m.getPose() == Pose.SHOOTING) m.setPose(Pose.STANDING);
			posed = false; // この先の姿勢は、ブリーズ自身の行動のもの
		}
	}
}
