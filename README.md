# 東方キャラ性格診断

[简体中文](./README.zh-CN.md)

36問の質問に答えると、16タイプ分類をさらに細分化して、東方Projectのキャラクター137人の中からいちばん近い1人を出す診断です。

東方Projectの非公式ファン作品です。公式のMBTI®検査ではありません。

## 遊び方

公開物は `docs/` にまとまっています(GitHub Pages はこのフォルダを配信)。`docs/index.html` をブラウザで開くだけで動きます。ビルドは不要です。`tools/` は内部用で、公開サイトからは見えません。

ローカルサーバーで開く場合:

```bash
node tools/serve.mjs 4173
```

## 多言語版

日本語版は従来のトップ、簡体字中国語版は `/zh/`、英語版は `/en/` です。中国語版と英語版は `docs/zh/index.html` と `docs/en/index.html` からも遊べます。サイト上で言語を切り替えても、回答の途中経過と結果を引き継げます。

中国語版と英語版では、画面、全36問、全137人のキャラクター紹介と42件の登場作品名を翻訳しています。画面の文言は `tools/i18n/messages.mjs`、設問・キャラクター・作品の翻訳は `tools/i18n/content.mjs` と `tools/i18n/profiles.mjs` にあります。

初回は `npm install` を実行してください。`npm run build` で `docs/` のページ、言語データ、共有ページと画像を再生成します。公開先を変更する場合は、プロジェクトのパスを含む URL を `TOHO_SITE_URL` に指定してください。公開前に `npm run build -- --release` を実行すると、未翻訳の項目があればビルドが停止します。

## 仕組み

- 基本4軸(外向/内向・直観/感覚・思考/感情・計画/気まま)で16タイプを決めます。
- サブ4軸(泰然/繊細・策士/素直・好戦/温和・老成/無邪気)を加えた8軸で、同じタイプの中からいちばん近いキャラを選びます。
- 設問と判定ロジックは `logic.js`、画面は `app.js` と `style.css` にあります。

## データの直し方

`data.js` は生成物なので直接編集しません。

1. `tools/profiles/part*.json`(各キャラの8軸スコアと紹介文)か `tools/overrides.json`(個別の上書き)を編集する
2. `node tools/build-data.mjs` で `data.js` を作り直す
3. `node tools/test.mjs` で全キャラが結果に出うることを確認する

全キャラの表示テキスト(名前・読み・タイプ・サブタイプ・キャッチ・主属性・紹介文・登場原作・8軸の値・各リンク)は `tools/review.html` で一覧できます(`node tools/serve.mjs 4173` のあと http://localhost:4173/tools/review.html 。公開サイトには含まれません)。字数や読みの抜け、リンクのない登場原作などの気になる点には自動で印が付き、検索・タイプ別・「注意があるキャラだけ」で絞り込めます。チェックの目安はファイル内の `CHECKS` で変えられます。

「編集モード」にすると、キャッチ・主属性・紹介文をその場で書き換えられます(字数や印もその場で更新)。直した内容はそのブラウザに一時保存され、「変更を書き出す」で `tools/overrides.json`(いまの中身＋直した分)をダウンロード・コピーできます。そのファイルで `tools/overrides.json` を置き換えて `node tools/build-data.mjs` を実行すると `data.js` に反映されます(中身をチャットに貼って頼んでもよい)。

結果と図鑑の詳細には、東方我楽多叢誌「週刊東方キャラクター」のキャラ記事へのボタンを出します(対応表は `tools/garakuta.json`。記事がない名無しの本読み妖怪と稗田阿求は連載の一覧へ)。

キャラ画像は `tools/import-art.mjs` で素材フォルダから `tools/art-src/<id>.png`(原本)に取り込み、`node tools/webp.mjs` で `docs/img/chars/<id>.webp`(公開用、約1/3の容量)にしています(対応表は `tools/art-map.json`。`npm install` で sharp が入ります)。

## クレジット

- イラスト: 粗茶 https://x.com/socha1980
- 性格の参考: ピクシブ百科事典の各キャラクター記事 https://dic.pixiv.net/
- 東方Projectの二次創作ガイドライン(https://touhou-project.news/guideline/)の範囲内で作っています

イラストの著作権は作者に帰属します。無断での転載・再配布はしないでください。

## ドパガキモード

36問が多い人向けに、5問だけで無理やり決めるモードです(`logic.js` の `QUICK_COUNT`・`quickPick`・`quickScore`)。5問は毎回ランダムに選びます(基本4軸から1問ずつ、サブ4軸のうち1軸から1問)。残りの軸と「どちらでもない」だった軸はサイコロで決めるので、結果は当たりません。

## 共有(SNS・OGP)

結果ページの「結果をシェア」から、X への投稿・画像の共有/保存・リンクのコピーができます。

- 各言語の `s/<id>.html` と `s/<id>-q.html` は、その言語の共有プレビューを設定し、キャラのページへ移動します。OGP の画像には `img/og/preview/` の文字なし画像を共通で使います。
- 保存用の画像は、選んだ言語の文言を入れてブラウザで作ります。シンプル版は 1200×630、詳細版は 1200×900 です。ローカルファイルを直接開いて画像生成が制限される場合は、文字なしのプレビュー画像を表示します。
- 共有ページとプレビュー画像は `npm run build` で更新します。

結果ページには「あなたと相性のいいキャラ」も出します。直観/感覚だけが同じで、ほかの7軸が反対のキャラほど上に来ます(`logic.js` の `compat`)。

CSS/JS のキャッシュ用のバージョン値は内容に応じて生成します。画面や動きを変更したら `npm run build` でページを更新してください。

キャラ名の読みと主な登場原作は `tools/meta.json` にあります(読みは漢字を含む名前だけ。作品は初登場を先頭に2〜4件。今は手に入らない旧作(靈異伝・封魔録・幻想郷・夢時空・怪綺談)は載せない)。直したら `node tools/build-data.mjs` で `data.js` に反映されます。

登場原作のリンク先は `tools/works.json` にあります。ゲームと音楽CDは Steam(なければ東方やおよろず商店)、書籍・漫画は単行本1巻(シリーズ最初の巻)の KADOKAWA か BOOK☆WALKER の紹介ページ、どちらにもない一迅社の本(求聞史紀・求聞口授)は一迅社の書誌ページです。

姓と名で分けたふりがなは `tools/ruby.json` にあります(`[["博麗","はくれい"],["霊夢","れいむ"]]` の形。読みのない部分は `null`)。

日本語版と英語版の Zen Maru Gothic、簡体字中国語版の 975 圆体は `docs/fonts/` から配信しています。中国語フォントの WOFF2 サブセットは、上流の 26.07.26 版をもとに `tools/subset-zh-font.mjs` で生成できます。内部用のテキストチェックページは `node tools/serve.mjs 4173` のあと http://localhost:4173/tools/review.html で開けます(公開サイトには含まれません)。

## 解析(GoatCounter)

この fork では計測と診断結果の割合表示を初期設定で無効にしています。計測を使う場合は、ビルド時に `TOHO_GOATCOUNTER_SITE` に自身のサイトコードを指定します。割合表示を使う場合は、さらに `TOHO_STATS_PATH` に fork の集計ファイルの `docs/` からの相対パスを指定します。Cookie は使いません。計測対象はページ(`/`, `/quiz`, `/quiz-quick`, `/result`, `/result-quick`, `/zukan`, `/c/<id>`)とイベント(`start/full|quick`、`result-char/<id>`、`result-type/<MBTI>`、`mode/full|quick`、`share/open|x|image|save|link`、`garakuta/<id>`、`work/<作品名>`)です。

## ライセンス

- プログラム(HTML・CSS・JavaScript、tools/ のスクリプト)は MIT License(LICENSE を参照)。
- キャラクターイラストの著作権は粗茶さんにあり、このリポジトリのライセンスには含まれません。無断での転載・再配布はしないでください。
- キャラクターの紹介文・判定データは本サイト用に書き起こしたもので、東方Projectの二次創作ガイドラインの範囲内で作った二次創作物です。
- Zen Maru Gothic は SIL Open Font License 1.1 で配布されているフォントです(docs/fonts/)。
- 975 圆体も SIL Open Font License 1.1 に従って配布しています。[OFL.txt](./docs/fonts/975-yuan/OFL.txt)

作者: [@nishikawa_huton](https://x.com/nishikawa_huton)
