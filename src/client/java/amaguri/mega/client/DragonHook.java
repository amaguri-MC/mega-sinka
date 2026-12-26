package amaguri.mega.client;

import com.mojang.blaze3d.vertex.PoseStack;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.state.EnderDragonRenderState;
import net.minecraft.client.renderer.texture.OverlayTexture;
import net.minecraft.resources.Identifier;

/** ドラゴンの描画には層の仕組みが無いので、本体が提出された瞬間の姿勢を借りて装甲も提出する。 */
public final class DragonHook {
	private DragonHook() {}

	public static SubmitNodeCollector wrap(SubmitNodeCollector real, EnderDragonRenderState state) {
		MegaModel mega = MegaModels.forEntity(Identifier.withDefaultNamespace("ender_dragon"));
		if (mega == null || MegaModels.amount(state) <= 0 || state.isInvisible || state.deathTime > 100) return real;
		boolean[] done = {false};
		return (SubmitNodeCollector) proxy(real, real, mega, state, done);
	}

	private static Object proxy(Object target, SubmitNodeCollector real, MegaModel mega, EnderDragonRenderState state, boolean[] done) {
		return Proxy.newProxyInstance(DragonHook.class.getClassLoader(), new Class<?>[] {SubmitNodeCollector.class}, (self, method, args) -> {
			if (!(target instanceof SubmitNodeCollector) && method.getDeclaringClass() == SubmitNodeCollector.class) {
				return self;
			}
			if (!done[0] && method.getName().equals("submitModel")) {
				done[0] = true;
				@SuppressWarnings("unchecked")
				EntityModel<EnderDragonRenderState> model = (EntityModel<EnderDragonRenderState>) args[0];
				int overlay = OverlayTexture.pack(0f, state.hasRedOverlay);
				MegaLayer.submit(mega, model, (PoseStack) args[2], real, state.lightCoords, state, overlay);
				if (state.deathTime <= 0) DragonBeam.submit(model, (PoseStack) args[2], real, state);
			}
			try {
				Object r = method.invoke(target, args);
				return method.getName().equals("order") && !done[0] ? proxy(r, real, mega, state, done) : r;
			} catch (InvocationTargetException e) {
				throw e.getCause();
			}
		});
	}
}
