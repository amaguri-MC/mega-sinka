package amaguri.mega;

import com.mojang.serialization.Codec;
import java.util.List;
import net.fabricmc.fabric.api.attachment.v1.AttachmentRegistry;
import net.fabricmc.fabric.api.attachment.v1.AttachmentSyncPredicate;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.fabricmc.fabric.api.attachment.v1.AttachmentType;
import net.minecraft.network.codec.ByteBufCodecs;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.Entity;

/** 今出している技。種類・始まった時刻・向きの補足を1つの数に詰めて同期し、クライアントは同じ時刻から動きを再現する。 */
public final class Moves {
	public static final int NONE = 0, CLAW = 1, TAIL = 2, CHARGE = 3, STOMP = 4, ORBS = 5, BEAM = 6, SHED = 7, SHOOT = 8, FIST = 9, BOLT = 10, TORNADO = 11;
	public static final List<String> NAMES = List.of("none", "claw", "tail", "charge", "stomp", "orbs", "beam", "shed", "shoot", "fist", "bolt", "tornado");

	/** 技の中で何かが起きる時刻（tick）。見た目と当たり判定の両方がここを使う。 */
	public static final int CLAW_1 = 14, CLAW_2 = 26, TAIL_FROM = 16, TAIL_TICKS = 14, CHARGE_FROM = 20, CHARGE_TICKS = 24, STOMP_AT = 20,
		ORB_FROM = 16, ORB_EVERY = 10, ORB_COUNT = 4, BEAM_FROM = 22, BEAM_TICKS = 40, SHED_AT = 22, SHOOT_AT = 30,
		FIST_AT = 26, BOLT_AT = 20, BOLT_EVERY = 12, TORNADO_AT = 20;
	private static final int[] LENGTH = {0, 38, 40, 56, 52, 58, 74, 44, 44, 46, 52, 34};
	/** ビームで首を振る幅（片側、度）。 */
	public static final float BEAM_SWEEP = 36;

	public static final AttachmentType<Long> MOVE = AttachmentRegistry.create(Identifier.fromNamespaceAndPath("mega3c", "move"),
		b -> b.syncWith(ByteBufCodecs.VAR_LONG, AttachmentSyncPredicate.all()));
	/** ドラゴンの殻がはがれたか。 */
	public static final AttachmentType<Boolean> SHEDDED = AttachmentRegistry.create(Identifier.fromNamespaceAndPath("mega3c", "shed"),
		b -> b.persistent(Codec.BOOL).syncWith(ByteBufCodecs.BOOL, AttachmentSyncPredicate.all()));

	private Moves() {}

	static void init() {}

	/** param は 0〜255。 */
	public static void start(Entity e, int id, long time, int param) {
		((AttachmentTarget) e).setAttached(MOVE, time << 12 | (long) (param & 255) << 4 | id);
	}

	public static void stop(Entity e) {
		((AttachmentTarget) e).removeAttached(MOVE);
	}

	private static long raw(Entity e) {
		Long v = ((AttachmentTarget) e).getAttached(MOVE);
		return v == null ? 0 : v;
	}

	/** 今の技。時間が過ぎていれば NONE。 */
	public static int id(Entity e) {
		long v = raw(e);
		int id = (int) (v & 15);
		if (id == NONE || id >= LENGTH.length) return NONE;
		long t = e.level().getGameTime() - (v >> 12);
		return t < 0 || t >= LENGTH[id] ? NONE : id;
	}

	public static int time(Entity e) {
		return (int) (e.level().getGameTime() - (raw(e) >> 12));
	}

	public static int param(Entity e) {
		return (int) (raw(e) >> 4 & 255);
	}

	/** ビームの補足: 下向きの角度（-20〜107度）と、振る向き。 */
	public static int beamParam(float pitch, boolean right) {
		return Math.max(0, Math.min(127, Math.round(pitch) + 20)) | (right ? 128 : 0);
	}

	public static float beamPitch(int param) {
		return (param & 127) - 20;
	}

	/** 体の正面から見たビームの横の角度。 */
	public static float beamYaw(int param, float t) {
		float k = Math.max(0, Math.min(1, (t - BEAM_FROM) / BEAM_TICKS));
		return ((param & 128) != 0 ? 1 : -1) * BEAM_SWEEP * (2 * k - 1);
	}
}
