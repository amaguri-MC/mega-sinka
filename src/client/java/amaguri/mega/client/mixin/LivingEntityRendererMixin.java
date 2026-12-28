package amaguri.mega.client.mixin;

import amaguri.mega.MegaMod;
import amaguri.mega.client.MegaModels;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.EntityType;
import net.minecraft.client.renderer.entity.state.LivingEntityRenderState;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.animal.fish.AbstractFish;
import net.minecraft.world.phys.AABB;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** 体からはみ出す飾りが画面の端で消えないように、描くかどうかの判定だけ広げる（当たり判定は変えない）。 */
@Mixin(LivingEntityRenderer.class)
public abstract class LivingEntityRendererMixin {
	@Inject(method = "getBoundingBoxForCulling(Lnet/minecraft/world/entity/LivingEntity;)Lnet/minecraft/world/phys/AABB;", at = @At("RETURN"), cancellable = true)
	private void mega3c$wider(LivingEntity e, CallbackInfoReturnable<AABB> cir) {
		if (MegaMod.isMega(e) && MegaModels.forEntity(EntityType.getKey(e.getType())) != null) cir.setReturnValue(cir.getReturnValue().inflate(1.5 + e.getBbWidth()));
	}

	/** メガ形態の魚は、陸に上がっても横倒しにならず、泳ぐ姿のままにする（大きなひれが地面にめり込まないように）。 */
	@Inject(method = "extractRenderState(Lnet/minecraft/world/entity/LivingEntity;Lnet/minecraft/client/renderer/entity/state/LivingEntityRenderState;F)V", at = @At("TAIL"))
	private void mega3c$upright(LivingEntity e, LivingEntityRenderState state, float partial, CallbackInfo ci) {
		if (e instanceof AbstractFish && MegaModels.amount(state) > 0) state.isInWater = true;
	}
}
