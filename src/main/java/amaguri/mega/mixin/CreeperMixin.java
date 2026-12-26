package amaguri.mega.mixin;

import amaguri.mega.CreeperCannon;
import amaguri.mega.MegaMod;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.monster.Creeper;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(Creeper.class)
public abstract class CreeperMixin implements MegaMod.Shooter {
	@Unique private CreeperCannon mega3c$cannon;

	@Inject(method = "tick", at = @At("TAIL"))
	private void mega3c$shoot(CallbackInfo ci) {
		Creeper c = (Creeper) (Object) this;
		if (c.level() instanceof ServerLevel level && c.isAlive() && MegaMod.isMega(c) && !((AttachmentTarget) c).hasAttached(MegaMod.EVOLVING)) {
			mega3c$cannon().tick(level, c);
		}
	}

	@Override
	public CreeperCannon mega3c$cannon() {
		if (mega3c$cannon == null) mega3c$cannon = new CreeperCannon();
		return mega3c$cannon;
	}
}
