package amaguri.mega;

import net.minecraft.util.Mth;
import net.minecraft.world.entity.InterpolationHandler;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;
import net.minecraft.world.entity.player.Player;

/** クライアント側: 実際に動いた距離から足の運びを、近くのプレイヤーの位置から首の向きを決める。 */
public final class GroundWalker {
	/** 足1歩（位相 π）で進む距離。 */
	private static final double STEP = 2.3;

	public interface Holder {
		GroundWalker mega3c$walker();
	}

	private float phase, phaseO, amount, amountO, yaw, yawO, pitch, pitchO, lastYaw;
	private boolean first = true;

	public void tick(EnderDragon d) {
		double x = d.getX(), z = d.getZ();
		InterpolationHandler i = d.getInterpolation();
		if (i != null && i.hasActiveInterpolation()) i.interpolate();
		phaseO = phase;
		amountO = amount;
		yawO = yaw;
		pitchO = pitch;
		double dist = Math.sqrt((d.getX() - x) * (d.getX() - x) + (d.getZ() - z) * (d.getZ() - z));
		float turned = first ? 0 : Math.abs(Mth.wrapDegrees(d.getYRot() - lastYaw));
		// その場で向きを変える時も足踏みする
		double go = dist + turned * .02;
		phase += (float) (go / STEP * Math.PI);
		amount += (Math.min(1, (float) go * 7) - amount) * .3f;
		Player p = d.level().getNearestPlayer(d, 48);
		float wantYaw = 0, wantPitch = 8;
		if (p != null) {
			double dx = p.getX() - d.getX(), dz = p.getZ() - d.getZ(), l = Math.sqrt(dx * dx + dz * dz);
			float off = Mth.wrapDegrees((float) (Mth.atan2(dx, -dz) * 180 / Math.PI) - d.getYRot());
			if (Math.abs(off) < 110) wantYaw = Mth.clamp(off, -55, 55);
			wantPitch = Mth.clamp((float) (Mth.atan2(d.getY() + 5.8 - p.getEyeY(), Math.max(1, l - 2)) * 180 / Math.PI), -30, 50);
		}
		yaw += (wantYaw - yaw) * .2f;
		pitch += (wantPitch - pitch) * .2f;
		// 描画は履歴の7つ前の向きを使うので、7つ前がいつも「今」になるように埋める
		if (first) lastYaw = d.getYRot();
		for (int k = 0; k < 20; k++) d.flightHistory.record(0, k < 12 ? lastYaw : d.getYRot());
		lastYaw = d.getYRot();
		first = false;
	}

	public float phase(float t) {
		return Mth.lerp(t, phaseO, phase);
	}

	public float amount(float t) {
		return Mth.lerp(t, amountO, amount);
	}

	public float yaw(float t) {
		return Mth.lerp(t, yawO, yaw);
	}

	public float pitch(float t) {
		return Mth.lerp(t, pitchO, pitch);
	}
}
