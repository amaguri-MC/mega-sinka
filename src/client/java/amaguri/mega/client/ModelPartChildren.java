package amaguri.mega.client;

import java.util.List;
import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;

/** ModelPart の子の一覧を読むための窓口（mixin が実装する）。 */
public interface ModelPartChildren {
	Map<String, ModelPart> mega3c$children();

	/** 「部位名 → ここからの並び」の控え。モデルと一緒に捨てられるよう、モデル自身に持たせる。 */
	Map<String, List<ModelPart>> mega3c$chains();
}
