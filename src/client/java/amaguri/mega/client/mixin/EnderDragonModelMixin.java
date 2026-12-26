package amaguri.mega.client.mixin;

import amaguri.mega.client.GroundDragon;
import amaguri.mega.client.MegaModels;
import amaguri.mega.client.MegaPose;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.monster.dragon.EnderDragonModel;
import net.minecraft.client.renderer.entity.state.EnderDragonRenderState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(EnderDragonModel.class)
public abstract class EnderDragonModelMixin {
	@Inject(method = "setupAnim(Lnet/minecraft/client/renderer/entity/state/EnderDragonRenderState;)V", at = @At("TAIL"))
	private void mega3c$stand(EnderDragonRenderState state, CallbackInfo ci) {
		MegaPose act = MegaModels.pose(state);
		if (act.ground()) GroundDragon.pose(((EntityModel<?>) (Object) this).root(), state.ageInTicks / 20f, act);
	}
}
