package amaguri.mega.mixin;

import amaguri.mega.MegaMod;
import net.minecraft.world.entity.animal.bee.Bee;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** メガ形態は女王蜂なので、刺しても針を失わず、自滅もしない。 */
@Mixin(Bee.class)
public abstract class BeeMixin implements MegaMod.Stinger {
	@Shadow private int timeSinceSting;

	@Shadow private void setHasStung(boolean stung) {}

	@Inject(method = "setHasStung", at = @At("HEAD"), cancellable = true)
	private void mega3c$keep(boolean stung, CallbackInfo ci) {
		if (stung && MegaMod.isMega((Bee) (Object) this)) ci.cancel();
	}

	@Override
	public void mega3c$regrow() {
		setHasStung(false);
		timeSinceSting = 0;
	}
}
