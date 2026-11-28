# 东方角色性格测试

[日本語](./README.md)

回答 36 道题后，测试会在 16 种性格类型的基础上进一步细分，从东方 Project 的 137 位角色中找出与你性格最接近的一位。

这是东方 Project 的非官方同人作品，并非官方 MBTI® 测验。

## 玩法

网站文件集中在 `docs/` 目录，由 GitHub Pages 发布。直接用浏览器打开 `docs/index.html` 即可游玩，无需构建。`tools/` 目录仅供内部使用，公开网站无法访问。

也可以启动本地服务器：

```bash
node tools/serve.mjs 4173
```

## 多语言版本

日本語、简体中文和 English 分别位于站点根目录、`/zh/` 和 `/en/`。启动本地服务器后可访问 [简体中文版](http://localhost:4173/zh/) 和 [英文版](http://localhost:4173/en/)，也可以直接打开 `docs/zh/index.html` 或 `docs/en/index.html` 做题。网站上的语言切换会保留答题进度和结果。

中英文覆盖界面、全部 36 道题、137 位角色的完整资料和 42 部登场作品。界面文案在 `tools/i18n/messages.mjs`，题目、角色和作品译文在 `tools/i18n/content.mjs` 和 `tools/i18n/profiles.mjs`。

首次生成前运行 `npm install`。修改后运行 `npm run build`，重新生成 `docs/` 下的三语言入口、语言数据、分享页和无字预览图。用 `TOHO_SITE_URL` 指定发布基址，GitHub Pages 的项目站点需包含仓库路径。发布前可运行 `npm run build -- --release`，构建遇到缺少的译文时会停止。

## 测试原理

- 根据外向／内向、直觉／感觉、思考／情感、计划／随性这 4 个基本维度确定 16 种类型中的一种。
- 再加上沉着／敏感、善谋／率直、好战／温和、老成／天真这 4 个辅助维度，综合 8 个维度的分数，从同类型中选出与你最接近的角色。
- 题目和判定逻辑在 `logic.js` 中，界面由 `app.js` 和 `style.css` 实现。

## 修改数据

`data.js` 由脚本生成，请编辑源数据：

1. 编辑 `tools/profiles/part*.json`（各角色在 8 个维度上的分数及简介）或 `tools/overrides.json`（单独覆盖部分数据）。
2. 运行 `node tools/build-data.mjs` 重新生成 `data.js`。
3. 运行 `node tools/test.mjs`，确认每位角色都有机会出现在测试结果中。

`tools/review.html` 列出了所有角色的展示内容，包括姓名、读音、类型、子类型、一句话简介、主要特征、角色介绍、登场原作、8 个维度的分值及相关链接。运行 `node tools/serve.mjs 4173` 后，访问 [本地文本检查页](http://localhost:4173/tools/review.html)。这个页面仅供内部使用。页面会自动标记需要检查的问题，例如字数、缺少读音或登场原作缺少链接。你可以搜索、按类型筛选，也可以只显示有提醒的角色。检查规则可在文件的 `CHECKS` 中调整。

开启「編集モード」（编辑模式）后，可以直接修改一句话简介、主要特征和角色介绍，字数和提醒会同步更新。修改会暂存在当前浏览器中。点击「変更を書き出す」（导出修改），即可下载或复制合并了现有内容和本次修改的 `tools/overrides.json`。用导出的文件替换仓库中的 `tools/overrides.json`，再运行 `node tools/build-data.mjs`，修改就会写入 `data.js`。也可以把导出的内容贴到聊天中，请人代为处理。

测试结果和图鉴详情页会提供前往东方我乐多丛志「周刊东方角色」对应文章的按钮。角色与文章的对应关系见 `tools/garakuta.json`。无名的读书妖怪与稗田阿求没有专文，按钮会指向连载目录。

使用 `tools/import-art.mjs` 从素材目录导入角色图片，原图保存为 `tools/art-src/<id>.png`。运行 `node tools/webp.mjs` 后，生成用于发布的 `docs/img/chars/<id>.webp`，文件大小约为原图的三分之一。图片对应表在 `tools/art-map.json` 中。运行 `npm install` 即可安装所需的 sharp。

## 鸣谢

- 插画由粗茶绘制。[粗茶的 X 账号](https://x.com/socha1980)
- 角色性格参考了 Pixiv 百科全书中的角色条目。[Pixiv 百科全书](https://dic.pixiv.net/)
- 本作品遵循东方 Project 的二次创作指南。[东方 Project 二次创作指南](https://touhou-project.news/guideline/)

插画版权归作者所有，请勿擅自转载或再分发。

## 多巴胺小鬼模式（ドパガキモード）

如果觉得 36 道题太多，这个模式只用 5 道题就给出结果。实现见 `logic.js` 中的 `QUICK_COUNT`、`quickPick` 和 `quickScore`。每次都会随机选题，4 个基本维度各抽 1 道，再从 4 个辅助维度中随机选 1 个维度抽 1 道。其余维度和回答「どちらでもない」（两者都不是）的维度都靠掷骰子决定，所以结果不太准。

## 分享（社交媒体与 OGP）

在结果页点击「結果をシェア」（分享结果），即可发布到 X、分享或保存图片，以及复制链接。

- 各语言的 `s/<id>.html` 和 `s/<id>-q.html` 提供社交预览文案，并跳转到对应语言的角色页。三种语言共用 `img/og/preview/` 下的 1200×630 无字配图。
- 网站在浏览器中生成带当前语言文字的结果卡。简版为 1200×630，详版为 1200×900。直接从本地文件打开时，如果浏览器限制图片合成，分享面板会提供无字预览图。
- 运行 `npm run build` 更新静态分享页和预览图。

结果页也会显示「あなたと相性のいいキャラ」（与你合得来的角色）。直觉／感觉维度与你一致、其余 7 个维度中与你相反的维度越多，角色的排名就越靠前。实现见 `logic.js` 中的 `compat`。

站点构建会根据 CSS 和 JavaScript 文件内容更新缓存版本。修改界面或交互后，运行 `npm run build` 更新页面。

角色姓名的读音和主要登场原作保存在 `tools/meta.json`。只给包含汉字的姓名标注读音。每位角色列出 2 至 4 部作品，首部为初登场作品。目前已无法入手的旧作（《灵异传》《封魔录》《幻想乡》《梦时空》《怪绮谈》）不收录。修改后运行 `node tools/build-data.mjs`，即可更新 `data.js`。

登场原作的链接保存在 `tools/works.json`。游戏和音乐 CD 优先链接到 Steam，找不到时链接到东方八百万商店。书籍和漫画链接到 KADOKAWA 或 BOOK☆WALKER 上的单行本第 1 卷（系列首卷）介绍页。《求闻史纪》和《求闻口授》在这两处都没有介绍页，因此链接到一迅社的书目页。

姓和名分开标注的假名读音保存在 `tools/ruby.json`，格式为 `[["博麗","はくれい"],["霊夢","れいむ"]]`。无需标注读音的部分填 `null`。

简中使用 975 圆体，日文和英文使用 Zen Maru Gothic。字体由 `docs/fonts/` 直接提供。简中字体为上游 26.07.26 版的两个 WOFF2 子集，可用 `tools/subset-zh-font.mjs` 按当前译文重新生成。运行 `node tools/serve.mjs 4173` 后，可访问 [本地文本检查页](http://localhost:4173/tools/review.html)。这个页面仅供内部使用。

## 访问统计（GoatCounter）

fork 默认关闭访问统计及角色命中率展示。构建时可通过 `TOHO_GOATCOUNTER_SITE` 指定自己的站点代码。展示命中率时，还要通过 `TOHO_STATS_PATH` 指定 `docs/` 下存放 fork 统计数据的相对路径。统计功能不使用 Cookie。

- 页面访问包括 `/`、`/quiz`、`/quiz-quick`、`/result`、`/result-quick`、`/zukan` 和 `/c/<id>`。
- 事件包括 `start/full|quick`、`result-char/<id>`、`result-type/<MBTI>`、`mode/full|quick`、`share/open|x|image|save|link`、`garakuta/<id>` 和 `work/<作品名>`。

## 许可证

- 程序（HTML、CSS、JavaScript 及 `tools/` 下的脚本）采用 MIT 许可证。参见 [LICENSE](./LICENSE)。
- 角色插画的版权归粗茶所有，不在本仓库许可证的授权范围内。请勿擅自转载或再分发。
- 角色介绍和判定数据专为本站编写，属于遵循东方 Project 二次创作指南的同人作品。
- `docs/fonts/` 中的 Zen Maru Gothic 字体按照 SIL Open Font License 1.1 分发。
- 975 圆体按照 SIL Open Font License 1.1 分发，授权原文见 [OFL.txt](./docs/fonts/975-yuan/OFL.txt)。

作者 [@nishikawa_huton](https://x.com/nishikawa_huton)
