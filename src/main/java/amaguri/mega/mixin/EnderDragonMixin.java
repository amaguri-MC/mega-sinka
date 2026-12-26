package amaguri.mega.mixin;

import amaguri.mega.GroundDragonAi;
import amaguri.mega.GroundWalker;
import amaguri.mega.MegaMod;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;
import net.minecraft.world.entity.boss.enderdragon.EnderDragonPart;
import net.minecraft.world.phys.AABB;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.ModifyVariable;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** 地上形態のドラゴンは、元の飛び回る動きの代わりに GroundDragonAi で動く。 */
@Mixin(EnderDragon.class)
public abstract class EnderDragonMixin implements GroundDragonAi.Body, GroundWalker.Holder {
	@Shadow @Final public EnderDragonPart head;
	@Shadow @Final private EnderDragonPart[] subEntities;

	@Shadow private boolean checkWalls(ServerLevel level, AABB box) {
		throw new AssertionError();
	}

	@Unique private GroundDragonAi mega3c$ai;
	@Unique private GroundWalker mega3c$walker;

	@Inject(method = "aiStep", at = @At("HEAD"), cancellable = true)
	private void mega3c$ground(CallbackInfo ci) {
		EnderDragon d = (EnderDragon) (Object) this;
		if (d.isDeadOrDying()) return;
		if (d.level() instanceof ServerLevel level) {
			// 変身の演出中は、その場で止まる
			if (((AttachmentTarget) d).hasAttached(MegaMod.EVOLVING)) ci.cancel();
			else if (GroundDragonAi.isGround(d)) {
				mega3c$ai().tick(level);
				ci.cancel();
			}
		} else if (GroundDragonAi.isGround(d)) {
			mega3c$walker().tick(d);
			mega3c$ai().placeParts();
			ci.cancel();
		}
	}

	/** 立ち上がると頭に剣が届かないので、地上形態ではどこを叩いても頭と同じ痛さにする。 */
	@ModifyVariable(method = "hurt(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/world/entity/boss/enderdragon/EnderDragonPart;Lnet/minecraft/world/damagesource/DamageSource;F)Z",
		at = @At("HEAD"), argsOnly = true)
	private EnderDragonPart mega3c$anywhere(EnderDragonPart part, ServerLevel level, EnderDragonPart same, DamageSource source, float amount) {
		return GroundDragonAi.isGround((EnderDragon) (Object) this) ? head : part;
	}

	@Override
	public GroundDragonAi mega3c$ai() {
		if (mega3c$ai == null) mega3c$ai = new GroundDragonAi((EnderDragon) (Object) this);
		return mega3c$ai;
	}

	@Override
	public GroundWalker mega3c$walker() {
		if (mega3c$walker == null) mega3c$walker = new GroundWalker();
		return mega3c$walker;
	}

	@Override
	public void mega3c$parts(double[][] at) {
		EnderDragon d = (EnderDragon) (Object) this;
		for (int i = 0; i < subEntities.length && i < at.length; i++) {
			subEntities[i].setOldPosAndRot();
			subEntities[i].setPos(d.getX() + at[i][0], d.getY() + at[i][1], d.getZ() + at[i][2]);
		}
	}

	@Override
	public boolean mega3c$smash(ServerLevel level, AABB box) {
		return checkWalls(level, box);
	}
}
