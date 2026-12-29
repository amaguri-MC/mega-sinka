package amaguri.mega.client;

import amaguri.mega.MegaBall;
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
import net.minecraft.world.phys.Vec3;
import org.joml.Quaternionf;

/** 火薬玉と光弾。進む向きへ転がる。 */
public final class MegaBallRenderer extends EntityRenderer<MegaBall, MegaBallRenderer.State> {
	public static final class State extends EntityRenderState {
		int kind;
		float dir, tilt;
	}

	private final ModelPart root = new ModelPart(List.of(), Map.of());

	public MegaBallRenderer(EntityRendererProvider.Context context) {
		super(context);
		shadowRadius = .3f;
	}

	@Override
	public State createRenderState() {
		return new State();
	}

	@Override
	public void extractRenderState(MegaBall e, State s, float partial) {
		super.extractRenderState(e, s, partial);
		s.kind = e.kind();
		Vec3 v = new Vec3(e.getX() - e.xo, 0, e.getZ() - e.zo);
		if (v.lengthSqr() > 1e-5) {
			s.dir = (float) Math.atan2(v.x, v.z);
			s.tilt = (float) Math.atan2(e.getY() - e.yo, v.length());
		}
	}

	@Override
	public void submit(State s, PoseStack pose, SubmitNodeCollector collector, CameraRenderState camera) {
		MegaModel m = MegaModels.byId(s.kind == MegaBall.FIST ? "blaze_fist" : s.kind == MegaBall.ORB ? "dragon_orb" : "creeper_ball");
		pose.pushPose();
		pose.translate(0, .3f, 0);
		// 拳は転がらずに、進む向きへまっすぐ突き出す（飾りの描画は上下を返して始まるので、先に返しておく）
		if (s.kind == MegaBall.FIST) pose.mulPose(new Quaternionf().rotationY(s.dir).rotateX(-s.tilt).rotateX((float) Math.PI));
		else pose.mulPose(new Quaternionf().rotationY(s.dir).rotateX(s.ageInTicks * (s.kind == MegaBall.ORB ? .5f : .9f)));
		collector.submitCustomGeometry(pose, RenderTypes.entityCutoutCull(m.texture), (p, out) ->
			m.render(root, p, out, s.ageInTicks, s.lightCoords, OverlayTexture.NO_OVERLAY, 1, MegaPose.NONE, -1));
		pose.popPose();
		super.submit(s, pose, collector, camera);
	}
}
