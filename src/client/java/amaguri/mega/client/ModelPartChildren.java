package amaguri.mega.client;

import java.util.List;
import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;

/** ModelPart の子の一覧を読むための窓口（mixin が実装する）。 */
public interface ModelPartChildren {
	Map<String, ModelPart> mega3c$children();

	/** 元の姿とメガ形態の初期姿勢を覚える。 */
	void mega3c$poses(PartPose base, PartPose mega);

	/** 初期姿勢を、元の姿(0)からメガ形態(1)までの間にする。 */
	void mega3c$blend(float amount);

	/** root だけが持つ、姿の変わる部位の一覧。無ければ null。 */
	List<ModelPart> mega3c$changing();

	void mega3c$changing(List<ModelPart> parts);

	/** 「部位名 → ここからの並び」の控え。モデルと一緒に捨てられるよう、モデル自身に持たせる。 */
	Map<String, List<ModelPart>> mega3c$chains();
}
