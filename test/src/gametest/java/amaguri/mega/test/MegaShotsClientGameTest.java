package amaguri.mega.test;

import amaguri.mega.MegaMod;
import amaguri.mega.client.GroundDragon;
import com.mojang.blaze3d.vertex.PoseStack;
import java.util.Locale;
import java.util.TreeMap;
import net.fabricmc.fabric.api.attachment.v1.AttachmentTarget;
import net.fabricmc.fabric.api.client.gametest.v1.FabricClientGameTest;
import net.fabricmc.fabric.api.client.gametest.v1.context.ClientGameTestContext;
import net.fabricmc.fabric.api.client.gametest.v1.context.TestSingleplayerContext;
import net.fabricmc.fabric.api.client.gametest.v1.screenshot.TestScreenshotOptions;
import net.minecraft.client.model.geom.EntityModelSet;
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
		new Shot("wolf", .85, 4.8, 0), new Shot("bee", .9, 6, .8), new Shot("iron_golem", 1.8, 7.8, 0), new Shot("ender_dragon", 2, 21, 4)};
	private static final int Y = 200;
	private static String nbt = "";
	private static boolean mega;
	private static boolean ground;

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
			for (Shot s : SHOTS) pose(ctx, sp, s, "0_moto", 35, 12);
			mega = true;
			for (Shot s : SHOTS) {
				pose(ctx, sp, s, "1_mega", 35, 12);
				pose(ctx, sp, s, "2_ushiro", 150, 18);
				pose(ctx, sp, s, "6_naname", 62, 16);
				pose(ctx, sp, s, "3_yoko", 88, 6);
				pose(ctx, sp, s, "4_shomen", 0, 6);
			}
			// 子どもは元の姿のまま
			nbt = ",IsBaby:1b,Age:-9000";
			pose(ctx, sp, SHOTS[0], "5_kodomo", 35, 12);
			pose(ctx, sp, SHOTS[6], "5_kodomo", 35, 12);
			nbt = "";
			// 地上に立つドラゴン
			ground = true;
			Shot d = new Shot("ender_dragon", 4.6, 19, 0);
			pose(ctx, sp, d, "7_tachi_naname", 38, 8);
			pose(ctx, sp, d, "7_tachi_shomen", 0, 5);
			pose(ctx, sp, d, "7_tachi_yoko", 88, 5);
			pose(ctx, sp, d, "7_tachi_ushiro", 145, 14);
			for (int i = 0; i < 4; i++) {
				GroundDragon.testWalk = (float) (i * Math.PI / 2);
				pose(ctx, sp, d, "8_aruki" + i, 75, 5);
			}
			GroundDragon.testWalk = Float.NaN;
			ground = false;
			mega = false;
			for (Shot s : SHOTS) flow(ctx, sp, s);
		}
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
			return e == null || !e.isAlive() || e instanceof EnderDragon d && d.getHealth() <= 1;
		});
		System.out.println("[flow] " + s.id + " 二度目 " + (gone ? "OK" : "倒れない"));
		if (!gone) throw new AssertionError(s.id + ": 二度目に倒れない");
	}

	/** 舞台の上にいる、その種類のmob。 */
	private static LivingEntity find(MinecraftServer server, String id) {
		for (Entity e : server.overworld().getAllEntities()) {
			if (e instanceof LivingEntity l && l.getY() > 100 && EntityType.getKey(e.getType()).getPath().equals(id)) return l;
		}
		return null;
	}

	private static void pose(ClientGameTestContext ctx, TestSingleplayerContext sp, Shot s, String name, double yaw, double pitch) {
		var sv = sp.getServer();
		sv.runCommand("tp @e[type=!player] 0 -300 0");
		sv.runCommand("kill @e[type=!player]");
		ctx.waitTicks(4);
		sv.runCommand(String.format(Locale.ROOT, "summon minecraft:%s 0 %.2f 0 {NoAI:1b,Silent:1b,PersistenceRequired:1b,NoGravity:1b,Rotation:[0f,0f]%s}", s.id, Y + s.up, nbt));
		if (s.id.equals("ender_dragon")) yaw += 180; // 竜だけ前後が逆向きに出る
		if (mega) sv.runCommand("mega @e[type=minecraft:" + s.id + ",y=" + (Y - 5) + ",dy=60,x=-30,dx=60,z=-30,dz=60] true");
		if (ground) sv.runOnServer(server -> ((AttachmentTarget) find(server, s.id)).setAttached(MegaMod.GROUND, true));
		double a = Math.toRadians(yaw), b = Math.toRadians(pitch), ty = Y + s.up + s.eye;
		// tp は足の位置なので、目の高さ 1.62 を引く。向きは目からの角度で指定する
		double cx = Math.sin(a) * Math.cos(b) * s.dist, cz = Math.cos(a) * Math.cos(b) * s.dist, cy = ty + Math.sin(b) * s.dist;
		sv.runCommand(String.format(Locale.ROOT, "tp @a %.3f %.3f %.3f %.2f %.2f", cx, cy - 1.62, cz, 180 - yaw, pitch));
		ctx.waitTicks(14);
		ctx.takeScreenshot(TestScreenshotOptions.of(s.id + "_" + name).withSize(1600, 900));
	}

	/** 元のモデルの部位名と箱の範囲を記録する（飾りの位置合わせに使う）。 */
	private static void dump() {
		EntityModelSet set = EntityModelSet.vanilla();
		for (Shot s : SHOTS) {
			TreeMap<String, String> t = new TreeMap<>();
			set.bakeLayer(new ModelLayerLocation(Identifier.withDefaultNamespace(s.id), "main")).visit(new PoseStack(), (p, path, i, c) ->
				t.put(path + "#" + i, String.format(Locale.ROOT, "%.1f %.1f %.1f / %.1f %.1f %.1f", c.minX, c.minY, c.minZ, c.maxX, c.maxY, c.maxZ)));
			t.forEach((k, v) -> System.out.println("[parts] " + s.id + " " + k + " = " + v));
		}
	}
}
