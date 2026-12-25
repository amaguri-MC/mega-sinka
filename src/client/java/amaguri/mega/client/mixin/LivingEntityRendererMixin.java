package amaguri.mega.client.mixin;

import amaguri.mega.MegaMod;
import amaguri.mega.client.MegaModels;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.phys.AABB;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** 体からはみ出す飾りが画面の端で消えないように、描くかどうかの判定だけ広げる（当たり判定は変えない）。 */
@Mixin(LivingEntityRenderer.class)
public abstract class LivingEntityRendererMixin {
	@Inject(method = "getBoundingBoxForCulling(Lnet/minecraft/world/entity/LivingEntity;)Lnet/minecraft/world/phys/AABB;", at = @At("RETURN"), cancellable = true)
	private void mega3c$wider(LivingEntity e, CallbackInfoReturnable<AABB> cir) {
		if (MegaMod.isMega(e) && MegaModels.forEntity(EntityType.getKey(e.getType())) != null) cir.setReturnValue(cir.getReturnValue().inflate(1.5));
	}
}
