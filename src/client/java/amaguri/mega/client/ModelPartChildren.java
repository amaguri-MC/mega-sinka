package amaguri.mega.client;

import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;

/** ModelPart の子の一覧を読むための窓口（mixin が実装する）。 */
public interface ModelPartChildren {
	Map<String, ModelPart> mega3c$children();
}
