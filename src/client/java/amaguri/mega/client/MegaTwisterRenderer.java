package amaguri.mega.client;

import amaguri.mega.MegaTwister;
import com.mojang.blaze3d.vertex.PoseStack;
import java.util.List;
import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.state.EntityRenderState;
import net.minecraft.client.renderer.rendertype.RenderTypes;
import net.minecraft.client.renderer.state.level.CameraRenderState;
import net.minecraft.client.renderer.texture.OverlayTexture;
import org.joml.Quaternionf;

/** ブリーズの竜巻。足元から巻き上がるように育つ。 */
public final class MegaTwisterRenderer extends EntityRenderer<MegaTwister, EntityRenderState> {
	private final ModelPart root = new ModelPart(List.of(), Map.of());

	public MegaTwisterRenderer(EntityRendererProvider.Context context) {
		super(context);
		shadowRadius = .9f;
	}

	@Override
	public EntityRenderState createRenderState() {
		return new EntityRenderState();
	}

	@Override
	public void submit(EntityRenderState s, PoseStack pose, SubmitNodeCollector collector, CameraRenderState camera) {
		MegaModel m = MegaModels.byId("twister");
		float k = MegaPose.ramp(s.ageInTicks, -2, 9);
		pose.pushPose();
		pose.scale(k, k, k);
		// 飾りの描画は上下を返して始まるので、先に返しておく
		pose.mulPose(new Quaternionf().rotationX((float) Math.PI));
		collector.submitCustomGeometry(pose, RenderTypes.entityCutoutCull(m.texture), (p, out) ->
			m.render(root, p, out, s.ageInTicks, s.lightCoords, OverlayTexture.NO_OVERLAY, 1, MegaPose.NONE, -1));
		pose.popPose();
		super.submit(s, pose, collector, camera);
	}
}
