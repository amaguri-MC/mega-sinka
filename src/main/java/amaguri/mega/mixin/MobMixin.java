package amaguri.mega.mixin;

import amaguri.mega.MegaMod;
import amaguri.mega.MegaSkill;
import amaguri.mega.Moves;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.Mob;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** 技を持つmob（ブレイズ・銅のゴーレム・ブリーズ）の技を動かす。 */
@Mixin(Mob.class)
public abstract class MobMixin implements MegaMod.Skilled {
	@Unique private MegaSkill mega3c$skill;

	@Inject(method = "tick", at = @At("TAIL"))
	private void mega3c$tick(CallbackInfo ci) {
		Mob m = (Mob) (Object) this;
		if (m.level() instanceof ServerLevel level && MegaSkill.of(m) != Moves.NONE) mega3c$skill().tick(level, m);
	}

	@Override
	public MegaSkill mega3c$skill() {
		if (mega3c$skill == null) mega3c$skill = new MegaSkill();
		return mega3c$skill;
	}
}
