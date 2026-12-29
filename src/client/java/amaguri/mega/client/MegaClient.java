package amaguri.mega.client;

import amaguri.mega.MegaBall;
import amaguri.mega.MegaTwister;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.rendering.v1.EntityRendererRegistry;
import net.fabricmc.fabric.api.client.rendering.v1.LivingEntityRenderLayerRegistrationCallback;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.entity.state.LivingEntityRenderState;
import net.minecraft.world.entity.EntityType;

public final class MegaClient implements ClientModInitializer {
	@Override
	@SuppressWarnings("unchecked")
	public void onInitializeClient() {
		MegaModels.load();
		EntityRendererRegistry.register(MegaBall.TYPE, MegaBallRenderer::new);
		EntityRendererRegistry.register(MegaTwister.TYPE, MegaTwisterRenderer::new);
		LivingEntityRenderLayerRegistrationCallback.EVENT.register((type, renderer, helper, context) -> {
			MegaModel m = MegaModels.forEntity(EntityType.getKey(type));
			if (m == null) return;
			helper.register(new MegaLayer(
				(RenderLayerParent<LivingEntityRenderState, EntityModel<LivingEntityRenderState>>) (RenderLayerParent<?, ?>) renderer, m));
		});
	}
}
