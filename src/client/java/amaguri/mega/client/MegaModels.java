package amaguri.mega.client;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;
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
	/** root ごとの「部位名 → root からの並び」。描画スレッドだけが使う。 */
	private static final Map<ModelPart, Map<String, List<ModelPart>>> CHAINS = new WeakHashMap<>();
	/** false にしてリソースを読み直すと元の姿に戻る（見比べ用）。 */
	public static volatile boolean enabled = true;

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
		LOG.info("メガ進化 {} 体を読み込んだ", ALL.size());
	}

	public static List<MegaModel> all() {
		return ALL;
	}

	public static MegaModel forEntity(Identifier id) {
		return enabled && id.getNamespace().equals("minecraft") ? BY_ENTITY.get(id.getPath()) : null;
	}

	/** 読み込まれたばかりのモデルの初期姿勢を書き換える。初期姿勢なので、歩きなどの動きはそのまま乗る。 */
	public static void apply(ModelLayerLocation where, ModelPart root) {
		if (!enabled || !where.model().getNamespace().equals("minecraft")) return;
		MegaModel m = BY_MODEL.get(where.model().getPath());
		if (m == null) return;
		boolean main = where.layer().equals("main");
		for (MegaModel.Tweak t : m.tweaks) {
			List<ModelPart> c = find(root, t.part());
			if (c == null) {
				if (main) LOG.warn("[{}] 部位がない: {}", where, t.part());
				continue;
			}
			ModelPart p = c.get(c.size() - 1);
			PartPose o = p.getInitialPose();
			float d = (float) (Math.PI / 180);
			set(p, new PartPose(o.x() + t.px(), o.y() + t.py(), o.z() + t.pz(), o.xRot() + t.rx() * d, o.yRot() + t.ry() * d,
				o.zRot() + t.rz() * d, o.xScale() * t.sx(), o.yScale() * t.sy(), o.zScale() * t.sz()));
		}
		// 足の裏が地面（モデル空間の y=24）に着くように全体を上げ下げする
		float foot = 24;
		if (!m.legPart.isEmpty()) {
			List<ModelPart> c = find(root, m.legPart);
			if (c != null) {
				foot = m.legLength * c.get(c.size() - 1).getInitialPose().yScale();
				for (int i = 1; i < c.size(); i++) foot += c.get(i).getInitialPose().y();
			} else if (main) LOG.warn("[{}] 足がない: {}", where, m.legPart);
		}
		PartPose o = root.getInitialPose();
		float s = m.rootScale;
		set(root, new PartPose(o.x() * s, o.y() + 24 - foot * s - m.lift, o.z() * s, o.xRot(), o.yRot(), o.zRot(),
			o.xScale() * s, o.yScale() * s, o.zScale() * s));
	}

	private static void set(ModelPart p, PartPose pose) {
		p.setInitialPose(pose);
		p.resetPose();
	}

	/** 名前で部位を探し、root からその部位までの並びを返す。"root" は root 自身。無ければ null。 */
	public static List<ModelPart> chain(ModelPart root, String name) {
		return CHAINS.computeIfAbsent(root, r -> new HashMap<>()).computeIfAbsent(name, n -> {
			List<ModelPart> c = find(root, n);
			if (c == null) LOG.warn("飾りの取り付け先がない: {}", n);
			return c == null ? List.of() : c;
		}) instanceof List<ModelPart> l && !l.isEmpty() ? l : null;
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
