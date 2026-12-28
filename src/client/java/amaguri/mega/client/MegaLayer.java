package amaguri.mega.client;

import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.entity.layers.RenderLayer;
import net.minecraft.client.renderer.entity.state.AxolotlRenderState;
import net.minecraft.client.renderer.entity.state.CamelRenderState;
import net.minecraft.client.renderer.entity.state.CatRenderState;
import net.minecraft.client.renderer.entity.state.CopperGolemRenderState;
import net.minecraft.client.renderer.entity.state.EntityRenderState;
import net.minecraft.client.renderer.entity.state.FoxRenderState;
import net.minecraft.client.renderer.entity.state.FrogRenderState;
import net.minecraft.client.renderer.entity.state.EquineRenderState;
import net.minecraft.client.renderer.entity.state.HappyGhastRenderState;
import net.minecraft.client.renderer.entity.state.IllagerRenderState;
import net.minecraft.client.renderer.entity.state.LivingEntityRenderState;
import net.minecraft.client.renderer.entity.state.LlamaRenderState;
import net.minecraft.client.renderer.entity.state.MushroomCowRenderState;
import net.minecraft.client.renderer.entity.state.NautilusRenderState;
import net.minecraft.client.renderer.entity.state.PigRenderState;
import net.minecraft.client.renderer.entity.state.RabbitRenderState;
import net.minecraft.client.renderer.entity.state.SheepRenderState;
import net.minecraft.client.renderer.entity.state.ShulkerRenderState;
import net.minecraft.client.renderer.entity.state.StriderRenderState;
import net.minecraft.client.renderer.entity.state.TropicalFishRenderState;
import net.minecraft.client.renderer.rendertype.RenderTypes;
import net.minecraft.world.entity.animal.fox.Fox;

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
		boolean sheared = state instanceof SheepRenderState s && s.isSheared || state instanceof EquineRenderState h && !h.saddle.isEmpty()
			|| state instanceof CamelRenderState c && !c.saddle.isEmpty() || state instanceof StriderRenderState t && !t.saddle.isEmpty()
			|| state instanceof LlamaRenderState l && (l.hasChest || !l.bodyItem.isEmpty())
			|| state instanceof HappyGhastRenderState g && !g.bodyItem.isEmpty()
			|| state instanceof NautilusRenderState n && !(n.saddle.isEmpty() && n.bodyArmorItem.isEmpty())
			|| state instanceof IllagerRenderState i && i.isAggressive;
		// 刈ったヒツジは毛の飾りが、鞍を付けたウマは背中の炎、ラクダは高い砂丘、ストライダーは頭頂の炎、じゅうたんや箱を付けたラマは背中の雲、ハーネスを付けたハッピーガストは頭の上の雲が消える。オウムガイは、鞍か鎧を付けると渦巻きが低くなる。ヴィンディケーターは襲う時に、斧が背中から手に移る（竜の殻と同じ仕組み）
		MegaPose act = sheared ? MegaPose.SHORN : MegaModels.pose(state);
		int tint = state instanceof SheepRenderState s ? s.getWoolColor() | 0xFF000000 : state instanceof PigRenderState p ? pigSkin(p)
			: state instanceof CatRenderState c ? catFur(c)
			: state instanceof FoxRenderState f ? f.variant == Fox.Variant.SNOW ? 0xFFE6ECF0 : 0xFFE5822E
			: state instanceof RabbitRenderState r ? rabbitFur(r)
			: state instanceof AxolotlRenderState a ? gills(a)
			: state instanceof FrogRenderState g ? frogSkin(g)
			: state instanceof MushroomCowRenderState m ? m.variant != null && m.variant.name().equals("BROWN") ? 0xFFB08A62 : 0xFFD8262A
			: state instanceof LlamaRenderState l ? wool(l)
			: state instanceof CopperGolemRenderState c ? copper(c)
			: state instanceof TropicalFishRenderState f ? fins(f)
			// 染めていないシュルカーは、元の殻と同じ薄紫
			: state instanceof ShulkerRenderState k ? k.color == null ? 0xFFA77BA7 : k.color.getTextureDiffuseColor() | 0xFF000000 : -1;
		collector.submitCustomGeometry(pose, RenderTypes.entityCutoutCull(mega.texture), (p, out) -> {
			// 描画は後でまとめて行われ、モデルは同じ種類のmobで使い回されるので、描く直前に姿勢を決め直す
			model.setupAnim(state);
			mega.render(model.root(), p, out, state.ageInTicks, light, overlay, grow, act, tint);
		});
	}

	/** ネコの毛色。模様の種類ごとに、尾とえり毛の色を合わせる。 */
	private static int catFur(CatRenderState s) {
		String path = s.texture == null ? "" : s.texture.getPath();
		return path.contains("black") ? 0xFF34303C : path.contains("shorthair") ? 0xFF9AA0A6 : path.contains("red") ? 0xFFEFA046 : path.contains("siamese") ? 0xFFE6DAC4
			: path.contains("tabby") ? 0xFFA08462 : path.contains("jellie") ? 0xFFB4B4B0 : path.contains("persian") ? 0xFFF2D9B4 : path.contains("calico") ? 0xFFEDE6DC : 0xFFF4F2F0;
	}

	private static int rabbitFur(RabbitRenderState s) {
		return switch (s.variant == null ? "" : s.variant.getSerializedName()) {
			case "brown" -> 0xFFA07E5C;
			case "black" -> 0xFF3A3434;
			case "gold" -> 0xFFEAC67E;
			case "salt" -> 0xFFB0A294;
			default -> 0xFFF6F3EE;
		};
	}

	/** ウーパールーパーのエラの色。 */
	private static int gills(AxolotlRenderState s) {
		return switch (s.variant == null ? "" : s.variant.name()) {
			case "WILD" -> 0xFFA85A62;
			case "GOLD" -> 0xFFF6A62E;
			case "CYAN" -> 0xFFF49AC0;
			case "BLUE" -> 0xFFF0923A;
			default -> 0xFFEE62A4;
		};
	}

	private static int frogSkin(FrogRenderState s) {
		String path = s.texture == null ? "" : s.texture.getPath();
		return path.contains("cold") ? 0xFF7FB05A : path.contains("warm") ? 0xFFD8CFC0 : 0xFFE09048;
	}

	/** 熱帯魚のひれ。体の色に合わせ、体が白や灰色なら模様の色を使う。 */
	private static int fins(TropicalFishRenderState s) {
		int c = s.baseColor, r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255;
		return (Math.max(r, Math.max(g, b)) - Math.min(r, Math.min(g, b)) < 40 ? s.patternColor : c) | 0xFF000000;
	}

	/** 銅のさび具合。 */
	private static int copper(CopperGolemRenderState s) {
		return switch (s.weathering == null ? "" : s.weathering.name()) {
			case "EXPOSED" -> 0xFFB98A70;
			case "WEATHERED" -> 0xFF7FAE84;
			case "OXIDIZED" -> 0xFF5FB597;
			default -> 0xFFE38A62;
		};
	}

	private static int wool(LlamaRenderState s) {
		return switch (s.variant == null ? "" : s.variant.name()) {
			case "BROWN" -> 0xFFA87E5C;
			case "GRAY" -> 0xFFB4B2B4;
			case "CREAMY" -> 0xFFF6E6C4;
			default -> 0xFFFFFFFF;
		};
	}

	/** ブタは住む場所で肌の色が違うので、尻尾と鼻をそれに合わせる。 */
	private static int pigSkin(PigRenderState s) {
		String path = s.variant == null ? "" : s.variant.modelAndTexture().asset().id().getPath();
		return path.contains("warm") ? 0xFFCB6A24 : path.contains("cold") ? 0xFFE0BE8C : 0xFFF5A6A5;
	}
}
