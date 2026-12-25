package amaguri.mega.client.mixin;

import amaguri.mega.client.MegaModels;
import net.minecraft.client.model.Model;
import net.minecraft.client.model.geom.ModelPart;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** どのモデルも最初にここで初期姿勢へ戻る。その直前に、描く相手の姿（元かメガ形態か）を選ぶ。 */
@Mixin(Model.class)
public abstract class ModelMixin {
	@Shadow @Final protected ModelPart root;

	@Inject(method = "setupAnim(Ljava/lang/Object;)V", at = @At("HEAD"))
	private void mega3c$choose(Object state, CallbackInfo ci) {
		MegaModels.choose(root, state);
	}
}
