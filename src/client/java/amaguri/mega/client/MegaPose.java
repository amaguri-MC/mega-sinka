package amaguri.mega.client;

import amaguri.mega.Moves;

/** 描く瞬間の動き。move=技、t=技が始まってからの tick、walk/phase=歩き、shed=殻がはがれた、yaw/pitch=首の向き。 */
public record MegaPose(int move, float t, float walk, float phase, boolean ground, boolean shed, float yaw, float pitch, int param) {
	public static final MegaPose NONE = new MegaPose(0, 0, 0, 0, false, false, 0, 8, 0), SHORN = new MegaPose(0, 0, 0, 0, false, true, 0, 8, 0);

	/** a→b で 0→1、c→d で 1→0 になる、なめらかな山。 */
	public static float bump(float t, float a, float b, float c, float d) {
		return ramp(t, a, b) * (1 - ramp(t, c, d));
	}

	public static float ramp(float t, float a, float b) {
		float k = Math.max(0, Math.min(1, (t - a) / (b - a)));
		return k * k * (3 - 2 * k);
	}

	/** クリーパーの腕の溜め（1=つかんで引ききった、負=はじき出した反動）。 */
	public float squeeze() {
		if (move != Moves.SHOOT) return 0;
		if (t < Moves.SHOOT_AT) return ramp(t, 0, 24) + (t > 20 ? (float) Math.sin(t * 2.6f) * .06f : 0);
		return -.8f * (1 - ramp(t, Moves.SHOOT_AT, Moves.SHOOT_AT + 10));
	}

	/** ブレイズの拳の前後。-1=引ききった、+1.5=打ち出した瞬間。side は 1=左、0=右。 */
	public float punch(int side) {
		if (move != Moves.FIST || param != side || t > Moves.FIST_AT + 2) return 0;
		return t < 19 ? -ramp(t, 0, 15) : -1 + 2.5f * ramp(t, 19, Moves.FIST_AT);
	}

	/** 飛ばした拳は消え、少しして燃え直す。 */
	public float fist(int side) {
		return move != Moves.FIST || param != side || t < Moves.FIST_AT ? 1 : ramp(t, Moves.FIST_AT + 6, Moves.FIST_AT + 18);
	}

	/** 腹の玉の大きさ（0=撃った直後、1=込め終わり）。 */
	public float loaded() {
		return move != Moves.SHOOT || t < Moves.SHOOT_AT ? 1 : ramp(t, Moves.SHOOT_AT + 3, Moves.SHOOT_AT + 13);
	}
}
