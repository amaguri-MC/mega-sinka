package amaguri.mega.test;

import amaguri.mega.client.MegaModels;
import com.mojang.blaze3d.vertex.PoseStack;
import java.util.Locale;
import java.util.TreeMap;
import java.util.concurrent.CompletableFuture;
import net.fabricmc.fabric.api.client.gametest.v1.FabricClientGameTest;
import net.fabricmc.fabric.api.client.gametest.v1.context.ClientGameTestContext;
import net.fabricmc.fabric.api.client.gametest.v1.context.TestSingleplayerContext;
import net.fabricmc.fabric.api.client.gametest.v1.screenshot.TestScreenshotOptions;
import net.minecraft.client.model.geom.EntityModelSet;
import net.minecraft.client.model.geom.ModelLayerLocation;
import net.minecraft.resources.Identifier;

/** 元の姿とメガ進化後を同じ構図で撮る。 */
public class MegaShotsClientGameTest implements FabricClientGameTest {
	/** 種類, 見る中心の高さ, 距離, 足元の高さ */
	private record Shot(String id, double eye, double dist, double up) {}

	private static final Shot[] SHOTS = {
		new Shot("zombie", 1.25, 5.2, 0), new Shot("skeleton", 1.35, 5.6, 0), new Shot("creeper", 1.2, 5.8, 0), new Shot("spider", .9, 6.4, 0),
		new Shot("enderman", 1.9, 7.4, 0), new Shot("witch", 1.45, 6.4, 0), new Shot("cow", 1.2, 6.6, 0), new Shot("chicken", .95, 4.8, 0),
		new Shot("wolf", .85, 4.8, 0), new Shot("bee", .9, 6, .8), new Shot("iron_golem", 1.8, 7.8, 0), new Shot("ender_dragon", 2, 21, 4)};
	private static final int Y = 200;
	private static String nbt = "";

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
			reload(ctx, false);
			for (Shot s : SHOTS) pose(ctx, sp, s, "0_moto", 35, 12);
			reload(ctx, true);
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
		}
	}

	private static void reload(ClientGameTestContext ctx, boolean on) {
		CompletableFuture<Void> f = ctx.computeOnClient(mc -> {
			MegaModels.enabled = on;
			return mc.reloadResourcePacks();
		});
		ctx.waitFor(mc -> f.isDone(), 2400);
		ctx.waitTicks(80);
	}

	private static void pose(ClientGameTestContext ctx, TestSingleplayerContext sp, Shot s, String name, double yaw, double pitch) {
		var sv = sp.getServer();
		sv.runCommand("tp @e[type=!player] 0 -300 0");
		sv.runCommand("kill @e[type=!player]");
		ctx.waitTicks(4);
		sv.runCommand(String.format(Locale.ROOT, "summon minecraft:%s 0 %.2f 0 {NoAI:1b,Silent:1b,PersistenceRequired:1b,NoGravity:1b,Rotation:[0f,0f]%s}", s.id, Y + s.up, nbt));
		if (s.id.equals("ender_dragon")) yaw += 180; // 竜だけ前後が逆向きに出る
		double a = Math.toRadians(yaw), b = Math.toRadians(pitch), ty = Y + s.up + s.eye;
		// tp は足の位置なので、目の高さ 1.62 を引く。向きは目からの角度で指定する
		double cx = Math.sin(a) * Math.cos(b) * s.dist, cz = Math.cos(a) * Math.cos(b) * s.dist, cy = ty + Math.sin(b) * s.dist;
		sv.runCommand(String.format(Locale.ROOT, "tp @a %.3f %.3f %.3f %.2f %.2f", cx, cy - 1.62, cz, 180 - yaw, pitch));
		ctx.waitTicks(14);
		ctx.takeScreenshot(TestScreenshotOptions.of(s.id + "_" + name).withSize(1600, 900));
	}

	/** 元のモデルの部位名と箱の範囲を記録する（飾りの位置合わせに使う）。 */
	private static void dump() {
		boolean was = MegaModels.enabled;
		MegaModels.enabled = false;
		EntityModelSet set = EntityModelSet.vanilla();
		for (Shot s : SHOTS) {
			TreeMap<String, String> t = new TreeMap<>();
			set.bakeLayer(new ModelLayerLocation(Identifier.withDefaultNamespace(s.id), "main")).visit(new PoseStack(), (p, path, i, c) ->
				t.put(path + "#" + i, String.format(Locale.ROOT, "%.1f %.1f %.1f / %.1f %.1f %.1f", c.minX, c.minY, c.minZ, c.maxX, c.maxY, c.maxZ)));
			t.forEach((k, v) -> System.out.println("[parts] " + s.id + " " + k + " = " + v));
		}
		MegaModels.enabled = was;
	}
}
