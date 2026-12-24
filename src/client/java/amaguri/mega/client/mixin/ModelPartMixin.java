package amaguri.mega.client.mixin;

import amaguri.mega.client.ModelPartChildren;
import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;

@Mixin(ModelPart.class)
public abstract class ModelPartMixin implements ModelPartChildren {
	@Shadow @Final private Map<String, ModelPart> children;

	@Override
	public Map<String, ModelPart> mega3c$children() {
		return children;
	}
}
