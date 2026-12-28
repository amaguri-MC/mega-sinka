package amaguri.mega.client;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import net.fabricmc.fabric.api.client.rendering.v1.FabricRenderState;
import net.fabricmc.fabric.api.client.rendering.v1.RenderStateDataKey;
import net.minecraft.client.model.geom.ModelLayerLocation;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.resources.Identifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** メガ進化データの一覧と、元のモデルへの適用。元の形や画像は持たず、ゲームが読み込んだモデルをその場で変形する。 */
public final class MegaModels {
	public static final Logger LOG = LoggerFactory.getLogger("mega3c");
	private static final Map<String, MegaModel> BY_ENTITY = new HashMap<>();
	private static final Map<String, MegaModel> BY_MODEL = new HashMap<>();
	private static final List<MegaModel> ALL = new ArrayList<>();
	/** 描くmobのメガシンカの進み具合（0=元の姿、1=メガ形態）。 */
	public static final RenderStateDataKey<Float> AMOUNT = RenderStateDataKey.create(() -> "mega3c:amount");
	/** 技・歩き・首の向きなど、描く瞬間の動き。 */
	public static final RenderStateDataKey<MegaPose> POSE = RenderStateDataKey.create(() -> "mega3c:pose");

	/** モデルの根元が一段深い種類。ヴェックスも同じ作りだが、変形なしの見た目で確定しているので入れない。 */
	private static final java.util.Set<String> INNER_ROOT = java.util.Set.of("frog", "allay", "creaking", "nautilus", "nautilus_armor", "zombie_nautilus", "zombie_nautilus_coral");

	private MegaModels() {}

	public static void load() {
		try (BufferedReader r = new BufferedReader(new InputStreamReader(
				MegaModels.class.getResourceAsStream("/mega/index.txt"), StandardCharsets.UTF_8))) {
			for (String id; (id = r.readLine()) != null; ) {
				if (id.isBlank()) continue;
				MegaModel m = MegaModel.load(id.trim());
				ALL.add(m);
				for (String e : m.entities) BY_ENTITY.put(e, m);
				for (String e : m.models) BY_MODEL.put(e, m);
			}
		} catch (IOException e) {
			throw new IllegalStateException("メガ進化データを読めない", e);
		}
		LOG.info("飾りのデータ {} 個を読み込んだ", ALL.size());
	}

	public static List<MegaModel> all() {
		return ALL;
	}

	public static MegaModel forEntity(Identifier id) {
		return id.getNamespace().equals("minecraft") ? BY_ENTITY.get(id.getPath()) : null;
	}

	/** 読み込まれたばかりのモデルに、元の姿とメガ形態の2つの初期姿勢を覚えさせる。初期姿勢なので、歩きなどの動きはそのまま乗る。 */
	public static void apply(ModelLayerLocation where, ModelPart root) {
		if (!where.model().getNamespace().equals("minecraft")) return;
		MegaModel m = BY_MODEL.get(where.model().getPath());
		if (m == null) return;
		// カエルとアレイは、一段内側の "root" を根元として動く。どちらを根元にする種類でも効くように、外側にも控えておく
		ModelPart outer = root;
		if (INNER_ROOT.contains(where.model().getPath()) && ((ModelPartChildren) (Object) root).mega3c$children().get("root") instanceof ModelPart inner) root = inner;
		List<ModelPart> changing = new ArrayList<>();
		Map<ModelPart, PartPose> mega = new HashMap<>();
		boolean main = where.layer().equals("main") && !where.model().getPath().endsWith("_armor");
		for (MegaModel.Tweak t : m.tweaks) {
			// "main:部位" は本体のモデルだけに効く（スライムの外側の体は、中身と同じ名前の部位を持つため）
			boolean only = t.part().startsWith("main:");
			if (only && !main) continue;
			List<ModelPart> c = find(root, only ? t.part().substring(5) : t.part());
			if (c == null) {
				if (main) LOG.warn("[{}] 部位がない: {}", where, t.part());
				continue;
			}
			ModelPart p = c.get(c.size() - 1);
			PartPose o = p.getInitialPose();
			float d = (float) (Math.PI / 180);
			mega.put(p, new PartPose(o.x() + t.px(), o.y() + t.py(), o.z() + t.pz(), o.xRot() + t.rx() * d, o.yRot() + t.ry() * d,
				o.zRot() + t.rz() * d, o.xScale() * t.sx(), o.yScale() * t.sy(), o.zScale() * t.sz()));
		}
		// 足の裏が地面（モデル空間の y=24）に着くように全体を上げ下げする。元から拡大されているモデル（ガストなど）は、その倍率も掛ける
		PartPose o = root.getInitialPose();
		float s = m.rootScale, foot = (24 - o.y()) / o.yScale();
		if (!m.legPart.isEmpty()) {
			List<ModelPart> c = find(root, m.legPart);
			if (c != null) {
				ModelPart leg = c.get(c.size() - 1);
				foot = m.legLength * mega.getOrDefault(leg, leg.getInitialPose()).yScale();
				for (int i = 1; i < c.size(); i++) foot += mega.getOrDefault(c.get(i), c.get(i).getInitialPose()).y();
			} else if (main) LOG.warn("[{}] 足がない: {}", where, m.legPart);
		}
		mega.put(root, new PartPose(o.x() * s, 24 - foot * s * o.yScale() - m.lift, o.z() * s, o.xRot(), o.yRot(), o.zRot(),
			o.xScale() * s, o.yScale() * s, o.zScale() * s));
		for (Map.Entry<ModelPart, PartPose> e : mega.entrySet()) {
			((ModelPartChildren) (Object) e.getKey()).mega3c$poses(e.getKey().getInitialPose(), e.getValue());
			changing.add(e.getKey());
		}
		((ModelPartChildren) (Object) root).mega3c$changing(changing);
		if (outer != root) ((ModelPartChildren) (Object) outer).mega3c$changing(changing);
	}

	/** 同じモデルを普通のmobとメガ形態で使い回すので、姿勢を決める直前に描く相手に合わせる。 */
	public static void choose(ModelPart root, Object state) {
		List<ModelPart> parts = ((ModelPartChildren) (Object) root).mega3c$changing();
		if (parts == null) return;
		float t = amount(state);
		for (ModelPart p : parts) ((ModelPartChildren) (Object) p).mega3c$blend(t);
	}

	public static float amount(Object state) {
		return state instanceof FabricRenderState s ? s.getDataOrDefault(AMOUNT, 0f) : 0f;
	}

	public static MegaPose pose(Object state) {
		return state instanceof FabricRenderState s ? s.getDataOrDefault(POSE, MegaPose.NONE) : MegaPose.NONE;
	}

	public static MegaModel byId(String id) {
		for (MegaModel m : ALL) if (m.id.equals(id)) return m;
		throw new IllegalStateException("メガ進化データがない: " + id);
	}

	/** 名前で部位を探し、root からその部位までの並びを返す。"root" は root 自身。無ければ null。 */
	public static List<ModelPart> chain(ModelPart root, String name) {
		List<ModelPart> l = ((ModelPartChildren) (Object) root).mega3c$chains().computeIfAbsent(name, n -> {
			List<ModelPart> c = find(root, n);
			if (c == null) LOG.warn("飾りの取り付け先がない: {}", n);
			return c == null ? List.of() : c;
		});
		return l.isEmpty() ? null : l;
	}

	private static List<ModelPart> find(ModelPart root, String name) {
		List<ModelPart> out = new ArrayList<>();
		out.add(root);
		if (name.equals("root")) return out;
		return walk(root, name, out) ? out : null;
	}

	private static boolean walk(ModelPart p, String name, List<ModelPart> out) {
		for (Map.Entry<String, ModelPart> e : ((ModelPartChildren) (Object) p).mega3c$children().entrySet()) {
			out.add(e.getValue());
			if (e.getKey().equals(name) || walk(e.getValue(), name, out)) return true;
			out.remove(out.size() - 1);
		}
		return false;
	}
}
