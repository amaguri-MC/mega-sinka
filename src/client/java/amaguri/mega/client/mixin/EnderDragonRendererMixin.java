package amaguri.mega.client.mixin;

import amaguri.mega.client.DragonHook;
import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.EnderDragonRenderer;
import net.minecraft.client.renderer.entity.state.EnderDragonRenderState;
import net.minecraft.client.renderer.state.level.CameraRenderState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;

@Mixin(EnderDragonRenderer.class)
public abstract class EnderDragonRendererMixin {
	@ModifyVariable(
		method = "submit(Lnet/minecraft/client/renderer/entity/state/EnderDragonRenderState;Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/SubmitNodeCollector;Lnet/minecraft/client/renderer/state/level/CameraRenderState;)V",
		at = @At("HEAD"), argsOnly = true)
	private SubmitNodeCollector mega3c$armor(SubmitNodeCollector real, EnderDragonRenderState state, PoseStack pose,
			SubmitNodeCollector same, CameraRenderState camera) {
		return DragonHook.wrap(real, state);
	}
}
