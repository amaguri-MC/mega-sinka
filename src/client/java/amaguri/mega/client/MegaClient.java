package amaguri.mega.client;

import net.fabricmc.api.ClientModInitializer;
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
		LivingEntityRenderLayerRegistrationCallback.EVENT.register((type, renderer, helper, context) -> {
			MegaModel m = MegaModels.forEntity(EntityType.getKey(type));
			if (m == null) return;
			helper.register(new MegaLayer(
				(RenderLayerParent<LivingEntityRenderState, EntityModel<LivingEntityRenderState>>) (RenderLayerParent<?, ?>) renderer, m));
		});
	}
}
