// UI chrome i18n (en/zh). Card CONTENT (dish names, reviews) stays English for
// now — it's generated text; translating the template pantry is a separate job.

export const STRINGS = {
  en: {
    joke: `Peer review is like baking a <em class="glow g1">chocolate cake</em> and having a reviewer
      tell you they don't like chocolate, so you should have made <em class="glow g2">lasagna</em>.`,
    banner_test: 'Taste-test your paper',
    arxiv_ph: 'arXiv ID or URL (e.g. 1706.03762)',
    send: '<span class="blink">▶</span> Send to the kitchen',
    plating: '▸ Plating…',
    manual_summary: '▾ No arXiv ID? Paste the title + abstract',
    title_ph: 'Paper title',
    abstract_ph: 'Paste the abstract…',
    try_label: 'Try:',
    your_roasts: '◆ Your roasts',
    clear_btn: 'Clear',
    earlier: (n) => `▼ Earlier roasts (${n})`,
    classics: '★ Rejected classics',
    more_classics: (n) => `▼ More rejected classics (${n})`,
    fictional: 'The reviewers are fictional. The rejections are historical.',
    help_link: 'Help',
    privacy_link: 'Privacy Notice',
    back_kitchen: '← Back to the kitchen',
    back: '← Back',
    save_png: '⬇ Save PNG',
    copy_link: '🔗 Copy link',
    status: 'Kitchen status',
    whisking: 'Whisking your paper…',
    fire: '🔥 Kitchen fire',
    fire_body: 'The kitchen returned an error:',
    need_input: 'Enter an arXiv ID — or paste the title + abstract below.',
    copied: 'Share link copied.',
    png_done: 'Card exported as PNG.',
    hist_cleared: 'Roast history cleared.',
    close: 'Close',
    key_title: 'Your API key',
    key_note: "Stored in this browser's localStorage only. Never sent anywhere except your chosen provider.",
    provider: 'Provider',
    key_label: 'API key',
    model_label: 'Model <span class="opt">(optional)</span>',
    clear_key: 'Clear key',
    cancel: 'Cancel',
    save: 'Save',
    key_saved: 'Saved. Your key lives only in this browser (localStorage).',
    served_as: 'Served as:',
    final_call: '▶ Final call:',
    truestory: '📌 The reviewer is invented. The rejection was real.',
    upsell_head: '🏠 House-blend roast',
    upsell_body: `Cooked from keywords, entirely in this browser — no AI, nothing uploaded, no account.
      Want the chef's tasting? Run the open-source kitchen with your own agent:`,
    upsell_skill: '★ Agent skill',
    upsell_self: 'Self-host',
    dim_seasoning: 'Seasoning',
    dim_doneness: 'Doneness',
    dim_portion: 'Portion',
    dim_aftertaste: 'Aftertaste',
    rev_reviewer2: 'Reviewer 2',
    rev_reviewer3: 'Reviewer 3',
    rev_ac: 'The Area Chair',
    v_reject: 'reject',
    v_major: 'major revision',
    v_weak: 'weak accept',
    v_accept: 'accept',
    help_title: 'Help',
    help_body: `
      <p><strong>What is this?</strong> A toy that reimagines any paper as a dish of food and lets a
      panel of fictional reviewers roast it. Reviewer 2 wants a different dish, Reviewer 3 loves
      everything, and the Area Chair is very, very busy.</p>
      <p><strong>How:</strong> enter an arXiv ID (or paste a title + abstract) and hit
      "Send to the kitchen". The card is cooked instantly in your browser from keywords —
      no AI, no account, nothing uploaded.</p>
      <p><strong>Want a sharper roast?</strong> Run the open-source kitchen on your own machine with
      your own model — the GitHub repo has an agent skill (works with any skill-compatible agent) and a self-host guide.</p>
      <p><strong>Share:</strong> every card exports as a PNG, and every share link reproduces the
      exact card on any device.</p>`,
    privacy_title: 'Privacy Notice',
    privacy_body: `
      <p>This site has <strong>no server, no accounts, and no analytics</strong>. Roasts are
      generated entirely in your browser.</p>
      <p><strong>What leaves your device:</strong> only the arXiv lookup — the ID you enter is sent
      to public paper APIs (Semantic Scholar, OpenAlex) to fetch the title and abstract.
      Text you paste is never sent anywhere.</p>
      <p><strong>Stored locally:</strong> your roast history (last 24) lives in this browser's
      localStorage — clear it anytime. On self-hosted localhost builds, an optional API key is
      stored the same way and sent only to the provider you choose.</p>
      <p><strong>Share links</strong> encode the card itself in the URL. Share them only if you're
      happy sharing the card.</p>`,
  },
  zh: {
    joke: `同行评审就像:你烤了一个<em class="glow g1">巧克力蛋糕</em>,评审告诉你他不喜欢巧克力
      —— 所以你应该做<em class="glow g2">千层面</em>。`,
    banner_test: '给你的论文试个菜',
    arxiv_ph: '输入 arXiv 编号或链接(如 1706.03762)',
    send: '<span class="blink">▶</span> 送进后厨',
    plating: '▸ 装盘中…',
    manual_summary: '▾ 没有 arXiv 编号?粘贴标题和摘要',
    title_ph: '论文标题',
    abstract_ph: '粘贴摘要…',
    try_label: '试试:',
    your_roasts: '◆ 你的菜',
    clear_btn: '清空',
    earlier: (n) => `▼ 更早的菜(${n})`,
    classics: '★ 被拒的经典',
    more_classics: (n) => `▼ 更多被拒经典(${n})`,
    fictional: '评审是虚构的,被拒是真实的。',
    help_link: '帮助',
    privacy_link: '隐私说明',
    back_kitchen: '← 回到后厨',
    back: '← 返回',
    save_png: '⬇ 存为图片',
    copy_link: '🔗 复制链接',
    status: '后厨状态',
    whisking: '正在打发你的论文…',
    fire: '🔥 后厨起火',
    fire_body: '后厨返回了一个错误:',
    need_input: '输入 arXiv 编号,或在下方粘贴标题和摘要。',
    copied: '分享链接已复制。',
    png_done: '卡片已导出为 PNG。',
    hist_cleared: '已清空历史。',
    close: '关闭',
    key_title: '你的 API Key',
    key_note: '仅保存在本浏览器的 localStorage,只会发送给你选择的服务商。',
    provider: '服务商',
    key_label: 'API Key',
    model_label: '模型 <span class="opt">(可选)</span>',
    clear_key: '清除',
    cancel: '取消',
    save: '保存',
    key_saved: '已保存。Key 只存在这个浏览器里(localStorage)。',
    served_as: '菜品:',
    final_call: '▶ 最终裁决:',
    truestory: '📌 评审是虚构的,被拒是真实的。',
    upsell_head: '🏠 本店特调',
    upsell_body: `由关键词在你的浏览器里现做 —— 无 AI、不上传、无账号。
      想要主厨版品鉴?用你自己的智能体运行这个开源后厨:`,
    upsell_skill: '★ Agent skill',
    upsell_self: '本地部署',
    dim_seasoning: '调味',
    dim_doneness: '火候',
    dim_portion: '分量',
    dim_aftertaste: '回味',
    rev_reviewer2: '审稿人 2',
    rev_reviewer3: '审稿人 3',
    rev_ac: '领域主席',
    v_reject: '拒稿',
    v_major: '大修',
    v_weak: '弱接收',
    v_accept: '接收',
    help_title: '帮助',
    help_body: `
      <p><strong>这是什么?</strong>一个小玩具:把任何论文想象成一道菜,让一组虚构的评审来品(损)。
      Reviewer 2 永远想要另一道菜,Reviewer 3 什么都爱吃,Area Chair 非常非常忙。</p>
      <p><strong>怎么玩:</strong>输入 arXiv 编号(或粘贴标题和摘要),点"送进后厨"。
      卡片由关键词在你的浏览器里即时生成 —— 无 AI、无账号、不上传任何内容。</p>
      <p><strong>想要更辛辣的品鉴?</strong>在自己的机器上用自己的模型跑这个开源后厨 ——
      GitHub 仓库里有通用 agent skill(兼容任何支持 Agent Skills 的智能体)和本地部署指南。</p>
      <p><strong>分享:</strong>每张卡片都能导出 PNG;分享链接在任何设备上都会复现同一张卡。</p>`,
    privacy_title: '隐私说明',
    privacy_body: `
      <p>本站<strong>没有服务器、没有账号、没有任何统计埋点</strong>。所有卡片都在你的浏览器里生成。</p>
      <p><strong>唯一离开设备的数据:</strong>arXiv 查询 —— 你输入的编号会发送给公开论文 API
      (Semantic Scholar、OpenAlex)以获取标题和摘要。你粘贴的文字不会被发送到任何地方。</p>
      <p><strong>本地存储:</strong>你的历史记录(最近 24 条)存在浏览器 localStorage 里,随时可清空。
      本地部署(localhost)时,可选的 API key 同样只存在本地,只发送给你选择的服务商。</p>
      <p><strong>分享链接</strong>会把卡片内容编码进 URL —— 愿意分享这张卡再分享链接。</p>`,
  },
};

let lang = localStorage.getItem('r2k_lang') || 'en';
export const getLang = () => lang;
export function setLang(l) {
  lang = l;
  localStorage.setItem('r2k_lang', l);
}
export function t(key, ...args) {
  const v = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  return typeof v === 'function' ? v(...args) : v;
}
export function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  const toggle = document.getElementById('btn-lang');
  if (toggle) toggle.textContent = lang === 'en' ? '中' : 'EN';
}
