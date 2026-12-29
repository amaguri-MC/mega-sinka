package amaguri.mega.test;

import amaguri.mega.MegaMod;
import amaguri.mega.Moves;
import com.mojang.blaze3d.vertex.PoseStack;
import java.util.Locale;
import java.util.Set;
import java.util.TreeMap;
import net.fabricmc.fabric.api.client.gametest.v1.FabricClientGameTest;
import net.fabricmc.fabric.api.client.gametest.v1.context.ClientGameTestContext;
import net.fabricmc.fabric.api.client.gametest.v1.context.TestSingleplayerContext;
import net.fabricmc.fabric.api.client.gametest.v1.screenshot.TestScreenshotOptions;
import net.minecraft.client.model.geom.EntityModelSet;
import net.minecraft.client.model.geom.ModelLayers;
import net.minecraft.client.model.geom.ModelLayerLocation;
import net.minecraft.resources.Identifier;
import net.minecraft.server.MinecraftServer;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.animal.bee.Bee;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;

/** 元の姿とメガ進化後を同じ構図で撮る。 */
public class MegaShotsClientGameTest implements FabricClientGameTest {
	/** 種類, 見る中心の高さ, 距離, 足元の高さ */
	private record Shot(String id, double eye, double dist, double up) {}

	private static final Shot[] SHOTS = {
		new Shot("zombie", 1.25, 5.2, 0), new Shot("skeleton", 1.35, 5.6, 0), new Shot("creeper", 1.2, 5.8, 0), new Shot("spider", .9, 6.4, 0),
		new Shot("enderman", 1.9, 7.4, 0), new Shot("witch", 1.5, 7, 0), new Shot("cow", 1.2, 6.6, 0), new Shot("chicken", .95, 4.8, 0),
		new Shot("wolf", .85, 4.8, 0), new Shot("bee", .9, 6, .8), new Shot("iron_golem", 1.8, 7.8, 0), new Shot("ender_dragon", 2, 21, 4),
		new Shot("pig", .9, 5.6, 0), new Shot("sheep", 1.1, 6, 0), new Shot("blaze", 1.2, 6, .2), new Shot("ghast", 1.2, 22, 5), new Shot("phantom", .4, 6, 2),
		new Shot("wither_skeleton", 1.6, 7, 0), new Shot("warden", 1.9, 9, 0), new Shot("guardian", .8, 6.4, 1),
		new Shot("wither", 2.1, 15, .6), new Shot("elder_guardian", 1, 13, 2), new Shot("ravager", 1.3, 10, 0), new Shot("piglin", 1.4, 5.8, 0),
		new Shot("hoglin", 1.1, 8, 0), new Shot("horse", 1.4, 8, 0), new Shot("cat", .75, 4.8, 0), new Shot("slime", 1.2, 9, 0),
		new Shot("villager", 1.4, 6, 0), new Shot("snow_golem", 1.4, 7, 0), new Shot("endermite", .35, 3, 0), new Shot("silverfish", .4, 3.8, 0),
		new Shot("magma_cube", 1.4, 11, 0), new Shot("shulker", .9, 5.4, 0), new Shot("vex", .6, 4.6, .8), new Shot("pillager", 1.4, 6, 0),
		new Shot("drowned", 1.4, 6.4, 0), new Shot("husk", 1.4, 6.8, 0), new Shot("stray", 1.4, 7.4, 0), new Shot("cave_spider", .7, 5.8, 0),
		new Shot("fox", 1, 6.8, 0), new Shot("goat", 1.2, 7.4, 0), new Shot("rabbit", .7, 5, 0), new Shot("turtle", 1.1, 7.6, 0),
		new Shot("squid", .8, 10, 3), new Shot("dolphin", .8, 7, .6), new Shot("parrot", 1.1, 6, 0), new Shot("bat", .5, 7.6, 1),
		new Shot("panda", 1.7, 9.5, 0), new Shot("polar_bear", 1.7, 9.5, 0), new Shot("camel", 2.1, 10, 0), new Shot("strider", 1.7, 9.5, 0),
		new Shot("axolotl", .8, 6.2, 0), new Shot("frog", .85, 5.4, 0), new Shot("allay", .9, 7, .8), new Shot("mooshroom", 1.6, 9, 0),
		new Shot("llama", 1.5, 8.4, 0), new Shot("sniffer", 1.8, 12, 0), new Shot("armadillo", 1.1, 6.6, 0), new Shot("pufferfish", .9, 8.4, .9),
		new Shot("breeze", 1.8, 9.5, 0), new Shot("creaking", 2.7, 12.5, 0), new Shot("vindicator", 1.8, 8.6, 0), new Shot("evoker", 1.4, 7.4, 0),
		new Shot("zombified_piglin", 1.4, 7.4, 0), new Shot("piglin_brute", 1.6, 7.6, 0), new Shot("zoglin", 1.3, 9, 0), new Shot("bogged", 1.6, 7.8, 0),
		new Shot("happy_ghast", 2.6, 23, 3), new Shot("copper_golem", 1.4, 7, 0), new Shot("skeleton_horse", 2, 11, 0), new Shot("zombie_horse", 1.6, 8.6, 0),
		new Shot("ocelot", .8, 5, 0), new Shot("zombie_villager", 1.5, 6.8, 0), new Shot("wandering_trader", 2.3, 9.8, 0), new Shot("glow_squid", .9, 10, 3),
		new Shot("cod", 1.2, 8.4, .6), new Shot("salmon", .8, 8, .8), new Shot("tropical_fish", 1.1, 10, .8), new Shot("tadpole", .8, 10.5, .8), new Shot("nautilus", 1.3, 9, .4),
		new Shot("zombie_nautilus", 1.5, 10, .4), new Shot("sulfur_cube", 1, 5.2, 0), new Shot("parched", 1.6, 8, 0), new Shot("camel_husk", 1.9, 11, 0), new Shot("donkey", 1.6, 9, 0),
		new Shot("mule", 1.2, 8, 0), new Shot("illusioner", 1.6, 10, 0), new Shot("giant", 9, 40, 0)};
	/** 今作っている組。空でなければ、その見た目だけ撮って終わる（戦闘のテストは省く）。仕上げでは空にする。 */
	private static final Set<String> WORK = Set.of("blaze");
	/** 技の撮影と確認だけをする（作業用）。仕上げは false。 */
	private static final boolean SKILL_ONLY = true;

	private static boolean skip(Shot s) {
		return !WORK.isEmpty() && !WORK.contains(s.id);
	}
	private static final int Y = 200;
	private static String nbt = "";
	private static boolean mega, angry;

	@Override
	public void runTest(ClientGameTestContext ctx) {
		ctx.runOnClient(mc -> {
			mc.options.fov().set(45);
			dump();
		});
		try (TestSingleplayerContext sp = ctx.worldBuilder().create()) {
			sp.getConnection().waitForChunksDownload(6000);
			var sv = sp.getServer();
			for (String c : new String[] {"difficulty easy", "gamemode spectator @a", "time set 5000", "weather clear", "tp @a 0 " + (Y + 3) + " 8"}) sv.runCommand(c);
			ctx.waitTicks(40);
			for (int x = -48; x < 48; x += 32) sv.runCommand(String.format("fill %d %d -48 %d %d 47 minecraft:grass_block", x, Y - 1, x + 31, Y - 1));
			ctx.waitTicks(20);
			ctx.getInput().pressKey(o -> o.keyToggleGui);
			sp.getConnection().waitForChunksRender(6000);
			// 日光で燃えないように、画面に入らない高さへ小さな屋根を置く
			sv.runCommand(String.format("fill -2 %d -2 2 %d 2 minecraft:glowstone", Y + 40, Y + 40));
			for (Shot s : SHOTS) if (!skip(s)) pose(ctx, sp, s, "0_moto", 35, 12);
			mega = true;
			for (Shot s : SHOTS) {
				if (s.id.equals("ender_dragon") || skip(s)) continue;
				pose(ctx, sp, s, "1_mega", 35, 12);
				pose(ctx, sp, s, "2_ushiro", 150, 18);
				pose(ctx, sp, s, "6_naname", 62, 16);
				pose(ctx, sp, s, "3_yoko", 88, 6);
				pose(ctx, sp, s, "4_shomen", 0, 6);
			}
			for (String v : new String[] {"cold", "warm"}) if (!skip(shot("pig"))) {
				nbt = ",variant:\"minecraft:" + v + "\"";
				pose(ctx, sp, shot("pig"), "5_" + v, 35, 12);
			}
			for (String v : new String[] {"black", "red", "siamese", "tabby", "white"}) if (!skip(shot("cat"))) {
				nbt = ",variant:\"minecraft:" + v + "\"";
				pose(ctx, sp, shot("cat"), "5_" + v, 35, 12);
			}
			if (!skip(shot("shulker"))) for (int c : new int[] {4, 9}) {
				nbt = ",Color:" + c + "b,Peek:40b";
				pose(ctx, sp, shot("shulker"), "5_iro" + c, 35, 12);
			}
			if (!skip(shot("fox"))) {
				nbt = ",Type:\"snow\"";
				pose(ctx, sp, shot("fox"), "5_yuki", 35, 12);
			}
			if (!skip(shot("rabbit"))) for (int c : new int[] {0, 1, 2, 4}) {
				nbt = ",RabbitType:" + c;
				pose(ctx, sp, shot("rabbit"), "5_iro" + c, 35, 12);
			}
			String[][] iro = {{"axolotl", "Variant:1", "wild"}, {"axolotl", "Variant:2", "gold"}, {"axolotl", "Variant:3", "cyan"}, {"axolotl", "Variant:4", "blue"},
				{"frog", "variant:\"minecraft:cold\"", "cold"}, {"frog", "variant:\"minecraft:warm\"", "warm"}, {"mooshroom", "Type:\"brown\"", "brown"},
				{"copper_golem", "weather_state:\"oxidized\"", "sabi"}, {"zombie_horse", "Tame:1b,equipment:{saddle:{id:\"minecraft:saddle\",count:1}}", "kura"},
				{"happy_ghast", "equipment:{body:{id:\"minecraft:white_harness\",count:1}}", "harness"}, {"salmon", "type:\"large\"", "large"}, {"salmon", "type:\"small\"", "small"}, {"tropical_fish", "Variant:917504", "small"}, {"tropical_fish", "Variant:67699456", "iro"}, {"zombie_nautilus", "variant:\"minecraft:warm\"", "warm"},
				{"camel_husk", "equipment:{saddle:{id:\"minecraft:saddle\",count:1}}", "kura"}, {"mule", "Tame:1b,ChestedHorse:1b", "hako"}, {"nautilus", "equipment:{body:{id:\"minecraft:diamond_nautilus_armor\",count:1},saddle:{id:\"minecraft:saddle\",count:1}}", "kura"}, {"llama", "Variant:2", "brown"}, {"llama", "Variant:3,Tame:1b,equipment:{body:{id:\"minecraft:red_carpet\",count:1}}", "carpet"}};
			for (String[] v : iro) if (!skip(shot(v[0]))) {
				nbt = "," + v[1];
				pose(ctx, sp, shot(v[0]), "5_" + v[2], 35, 12);
			}
			if (!skip(shot("vindicator"))) for (int v : new int[] {35, 0, 88}) {
				nbt = "";
				angry = true;
				pose(ctx, sp, shot("vindicator"), "5_osou" + v, v, 10);
				angry = false;
			}
			for (String k : new String[] {"camel", "strider"}) if (!skip(shot(k))) {
				nbt = ",equipment:{saddle:{id:\"minecraft:saddle\",count:1}}";
				pose(ctx, sp, shot(k), "5_kura", 35, 12);
			}
			if (!skip(shot("villager"))) {
				nbt = ",VillagerData:{profession:\"minecraft:librarian\",level:5,type:\"minecraft:desert\"}";
				pose(ctx, sp, shot("villager"), "5_shokugyo", 35, 12);
			}
			if (!skip(shot("horse"))) {
				nbt = ",Tame:1b,equipment:{saddle:{id:\"minecraft:saddle\",count:1},body:{id:\"minecraft:diamond_horse_armor\",count:1}}";
				pose(ctx, sp, shot("horse"), "5_kura", 35, 12);
			}
			nbt = "";
			if (SKILL_ONLY) {
				skills(ctx, sp);
				return;
			}
			if (!WORK.isEmpty()) return;
			// 子どもは元の姿のまま
			nbt = ",IsBaby:1b,Age:-9000";
			pose(ctx, sp, SHOTS[0], "5_kodomo", 35, 12);
			pose(ctx, sp, SHOTS[6], "5_kodomo", 35, 12);
			nbt = ",Color:14b";
			pose(ctx, sp, SHOTS[13], "5_iro", 35, 12);
			nbt = ",Sheared:1b";
			pose(ctx, sp, SHOTS[13], "5_karita", 35, 12);
			nbt = "";
			// 地上に立つドラゴン
			Shot d = new Shot("ender_dragon", 4.6, 19, 0);
			pose(ctx, sp, d, "7_tachi_naname", 38, 8);
			pose(ctx, sp, d, "7_tachi_shomen", 0, 5);
			pose(ctx, sp, d, "7_tachi_yoko", 88, 5);
			pose(ctx, sp, d, "7_tachi_ushiro", 145, 14);
			film(ctx, sp, d, "claw", 50, 12, 15, 24, 27);
			film(ctx, sp, d, "tail", 40, 14, 20, 26);
			film(ctx, sp, d, "charge", 70, 14, 26, 34);
			film(ctx, sp, d, "stomp", 50, 14, 21, 30);
			film(ctx, sp, d, "orbs", 55, 15, 19, 28);
			film(ctx, sp, new Shot("ender_dragon", 4, 27, 0), "beam", 62, 18, 28, 42, 56);
			film(ctx, sp, d, "shed", 40, 16, 23, 30, 50);
			pose(ctx, sp, d, "7_tachi_yoko2", 88, 5);
			film(ctx, sp, new Shot("creeper", 1.2, 5.8, 0), "shoot", 40, 24, 31, 33, 40);
			skills(ctx, sp);
			mega = false;
			for (Shot s : SHOTS) flow(ctx, sp, s);
			combat(ctx, sp);
			battle(ctx, sp);
			trap(ctx, sp);
			theEnd(ctx, sp);
		}
	}

	/** 三体の技: 撮影、当たる・避けるの確認、AIのままの戦い。 */
	private static void skills(ClientGameTestContext ctx, TestSingleplayerContext sp) {
		var sv = sp.getServer();
		mega = true;
		nbt = "";
		film(ctx, sp, new Shot("blaze", 1.6, 9, .4), "fist", 60, 10, 18, 24, 27, 32);
		film(ctx, sp, new Shot("breeze", 1.8, 12, 0), "tornado", 60, 14, 24, 32, 40);
		film(ctx, sp, new Shot("copper_golem", 1.6, 9, 0), "bolt", 60, 10, 18, 21, 33);
		mega = false;
		sv.runCommand("difficulty normal");
		sv.runCommand("gamerule natural_health_regeneration false");
		skill(ctx, sp, "blaze", "fist", 10, -1, 60, 8, 13);
		skill(ctx, sp, "blaze", "fist", 10, 28, 60, 0, 0);
		// 錆びた銅と避雷針に落としても、何も変わらない
		sv.runCommand(String.format("fill -1 %d 6 1 %d 8 minecraft:oxidized_copper", Y - 1, Y - 1));
		skill(ctx, sp, "copper_golem", "bolt", 7, -1, 60, 18, 18);
		int rust = sv.computeOnServer(server -> {
			int n = 0;
			for (int x = -1; x < 2; x++) for (int q = 6; q < 9; q++) if (net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(server.overworld().getBlockState(new net.minecraft.core.BlockPos(x, Y - 1, q)).getBlock()).getPath().equals("oxidized_copper")) n++;
			return n;
		});
		System.out.println("[combat] 銅の床 残り " + rust + (rust == 9 ? " OK" : " NG"));
		sv.runCommand(String.format("fill -1 %d 6 1 %d 8 minecraft:grass_block", Y - 1, Y - 1));
		skill(ctx, sp, "copper_golem", "bolt", 7, 26, 60, 6, 6);
		skill(ctx, sp, "breeze", "tornado", 8, -1, 120, 4, 8);
		// 壁ぎわで打っても、拳が届く
		sv.runCommand(String.format("fill 1 %d -2 1 %d 2 minecraft:stone", Y, Y + 3));
		sv.runCommand(String.format("fill -2 %d -2 -2 %d 2 minecraft:stone", Y, Y + 3));
		skill(ctx, sp, "blaze", "fist", 10, -1, 60, 8, 13);
		sv.runCommand(String.format("fill -2 %d -2 1 %d 2 minecraft:air", Y, Y + 3));
		// 溜めの途中で解除しても、姿勢が残らない
		stage(ctx, sp, "breeze", ",NoAI:1b,Silent:1b", .01, Y, 8);
		sv.runCommand("mega move @e[type=minecraft:breeze] tornado");
		ctx.waitTicks(8);
		sv.runCommand("mega @e[type=minecraft:breeze] false");
		ctx.waitTicks(5);
		String left = sv.computeOnServer(server -> find(server, "breeze").getPose().name());
		System.out.println("[combat] 途中で解除した姿勢 " + left + (left.equals("STANDING") ? " OK" : " NG"));
		// 銅のゴーレム: 怪物は襲い、何もしていないプレイヤーは襲わず、殴られたらやり返す
		stage(ctx, sp, "copper_golem", ",attributes:[{id:\"minecraft:movement_speed\",base:0}]", .01, Y, -6); // 歩いて射程の外へ出ないように
		sv.runCommand("summon minecraft:zombie 2 " + Y + " 7 {NoAI:1b,Silent:1b,PersistenceRequired:1b,Tags:[\"mato\"],equipment:{head:{id:\"minecraft:stone_button\",count:1}}}");
		String log = "";
		for (int i = 0; i < 14; i++) {
			ctx.waitTicks(10);
			if (i < 8) ctx.takeScreenshot(String.format("battle_golem_%02d", i));
			log += " " + state(sp, "copper_golem").replaceAll(" .*", "");
		}
		double z = sv.computeOnServer(server -> {
			LivingEntity e = find(server, "zombie");
			return e == null ? -1d : (double) e.getHealth();
		}), me = lost(sp);
		System.out.println("[combat] ゴーレム対ゾンビ ゾンビの体力 " + z + " 自分の減り " + me + log + (z < 20 && me == 0 ? " OK" : " NG"));
		sv.runCommand("kill @e[type=minecraft:zombie]");
		ctx.waitTicks(20);
		sv.runCommand("damage @e[type=minecraft:copper_golem,limit=1] 1 minecraft:player_attack by @a[limit=1]");
		for (int i = 0; i < 26 && lost(sp) == 0; i++) ctx.waitTicks(10); // 殴るのは1回だけ
		System.out.println("[combat] ゴーレムを殴る 自分の減り " + lost(sp) + " " + state(sp, "copper_golem") + (lost(sp) >= 6 ? " OK" : " NG"));
		for (String id : new String[] {"blaze", "breeze"}) {
			stage(ctx, sp, id, "", 0, Y, 12);
			sv.runCommand("tp @a 0 " + Y + " 12 180 0");
			sv.runCommand("effect give @a minecraft:resistance infinite 4 true");
			sv.runCommand("effect give @a minecraft:fire_resistance infinite 0 true");
			int n = 0;
			String last = "";
			for (int i = 0; i < 100; i++) {
				ctx.waitTicks(5);
				String now = state(sp, id).replaceAll(" .*", "");
				if (!now.equals(last) && !now.contains("none")) {
					n++;
					System.out.println("[battle] " + id + " " + i * 5 + " " + state(sp, id));
				}
				last = now;
				if (!now.contains("none") && n <= 2) ctx.takeScreenshot(String.format("battle_%s_%03d", id, i * 5));
			}
			System.out.println("[combat] " + id + " 500tickで技 " + n + "回" + (n >= 2 && n <= 5 ? " OK" : " NG"));
		}
		for (String c : new String[] {"effect clear @a", "gamerule natural_health_regeneration true", "difficulty easy", "gamemode spectator @a"}) sv.runCommand(c);
	}

	private static double lost(TestSingleplayerContext sp) {
		return sp.getServer().computeOnServer(server -> {
			var p = server.getPlayerList().getPlayers().get(0);
			return (double) (p.getMaxHealth() - p.getHealth());
		});
	}

	/** step>=0 なら、その時刻に横へ6ブロック避ける。 */
	private static void skill(ClientGameTestContext ctx, TestSingleplayerContext sp, String id, String move, double z, int step, int wait, double min, double max) {
		var sv = sp.getServer();
		stage(ctx, sp, id, ",NoAI:1b,Silent:1b", .01, Y, z);
		sv.runCommand("mega move @e[type=minecraft:" + id + "] " + move);
		double high = 0;
		for (int i = 0; i < wait; i++) {
			if (i == step) sv.runCommand(String.format(Locale.ROOT, "tp @a 6 %d %.1f", Y, z));
			ctx.waitTicks(1);
			high = Math.max(high, sv.computeOnServer(server -> server.getPlayerList().getPlayers().get(0).getY()) - Y);
		}
		double lost = lost(sp);
		boolean ok = lost >= min - .1 && lost <= max + .1 && (!move.equals("tornado") || high > 5 && high < 7);
		System.out.println("[combat] " + id + " " + move + (step < 0 ? " 棒立ち" : " 避ける") + " 減った体力 " + lost + " 予定 " + min + "〜" + max + " 最高 " + high + (ok ? " OK" : " NG"));
	}

	/** 技を出させて、決めた時刻に撮る。 */
	private static void film(ClientGameTestContext ctx, TestSingleplayerContext sp, Shot s, String move, double yaw, int... at) {
		pose(ctx, sp, s, "a_" + move + "_00", yaw, 8);
		sp.getServer().runCommand("mega move @e[type=minecraft:" + s.id + "] " + move);
		int now = 0;
		for (int t : at) {
			ctx.waitTicks(t - now);
			now = t;
			ctx.takeScreenshot(TestScreenshotOptions.of(String.format("%s_a_%s_%02d", s.id, move, t)).withSize(1600, 900));
		}
	}

	private static void stage(ClientGameTestContext ctx, TestSingleplayerContext sp, String id, String extra, double x, double y, double z) {
		var sv = sp.getServer();
		sv.runCommand("tp @e[type=!player] 0 -300 0");
		sv.runCommand("kill @e[type=!player]");
		sv.runCommand(String.format(Locale.ROOT, "tp @a %.2f %.2f %.2f 0 0", x, y, z));
		sv.runCommand("gamemode survival @a");
		sv.runCommand("effect clear @a");
		ctx.waitTicks(5);
		sv.runCommand("summon minecraft:" + id + " 0 " + Y + " 0 {PersistenceRequired:1b,Rotation:[0f,0f]" + extra + "}");
		sv.runCommand("mega @e[type=minecraft:" + id + "] true");
		sv.runOnServer(server -> server.getPlayerList().getPlayers().forEach(p -> {
			p.clearFire();
			p.setHealth(p.getMaxHealth());
		}));
		ctx.waitTicks(5);
	}

	/** 技ごとに、当たる所と避けられる所に立って、減った体力を確かめる（ノーマル、防具なし）。 */
	private static void combat(ClientGameTestContext ctx, TestSingleplayerContext sp) {
		var sv = sp.getServer();
		sv.runCommand("difficulty normal");
		sv.runCommand("gamerule natural_health_regeneration false");
		hit(ctx, sp, "claw", 0, 0, -5, 45, 16);
		hit(ctx, sp, "claw", 0, 0, 7, 45, 0);
		hit(ctx, sp, "tail", 6, 0, 0, 45, 8);
		hit(ctx, sp, "charge", 0, 0, -13, 60, 12);
		hit(ctx, sp, "charge", 8, 0, -10, 60, 0);
		hit(ctx, sp, "stomp", 9, 0, 0, 55, 8);
		sv.runCommand("setblock 9 " + Y + " 0 minecraft:stone");
		hit(ctx, sp, "stomp", 9, 1, 0, 55, 0);
		sv.runCommand("setblock 9 " + Y + " 0 minecraft:air");
		hit(ctx, sp, "beam", 0, 0, -20, 78, 5);
	}

	private static void hit(ClientGameTestContext ctx, TestSingleplayerContext sp, String move, double x, double up, double z, int wait, double want) {
		var sv = sp.getServer();
		stage(ctx, sp, "ender_dragon", ",NoAI:1b,Silent:1b", x + .5 * Math.signum(x), Y + up, z);
		sv.runCommand("mega move @e[type=minecraft:ender_dragon] " + move);
		ctx.waitTicks(wait);
		double lost = sv.computeOnServer(server -> {
			var p = server.getPlayerList().getPlayers().get(0);
			return (double) (p.getMaxHealth() - p.getHealth());
		});
		boolean ok = want == 0 ? lost == 0 : move.equals("beam") ? lost >= want : Math.abs(lost - want) < .1;
		System.out.println("[combat] " + move + " (" + x + "," + up + "," + z + ") 減った体力 " + lost + " 予定 " + want + (ok ? " OK" : " NG"));
	}

	private static String state(TestSingleplayerContext sp, String id) {
		return sp.getServer().computeOnServer(server -> {
			for (var level : server.getAllLevels()) for (Entity e : level.getAllEntities()) {
				if (e instanceof LivingEntity l && EntityType.getKey(e.getType()).getPath().equals(id)) {
					var p = server.getPlayerList().getPlayers().get(0);
					return String.format(Locale.ROOT, "技=%s 位置=%.1f,%.1f,%.1f 体力=%.0f/%.0f 相手まで=%.1f 相手の体力=%.1f", Moves.NAMES.get(Moves.id(e)), e.getX(), e.getY(), e.getZ(),
						l.getHealth(), l.getMaxHealth(), Math.sqrt(p.distanceToSqr(e)), p.getHealth());
				}
			}
			return "いない";
		});
	}

	/** AIを動かしたままの戦いを撮る。 */
	private static void battle(ClientGameTestContext ctx, TestSingleplayerContext sp) {
		var sv = sp.getServer();
		stage(ctx, sp, "creeper", "", 0, Y, 13);
		sv.runCommand("tp @a 0 " + Y + " 13 180 0");
		for (int i = 0; i < 16; i++) {
			if (i == 6) sv.runCommand("effect give @a minecraft:resistance infinite 4 true");
			ctx.waitTicks(10);
			if (i < 12) ctx.takeScreenshot(String.format("battle_creeper_%02d", i));
			System.out.println("[battle] creeper " + i * 10 + " " + state(sp, "creeper"));
		}
		for (int half = 0; half < 2; half++) {
			stage(ctx, sp, "ender_dragon", "", 0, Y, 20);
			sv.runCommand("effect give @a minecraft:resistance infinite 4 true");
			sv.runCommand("attribute @a[limit=1] minecraft:knockback_resistance base set 1");
			sv.runCommand("tp @a 0 " + Y + " 22 180 -8");
			if (half == 1) sv.runOnServer(server -> find(server, "ender_dragon").setHealth(150));
			for (int i = 0; i < 24; i++) {
				ctx.waitTicks(20);
				ctx.takeScreenshot(String.format("battle_dragon%d_%02d", half, i));
				System.out.println("[battle] dragon" + half + " " + i * 20 + " " + state(sp, "ender_dragon"));
			}
		}
		sv.runCommand("attribute @a[limit=1] minecraft:knockback_resistance base set 0");
	}

	/** 高い壁で囲んでも、跳び越えて出てくる。クリーパーの玉の間隔も測る。 */
	private static void trap(ClientGameTestContext ctx, TestSingleplayerContext sp) {
		var sv = sp.getServer();
		stage(ctx, sp, "ender_dragon", "", 0, Y, 20);
		sv.runCommand("effect give @a minecraft:resistance infinite 4 true");
		sv.runCommand(String.format("fill -4 %d -4 4 %d 4 minecraft:obsidian outline", Y, Y + 5));
		sv.runCommand(String.format("fill -3 %d -3 3 %d 3 minecraft:air", Y, Y + 6));
		for (int i = 0; i < 12; i++) {
			ctx.waitTicks(20);
			if (i % 2 == 1) ctx.takeScreenshot(String.format("trap_%02d", i));
			System.out.println("[battle] 壁 " + i * 20 + " " + state(sp, "ender_dragon"));
		}
		sv.runCommand(String.format("fill -4 %d -4 4 %d 4 minecraft:air", Y, Y + 6));
		stage(ctx, sp, "creeper", ",attributes:[{id:\"minecraft:movement_speed\",base:0}]", 0, Y, 20);
		sv.runCommand("attribute @a[limit=1] minecraft:knockback_resistance base set 1");
		sv.runCommand("effect give @a minecraft:resistance infinite 4 true");
		String last = "";
		for (int i = 0; i < 260; i++) {
			ctx.waitTicks(1);
			String now = state(sp, "creeper").contains("shoot") ? "shoot" : "none";
			if (now.equals("shoot") && !last.equals("shoot")) System.out.println("[battle] 玉の溜め開始 " + sv.computeOnServer(server -> server.overworld().getGameTime()));
			last = now;
			if (i % 65 == 0) System.out.println("[battle] 玉 " + state(sp, "creeper"));
		}
	}

	/** 本物のエンドで、倒す→メガシンカ→島に降りる→もう一度倒すと本当に終わる、を確かめる。 */
	private static void theEnd(ClientGameTestContext ctx, TestSingleplayerContext sp) {
		var sv = sp.getServer();
		sv.runCommand("tp @e[type=!player] 0 -300 0");
		sv.runCommand("kill @e[type=!player]");
		sv.runCommand("execute in minecraft:the_end run tp @a 30 75 0 90 0");
		sv.runCommand("effect give @a minecraft:resistance infinite 4 true");
		sv.runCommand("effect give @a minecraft:slow_falling infinite 0 true");
		String hit = "damage @e[type=minecraft:ender_dragon,limit=1] 2000 minecraft:player_attack by @a[limit=1]";
		for (int i = 0; i < 40 && state(sp, "ender_dragon").equals("いない"); i++) ctx.waitTicks(20);
		System.out.println("[end] 出現 " + state(sp, "ender_dragon"));
		ctx.waitTicks(60);
		// 柱(42,0)の向こう側の低い所で倒し、柱に引っかからずに島へ降りるかを見る
		sv.runCommand("execute in minecraft:the_end run tp @e[type=minecraft:ender_dragon] 62 78 0");
		sv.runCommand(hit);
		for (int i = 0; i < 12; i++) {
			ctx.waitTicks(20);
			System.out.println("[end] 進化後 " + i * 20 + " " + state(sp, "ender_dragon"));
			ctx.takeScreenshot(String.format("end_%02d", i));
		}
		for (int i = 0; i < 6; i++) {
			sv.runCommand(hit);
			ctx.waitTicks(15);
		}
		System.out.println("[end] 二度目 " + state(sp, "ender_dragon"));
		ctx.waitTicks(60);
		ctx.takeScreenshot("end_death");
		ctx.waitTicks(180);
		boolean done = sv.computeOnServer(server -> server.getLevel(net.minecraft.world.level.Level.END).getDragonFight().hasPreviouslyKilledDragon());
		System.out.println("[end] 決着 " + state(sp, "ender_dragon") + " 討伐済み=" + done);
	}

	/** 倒す→死なずにメガシンカ→体力が増える→もう一度倒すと死ぬ、の流れを確かめる。 */
	private static void flow(ClientGameTestContext ctx, TestSingleplayerContext sp, Shot s) {
		var sv = sp.getServer();
		pose(ctx, sp, s, "9_shinka0", 35, 12);
		float before = sv.computeOnServer(server -> find(server, s.id).getMaxHealth());
		String hit = "damage @e[type=minecraft:" + s.id + ",limit=1,sort=nearest] 2000 minecraft:player_attack by @p";
		if (s.id.equals("bee")) sv.runCommand("data merge entity @e[type=minecraft:bee,limit=1,sort=nearest] {HasStung:1b}");
		if (s.id.equals("creeper")) sv.runCommand("data merge entity @e[type=minecraft:creeper,limit=1,sort=nearest] {ignited:1b}");
		sv.runCommand(hit);
		ctx.waitTicks(3);
		if (s.id.equals("creeper")) sv.runCommand("data merge entity @e[type=minecraft:creeper,limit=1,sort=nearest] {ignited:1b}");
		ctx.waitTicks(17);
		boolean film = s.id.equals("creeper");
		if (film) ctx.takeScreenshot("creeper_9_shinka1");
		sv.runCommand(hit); // 演出中は傷つかない
		ctx.waitTicks(12);
		if (film) for (int i = 2; i < 7; i++) {
			ctx.takeScreenshot("creeper_9_shinka" + i);
			ctx.waitTicks(2);
		}
		ctx.waitTicks(40);
		String r = sv.computeOnServer(server -> {
			LivingEntity e = find(server, s.id);
			if (e == null || !e.isAlive()) return "いなくなった";
			if (!MegaMod.isMega(e)) return "メガシンカしていない";
			if (Math.abs(e.getMaxHealth() - before * MegaMod.healthMultiplier()) > .01) return "最大体力 " + before + "→" + e.getMaxHealth();
			if (e instanceof Bee b && b.hasStung()) return "針が戻っていない";
			if (e.getHealth() < e.getMaxHealth() - 3) return "体力が満タンでない " + e.getHealth() + "/" + e.getMaxHealth();
			return "";
		});
		System.out.println("[flow] " + s.id + " " + before + " " + (r.isEmpty() ? "OK" : r));
		if (!r.isEmpty()) throw new AssertionError(s.id + ": " + r);
		sv.runCommand(hit);
		ctx.waitTicks(30);
		boolean gone = sv.computeOnServer(server -> {
			LivingEntity e = find(server, s.id);
			return e == null || !e.isAlive() || (s.id.equals("slime") || s.id.equals("magma_cube") || s.id.equals("sulfur_cube")) && !MegaMod.isMega(e) || e instanceof EnderDragon d && d.getHealth() <= 1;
		});
		System.out.println("[flow] " + s.id + " 二度目 " + (gone ? "OK" : "倒れない"));
		if (s.id.equals("slime") || s.id.equals("magma_cube") || s.id.equals("sulfur_cube")) {
			String kids = sv.computeOnServer(server -> {
				int n = 0, m = 0;
				for (Entity e : server.overworld().getAllEntities()) if (EntityType.getKey(e.getType()).getPath().equals(s.id)) {
					n++;
					if (MegaMod.isMega(e)) m++;
				}
				return n + " 匹、うちメガ " + m;
			});
			System.out.println("[flow] " + s.id + " 分裂後 " + kids);
		}
		if (!gone) throw new AssertionError(s.id + ": 二度目に倒れない");
	}

	/** 舞台の上にいる、その種類のmob。 */
	private static LivingEntity find(MinecraftServer server, String id) {
		for (Entity e : server.overworld().getAllEntities()) {
			if (e instanceof LivingEntity l && l.getY() > 100 && EntityType.getKey(e.getType()).getPath().equals(id)) return l;
		}
		return null;
	}

	/** 撮影と流れテストが毎回同じになるように決めておく中身。 */
	private static String extra(String id) {
		return switch (id) {
			case "vindicator" -> ",equipment:{mainhand:{id:\"minecraft:iron_axe\",count:1}}";
			case "zombified_piglin" -> ",equipment:{mainhand:{id:\"minecraft:golden_sword\",count:1}}";
			case "piglin_brute" -> ",IsImmuneToZombification:1b,equipment:{mainhand:{id:\"minecraft:golden_axe\",count:1}}";
			case "bogged" -> ",equipment:{mainhand:{id:\"minecraft:bow\",count:1}}";
			case "tropical_fish" -> ",Variant:65793"; // 大きい体、橙に白
			case "parched" -> ",equipment:{mainhand:{id:\"minecraft:bow\",count:1}}";
			case "salmon" -> ",type:\"medium\"";
			case "piglin", "hoglin" -> ",IsImmuneToZombification:1b";
			case "slime", "magma_cube" -> ",Size:3";
			case "pillager" -> ",equipment:{mainhand:{id:\"minecraft:crossbow\",count:1}}";
			case "horse" -> ",Variant:3";
			case "stray" -> ",equipment:{mainhand:{id:\"minecraft:bow\",count:1}}";
			case "axolotl" -> ",Variant:0";
			case "llama" -> ",Variant:1";
			case "mooshroom" -> ",Type:\"red\"";
			case "frog" -> ",variant:\"minecraft:temperate\"";
			case "fox" -> ",Type:\"red\"";
			default -> "";
		};
	}

	private static Shot shot(String id) {
		for (Shot s : SHOTS) if (s.id.equals(id)) return s;
		throw new IllegalArgumentException(id);
	}

	private static void pose(ClientGameTestContext ctx, TestSingleplayerContext sp, Shot s, String name, double yaw, double pitch) {
		var sv = sp.getServer();
		sv.runCommand("tp @e[type=!player] 0 -300 0");
		sv.runCommand("kill @e[type=!player]");
		sv.runCommand("setblock 0 " + Y + " 0 minecraft:air"); // スノーゴーレムが残した雪を消す
		ctx.waitTicks(4);
		sv.runCommand(String.format(Locale.ROOT, "summon minecraft:%s 0 %.2f 0 {NoAI:1b,Silent:1b,PersistenceRequired:1b,NoGravity:1b,Rotation:[0f,0f]%s%s}", s.id, Y + s.up, extra(s.id), nbt));
		if (s.id.equals("ender_dragon") || s.id.contains("nautilus")) yaw += 180; // 竜は前後が逆向きに出る。オウムガイは殻を先にして泳ぐので、顔の側から撮る
		if (mega) sv.runCommand("mega @e[type=minecraft:" + s.id + ",y=" + (Y - 5) + ",dy=60,x=-30,dx=60,z=-30,dz=60] true");
		if (angry) sv.runOnServer(server -> ((net.minecraft.world.entity.Mob) find(server, s.id)).setAggressive(true));
		double a = Math.toRadians(yaw), b = Math.toRadians(pitch), ty = Y + s.up + s.eye;
		// tp は足の位置なので、目の高さ 1.62 を引く。向きは目からの角度で指定する
		double cx = Math.sin(a) * Math.cos(b) * s.dist, cz = Math.cos(a) * Math.cos(b) * s.dist, cy = ty + Math.sin(b) * s.dist;
		sv.runCommand(String.format(Locale.ROOT, "tp @a %.3f %.3f %.3f %.2f %.2f", cx, cy - 1.62, cz, 180 - yaw, pitch));
		ctx.waitTicks(14);
		ctx.takeScreenshot(TestScreenshotOptions.of(s.id + "_" + name).withSize(1600, 900));
	}

	/** 元のモデルの部位名・箱の範囲・置かれている位置と角度を記録する（飾りの位置合わせに使う）。 */
	private static void dump() {
		EntityModelSet set = EntityModelSet.vanilla();
		ModelLayers.getKnownLocations().sorted(java.util.Comparator.comparing(Object::toString)).forEach(l -> {
			TreeMap<String, String> t = new TreeMap<>();
			set.bakeLayer(l).visit(new PoseStack(), (p, path, i, c) -> {
				var at = p.pose().getTranslation(new org.joml.Vector3f()).mul(16);
				var r = p.pose().getUnnormalizedRotation(new org.joml.Quaternionf()).getEulerAnglesZYX(new org.joml.Vector3f()).mul((float) (180 / Math.PI));
				t.put(path + "#" + i, String.format(Locale.ROOT, "%.1f %.1f %.1f / %.1f %.1f %.1f @ %.1f %.1f %.1f r %.0f %.0f %.0f", c.minX, c.minY, c.minZ, c.maxX, c.maxY, c.maxZ, at.x, at.y, at.z, r.x, r.y, r.z));
			});
			t.forEach((k, v) -> System.out.println("[parts] " + l.model().getPath() + "|" + l.layer() + " " + k + " = " + v));
		});
	}
}
