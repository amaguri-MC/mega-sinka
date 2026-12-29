package amaguri.mega.mixin;

import amaguri.mega.MegaMod;
import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.LightningBolt;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** 銅のゴーレムの稲妻は、銅のサビを落とさず、避雷針も動かさない。落ちた所のブロックとして、世界の外の何もない所を返す。 */
@Mixin(LightningBolt.class)
public abstract class LightningBoltMixin implements MegaMod.Harmless {
	@Unique private boolean mega3c$harmless;

	@Override
	public void mega3c$harmless() {
		mega3c$harmless = true;
	}

	@Inject(method = "getStrikePosition", at = @At("RETURN"), cancellable = true)
	private void mega3c$nowhere(CallbackInfoReturnable<BlockPos> cir) {
		if (mega3c$harmless) cir.setReturnValue(cir.getReturnValue().atY(((LightningBolt) (Object) this).level().getMaxY() + 16));
	}
}
