# 🍰 审稿人2号的厨房 · Reviewer 2's Kitchen

**在线玩:https://zhonghaozhan.github.io/reviewer2-kitchen/** · [English](README.md)

> 论文人都懂的痛:你辛辛苦苦烤了个巧克力蛋糕,审稿人说
> "我不爱吃巧克力,你应该做千层面。" —— 这就是传说中的 **Reviewer 2**。

于是有了这个小玩具:**把你的论文变成一道像素菜,再让三位"审稿人"来品鉴。**

<p align="center">
  <img src="docs/screenshots/result-zh-top.png" width="640" alt="论文被做成一碗拉面,在海滩边上菜" />
</p>

## 怎么玩

输入 arXiv 编号(或粘贴标题摘要),点"送进后厨",一键出卡:

- 😈 **审稿人 2**:永远想要另一道菜。"烹饪很漂亮。菜。不。对。拒稿。"
- 😇 **审稿人 3**:全场唯一的好人。"让我想起我祖母做的千层面。请永远不要停止烹饪。接收。"
- 😴 **领域主席**:太忙了。"(手机发送)两条意见看起来都对 —— 请逐条回应"

每篇论文的菜品、摆盘、背景都不一样:

- Transformer 论文是**拉面**🍜,RAG 是**珍珠奶茶**🧋,综述是没人吃得完的**水果磅蛋糕**
- 理论论文在**图书馆**上菜,生物论文进**实验室**,刷榜论文直接进**牛排馆**🥩
- 同一篇论文永远出同一张卡(可复现、可分享),不同论文各有各的盘子

<p align="center">
  <img src="docs/screenshots/result-zh-reviews.png" width="640" alt="三位审稿人的评语" />
</p>

## 被拒的经典

一个小画廊,收录那些**先被拒、后封神**的工作 —— 被 Nature 拒稿的诺奖成果(Krebs 循环、费米 β 衰变)、
被 Google 面试拒掉的 Homebrew 作者、被首届 ICLR 拒掉的 word2vec、"Vague but exciting" 的万维网提案……
**评审是虚构的,被拒是真实的** —— 每条都有可查证的出处链接。

<p align="center">
  <img src="docs/screenshots/gallery-en.png" width="640" alt="被拒经典画廊" />
</p>

## 隐私(真的没有服务器)

- **纯前端**:没有服务器、没有账号、没有统计埋点,卡片由关键词在你的浏览器里现做(无 AI 调用)
- 唯一离开设备的数据是 arXiv 查询(发给 Semantic Scholar / OpenAlex 公开接口取标题摘要);**你粘贴的文字不会被发送到任何地方** —— 打开开发者工具的网络面板即可验证
- 历史记录只存在浏览器 localStorage,随时清空

## 想要更辣的品鉴?

网页版是无 AI 的"本店特调"。想让真模型逐字读你的论文再开喷:

1. **Agent skill**(`skill/reviewer2-kitchen/`):开放的 SKILL.md 格式,喂给 Claude Code 或任何兼容
   Agent Skills 的智能体,本地 roast 你的 PDF —— 论文不出你的机器
2. **本地部署**:`python3 -m http.server 8731`,在 localhost 上会出现可选的 BYOK 面板
   (自己的 API key,浏览器直连你选的服务商)

## 手绘像素资产

15 道菜 × 多变体、12 种配饰、7 个房间背景,由图像模型按 [ASSETS.md](ASSETS.md) 规格生成,
经 removebg 处理后由场景合成器按论文语义拼装。想贡献新菜/新房间?规格全在文档里。

## 致谢

灵感来自那个古老的段子,以及每一位收到过 "should have made lasagna" 的作者。
界面风格致敬 Game Boy Color 时代。评审是虚构的,被拒是真实的。🕯️
