package amaguri.mega.client;

import amaguri.mega.Moves;
import java.util.List;
import net.minecraft.client.model.geom.ModelPart;
import org.joml.Quaternionf;
import org.joml.Vector3f;

/**
 * ドラゴンの体を起こし、後ろ脚で立つ姿勢にする。元のモデルの部位の位置と角度だけを変える。
 * 角度はゲームのモデル空間（+Y下・-Z前）の度。脚・胴・首・尾の X 回転は、地面から見た向きで決めて親の分を引く。
 */
public final class GroundDragon {
	private static final float D = (float) (Math.PI / 180), SCALE = .82f, STAND = -60;

	private GroundDragon() {}

	private static ModelPart part(ModelPart root, String name) {
		List<ModelPart> c = MegaModels.chain(root, name);
		return c == null ? null : c.get(c.size() - 1);
	}

	private static ModelPart rot(ModelPart p, float deg) {
		p.xRot = deg * D;
		p.yRot = 0;
		p.zRot = 0;
		return p;
	}

	/** X 軸まわりに回した先の (y, z)。 */
	private static float ry(float deg, float y, float z) {
		return (float) (y * Math.cos(deg * D) - z * Math.sin(deg * D));
	}

	private static float rz(float deg, float y, float z) {
		return (float) (y * Math.sin(deg * D) + z * Math.cos(deg * D));
	}

	public static void pose(ModelPart root, float t, MegaPose act) {
		float walk = act.walk(), phase = act.phase(), m = act.t();
		int id = act.move();
		// 技ごとの姿勢: lean=前へ倒す、crouch=腰を落とす、hop=跳ぶ高さ、armL/armR=腕の上げ下げ、wings=翼の上げ、jawOpen=口
		float lean = 0, crouch = 0, hop = 0, twist = 0, wings = 0, fold = 0, jawOpen = 0, headUp = 0, straight = 0;
		float[] arm = {0, 0}, fore = {0, 0};
		float yaw = act.yaw(), pitch = act.pitch(), aim = 0;
		switch (id) {
			case Moves.CLAW -> {
				for (int i = 0; i < 2; i++) {
					float at = i == 0 ? Moves.CLAW_1 : Moves.CLAW_2, up = MegaPose.bump(m, at - 11, at - 3, at - 2, at + 1), cut = MegaPose.bump(m, at - 2, at + 1, at + 4, at + 11);
					arm[i] += -120 * up - 38 * cut;
					fore[i] += 40 * up + 52 * cut;
					twist += (i == 0 ? 1 : -1) * (16 * up - 26 * cut);
					lean += -6 * up + 20 * cut;
					jawOpen += 14 * cut;
				}
			}
			case Moves.TAIL -> {
				float k = MegaPose.bump(m, 2, 14, 30, 39);
				lean = 24 * k;
				crouch = 5 * k;
				straight = k;
				wings = -14 * k;
				arm[0] = arm[1] = 40 * k;
			}
			case Moves.CHARGE -> {
				float wind = MegaPose.bump(m, 0, 14, 17, 21), go = MegaPose.bump(m, 17, 22, 44, 54);
				lean = -8 * wind + 36 * go;
				crouch = 8 * wind + 2 * go;
				fold = go;
				arm[0] = arm[1] = 30 * wind + 62 * go;
				jawOpen = 26 * wind + 10 * go;
				headUp = 14 * wind - 12 * go;
				walk = Math.max(walk, go * .9f);
			}
			case Moves.STOMP -> {
				float up = MegaPose.bump(m, 6, 14, 15, 20), hit = MegaPose.bump(m, 18, 21, 28, 44);
				crouch = 7 * MegaPose.bump(m, 0, 6, 6, 11) + 9 * hit;
				hop = 26 * up;
				lean = -10 * up + 16 * hit;
				wings = 26 * up - 18 * hit;
				arm[0] = arm[1] = -70 * up + 10 * hit;
				jawOpen = 20 * hit;
				walk *= 1 - Math.max(up, hit);
			}
			case Moves.ORBS -> {
				float k = MegaPose.bump(m, 2, 13, 48, 57);
				lean = -8 * k;
				arm[0] = arm[1] = 26 * k;
				wings = 10 * k;
				for (int i = 0; i < Moves.ORB_COUNT; i++) {
					float at = Moves.ORB_FROM + i * Moves.ORB_EVERY;
					twist += (i % 2 == 0 ? -1 : 1) * 15 * MegaPose.bump(m, at - 6, at - 1, at, at + 6);
				}
			}
			case Moves.BEAM -> {
				float wind = MegaPose.bump(m, 0, 15, 17, Moves.BEAM_FROM + 1), k = MegaPose.bump(m, 17, Moves.BEAM_FROM, 62, 72);
				aim = k;
				headUp = 30 * wind;
				jawOpen = 14 * wind + 30 * k;
				lean = -12 * wind + 10 * k;
				crouch = 4 * k;
				wings = 16 * wind + 6 * k;
				arm[0] = arm[1] = 30 * k;
			}
			case Moves.SHED -> {
				float in = MegaPose.bump(m, 0, 12, 18, 22), out = MegaPose.bump(m, 18, 23, 34, 43), shake = (float) Math.sin(m * 2.8f) * 2.5f;
				lean = 26 * in - 16 * out + shake * (in + out);
				crouch = 8 * in;
				wings = -26 * in + 30 * out;
				arm[0] = arm[1] = -30 * in + 58 * out;
				headUp = -20 * in + 42 * out;
				jawOpen = 34 * out;
			}
			default -> { }
		}
		float BODY = STAND + lean;
		float breath = (float) Math.sin(t * 1.4f);
		root.setPos(0, 24 * (1 - SCALE) - hop, 0);
		root.setRotation(0, twist * D, 0);
		root.xScale = root.yScale = root.zScale = SCALE;

		// 脚：太もも・すね・足の向きを決め、深い方の足が地面(y=24)に着く高さに腰を置く
		float[] drop = new float[2];
		for (int i = 0; i < 2; i++) {
			String s = i == 0 ? "left" : "right";
			float a = phase + (i == 0 ? 0 : (float) Math.PI), swing = (float) Math.sin(a) * walk, lift = Math.max(0, (float) Math.cos(a)) * walk;
			float thigh = -38 - swing * 26 - lift * 10 - crouch * 2.6f, shin = 36 - swing * 14 + lift * 34 + crouch * 1.6f, foot = lift * 24 + Math.min(1, hop / 12) * 26;
			ModelPart l = part(root, s + "_hind_leg"), k = part(root, s + "_hind_leg_tip"), f = part(root, s + "_hind_foot");
			rot(l, thigh - BODY);
			l.yRot = (i == 0 ? -1 : 1) * 10 * D;
			rot(k, shin - thigh);
			rot(f, foot - shin);
			drop[i] = ry(thigh, k.y, k.z) + ry(shin, f.y, f.z) + 6;
		}
		float hipY = 24 - Math.max(drop[0], drop[1]) + breath * .4f;
		ModelPart body = part(root, "body"), hip = part(root, "left_hind_leg");
		rot(body, BODY + breath * .5f);
		body.setPos(0, hipY - ry(BODY, hip.y, hip.z), 4 - rz(BODY, hip.y, hip.z));

		// 腕：体の前で構える
		for (int i = 0; i < 2; i++) {
			String s = i == 0 ? "left" : "right";
			float a = phase + (i == 0 ? (float) Math.PI : 0), swing = (float) Math.sin(a) * walk;
			float upper = -8 - swing * 16 + breath + arm[i], lower = -78 - swing * 10 + breath * 2 + arm[i] * .8f + fore[i];
			ModelPart u = part(root, s + "_front_leg");
			rot(u, upper - BODY);
			u.zRot = (i == 0 ? -1 : 1) * 12 * D;
			rot(part(root, s + "_front_leg_tip"), lower - upper);
			rot(part(root, s + "_front_foot"), 20 - lower);
		}

		// 首：胸の上から立ち上がり、前へ弧を描く
		float y = body.y + ry(BODY, 9, -12), z = body.z + rz(BODY, 9, -12);
		float[] neck = {-74, -72, -60, -40, -20};
		// 体のひねりの分を戻して、首は相手を見続ける
		yaw = yaw * (1 - aim) + Moves.beamYaw(act.param(), m) * aim + (float) Math.sin(t * .6f) * 4 * (1 - aim) - twist;
		float x = 0, turn = 0;
		for (int i = 0; i < 5; i++) {
			float a = neck[i] + breath * .8f + lean * .55f - headUp * i * .12f;
			y += ry(a, 0, -5);
			z += rz(a, 0, -5);
			ModelPart n = rot(part(root, "neck" + i), a);
			n.yRot = turn * D;
			n.setPos(x, y, z);
			n.xScale = n.yScale = n.zScale = 1.18f - i * .03f;
			y += ry(a, 0, -5);
			z += rz(a, 0, -5);
			turn += yaw / 5;
			x -= (float) Math.sin(turn * D) * 10;
		}
		ModelPart head = rot(part(root, "head"), (Math.max(-20, Math.min(34, pitch)) + breath - headUp) * (1 - aim) + Moves.beamPitch(act.param()) * aim);
		head.yRot = turn * D;
		head.setPos(x, y - 1, z - 5);
		rot(part(root, "jaw"), 9 + breath * 3 + jawOpen);

		// 尾：腰から下りて、地面を這う
		y = body.y + ry(BODY, 12, 42);
		z = body.z + rz(BODY, 12, 42);
		x = 0;
		float side = 0;
		for (int i = 0; i < 12; i++) {
			float want = Math.max(58 - i * 11, i > 8 ? -8 : 0);
			float room = 17 - y;
			float a = Math.min(want, (float) (Math.asin(Math.max(-.3, Math.min(1, room / 10))) / D));
			side += (float) Math.sin(t * .9f - i * .45f) * 3.4f * (1 - straight) + 5 * straight;
			float dy = (float) Math.sin(a * D), dz = (float) Math.cos(a * D);
			ModelPart p = rot(part(root, "tail" + i), a);
			p.yRot = (180 + side) * D;
			y += dy * 5;
			z += dz * 5;
			x += (float) Math.sin(side * D) * 5;
			p.setPos(x, y, z);
			p.xScale = p.yScale = Math.max(.62f, 1.7f - i * .11f);
			p.zScale = 1.1f;
			y += dy * 5;
			z += dz * 5;
			x += (float) Math.sin(side * D) * 5;
		}

		// 翼：背中から左右へ高く広げ、膜を後ろ下へ垂らす
		Quaternionf back = new Quaternionf().rotationX(-body.xRot);
		for (int i = 0; i < 2; i++) {
			int s = i == 0 ? 1 : -1;
			String n = i == 0 ? "left" : "right";
			Vector3f e = new Quaternionf(back).rotateZ(-s * (46 + breath * 3 + wings - fold * 10) * D).rotateY(s * fold * -46 * D).rotateX(-62 * D).getEulerAnglesZYX(new Vector3f());
			ModelPart w = part(root, n + "_wing"), w2 = part(root, n + "_wing_tip");
			w.setRotation(e.x, e.y, e.z);
			w2.setRotation(0, -s * 34 * D, s * (8 + breath * 2) * D);
		}
	}
}
