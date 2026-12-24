package amaguri.mega.client.mixin;

import amaguri.mega.client.MegaModels;
import net.minecraft.client.model.geom.EntityModelSet;
import net.minecraft.client.model.geom.ModelLayerLocation;
import net.minecraft.client.model.geom.ModelPart;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(EntityModelSet.class)
public abstract class EntityModelSetMixin {
	@Inject(method = "bakeLayer", at = @At("RETURN"))
	private void mega3c$tweak(ModelLayerLocation where, CallbackInfoReturnable<ModelPart> cir) {
		MegaModels.apply(where, cir.getReturnValue());
	}
}
