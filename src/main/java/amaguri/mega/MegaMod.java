package amaguri.mega;

import amaguri.mega.mixin.CreeperAccessor;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonSyntaxException;
import com.mojang.brigadier.arguments.BoolArgumentType;
import com.mojang.brigadier.arguments.StringArgumentType;
import com.mojang.serialization.Codec;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collection;
import java.util.Collections;
import java.util.Set;
import java.util.WeakHashMap;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.attachment.v1.AttachmentRegistry;
import net.fabricmc.fabric.api.attachment.v1.AttachmentSyncPredicate;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.fabricmc.fabric.api.attachment.v1.AttachmentType;
import net.fabricmc.fabric.api.command.v2.CommandRegistrationCallback;
import net.fabricmc.fabric.api.entity.event.v1.ServerLivingEntityEvents;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerEntityEvents;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.commands.Commands;
import net.minecraft.commands.arguments.EntityArgument;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.network.chat.Component;
import net.minecraft.network.codec.ByteBufCodecs;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.tags.DamageTypeTags;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.AttributeInstance;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;
import net.minecraft.world.entity.monster.Creeper;
import net.minecraft.world.entity.monster.cubemob.MagmaCube;
import net.minecraft.world.entity.monster.cubemob.Slime;
import net.minecraft.world.entity.player.Player;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** プレイヤーに倒されたmobは、死なずにメガシンカして体力を増やして立ち上がる。もう一度倒すと本当に倒れる。 */
public final class MegaMod implements ModInitializer {
	public static final Logger LOG = LoggerFactory.getLogger("mega3c");
	/** 見た目ができているmob。tools/defs.js の entities と同じ。 */
	private static final Set<String> MOBS = Set.of("zombie", "skeleton", "creeper", "spider", "enderman", "witch", "cow", "chicken",
		"wolf", "bee", "iron_golem", "ender_dragon", "pig", "sheep", "blaze", "ghast", "phantom", "wither_skeleton", "warden", "guardian",
		"wither", "elder_guardian", "ravager", "piglin", "hoglin", "horse", "cat", "slime",
		"villager", "snow_golem", "endermite", "silverfish", "magma_cube", "shulker", "vex", "pillager",
		"drowned", "husk", "stray", "cave_spider", "fox", "goat", "rabbit", "turtle",
		"squid", "dolphin", "parrot", "bat", "panda", "polar_bear", "camel", "strider",
		"axolotl", "frog", "allay", "mooshroom", "llama", "trader_llama", "sniffer", "armadillo", "pufferfish",
		"breeze", "creaking", "vindicator", "evoker", "zombified_piglin", "piglin_brute", "zoglin", "bogged",
		"happy_ghast", "copper_golem", "skeleton_horse", "zombie_horse", "ocelot", "zombie_villager", "wandering_trader", "glow_squid",
		"cod", "salmon", "tropical_fish", "tadpole", "nautilus", "zombie_nautilus", "sulfur_cube", "parched", "camel_husk", "donkey", "mule", "illusioner", "giant");
	/** 演出の長さと、姿が変わる瞬間（残り時間）。20 = 1秒 */
	public static final int EVOLVE_TICKS = 50;
	private static final int CHANGE_AT = 18;
	private static final Identifier HEALTH = Identifier.fromNamespaceAndPath("mega3c", "health"), SIGHT = Identifier.fromNamespaceAndPath("mega3c", "sight");

	/** メガシンカした時刻（ゲーム時間）。付いていればメガ形態。クライアントはこの時刻から姿を膨らませる。 */
	public static final AttachmentType<Long> MEGA = AttachmentRegistry.create(Identifier.fromNamespaceAndPath("mega3c", "mega"),
		b -> b.persistent(Codec.LONG).syncWith(ByteBufCodecs.VAR_LONG, AttachmentSyncPredicate.all()));
	/** 演出の残り時間。付いている間は動かず、傷つかない。 */
	public static final AttachmentType<Integer> EVOLVING = AttachmentRegistry.createPersistent(
		Identifier.fromNamespaceAndPath("mega3c", "evolving"), Codec.INT);
	/** ドラゴンが地上で立っている形態か。 */
	public static final AttachmentType<Boolean> GROUND = AttachmentRegistry.create(Identifier.fromNamespaceAndPath("mega3c", "ground"),
		b -> b.persistent(Codec.BOOL).syncWith(ByteBufCodecs.BOOL, AttachmentSyncPredicate.all()));

	private static final Set<LivingEntity> ACTIVE = Collections.newSetFromMap(new WeakHashMap<>());

	/** 針を戻せるmob（ハチ。mixin が実装する）。 */
	public interface Stinger {
		void mega3c$regrow();
	}

	/** 玉を撃つmob（クリーパー。mixin が実装する）。 */
	public interface Shooter {
		CreeperCannon mega3c$cannon();
	}

	/** 技を持つmob（mixin が実装する）。 */
	public interface Skilled {
		MegaSkill mega3c$skill();
	}

	/** 地形に影響しない稲妻（mixin が実装する）。 */
	public interface Harmless {
		void mega3c$harmless();
	}

	private static final class Config {
		/** メガ形態の最大体力は元の何倍か。 */
		double healthMultiplier = 2.0;
		/** クリーパーの玉の直撃ダメージ（2 = ハート1個。難易度ノーマルの時の値）。 */
		double creeperShotDamage = 6;
		/** ブレイズの炎の拳の直撃、銅のゴーレムの稲妻1本、ブリーズの竜巻に触れた時のダメージ。 */
		double blazeFistDamage = 8, copperGolemBoltDamage = 6, breezeTornadoDamage = 3;
		/** ドラゴンの地上技のダメージの倍率。 */
		double dragonDamageMultiplier = 1;
	}

	private static Config config = new Config();

	@Override
	public void onInitialize() {
		loadConfig();
		Moves.init();
		MegaBall.init();
		MegaTwister.init();
		ServerLivingEntityEvents.ALLOW_DEATH.register((e, source, amount) -> !tryEvolve(e, source));
		ServerLivingEntityEvents.ALLOW_DAMAGE.register((e, source, amount) ->
			!at(e).hasAttached(EVOLVING) || source.is(DamageTypeTags.BYPASSES_INVULNERABILITY));
		ServerEntityEvents.ENTITY_LOAD.register((e, level) -> {
			if (e instanceof LivingEntity l && at(e).hasAttached(EVOLVING)) ACTIVE.add(l);
		});
		ServerTickEvents.END_LEVEL_TICK.register(level -> {
			if (ACTIVE.isEmpty()) return;
			for (LivingEntity e : ACTIVE.toArray(new LivingEntity[0])) {
				if (e == null || e.isRemoved()) ACTIVE.remove(e);
				else if (e.level() == level) tick(level, e);
			}
		});
		CommandRegistrationCallback.EVENT.register((dispatcher, context, selection) -> dispatcher.register(Commands.literal("mega")
			.requires(Commands.hasPermission(Commands.LEVEL_GAMEMASTERS))
			.then(Commands.argument("targets", EntityArgument.entities())
				.then(Commands.argument("on", BoolArgumentType.bool()).executes(c -> {
					Collection<? extends Entity> list = EntityArgument.getEntities(c, "targets");
					boolean on = BoolArgumentType.getBool(c, "on");
					int n = 0;
					for (Entity e : list) {
						if (!(e instanceof LivingEntity l) || !canEvolve(l) || isMega(l) == on) continue;
						// 試し用なので演出なしですぐ切り替える
						if (on) setMega(l, l.level().getGameTime() - 100);
						else clear(l);
						n++;
					}
					int count = n;
					c.getSource().sendSuccess(() -> Component.literal(count + "体のメガシンカを" + (on ? "オン" : "オフ") + "にした"), true);
					return n;
				})))
			// 試し用: 技を1つだけ出させる
			.then(Commands.literal("move").then(Commands.argument("targets", EntityArgument.entities())
				.then(Commands.argument("name", StringArgumentType.word()).suggests((c, b) -> {
					Moves.NAMES.stream().skip(1).forEach(b::suggest);
					return b.buildFuture();
				}).executes(c -> {
					int id = Moves.NAMES.indexOf(StringArgumentType.getString(c, "name")), n = 0;
					for (Entity e : EntityArgument.getEntities(c, "targets")) {
						if (id <= 0 || !isMega(e) || !(e.level() instanceof ServerLevel level)) continue;
						if (e instanceof EnderDragon && id < Moves.SHOOT) ((GroundDragonAi.Body) e).mega3c$ai().begin(id);
						else if (e instanceof Creeper k && id == Moves.SHOOT) ((Shooter) k).mega3c$cannon().begin(level, k);
						else if (e instanceof Mob m && MegaSkill.of(m) == id) ((Skilled) m).mega3c$skill().begin(level, m, null);
						else continue;
						n++;
					}
					int count = n;
					c.getSource().sendSuccess(() -> Component.literal(count + "体が技を出した"), false);
					return n;
				}))))));
	}

	private static void loadConfig() {
		Path p = FabricLoader.getInstance().getConfigDir().resolve("mega3c.json");
		Gson gson = new GsonBuilder().setPrettyPrinting().create();
		try {
			if (Files.exists(p)) {
				Config c = gson.fromJson(Files.readString(p), Config.class);
				if (c != null) config = c;
			}
			if (!(config.healthMultiplier >= 1 && config.healthMultiplier <= 100)) config.healthMultiplier = 2.0;
			if (!(config.creeperShotDamage >= 0 && config.creeperShotDamage <= 1000)) config.creeperShotDamage = 6;
			if (!(config.blazeFistDamage >= 0 && config.blazeFistDamage <= 1000)) config.blazeFistDamage = 8;
			if (!(config.copperGolemBoltDamage >= 0 && config.copperGolemBoltDamage <= 1000)) config.copperGolemBoltDamage = 6;
			if (!(config.breezeTornadoDamage >= 0 && config.breezeTornadoDamage <= 1000)) config.breezeTornadoDamage = 3;
			if (!(config.dragonDamageMultiplier >= 0 && config.dragonDamageMultiplier <= 100)) config.dragonDamageMultiplier = 1;
			Files.writeString(p, gson.toJson(config));
		} catch (IOException | JsonSyntaxException e) {
			LOG.warn("設定を読めないので初期値を使う: {}", e.toString());
			config = new Config();
		}
	}

	private static AttachmentTarget at(Entity e) {
		return (AttachmentTarget) e;
	}

	public static boolean isMega(Entity e) {
		return at(e).hasAttached(MEGA);
	}

	public static boolean canEvolve(LivingEntity e) {
		Identifier id = EntityType.getKey(e.getType());
		// 一番小さいスライムとマグマキューブは進化しない（分裂のたびに増えて、きりがなくなるため）
		if (e instanceof Slime s && s.getSize() <= 1 || e instanceof MagmaCube c && c.getSize() <= 1) return false;
		return e instanceof Mob && !e.isBaby() && id.getNamespace().equals("minecraft") && MOBS.contains(id.getPath());
	}

	/** true を返したら、このmobはまだ死なない。 */
	private static boolean tryEvolve(LivingEntity e, DamageSource source) {
		if (!(e.level() instanceof ServerLevel level) || isMega(e) || at(e).hasAttached(EVOLVING) || !canEvolve(e)) return false;
		// /kill・奈落はそのまま消える。日光や落下など、プレイヤーが関わっていない死に方では進化しない
		if (source.is(DamageTypeTags.BYPASSES_INVULNERABILITY)) return false;
		// （ドラゴンはベッドの爆発など、誰の攻撃か分からない倒され方でも進化する）
		if (!(e instanceof EnderDragon) && !(source.getEntity() instanceof Player) && !(e.getKillCredit() instanceof Player)) return false;
		e.setHealth(1);
		e.clearFire();
		e.stopRiding();
		at(e).setAttached(EVOLVING, EVOLVE_TICKS);
		ACTIVE.add(e);
		defuse(e);
		level.playSound(null, e.getX(), e.getY(), e.getZ(), SoundEvents.BEACON_ACTIVATE, SoundSource.HOSTILE, 2f, .6f);
		return true;
	}

	private static void tick(ServerLevel level, LivingEntity e) {
		Integer left = at(e).getAttached(EVOLVING);
		if (left == null) {
			ACTIVE.remove(e);
			return;
		}
		e.setDeltaMovement(0, e instanceof EnderDragon ? 0 : Math.min(0, e.getDeltaMovement().y), 0);
		if (e instanceof Mob m && !(e instanceof EnderDragon)) {
			m.setTarget(null);
			m.getNavigation().stop();
		}
		defuse(e);
		double w = e.getBbWidth(), h = e.getBbHeight(), y = e.getY() + h / 2;
		if (left > CHANGE_AT) {
			// 光の粒が回りながら中心へ集まる
			double k = (left - CHANGE_AT) / (double) (EVOLVE_TICKS - CHANGE_AT), r = w * .6 + 2.4 * k;
			for (int i = 0; i < 6; i++) {
				double a = left * .45 + i * Math.PI / 3;
				level.sendParticles(ParticleTypes.END_ROD, e.getX() + Math.cos(a) * r, y + Math.sin(left * .3 + i) * h * .6, e.getZ() + Math.sin(a) * r, 1, 0, 0, 0, 0);
			}
			level.sendParticles(ParticleTypes.ELECTRIC_SPARK, e.getX(), y, e.getZ(), 4, w * .5, h * .4, w * .5, .1);
		} else if (left == CHANGE_AT) {
			setMega(e, level.getGameTime());
			// 姿が見えるように煙は使わず、足元から外へ広がる光の輪にする
			for (int i = 0; i < 40; i++) {
				double a = i * Math.PI / 20, c = Math.cos(a), s = Math.sin(a);
				level.sendParticles(ParticleTypes.END_ROD, e.getX() + c * (w * .6 + .6), e.getY() + .15, e.getZ() + s * (w * .6 + .6), 0, c, .05, s, .55);
			}
			level.sendParticles(ParticleTypes.ELECTRIC_SPARK, e.getX(), y, e.getZ(), 40, w * .7, h * .6, w * .7, .5);
			level.playSound(null, e.getX(), e.getY(), e.getZ(), SoundEvents.ENDER_DRAGON_GROWL, SoundSource.HOSTILE, 1.4f, 1.3f);
			for (Player p : level.players()) {
				double dx = p.getX() - e.getX(), dz = p.getZ() - e.getZ(), d = Math.sqrt(dx * dx + dz * dz);
				if (d < 5 + w && d > .01 && !p.isSpectator() && Math.abs(p.getY() - e.getY()) < 5) {
					p.push(dx / d * 1.1, .45, dz / d * 1.1);
					p.hurtMarked = true;
				}
			}
		}
		if (left <= 1) {
			at(e).removeAttached(EVOLVING);
			ACTIVE.remove(e);
		} else at(e).setAttached(EVOLVING, left - 1);
	}

	/** 着火済みのクリーパーが演出の途中で爆発しないように、導火線を消す。 */
	private static void defuse(LivingEntity e) {
		if (!(e instanceof Creeper c)) return;
		c.getEntityData().set(CreeperAccessor.mega3c$ignited(), false);
		((CreeperAccessor) c).mega3c$swell(0);
		c.setSwellDir(-1);
	}

	private static void setMega(LivingEntity e, long when) {
		at(e).setAttached(MEGA, when);
		if (e instanceof Stinger s) s.mega3c$regrow();
		if (e instanceof EnderDragon) at(e).setAttached(GROUND, true);
		AttributeInstance max = e.getAttribute(Attributes.MAX_HEALTH);
		if (max != null) {
			max.removeModifier(HEALTH);
			max.addPermanentModifier(new AttributeModifier(HEALTH, config.healthMultiplier - 1, AttributeModifier.Operation.ADD_MULTIPLIED_TOTAL));
		}
		e.setHealth(e.getMaxHealth());
		// 元のクリーパーは16ブロックより先の相手を見失うので、玉の届く所まで見えるようにする
		AttributeInstance sight = e instanceof Creeper ? e.getAttribute(Attributes.FOLLOW_RANGE) : null;
		if (sight != null) {
			sight.removeModifier(SIGHT);
			sight.addPermanentModifier(new AttributeModifier(SIGHT, 12, AttributeModifier.Operation.ADD_VALUE));
		}
	}

	private static void clear(LivingEntity e) {
		at(e).removeAttached(MEGA);
		at(e).removeAttached(EVOLVING);
		at(e).removeAttached(GROUND);
		at(e).removeAttached(Moves.SHEDDED);
		Moves.stop(e);
		AttributeInstance max = e.getAttribute(Attributes.MAX_HEALTH);
		if (max != null) max.removeModifier(HEALTH);
		AttributeInstance sight = e.getAttribute(Attributes.FOLLOW_RANGE);
		if (sight != null) sight.removeModifier(SIGHT);
		e.setHealth(Math.min(e.getHealth(), e.getMaxHealth()));
	}

	public static float creeperShot() {
		return (float) config.creeperShotDamage;
	}

	public static float fistDamage() {
		return (float) config.blazeFistDamage;
	}

	public static float boltDamage() {
		return (float) config.copperGolemBoltDamage;
	}

	public static float twisterDamage() {
		return (float) config.breezeTornadoDamage;
	}

	public static double dragonDamage() {
		return config.dragonDamageMultiplier;
	}

	public static double healthMultiplier() {
		return config.healthMultiplier;
	}
}
