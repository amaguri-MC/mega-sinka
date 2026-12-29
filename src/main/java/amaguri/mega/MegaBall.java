package amaguri.mega;

import net.minecraft.core.Registry;
import net.minecraft.core.particles.DustParticleOptions;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.syncher.EntityDataAccessor;
import net.minecraft.network.syncher.EntityDataSerializers;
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
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;

/** 飛び道具。火薬玉（クリーパー）は地面で跳ねて転がり、光弾（ドラゴン）と炎の拳（ブレイズ）はまっすぐ飛ぶ。どれも地形は壊さない。 */
public final class MegaBall extends Entity {
	public static final int MARBLE = 0, ORB = 1, FIST = 2;
	private static final double HALF = .3, GRAVITY = .04;
	private static final EntityDataAccessor<Integer> KIND = SynchedEntityData.defineId(MegaBall.class, EntityDataSerializers.INT);
	private static final ResourceKey<EntityType<?>> KEY = ResourceKey.create(Registries.ENTITY_TYPE, Identifier.fromNamespaceAndPath("mega3c", "ball"));
	public static final EntityType<MegaBall> TYPE = Registry.register(BuiltInRegistries.ENTITY_TYPE, KEY,
		EntityType.Builder.<MegaBall>of(MegaBall::new, MobCategory.MISC).sized(.6f, .6f).clientTrackingRange(8).updateInterval(1).noSave().noSummon().fireImmune().build(KEY));

	private LivingEntity owner;
	private float damage = 6;
	private int bounces;

	public MegaBall(EntityType<? extends MegaBall> type, Level level) {
		super(type, level);
	}

	static void init() {}

	/** from は弾の中心。 */
	public static MegaBall shoot(ServerLevel level, LivingEntity owner, int kind, Vec3 from, Vec3 speed, float damage) {
		MegaBall b = new MegaBall(TYPE, level);
		b.owner = owner;
		b.damage = damage;
		b.getEntityData().set(KIND, kind);
		b.setPos(from.x, from.y - HALF, from.z);
		b.setDeltaMovement(speed);
		level.addFreshEntity(b);
		return b;
	}

	public int kind() {
		return getEntityData().get(KIND);
	}

	@Override
	protected void defineSynchedData(SynchedEntityData.Builder b) {
		b.define(KIND, MARBLE);
	}

	@Override
	public void tick() {
		super.tick();
		if (!(level() instanceof ServerLevel level)) return;
		boolean marble = kind() == MARBLE;
		if (tickCount > (marble ? 80 : 70)) {
			burst(level, null);
			return;
		}
		Vec3 v = getDeltaMovement(), at = position().add(0, HALF, 0);
		if (marble) v = v.add(0, -GRAVITY, 0);
		Vec3 to = at.add(v);
		// 壁や床の手前で受ける
		Vec3 ahead = v.lengthSqr() < 1e-6 ? Vec3.ZERO : v.normalize().scale(HALF * .9);
		BlockHitResult wall = level.clip(new ClipContext(at, to.add(ahead), ClipContext.Block.COLLIDER, ClipContext.Fluid.NONE, this));
		if (wall.getType() != HitResult.Type.MISS) to = wall.getLocation().subtract(ahead);
		LivingEntity who = touching(level, at, to);
		if (who != null) {
			setPos(to.x, to.y - HALF, to.z);
			burst(level, who);
			return;
		}
		if (wall.getType() != HitResult.Type.MISS) {
			if (!marble) {
				setPos(to.x, to.y - HALF, to.z);
				burst(level, null);
				return;
			}
			var n = wall.getDirection();
			double x = v.x, y = v.y, z = v.z;
			if (n.getStepY() != 0) {
				y = Math.abs(y) < .1 ? 0 : -y * .58;
				x *= .94;
				z *= .94;
			} else if (n.getStepX() != 0) x = -x * .6;
			else z = -z * .6;
			if (Math.abs(v.y) > .1 || n.getStepY() == 0) {
				bounces++;
				level.playSound(null, getX(), getY(), getZ(), SoundEvents.IRON_GOLEM_STEP, SoundSource.HOSTILE, 1f, 1.5f + bounces * .1f);
				level.sendParticles(ParticleTypes.CRIT, to.x, to.y - .2, to.z, 5, .1, .05, .1, .2);
			}
			v = new Vec3(x, y, z);
			to = to.add(n.getStepX() * .02, n.getStepY() * .02, n.getStepZ() * .02);
		}
		setPos(to.x, to.y - HALF, to.z);
		setDeltaMovement(v);
		if (marble) level.sendParticles(ParticleTypes.SMALL_FLAME, to.x, to.y + .3, to.z, 1, .05, .05, .05, .01);
		else if (kind() == FIST) {
			level.sendParticles(ParticleTypes.FLAME, true, false, to.x, to.y, to.z, 4, .3, .3, .3, .02);
			level.sendParticles(ParticleTypes.SMOKE, to.x, to.y, to.z, 2, .2, .2, .2, .01);
		} else level.sendParticles(ParticleTypes.WITCH, true, false, to.x, to.y, to.z, 2, .15, .15, .15, 0);
	}

	private boolean canHit(LivingEntity e) {
		if (e == owner || !e.isAlive() || e.isSpectator()) return false;
		return e instanceof Player || owner instanceof Mob m && m.getTarget() == e;
	}

	private LivingEntity touching(ServerLevel level, Vec3 from, Vec3 to) {
		LivingEntity best = null;
		double near = Double.MAX_VALUE;
		for (LivingEntity e : level.getEntitiesOfClass(LivingEntity.class, getBoundingBox().expandTowards(to.subtract(from)).inflate(.6), this::canHit)) {
			var box = e.getBoundingBox().inflate(kind() == FIST ? .55 : HALF);
			if ((box.contains(from) || box.contains(to) || box.clip(from, to).isPresent()) && e.distanceToSqr(from) < near) {
				near = e.distanceToSqr(from);
				best = e;
			}
		}
		return best;
	}

	private void burst(ServerLevel level, LivingEntity direct) {
		boolean marble = kind() == MARBLE;
		Vec3 c = position().add(0, HALF, 0);
		double r = marble ? 1.8 : 2.2;
		boolean fist = kind() == FIST;
		DamageSource s = damageSources().mobProjectile(this, owner);
		for (LivingEntity e : level.getEntitiesOfClass(LivingEntity.class, getBoundingBox().inflate(r), this::canHit)) {
			// 直撃は全部、近くで破裂した分は半分
			if (e.hurtServer(level, s, e == direct ? damage : damage / 2)) {
				if (fist) e.igniteForSeconds(e == direct ? 5 : 2);
				Vec3 out = e.position().subtract(c).multiply(1, 0, 1);
				if (out.lengthSqr() > 1e-4) {
					out = out.normalize();
					e.push(out.x * .4, .25, out.z * .4);
					e.hurtMarked = true;
				}
			}
		}
		if (marble) {
			level.sendParticles(ParticleTypes.EXPLOSION, true, false, c.x, c.y, c.z, 1, 0, 0, 0, 0);
			level.sendParticles(ParticleTypes.FLAME, true, false, c.x, c.y, c.z, 16, .2, .2, .2, .12);
			level.playSound(null, c.x, c.y, c.z, SoundEvents.GENERIC_EXPLODE.value(), SoundSource.HOSTILE, 1.2f, 1.4f);
		} else if (fist) {
			level.sendParticles(ParticleTypes.EXPLOSION, true, false, c.x, c.y, c.z, 2, .3, .3, .3, 0);
			level.sendParticles(ParticleTypes.FLAME, true, false, c.x, c.y, c.z, 40, .3, .3, .3, .16);
			level.sendParticles(ParticleTypes.LAVA, true, false, c.x, c.y, c.z, 12, .4, .3, .4, 0);
			level.playSound(null, c.x, c.y, c.z, SoundEvents.GENERIC_EXPLODE.value(), SoundSource.HOSTILE, 1.5f, 1.1f);
		} else {
			level.sendParticles(new DustParticleOptions(0xD23CFF, 2f), true, false, c.x, c.y, c.z, 24, .7, .7, .7, 0);
			level.sendParticles(ParticleTypes.END_ROD, true, false, c.x, c.y, c.z, 14, .1, .1, .1, .22);
			level.playSound(null, c.x, c.y, c.z, SoundEvents.GENERIC_EXPLODE.value(), SoundSource.HOSTILE, 1.4f, 1.7f);
		}
		discard();
	}

	@Override
	public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
		return false;
	}

	@Override
	protected void readAdditionalSaveData(ValueInput in) {}

	@Override
	protected void addAdditionalSaveData(ValueOutput out) {}
}
