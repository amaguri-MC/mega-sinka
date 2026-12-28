package amaguri.mega.client.mixin;

import amaguri.mega.client.MegaModels;
import net.minecraft.client.renderer.entity.PufferfishRenderer;
import net.minecraft.client.renderer.entity.state.PufferfishRenderState;
import net.minecraft.world.entity.animal.fish.Pufferfish;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** フグはふくらみ具合で3つの体を使い分ける。メガ形態の飾りは一番大きな体に合わせてあるので、見た目はいつも最大にする。 */
@Mixin(PufferfishRenderer.class)
public abstract class PufferfishRendererMixin {
	@Inject(method = "extractRenderState(Lnet/minecraft/world/entity/animal/fish/Pufferfish;Lnet/minecraft/client/renderer/entity/state/PufferfishRenderState;F)V", at = @At("TAIL"))
	private void mega3c$full(Pufferfish e, PufferfishRenderState state, float partial, CallbackInfo ci) {
		if (MegaModels.amount(state) > 0) state.puffState = Pufferfish.STATE_FULL;
	}
}
