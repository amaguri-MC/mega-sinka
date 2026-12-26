package amaguri.mega.mixin;

import amaguri.mega.MegaMod;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.boss.wither.WitherBoss;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** 変身の演出中は、左右の頭も頭蓋骨を撃たない。 */
@Mixin(WitherBoss.class)
public abstract class WitherMixin {
	@Inject(method = "customServerAiStep", at = @At("HEAD"), cancellable = true)
	private void mega3c$wait(ServerLevel level, CallbackInfo ci) {
		if (((AttachmentTarget) this).hasAttached(MegaMod.EVOLVING)) ci.cancel();
	}
}
