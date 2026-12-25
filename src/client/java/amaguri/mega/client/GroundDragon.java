package amaguri.mega.client;

import java.util.List;
import net.minecraft.client.model.geom.ModelPart;
import org.joml.Quaternionf;
import org.joml.Vector3f;

/**
 * ドラゴンの体を起こし、後ろ脚で立つ姿勢にする。元のモデルの部位の位置と角度だけを変える。
 * 角度はゲームのモデル空間（+Y下・-Z前）の度。脚・胴・首・尾の X 回転は、地面から見た向きで決めて親の分を引く。
 */
public final class GroundDragon {
	private static final float D = (float) (Math.PI / 180), SCALE = .82f, BODY = -60;
	/** 撮影用：歩きの位相（NaN なら立ち止まり）。 */
	public static volatile float testWalk = Float.NaN;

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

	public static void pose(ModelPart root, float t) {
		float walk = Float.isNaN(testWalk) ? 0 : 1, phase = Float.isNaN(testWalk) ? 0 : testWalk;
		float breath = (float) Math.sin(t * 1.4f);
		root.setPos(0, 24 * (1 - SCALE), 0);
		root.setRotation(0, 0, 0);
		root.xScale = root.yScale = root.zScale = SCALE;

		// 脚：太もも・すね・足の向きを決め、深い方の足が地面(y=24)に着く高さに腰を置く
		float[] drop = new float[2];
		for (int i = 0; i < 2; i++) {
			String s = i == 0 ? "left" : "right";
			float a = phase + (i == 0 ? 0 : (float) Math.PI), swing = (float) Math.sin(a) * walk, lift = Math.max(0, (float) Math.cos(a)) * walk;
			float thigh = -38 - swing * 26 - lift * 10, shin = 36 - swing * 14 + lift * 34, foot = lift * 24;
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
		body.zScale = .86f;

		// 腕：体の前で構える
		for (int i = 0; i < 2; i++) {
			String s = i == 0 ? "left" : "right";
			float a = phase + (i == 0 ? (float) Math.PI : 0), swing = (float) Math.sin(a) * walk;
			float upper = -8 - swing * 16 + breath, lower = -78 - swing * 10 + breath * 2;
			ModelPart u = part(root, s + "_front_leg");
			rot(u, upper - BODY);
			u.zRot = (i == 0 ? -1 : 1) * 12 * D;
			rot(part(root, s + "_front_leg_tip"), lower - upper);
			rot(part(root, s + "_front_foot"), 20 - lower);
		}

		// 首：胸の上から立ち上がり、前へ弧を描く
		float y = body.y + ry(BODY, 9, -12), z = body.z + rz(BODY, 9, -12);
		float[] neck = {-74, -72, -60, -40, -20};
		float yaw = (float) Math.sin(t * .6f) * 5;
		float x = 0, turn = 0;
		for (int i = 0; i < 5; i++) {
			float a = neck[i] + breath * .8f;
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
		ModelPart head = rot(part(root, "head"), 8 + breath);
		head.yRot = turn * D;
		head.setPos(x, y - 1, z - 5);
		rot(part(root, "jaw"), 9 + breath * 3);

		// 尾：腰から下りて、地面を這う
		y = body.y + ry(BODY, 12, 42 * body.zScale);
		z = body.z + rz(BODY, 12, 42 * body.zScale);
		x = 0;
		float side = 0;
		for (int i = 0; i < 12; i++) {
			float want = Math.max(58 - i * 11, i > 8 ? -8 : 0);
			float room = 17 - y;
			float a = Math.min(want, (float) (Math.asin(Math.max(-.3, Math.min(1, room / 10))) / D));
			side += (float) Math.sin(t * .9f - i * .45f) * 3.4f;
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
			Vector3f e = new Quaternionf(back).rotateZ(-s * (46 + breath * 3) * D).rotateX(-62 * D).getEulerAnglesZYX(new Vector3f());
			ModelPart w = part(root, n + "_wing"), w2 = part(root, n + "_wing_tip");
			w.setRotation(e.x, e.y, e.z);
			w2.setRotation(0, -s * 34 * D, s * (8 + breath * 2) * D);
		}
	}
}
