package amaguri.mega.client;

import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.entity.layers.RenderLayer;
import net.minecraft.client.renderer.entity.state.EntityRenderState;
import net.minecraft.client.renderer.entity.state.LivingEntityRenderState;
import net.minecraft.client.renderer.entity.state.PigRenderState;
import net.minecraft.client.renderer.entity.state.SheepRenderState;
import net.minecraft.client.renderer.rendertype.RenderTypes;

/** 元のmobの上に飾りを重ねる層。 */
public final class MegaLayer extends RenderLayer<LivingEntityRenderState, EntityModel<LivingEntityRenderState>> {
	private final MegaModel mega;

	public MegaLayer(RenderLayerParent<LivingEntityRenderState, EntityModel<LivingEntityRenderState>> parent, MegaModel mega) {
		super(parent);
		this.mega = mega;
	}

	@Override
	public void submit(PoseStack pose, SubmitNodeCollector collector, int light, LivingEntityRenderState state, float yRot, float xRot) {
		if (state.isBaby || state.isInvisible) return;
		submit(mega, getParentModel(), pose, collector, light, state, LivingEntityRenderer.getOverlayCoords(state, 0));
	}

	static <S extends EntityRenderState> void submit(MegaModel mega, EntityModel<S> model, PoseStack pose, SubmitNodeCollector collector,
			int light, S state, int overlay) {
		float grow = MegaModels.amount(state);
		if (grow <= 0) return;
		boolean sheared = state instanceof SheepRenderState s && s.isSheared;
		// 刈ったヒツジは毛の飾りも消える（竜の殻と同じ仕組み）
		MegaPose act = sheared ? MegaPose.SHORN : MegaModels.pose(state);
		int tint = state instanceof SheepRenderState s ? s.getWoolColor() | 0xFF000000 : state instanceof PigRenderState p ? pigSkin(p) : -1;
		collector.submitCustomGeometry(pose, RenderTypes.entityCutoutCull(mega.texture), (p, out) -> {
			// 描画は後でまとめて行われ、モデルは同じ種類のmobで使い回されるので、描く直前に姿勢を決め直す
			model.setupAnim(state);
			mega.render(model.root(), p, out, state.ageInTicks, light, overlay, grow, act, tint);
		});
	}

	/** ブタは住む場所で肌の色が違うので、尻尾と鼻をそれに合わせる。 */
	private static int pigSkin(PigRenderState s) {
		String path = s.variant == null ? "" : s.variant.modelAndTexture().asset().id().getPath();
		return path.contains("warm") ? 0xFFCB6A24 : path.contains("cold") ? 0xFFE0BE8C : 0xFFF5A6A5;
	}
}
