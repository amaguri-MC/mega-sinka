package amaguri.mega;

import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.Mth;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.monster.Creeper;
import net.minecraft.world.phys.Vec3;

/** メガクリーパーの玉撃ち。離れた相手には腹の火薬玉を撃ち、近づけば元どおり自爆する。 */
public final class CreeperCannon {
	/** 撃つ距離（ブロック）と、撃ってから次に撃つまで（tick）。 */
	private static final double NEAR = 8, FAR = 24;
	private static final int EVERY = 80;
	private int wait = 20;

	public void tick(ServerLevel level, Creeper c) {
		int id = Moves.id(c);
		LivingEntity to = c.getTarget();
		if (id != Moves.SHOOT) {
			if (wait > 0) wait--;
			if (wait > 0 || c.isNoAi() || to == null || c.getSwellDir() > 0 || c.isIgnited()) return;
			double d = c.distanceTo(to);
			if (d < NEAR || d > FAR || !c.getSensing().hasLineOfSight(to)) return;
			begin(level, c);
			return;
		}
		int t = Moves.time(c);
		if (t > Moves.SHOOT_AT) return;
		// 溜めている間に懐へ入られたら、撃つのをやめて自爆に切り替える
		if (to != null && !c.isNoAi() && c.distanceTo(to) < 4) {
			Moves.stop(c);
			return;
		}
		c.getNavigation().stop();
		c.setDeltaMovement(0, c.getDeltaMovement().y, 0);
		if (to != null) {
			float yaw = (float) (Mth.atan2(to.getZ() - c.getZ(), to.getX() - c.getX()) * 180 / Math.PI) - 90;
			c.setYRot(Mth.approachDegrees(c.getYRot(), yaw, 12));
			c.yBodyRot = c.getYRot();
			c.getLookControl().setLookAt(to, 30, 30);
		}
		if (t == Moves.SHOOT_AT) fire(level, c, to);
	}

	public void begin(ServerLevel level, Creeper c) {
		wait = EVERY - 1;
		Moves.start(c, Moves.SHOOT, level.getGameTime(), 0);
		level.playSound(null, c.getX(), c.getY(), c.getZ(), SoundEvents.CROSSBOW_LOADING_MIDDLE.value(), SoundSource.HOSTILE, 1.4f, .6f);
	}

	private static void fire(ServerLevel level, Creeper c, LivingEntity to) {
		float a = c.yBodyRot * Mth.DEG_TO_RAD;
		Vec3 f = new Vec3(-Mth.sin(a), 0, Mth.cos(a)), from = c.position().add(f.scale(.7)).add(0, 1.05, 0);
		Vec3 aim = to != null ? to.position().add(0, .7, 0) : from.add(f.scale(12)).add(0, -.6, 0);
		double dx = aim.x - from.x, dz = aim.z - from.z, flat = Math.max(1, Math.sqrt(dx * dx + dz * dz)), n = flat / .95;
		Vec3 v = new Vec3(dx / n, (aim.y - from.y) / n + .02 * n, dz / n);
		MegaBall.shoot(level, c, MegaBall.MARBLE, from, v, MegaMod.creeperShot());
		level.playSound(null, c.getX(), c.getY(), c.getZ(), SoundEvents.DISPENSER_LAUNCH, SoundSource.HOSTILE, 1.6f, .7f);
		level.playSound(null, c.getX(), c.getY(), c.getZ(), SoundEvents.FIRECHARGE_USE, SoundSource.HOSTILE, 1f, 1.2f);
	}
}
