package amaguri.mega.client;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.resources.Identifier;
import org.joml.Quaternionf;

/** 1体ぶんのメガ進化データ。元の体の部位ごとの拡大率と、部位に取り付ける自作の飾り（tools/bake.js が書き出す）。 */
public final class MegaModel {
	private static final float RAD = (float) (Math.PI / 180);
	private static final int FULL_BRIGHT = 0xF000F0;
	private static final float[] NO_QUADS = {};

	/** 部位の変更: ずらし p、角度 r（度）、倍率 s。 */
	public record Tweak(String part, float px, float py, float pz, float rx, float ry, float rz, float sx, float sy, float sz) {}

	private record Anim(int axis, boolean spin, float amp, float speed, float phase) {}

	private static final class Bone {
		int parent;
		String part;
		final float[] pose = new float[6];
		/** ドラゴンの地上形態のときだけ足す角度。 */
		float ground;
		/** 1=竜の殻がはがれたら消える、2=はがれた後だけ出る、3=肌の色を掛ける。 */
		int tag;
		final List<Anim> anims = new ArrayList<>();
		/** 面ごとに 種類1（0=ふつう 1=発光 2=影なし）+ 法線3 + 頂点4×(xyzuv) = 24 */
		float[] quads;
		final List<Bone> children = new ArrayList<>();
	}

	public final String id;
	public final Identifier texture;
	public final List<String> entities;
	public final List<String> models;
	public final float rootScale;
	public final float lift;
	public final String legPart;
	public final float legLength;
	public final List<Tweak> tweaks = new ArrayList<>();
	private final List<Bone> attached = new ArrayList<>();

	private MegaModel(String id, DataInputStream in) throws IOException {
		this.id = id;
		this.texture = Identifier.fromNamespaceAndPath("mega3c", "textures/mega/" + id + ".png");
		if (in.readInt() != 0x4d454741) throw new IOException("形式が違う: " + id);
		entities = strings(in);
		models = strings(in);
		rootScale = in.readFloat();
		lift = in.readFloat();
		legPart = in.readUTF();
		legLength = in.readFloat();
		for (int n = in.readInt(); n > 0; n--) {
			String p = in.readUTF();
			float[] f = floats(in, 9);
			tweaks.add(new Tweak(p, f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8]));
		}
		List<Bone> bones = new ArrayList<>();
		for (int n = in.readInt(); n > 0; n--) {
			Bone b = new Bone();
			b.parent = in.readInt();
			b.part = in.readUTF();
			System.arraycopy(floats(in, 6), 0, b.pose, 0, 6);
			b.ground = in.readFloat();
			b.tag = in.readByte();
			for (int a = in.readInt(); a > 0; a--) {
				b.anims.add(new Anim(in.readByte(), in.readByte() != 0, in.readFloat(), in.readFloat(), in.readFloat()));
			}
			int q = in.readInt();
			b.quads = new float[q * 24];
			for (int i = 0; i < q; i++) {
				b.quads[i * 24] = in.readByte();
				for (int k = 1; k < 24; k++) b.quads[i * 24 + k] = in.readFloat();
			}
			bones.add(b);
			if (b.parent < 0) attached.add(b);
			else bones.get(b.parent).children.add(b);
		}
	}

	static MegaModel load(String id) throws IOException {
		InputStream raw = MegaModel.class.getResourceAsStream("/mega/" + id + ".bin");
		if (raw == null) throw new IOException("データがない: " + id);
		try (DataInputStream in = new DataInputStream(new BufferedInputStream(raw))) {
			return new MegaModel(id, in);
		}
	}

	private static List<String> strings(DataInputStream in) throws IOException {
		List<String> l = new ArrayList<>();
		for (int n = in.readInt(); n > 0; n--) l.add(in.readUTF());
		return l;
	}

	private static float[] floats(DataInputStream in, int n) throws IOException {
		float[] f = new float[n];
		for (int i = 0; i < n; i++) f[i] = in.readFloat();
		return f;
	}

	/** 姿勢を決めた後の root から、各部位に付いた飾りを描く。 */
	/** tint は影なしの面（ヒツジの毛など）に掛ける色。-1 ならそのまま。 */
	public void render(ModelPart root, PoseStack.Pose base, VertexConsumer out, float ageTicks, int light, int overlay, float grow, MegaPose act, int tint) {
		PoseStack ps = new PoseStack();
		ps.last().pose().set(base.pose());
		ps.last().normal().set(base.normal());
		float time = ageTicks / 20f;
		for (Bone b : attached) {
			List<ModelPart> chain = MegaModels.chain(root, b.part);
			if (chain == null) continue;
			ps.pushPose();
			boolean shown = true;
			for (ModelPart p : chain) {
				p.translateAndRotate(ps);
				shown &= p.visible;
			}
			if (shown) {
				// ゲームのモデル空間（+Y下・-Z前）から飾りの空間（+Y上・+Z前）へ
				ps.mulPose(new Quaternionf().rotationX((float) Math.PI));
				if (grow < 1) ps.scale(grow, grow, grow);
				draw(b, ps, out, time, light, overlay, act, tint);
			}
			ps.popPose();
		}
	}

	private static void draw(Bone b, PoseStack ps, VertexConsumer out, float t, int light, int overlay, MegaPose act, int tint) {
		ps.pushPose();
		float x = b.pose[0], y = b.pose[1], z = b.pose[2], rx = b.pose[3], ry = b.pose[4], rz = b.pose[5], sy = 1;
		if (act.ground()) rx += b.ground;
		float size = 1;
		for (Anim a : b.anims) {
			float v = a.spin ? (a.amp * t) % 360f : a.amp * (float) Math.sin(t * a.speed + a.phase);
			switch (a.axis) {
				case 0 -> rx += v;
				case 1 -> ry += v;
				case 2 -> rz += v;
				case 3 -> y += v;
				case 4 -> sy += v;
				case 5 -> rx += a.amp * act.squeeze();
				case 6 -> ry += a.amp * act.squeeze();
				case 7 -> rz += a.amp * act.squeeze();
				case 8 -> z += a.amp * act.squeeze();
				case 10 -> z += a.amp * act.punch(0);
				case 11 -> z += a.amp * act.punch(1);
				case 12 -> size = act.fist(0);
				case 13 -> size = act.fist(1);
				default -> size = act.loaded();
			}
		}
		ps.translate(x / 16f, y / 16f, z / 16f);
		if (rx != 0 || ry != 0 || rz != 0) ps.mulPose(new Quaternionf().rotationZYX(rz * RAD, ry * RAD, rx * RAD));
		if (sy != 1) ps.scale(1, sy, 1);
		if (size <= .01f) {
			ps.popPose();
			return;
		}
		if (size != 1) ps.scale(size, size, size);
		PoseStack.Pose pose = ps.last();
		boolean skip = (b.tag == 1 || b.tag == 4) && act.shed() || b.tag == 2 && !act.shed();
		float[] q = skip ? NO_QUADS : b.quads;
		for (int i = 0; i < q.length; i += 24) {
			int l = q[i] == 1 ? FULL_BRIGHT : light;
			for (int k = i + 4; k < i + 24; k += 5) {
				VertexConsumer v = out.addVertex(pose, q[k] / 16f, q[k + 1] / 16f, q[k + 2] / 16f)
					.setColor(b.tag != 5 && (q[i] == 2 || b.tag >= 3) ? tint : -1).setUv(q[k + 3], q[k + 4]).setOverlay(overlay).setLight(l);
				// 光る面(1)と影なしの面(2)は向きで暗くならないように、いつも真上を向いた面として塗る
				if (q[i] > 0) v.setNormal(0, 1, 0);
				else v.setNormal(pose, q[i + 1], q[i + 2], q[i + 3]);
			}
		}
		for (Bone c : b.children) draw(c, ps, out, t, light, overlay, act, tint);
		ps.popPose();
	}
}
