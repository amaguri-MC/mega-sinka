package amaguri.mega.client.mixin;

import amaguri.mega.GroundDragonAi;
import amaguri.mega.GroundWalker;
import amaguri.mega.MegaMod;
import amaguri.mega.Moves;
import amaguri.mega.client.MegaModels;
import amaguri.mega.client.MegaPose;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.fabricmc.fabric.api.client.rendering.v1.FabricRenderState;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.entity.state.EntityRenderState;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(EntityRenderer.class)
public abstract class EntityRendererMixin {
	/** 姿が膨らみきるまでの時間（tick）。 */
	private static final float GROW = 14;

	@Inject(method = "extractRenderState(Lnet/minecraft/world/entity/Entity;Lnet/minecraft/client/renderer/entity/state/EntityRenderState;F)V", at = @At("TAIL"))
	private void mega3c$extract(Entity e, EntityRenderState state, float partial, CallbackInfo ci) {
		Long since = ((AttachmentTarget) e).getAttached(MegaMod.MEGA);
		float t = 0;
		if (since != null) {
			float age = e.level().getGameTime() - since + partial;
			// 別のワールドから持ってきて時刻が大きく巻き戻っている時は、変身済みとして扱う
			t = age < -40 ? 1 : Math.min(1, Math.max(.02f, age / GROW));
			// 少し行き過ぎずに、勢いよく膨らんで止まる
			t = 1 - (1 - t) * (1 - t) * (1 - t);
		}
		FabricRenderState s = (FabricRenderState) state;
		s.setData(MegaModels.AMOUNT, t);
		s.setData(MegaModels.POSE, since == null ? MegaPose.NONE : mega3c$pose(e, partial));
	}

	@Unique
	private static MegaPose mega3c$pose(Entity e, float partial) {
		int id = Moves.id(e), param = Moves.param(e);
		float t = Moves.time(e) + partial;
		if (!(e instanceof EnderDragon d) || !GroundDragonAi.isGround(d)) return new MegaPose(id, t, 0, 0, false, false, 0, 8, param);
		GroundWalker w = ((GroundWalker.Holder) d).mega3c$walker();
		return new MegaPose(id, t, w.amount(partial), w.phase(partial), true, GroundDragonAi.isShed(d), w.yaw(partial), w.pitch(partial), param);
	}
}
