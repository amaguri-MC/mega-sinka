package amaguri.mega;

import net.minecraft.core.Registry;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.syncher.SynchedEntityData;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.MobCategory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.ClipContext;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;

/** ブリーズの竜巻。地面をはって相手を追い、触れた相手を真上へ巻き上げて消える。走れば逃げきれる速さ。 */
public final class MegaTwister extends Entity {
	/** 続く時間（tick）と速さ（ブロック/tick）。歩き=.216、走り=.28 */
	public static final int LIFE = 100;
	private static final double SPEED = .24, LIFT = 1.08;
	private static final ResourceKey<EntityType<?>> KEY = ResourceKey.create(Registries.ENTITY_TYPE, Identifier.fromNamespaceAndPath("mega3c", "twister"));
	public static final EntityType<MegaTwister> TYPE = Registry.register(BuiltInRegistries.ENTITY_TYPE, KEY,
		EntityType.Builder.<MegaTwister>of(MegaTwister::new, MobCategory.MISC).sized(1.5f, 3f).clientTrackingRange(8).updateInterval(1).noSave().noSummon().fireImmune().build(KEY));

	private LivingEntity owner, aim;
	private float damage = 3;
	private int until = LIFE;
	private boolean caught;

	public MegaTwister(EntityType<? extends MegaTwister> type, Level level) {
		super(type, level);
	}

	static void init() {}

	static void spawn(ServerLevel level, LivingEntity owner, LivingEntity aim, Vec3 at, float damage) {
		MegaTwister w = new MegaTwister(TYPE, level);
		w.owner = owner;
		w.aim = aim;
		w.damage = damage;
		w.setPos(at);
		Vec3 out = at.subtract(owner.position()).multiply(1, 0, 1);
		if (out.lengthSqr() > 1e-4) w.setDeltaMovement(out.normalize().scale(SPEED));
		level.addFreshEntity(w);
	}

	@Override
	public void tick() {
		super.tick();
		if (!(level() instanceof ServerLevel level)) return;
		if (tickCount > until || owner == null) {
			level.sendParticles(ParticleTypes.CLOUD, getX(), getY() + 1, getZ(), 16, .5, .8, .5, .05);
			discard();
			return;
		}
		if (tickCount % 10 == 1) level.playSound(null, getX(), getY(), getZ(), SoundEvents.BREEZE_WHIRL, SoundSource.HOSTILE, 1.4f, .7f);
		if (tickCount % 2 == 0) level.sendParticles(ParticleTypes.DUST_PLUME, getX(), getY() + .1, getZ(), 2, .4, .05, .4, .02);
		if (caught) return; // 巻き上げた後は、その場でほどけて消える
		Vec3 v = getDeltaMovement();
		if (aim != null && aim.isAlive() && aim.level() == level && !aim.isSpectator()) {
			Vec3 d = aim.position().subtract(position()).multiply(1, 0, 1);
			if (d.lengthSqr() > .01) v = v.scale(.8).add(d.normalize().scale(SPEED * .2));
		}
		setDeltaMovement(v);
		Vec3 to = position().add(v);
		// 1段なら登り、壁では止まる。崖では落ちる
		var floor = level.clip(new ClipContext(to.add(0, 1.3, 0), to.add(0, -1.2, 0), ClipContext.Block.COLLIDER, ClipContext.Fluid.ANY, this));
		if (!floor.isInside()) setPos(to.x, floor.getType() == HitResult.Type.MISS ? to.y - .5 : floor.getLocation().y, to.z);
		for (LivingEntity e : level.getEntitiesOfClass(LivingEntity.class, getBoundingBox(), e -> e != owner && e.isAlive() && !e.isSpectator()
			&& (e == aim || e instanceof Player || owner instanceof Mob m && m.getTarget() == e))) {
			if (e instanceof Player p && p.isCreative() || !e.hurtServer(level, damageSources().mobProjectile(this, owner), damage)) continue;
			e.setDeltaMovement(v.x * 1.5, LIFT, v.z * 1.5);
			e.hurtMarked = true;
			level.sendParticles(ParticleTypes.GUST_EMITTER_SMALL, true, false, e.getX(), e.getY() + .5, e.getZ(), 1, 0, 0, 0, 0);
			level.playSound(null, getX(), getY(), getZ(), SoundEvents.BREEZE_WIND_CHARGE_BURST.value(), SoundSource.HOSTILE, 1.8f, .7f);
			caught = true;
			until = Math.min(until, tickCount + 14);
		}
	}

	@Override
	protected void defineSynchedData(SynchedEntityData.Builder b) {}

	@Override
	public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
		return false;
	}

	@Override
	protected void readAdditionalSaveData(ValueInput in) {}

	@Override
	protected void addAdditionalSaveData(ValueOutput out) {}
}
