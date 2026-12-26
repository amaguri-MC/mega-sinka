package amaguri.mega.client;

import amaguri.mega.Moves;
import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.state.EnderDragonRenderState;
import net.minecraft.client.renderer.rendertype.RenderTypes;

/** 口から出るビーム。頭の部位に付けるので、首の動きにそのまま付いてくる。 */
final class DragonBeam {
	private static final float LENGTH = 62;

	private DragonBeam() {}

	static void submit(EntityModel<EnderDragonRenderState> model, PoseStack pose, SubmitNodeCollector collector, EnderDragonRenderState state) {
		MegaPose act = MegaModels.pose(state);
		if (!act.ground() || act.move() != Moves.BEAM) return;
		float t = act.t() - Moves.BEAM_FROM, end = Moves.BEAM_TICKS;
		// 撃つ前は口もとに光の玉が膨らむ
		float charge = MegaPose.bump(act.t(), 4, Moves.BEAM_FROM, Moves.BEAM_FROM, Moves.BEAM_FROM + 3);
		float beam = MegaPose.bump(t, 0, 3, end - 5, end);
		if (charge <= 0 && beam <= 0) return;
		collector.submitCustomGeometry(pose, RenderTypes.lightning(), (p, out) -> {
			model.setupAnim(state);
			PoseStack ps = new PoseStack();
			ps.last().pose().set(p.pose());
			for (ModelPart q : MegaModels.chain(model.root(), "head")) q.translateAndRotate(ps);
			ps.translate(0, 2 / 16f, -17 / 16f);
			PoseStack.Pose m = ps.last();
			float w = (float) Math.sin(act.t() * 2.3) * .06f + 1;
			if (charge > 0) for (int i = 0; i < 3; i++) {
				float r = charge * w * (.2f + i * .17f);
				box(m, out, r, r, -r - .2f, r - .2f, i);
			}
			if (beam > 0) for (int i = 0; i < 3; i++) {
				float r = beam * w * (.16f + i * .16f);
				box(m, out, r, r * .7f, -LENGTH, 0, i);
				box(m, out, r * .7f, r, -LENGTH, 0, i);
			}
		});
	}

	/** 層 0 は白い芯、外ほど紫で薄い。 */
	private static void box(PoseStack.Pose m, VertexConsumer out, float x, float y, float z0, float z1, int layer) {
		float r = layer == 0 ? 1 : .75f, g = layer == 0 ? .85f : .2f, a = layer == 0 ? .95f : layer == 1 ? .45f : .25f;
		quad(m, out, r, g, a, -x, -y, z0, x, -y, z0, x, -y, z1, -x, -y, z1);
		quad(m, out, r, g, a, -x, y, z1, x, y, z1, x, y, z0, -x, y, z0);
		quad(m, out, r, g, a, -x, -y, z1, -x, y, z1, -x, y, z0, -x, -y, z0);
		quad(m, out, r, g, a, x, -y, z0, x, y, z0, x, y, z1, x, -y, z1);
		quad(m, out, r, g, a, -x, y, z0, x, y, z0, x, -y, z0, -x, -y, z0);
		quad(m, out, r, g, a, -x, -y, z1, x, -y, z1, x, y, z1, -x, y, z1);
	}

	private static void quad(PoseStack.Pose m, VertexConsumer out, float r, float g, float a, float... v) {
		for (int i = 0; i < 12; i += 3) out.addVertex(m, v[i], v[i + 1], v[i + 2]).setColor(r, g, 1f, a);
	}
}
