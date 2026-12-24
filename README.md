# 3c_Mega Evolution

mobがメガ進化した姿になる Fabric MOD（Minecraft 26.2・クライアント側）。

- 元のmobのモデルと画像はこのリポジトリに入っていない。ゲームが読み込んだモデルの体型を起動時に変え、自作の飾りを重ねる
- 飾りの形と体型は `tools/defs.js`。`node tools/bake.js` で `src/client/resources` に書き出す
- GitHub Actions がビルドし、元の姿とメガ進化後のスクリーンショットを `shots-mega`、jar を `builds-mega` ブランチに置く
