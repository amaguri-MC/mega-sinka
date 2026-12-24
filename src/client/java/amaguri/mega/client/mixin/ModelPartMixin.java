package amaguri.mega.client.mixin;

import amaguri.mega.client.ModelPartChildren;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;

@Mixin(ModelPart.class)
public abstract class ModelPartMixin implements ModelPartChildren {
	@Shadow @Final private Map<String, ModelPart> children;
	@Unique private Map<String, List<ModelPart>> mega3c$chains;

	@Override
	public Map<String, ModelPart> mega3c$children() {
		return children;
	}

	@Override
	public Map<String, List<ModelPart>> mega3c$chains() {
		if (mega3c$chains == null) mega3c$chains = new HashMap<>();
		return mega3c$chains;
	}
}
