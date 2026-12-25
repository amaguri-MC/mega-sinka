package amaguri.mega.client.mixin;

import amaguri.mega.client.ModelPartChildren;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;

@Mixin(ModelPart.class)
public abstract class ModelPartMixin implements ModelPartChildren {
	@Shadow @Final private Map<String, ModelPart> children;
	@Unique private Map<String, List<ModelPart>> mega3c$chains;
	@Unique private PartPose mega3c$base;
	@Unique private PartPose mega3c$mega;
	@Unique private List<ModelPart> mega3c$changing;

	@Shadow public abstract void setInitialPose(PartPose pose);

	@Override
	public Map<String, ModelPart> mega3c$children() {
		return children;
	}

	@Override
	public Map<String, List<ModelPart>> mega3c$chains() {
		if (mega3c$chains == null) mega3c$chains = new HashMap<>();
		return mega3c$chains;
	}

	@Override
	public void mega3c$poses(PartPose base, PartPose mega) {
		mega3c$base = base;
		mega3c$mega = mega;
	}

	@Override
	public void mega3c$blend(float t) {
		PartPose a = mega3c$base, b = mega3c$mega;
		if (a == null) return;
		if (t <= 0 || t >= 1) {
			setInitialPose(t <= 0 ? a : b);
			return;
		}
		setInitialPose(new PartPose(mix(t, a.x(), b.x()), mix(t, a.y(), b.y()), mix(t, a.z(), b.z()), mix(t, a.xRot(), b.xRot()),
			mix(t, a.yRot(), b.yRot()), mix(t, a.zRot(), b.zRot()), mix(t, a.xScale(), b.xScale()), mix(t, a.yScale(), b.yScale()),
			mix(t, a.zScale(), b.zScale())));
	}

	@Unique
	private static float mix(float t, float a, float b) {
		return a + (b - a) * t;
	}

	@Override
	public List<ModelPart> mega3c$changing() {
		return mega3c$changing;
	}

	@Override
	public void mega3c$changing(List<ModelPart> parts) {
		mega3c$changing = parts;
	}
}
