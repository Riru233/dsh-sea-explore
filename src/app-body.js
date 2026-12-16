/* ============================================================================
 * dsh-sea-explore —— 客户端半边（应用层代码）
 *
 * 这个文件不直接发布：tools/build.cjs 会把 vendor/liquidglass.js（由
 * example-tsx/liquidglass.ts 无损转译而来）拼在它前面，一起写进 client.js。
 *
 * 现在只做两件事：
 *   一、液态玻璃——聊天消息气泡、输入框、菜单、卡片、代码块等宿主表面。
 *   二、透明外壳——侧边栏与 Windows 顶部标题带（纯 CSS + token，无 DOM 搬迁）。
 *
 * 已移除：侧边栏导航岛的 DOM 搬迁/点击委托/右键菜单/折叠记忆、模态框退场
 * 事件拦截、输入框下方的会话状态条。插件不再搬动任何宿主 DOM，也不再
 * 改写宿主的点击/键盘事件。
 *
 * 玻璃的接入方式：
 *   liquidglass 的入口是「给带 data-glass 的元素挂 backdrop-filter + 位移图」，
 *   它自己只认 DOM 属性，不认 React。宿主的输入框卡片（[data-composer-card]）
 *   和用户气泡（[data-message-bubble]）都不是我们的组件，所以这里用
 *   MutationObserver + 首帧扫描把属性打上去，再交给 makeGlass。
 *
 *   输入框与气泡原本是不透明的（--dsw-specific-input-major / --dsw-specific-bubble
 *   都是实色），backdrop-filter 采样不到后面的东西，玻璃看不出来。所以这两处
 *   的元素底色改成半透明，再加边框高光与投影。
 * ========================================================================== */
const LG = __ShinoLiquidGlass;

/* ------------------------- 重载（HMR / 插件重载）时的状态清理 -------------
 * 首次加载正常、软件内重载后「滤镜缩减、光效重叠」的根因有两处，
 * 都在 vendor/liquidglass.js 的模块级状态里：
 *
 *   1. filter 定义：vendor 用 uid 从 0 开始生成 lg-0、lg-1…，每次把
 *      <filter> 追加到一个 <defs>。重载后新模块实例的 uid 又从 0 开始，
 *      于是出现两份同名的 lg-0…；浏览器按文档顺序取先出现的旧定义，
 *      而旧定义的位移图尺寸对应的是旧元素——表现为滤镜错位、缩减。
 *
 *   2. 光效监听：vendor 的 installGlassJelly / installGlassLight 用模块内的
 *      installed 布尔去重，重载后布尔重建为 false，于是 window 上被重复
 *      注册一整套 pointer/touch 监听——多个光效层响应同一次移动，重叠。
 *
 * 修复分两步，都在我们这一侧完成（vendor 是生成的，不手改）：
 *   · 建立固定 id 的共享 <defs id="filter-defs">，让 vendor 的 getDefs()
 *     优先复用它；每次插件加载先清空其中旧 filter，保证 id 不冲突。
 *   · 用 window 级标记把两个 install 调用包一层，跨模块实例幂等。
 */
const LG_RELOAD_NS = '__dshSeaExploreLgReload';

function resetLiquidGlassState() {
  if (typeof document === 'undefined') return;

  // 1. 复用同一个 defs 并清空旧 filter：新实例的 lg-0… 从干净状态开始。
  let defs = document.getElementById('filter-defs');
  if (defs === null) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.setAttribute('id', 'filter-defs');
    svg.append(defs);
    document.documentElement.append(svg);
  }
  // 只清 filter，保留 defs 节点本身——vendor 持有对它的一次引用。
  for (const old of [...defs.querySelectorAll(':scope > filter')]) old.remove();

  // 2. 上一轮玻璃化过的 DOM 元素上的标记与内联滤镜一并清掉。
  //    否则新实例的 paintGlass 看到 data-shino-glass 已存在就跳过，
  //    元素仍指向刚被清空的旧 filter id → 滤镜不生效/错位。
  const marks = [
    '[data-shino-glass]', '[data-shino-card]', '[data-shino-menu-surface]',
    '[data-shino-code-block]', '[data-shino-changed-header]', '[data-shino-guide-entry]',
    '[data-shino-question-card]', '[data-shino-plan-body]', '[data-shino-inline-code]',
    '[data-shino-card-filter]', '[data-glass]',
  ];
  for (const el of document.querySelectorAll(marks.join(', '))) {
    stripGlass(el);
  }

  // 3. 光效监听跨模块实例只装一次。
  const state = (typeof window !== 'undefined' ? window : globalThis);
  if (state[LG_RELOAD_NS] === undefined) state[LG_RELOAD_NS] = { lightsInstalled: false };
}

/**
 * 跨重载幂等地安装光效监听。
 *
 * vendor 内部的 installed 布尔管不到新模块实例，所以这里用 window 级标记：
 * 只有第一次加载真正调用 install；重载后跳过——旧实例注册的监听仍有效。
 */
function installGlassEffectsOnce() {
  const state = (typeof window !== 'undefined' ? window : globalThis);
  if (state[LG_RELOAD_NS] === undefined) {
    state[LG_RELOAD_NS] = { lightsInstalled: false };
  }
  if (state[LG_RELOAD_NS].lightsInstalled === true) return;
  LG.installGlassJelly();
  LG.installGlassLight();
  state[LG_RELOAD_NS].lightsInstalled = true;
}

/* --------------------------------------------- 首帧即生效的外壳透明规则 */
/*
 * 侧边栏与 Windows 顶部标题带的背景来自 --dsw-specific-sidebar-fill。
 * theme.overrideTokens 是运行时覆盖，最早也要到插件 apply 才生效，
 * 而外壳在首帧已经用默认 token 画完了——这就是「初步加载时透明失效」。
 *
 * 这里改用 CSS 直接覆盖宿主外壳元素的 background，!important 保证压过
 * 主题样式表。样式在模块加载时同步插入 <head>，随模块加载立即生效，
 * 不依赖 React 组件的渲染时机。
 */
const CHROME_TRANSPARENT_CSS = `
/* 最彻底的一层：直接把 token 改成透明。
   宿主的 token 定义在 body 上（design-platform.css 的 body { ... }），
   不是 :root —— CSS 变量继承时，body 自身的普通声明会压过从 :root
   继承来的 !important 值，所以必须同样写在 body 上才能生效。 */
body,
body[data-ds-dark-theme] {
  --dsw-specific-sidebar-fill: transparent !important;
}

/* 元素级兜底：这些背景不经该 token（来自 --dsw-alias-bg-base 等），
   单独掏空。frame 用 :has(> centerCol) 锁定 AppFrame 根，
   避免命中同名的会话宽度控制 _frame。 */
[class*="frame"]:has(> [class*="centerCol"]),
[class*="frame"]:has(> [class*="centerCol"])::before,
[class*="sidebarCol"],
[class$="sidebarCol"],
[data-sidebar-scrollport] {
  background: transparent !important;
}

/* 窗口按钮（最小化/最大化/关闭）：在 [data-shell-leading] 座位里，
   宿主给它们铺了实底，初次加载时跟着侧边栏一起显得不透明。 */
[data-shell-leading] button,
[data-shell-leading] [class*="control"],
[data-shell-leading] [class*="button"] {
  background: transparent !important;
}
`;

/* 首帧透明：在模块 factory 执行时就把 CSS 注入 <head>，
   这是插件能触及的最早时机——比 apply、比任何 React 组件的 render 都早。
   ctx.effect 里的同名 style 保留作卸载清理的兜底，两者靠固定 id 去重。
   window 级标记保证多次加载（HMR）不重复插入。 */
(function injectChromeCssEarly() {
  if (typeof document === 'undefined') return;
  const ID = 'dsh-sea-explore-chrome';
  if (document.getElementById(ID) !== null) return;
  const style = document.createElement('style');
  style.id = ID;
  style.textContent = CHROME_TRANSPARENT_CSS;
  (document.head || document.documentElement).appendChild(style);
  // 主题 presenter 用 body.style.setProperty(name, value)（普通内联）写 token；
  // 内联 !important 的优先级高于普通内联，也高于样式表规则。
  if (document.body !== null) {
    document.body.style.setProperty('--dsw-specific-sidebar-fill', 'transparent', 'important');
  }
})();

/** 维持 sidebar token 的透明内联值（主题 presenter 会重写普通内联值）。 */
function keepChromeTransparent() {
  if (typeof document === 'undefined' || document.body === null) return;
  document.body.style.setProperty('--dsw-specific-sidebar-fill', 'transparent', 'important');
}

/* ------------------------------------------------------------ 玻璃的样式 */

// 附加玻璃样式统一挂在 data-glass 上：折射引擎给每个玻璃表面都打这个属性，
// 所以一条规则覆盖全部表面（含输入框的滤镜层、菜单表面等）。深浅色一律同一组值——
// 它是玻璃的物理轮廓，不是主题色；渐变高光边由 SVG 滤镜内部绘制。
const GLASS_EDGE_CSS = `
[data-glass]{
  box-shadow: 0px 8px 16px rgba(40,40,40,0.2);
  outline: 1px solid rgba(35,35,35,0.3);
}
`;

const GLASS_CSS = GLASS_EDGE_CSS + `
/* 会话头部 → 液态玻璃浮岛（island）。 */
header[data-window-drag]:has(> [data-conversation-header-leading])[data-shino-glass] {
  position: relative !important;
  width: calc(100% - 20px) !important;
  max-width: 800px !important;
  margin: 10px auto !important;
  border-radius: 20px !important;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 50%, transparent) !important;
  z-index: 40 !important;
  box-sizing: border-box !important;
}

header[data-window-drag]:has(> [data-conversation-header-leading])[data-shino-glass] > * {
  border-radius: inherit;
}

/* 输入框卡片：滤镜由它自己的滤镜层承担（见 [data-shino-card-filter]）。 */
[data-composer-card][data-shino-card] {
  position: relative;
  isolation: isolate;
  background: transparent !important;
}

/* AI 运作时输入框卡片的呼吸光：思考（reasoning running）保持蓝色，其余运作
   （流式回答 / 命令与工具调用 / 会话面板工作）用白光。GlassDriver 把宿主状态
   同步成 body 上的 working 类，思考时再加 thinking 类；这里只按类切换动画。 */
body.dsh-sea-explore-ai-working [data-composer-card][data-shino-card] {
  animation: dsh-sea-explore-ai-breathe-white 1.8s ease-in-out infinite;
}
@keyframes dsh-sea-explore-ai-breathe-white {
  0%, 100% {
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.3), 0 0 10px 2px rgba(255, 255, 255, 0.12);
  }
  50% {
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.8), 0 0 24px 6px rgba(255, 255, 255, 0.4);
  }
}
/* thinking 规则放在 working 之后，同特异性下覆盖成蓝色。 */
body.dsh-sea-explore-ai-thinking [data-composer-card][data-shino-card] {
  animation: dsh-sea-explore-ai-breathe 1.8s ease-in-out infinite;
}
@keyframes dsh-sea-explore-ai-breathe {
  0%, 100% {
    box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.28), 0 0 10px 2px rgba(59, 130, 246, 0.14);
  }
  50% {
    box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.75), 0 0 24px 6px rgba(59, 130, 246, 0.42);
  }
}
@media (prefers-reduced-motion: reduce) {
  body.dsh-sea-explore-ai-working [data-composer-card][data-shino-card] {
    animation: none !important;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.6), 0 0 18px 4px rgba(255, 255, 255, 0.3) !important;
  }
  body.dsh-sea-explore-ai-thinking [data-composer-card][data-shino-card] {
    box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.6), 0 0 18px 4px rgba(59, 130, 246, 0.3) !important;
  }
}

/* 输入框的滤镜层：铺满卡片，压在卡片的最底层。 */
[data-shino-card-filter] {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background: color-mix(in srgb, var(--dsw-specific-input-major) 50%, transparent) !important;
}

/* 输入区座位（宿主的 composerSeat，稳定属性 [data-composer-seat]；对应
   .an3WzG_root[data-phase=active] :where(:scope,*) .an3WzG_composerSeat 与
   .an3WzG_embeddedBody[data-content-phase=active] …）：前半透明、后半实底，
   让聊天记录自然淡出到输入框区域。 */
[data-phase="active"] [data-composer-seat],
[data-content-phase="active"] [data-composer-seat] {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-bg-base) 0%, transparent) 50%,
    var(--dsw-alias-bg-base)
  ) !important;
}

/* 用户消息气泡与 dsh-easyrewrite 的用户信息气泡：同一套半透明底，保持一致。 */
[data-message-bubble][data-shino-glass],
[data-dsh-easyrewrite] > .dsh-easyrewrite-bubble {
  background: color-mix(in srgb, #7c9fd3 50%, transparent);
  color: #fff;
}

body[data-ds-dark-theme] [data-message-bubble][data-shino-glass],
[data-dsh-easyrewrite] > .dsh-easyrewrite-bubble {
  background: color-mix(in srgb, #0660c4 30%, transparent);
  color: #fff;
}

/* 产物文件卡片。 */
[data-presented-file][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-card-fill) 26%, transparent) !important;
  transition: background-color 120ms ease;
}

[data-presented-file][data-shino-glass]:hover {
  background: color-mix(in srgb, var(--dsw-alias-card-fill-hover) 38%, transparent) !important;
}

[data-presented-file][data-shino-glass] [class*="fileIcon"] {
  background: color-mix(in srgb, var(--dsw-alias-card-tile-fill) 30%, transparent) !important;
}

/* 产物改动展示卡。单产物（data-single）时卡片里只有 header，header 自己铺满
   --changes-fill 实色会盖住整张卡的玻璃，所以 header 必须独立透明化并单独挂玻璃。 */
[data-changed-files][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 34%, transparent) !important;
}

[data-changed-files] .HOHHba_header,
[data-changed-files] [class*="_header"],
[data-changed-files] button[class*="header"] {
  background: color-mix(in srgb, var(--dsw-alias-card-fill) 60%, transparent) !important;
  transition: background-color 120ms ease;
}

[data-changed-files] .HOHHba_header:hover,
[data-changed-files] .HOHHba_header:focus-visible,
[data-changed-files] [class*="_header"]:hover,
[data-changed-files] [class*="_header"]:focus-visible,
[data-changed-files] button[class*="header"]:hover {
  background: color-mix(in srgb, var(--dsw-alias-card-fill-hover) 68%, transparent) !important;
}
/* 侧边栏「新会话」按钮。 */
button[class*="_newSession"] {
  color: #fff;
  background: linear-gradient(to bottom, #9cafd788 10%, #316faf88, #47cbfa44 70%);
  box-shadow: inset 0 -2px 2px #47cbfaaa,inset 0 1px 3px #677fb1;
  transition: all 0.3s ease-out;
  border-radius: 38px;
}

button[class*="_newSession"]:hover {
  color: #fff;
  background: linear-gradient(to bottom, #9cafd755 10%, #316faf55, #47cbfa55 70%);
  box-shadow: inset 0 -2px 2px #47cbfaaa,inset 0 1px 3px #677fb1;
}

[data-changed-files][data-shino-glass] [class*="tile"] {
  background: color-mix(in srgb, var(--dsw-alias-card-tile-fill) 60%, transparent) !important;
}

/* 回复里的代码块。 */
[data-shino-code-block][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 40%, transparent) !important;
}

[data-shino-code-block][data-shino-glass] [data-code-block-banner] {
  background: color-mix(in srgb, var(--dsw-alias-markdown-code-block-banner) 42%, transparent) !important;
}

[data-shino-code-block][data-shino-glass] > div:has(> [data-code-block-banner]) {
  background: transparent !important;
}

/* 行内代码。 */
[data-shino-inline-code][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-markdown-inline-code) 30%, transparent) !important;
  outline-offset: -1px !important;
}

body[data-ds-dark-theme] [data-shino-inline-code][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-markdown-inline-code) 40%, transparent) !important;
}

/* 无语言代码块（纯文本 pre）。 */
.md-code-block :where(pre),
[class*="block_"] :where(pre):not(:has([data-code-block-banner])) {
  background: transparent !important;
}

.md-code-block {
  background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 40%, transparent) !important;
}

/* 模型提问卡。 */
[data-shino-question-card] {
  background: color-mix(in srgb, var(--dsw-specific-input-major) 24%, transparent) !important;
}

[data-question-key] {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

body[data-ds-dark-theme] [data-question-key] {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* 计划窗（TodoPanel）。 */
[data-shino-plan-body] {
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 30%, transparent) !important;
  border-radius: var(--dsw-radius-lg, 12px) !important;
  outline-offset: -1px !important;
}

body[data-ds-dark-theme] [data-shino-plan-body] {
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 24%, transparent) !important;
}

[data-testid="todo-panel"] {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* 上下文里用户回答提问的气泡。 */
[data-question-reply] > div > div[data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-specific-bubble) 38%, transparent) !important;
}

body[data-ds-dark-theme] [data-question-reply] > div > div[data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-specific-bubble) 58%, transparent) !important;
}

/* 通用模态框。 */
[role="dialog"][aria-modal="true"][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 34%, transparent) !important;
}

body[data-ds-dark-theme] [role="dialog"][aria-modal="true"][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 24%, transparent) !important;
}

/* 模态框入场：缩放弹出。 */
[role="dialog"][aria-modal="true"][data-shino-glass] {
  transform-origin: center;
  animation: shino-modal-pop-in 0.26s cubic-bezier(0.2, 1.1, 0.35, 1) backwards;
}

@keyframes shino-modal-pop-in {
  from { transform: scale(0.94); }
  to { transform: scale(1); }
}

/* 用户开了「减少动态效果」时不播动画。 */
@media (prefers-reduced-motion: reduce) {
  [role="dialog"][aria-modal="true"][data-shino-glass] {
    animation: none !important;
  }
}

/* 右侧栏引导页入口按钮。 */
[data-sidebar-right-guide-entry][data-shino-glass],
[data-shino-guide-entry][data-shino-glass] {
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 50%, transparent) !important;
}

[data-sidebar-right-guide-entry][data-shino-glass]:hover,
[data-shino-guide-entry][data-shino-glass]:hover {
  background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover) 60%, transparent) !important;
}

/* 中间列薄纱：覆盖所有主面板页面。薄纱里 --dsw-alias-bg-base 的占比由设置页
   写入的 CSS 变量控制（缺省 58% / 深色 38%），数值越小透出的背景越多。

   注意：会话真正的底色在 ConversationRoot 的 .root（[data-phase][class]）上，
   而 [data-conversation-content] 与它之间隔着 slot 包装层，所以这里必须用
   后代 :has() 而不是直接子代 :has(> …)，否则 .root 的实底盖住一切，滑杆无效。 */
[data-phase][class]:has([data-conversation-content]),
[data-conversation-content],
[class*="centerCol_"],
[class$="centerCol"] {
  background: color-mix(in srgb, var(--dsw-alias-bg-base) var(--dsh-sea-explore-main-alpha, 58%), transparent) !important;
}

body[data-ds-dark-theme] [data-phase][class]:has([data-conversation-content]),
body[data-ds-dark-theme] [data-conversation-content],
body[data-ds-dark-theme] [class*="centerCol_"],
body[data-ds-dark-theme] [class$="centerCol"] {
  background: color-mix(in srgb, var(--dsw-alias-bg-base) var(--dsh-sea-explore-main-alpha-dark, 38%), transparent) !important;
}

[class*="frame"]:has(> [class*="centerCol"]) {
  background: transparent !important;
}

@media (prefers-reduced-transparency: reduce) {
  [data-composer-card][data-shino-card] {
    background: var(--dsw-specific-input-major) !important;
  }
  [data-shino-card-filter] {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    background: transparent !important;
  }
  [data-presented-file][data-shino-glass] {
    background: var(--dsw-alias-card-fill) !important;
  }
  [data-phase][class]:has([data-conversation-content]),
  [data-conversation-content],
  [class*="centerCol_"],
  [class$="centerCol"] {
    background: var(--dsw-alias-bg-base) !important;
  }
  [data-phase="active"] [data-composer-seat],
  [data-content-phase="active"] [data-composer-seat] {
    background: var(--dsw-alias-bg-base) !important;
  }
  [class*="frame"]:has(> [class*="centerCol"]) {
    background: var(--dsw-alias-bg-base) !important;
  }
}
`;

/* ---------------------------------------------------------------- 菜单玻璃 */

// 入场：有相位的右键菜单，以及插入即播的普通下拉。
const MENU_ENTER = '[data-menu-material][data-menu-phase="enter"], [data-menu-material]:not([data-menu-phase])';

const MENU_GLASS_CSS = `
/* 菜单材质层：掏空宿主的实色底。 */
[data-menu-material]:not([data-context-menu]) > [aria-hidden="true"]:first-child {
  box-sizing: border-box;
  background: color-mix(in srgb, var(--dsw-specific-menu) 26%, transparent) !important;
}

/* 右键菜单：玻璃直接挂在 surface 自身。 */
[data-context-menu][data-shino-menu-surface] {
  background: color-mix(in srgb, var(--dsw-specific-menu) 26%, transparent) !important;
}

[data-context-menu][data-shino-menu-surface] > [aria-hidden="true"]:first-child {
  background: transparent !important;
}

body[data-ds-dark-theme] [data-menu-material]:not([data-context-menu]) > [aria-hidden="true"]:first-child {
  background: color-mix(in srgb, var(--dsw-specific-menu) 18%, transparent) !important;
}

body[data-ds-dark-theme] [data-context-menu][data-shino-menu-surface] {
  background: color-mix(in srgb, var(--dsw-specific-menu) 18%, transparent) !important;
}

/* 玻璃层永不淡出：opacity < 1 会成为 backdrop root，折射失效。 */
[data-menu-material]:not([data-context-menu])[data-menu-phase] > [aria-hidden="true"]:first-child {
  animation: none !important;
  opacity: 1 !important;
}

/* 弹入 / 弹出：挂在表面（玻璃层与内容层的共同父级）上。 */
${MENU_ENTER} {
  transform-origin: center;
  animation: shino-menu-pop-in 0.32s cubic-bezier(0.2, 1.25, 0.35, 1);
}

[data-menu-material][data-menu-phase="dismiss"] {
  transform-origin: center;
  animation: shino-menu-pop-out 0.14s ease-in;
}

@keyframes shino-menu-pop-in {
  from { transform: scale(0.92); }
  to { transform: scale(1); }
}

@keyframes shino-menu-pop-out {
  from { transform: scale(1); }
  to { transform: scale(0.94); }
}

/* 逐项错位滑入 + 淡入。 */
${MENU_ENTER} [role="menuitem"] {
  animation: shino-menu-item-in 0.3s cubic-bezier(0.22, 0.61, 0.36, 1) backwards;
  animation-delay: calc(var(--shino-menu-index, 0) * 0.1s);
}

@keyframes shino-menu-item-in {
  from {
    transform: translateX(-10px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

[data-menu-material][data-menu-phase="dismiss"] [role="menuitem"] {
  animation: none !important;
}

/* 普通下拉（没有 data-menu-phase）宿主不给淡入淡出，这里补上。 */
[data-menu-material]:not([data-menu-phase]) > :nth-child(n + 2) {
  animation: shino-menu-fade-in 0.24s ease-out;
}

@keyframes shino-menu-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  ${MENU_ENTER},
  [data-menu-material][data-menu-phase="dismiss"],
  ${MENU_ENTER} [role="menuitem"] {
    animation: none !important;
  }
}

@media (prefers-reduced-transparency: reduce) {
  [data-menu-material] > [aria-hidden="true"]:first-child {
    background: var(--dsw-specific-menu) !important;
  }
}
`;

/* ------------------------------------------------ 把玻璃挂到宿主元素上 */

const MENU_GLASS_LAYER = '[data-menu-material]:not([data-context-menu]) > [aria-hidden="true"]:first-child';
const CONTEXT_MENU_SURFACE = '[data-context-menu][data-menu-material]';

/** 判断一个菜单目标是否应该把玻璃挂到 surface 本身。 */
function isContextMenuSurface (el) {
  return el.hasAttribute('data-context-menu')
}

// 代码块：取候选里最深的元素，剔掉 :has() 向上匹配带出的祖先。
const CODE_BLOCK = 'div:has(> div > [data-code-block-banner])';

function deepestOnly (candidates) {
  const list = [...candidates]
  return list.filter(el => !list.some(other => other !== el && el.contains(other)))
}

// 右侧栏引导页入口按钮（用容器属性限定范围，避免误伤聊天上下文/终端侧栏）。
const GUIDE_ENTRY = [
  '[data-sidebar-right-guide] [data-sidebar-right-guide-entry]',
  '[data-sidebar-right-guide] button[class$="_entry"]',
  '[data-sidebar-right-guide] button[class*="_entry "][class$="_moreAnchor"]',
].join(', ');

// 会话头部：只有 ConversationHeader 渲染 [data-conversation-header-leading]。
const CONVERSATION_HEADER = 'header[data-window-drag]:has(> [data-conversation-header-leading])';

const MODAL_PANEL = '[role="dialog"][aria-modal="true"]';

// 侧边栏「新会话」按钮：用模块类名定位，避免命中品牌按钮。
const NEW_SESSION_BUTTON = 'button[class*="_newSession"]';

// 模型提问卡：玻璃挂在内层 .card，外层 .frame 保持透明。
const QUESTION_CARD = '[data-question-key] > [class*="_card"], [data-question-key] > [class*="card"]';

// 计划窗：玻璃挂在 .body 容器上。
const PLAN_BODY = '[data-testid="todo-panel"] > [class*="_body"]';

// 行内代码（排除代码块内的 code）。
const INLINE_CODE = 'code:not(pre code):not([data-shino-code-block] code)';

// 上下文里用户回答模型提问的那张卡。
const REPLY_BUBBLE = '[data-question-reply] > div > div';

const GLASS_TARGETS = [
  { selector: '[data-composer-card]', light: true, filterLayer: true },
  { selector: CONVERSATION_HEADER, light: true },
  { selector: '[data-message-bubble]', light: true },
  { selector: CONTEXT_MENU_SURFACE, light: false, menuSurface: true },
  { selector: MENU_GLASS_LAYER, light: false, menuLayer: true },
  { selector: '[data-presented-file]', light: true },
  { selector: '[data-changed-files]', light: true },
  // 产物改动卡的 header：单产物（data-single）时它是卡内唯一可见表面，
  // 宿主给它铺了实色 --changes-fill；这里只打标记让 CSS 透明化它，不再额外挂 data-glass
  // （避免按钮上叠加一层位移滤镜/光效，交互件由卡片本身的玻璃负责）。
  // 用稳定的宿主类名（ChangedFiles / FileDiff 的 *_header），不用宽泛的 [class*="header"]。
  { selector: '[data-changed-files] .HOHHba_header, [data-changed-files] [class*="_header"]', light: false, mark: 'data-shino-changed-header', noGlass: true },
  { selector: CODE_BLOCK, light: true, mark: 'data-shino-code-block', deepest: true },
  { selector: QUESTION_CARD, light: true, mark: 'data-shino-question-card' },
  { selector: REPLY_BUBBLE, light: true },
  { selector: PLAN_BODY, light: true, mark: 'data-shino-plan-body' },
  { selector: INLINE_CODE, light: true, mark: 'data-shino-inline-code' },
  { selector: MODAL_PANEL, light: true },
  { selector: GUIDE_ENTRY, light: true, mark: 'data-shino-guide-entry' },
  { selector: NEW_SESSION_BUTTON, light: true, mark: 'data-shino-new-session' },
];

/** 给菜单项写入错位动画的序号。 */
function indexMenuItems(surface) {
  const items = surface.querySelectorAll('[role="menuitem"]');
  for (let i = 0; i < items.length; i += 1) {
    items[i].style.setProperty('--shino-menu-index', String(i));
  }
}

/** 给匹配到的元素打标记并挂玻璃。幂等。 */
function paintGlass(root) {
  const scope = root && typeof root.querySelectorAll === 'function' ? root : document;

  // 维持侧边栏 token 透明。
  keepChromeTransparent();

  for (const surface of scope.querySelectorAll('[data-menu-material]')) {
    indexMenuItems(surface);
  }

  // 清理早期版本误加在品牌区上的玻璃。
  for (const el of scope.querySelectorAll('[data-shino-new-session][data-shino-glass]')) {
    const cls = typeof el.className === 'string' ? el.className : '';
    if (cls.includes('_newSession')) continue;
    stripGlass(el);
  }

  if (LG.LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE) return;

  for (const target of GLASS_TARGETS) {
    const found = scope.querySelectorAll(target.selector);
    const nodes = target.deepest ? deepestOnly(found) : found;
    for (const el of nodes) {
      if (target.filterLayer === true) {
        if (el.querySelector(':scope > [data-shino-card-filter]') !== null) continue
      } else if (el.getAttribute('data-shino-glass') !== null) continue
      // 防止玻璃落到「整片聊天流」的容器上。
      const flowSel = '[data-slot="conversation.chat.flow"], [data-chat-flow]';
      const insideFlow = el.closest(flowSel) !== null;
      if (!insideFlow && el.querySelector(flowSel) !== null) continue;
      if (target.mark !== undefined) el.setAttribute(target.mark, '');

      // noGlass：只打标记供 CSS 透明化，不挂 data-glass，也不做位移滤镜/光效。
      if (target.noGlass === true) continue;

      let glassHost = el
      if (target.filterLayer === true) {
        glassHost = insertFilterLayer(el)
        if (glassHost === null) continue
        el.setAttribute('data-shino-card', '')
        el.setAttribute('data-glass-light', '')
      } else if (target.menuSurface === true) {
        el.setAttribute('data-shino-menu-surface', '')
        const mat = el.querySelector(':scope > [aria-hidden="true"]:first-child')
        if (mat !== null) {
          mat.style.setProperty('backdrop-filter', 'none', 'important')
          mat.style.setProperty('-webkit-backdrop-filter', 'none', 'important')
        }
      } else if (target.menuLayer === true) {
        if (el.parentElement !== null) el.parentElement.setAttribute('data-shino-menu-surface', '')
      } else {
        el.setAttribute('data-shino-glass', '')
      }

      glassHost.setAttribute('data-glass', '')
      if (target.light && target.filterLayer !== true) glassHost.setAttribute('data-glass-light', '')
      try {
        LG.makeGlass(glassHost)
      } catch (error) {
        glassHost.removeAttribute('data-glass')
        glassHost.removeAttribute('data-glass-light')
        if (target.filterLayer === true) glassHost.remove()
      }
    }
  }

  protectMenuGlass();
}

/** 在目标元素里插入一个专用的滤镜层，作为第一个子元素。 */
function insertFilterLayer (host) {
  const existing = host.querySelector(':scope > [data-shino-card-filter]')
  if (existing !== null) return existing
  const layer = document.createElement('div')
  layer.setAttribute('data-shino-card-filter', '')
  host.insertBefore(layer, host.firstChild)
  return layer
}

/** 摘掉一个元素上的全部玻璃痕迹（标记、inline 滤镜、滤镜子层）。 */
function stripGlass(el) {
  el.removeAttribute('data-shino-glass');
  el.removeAttribute('data-glass');
  el.removeAttribute('data-glass-light');
  el.removeAttribute('data-shino-code-block');
  el.removeAttribute('data-shino-changed-header');
  el.removeAttribute('data-shino-guide-entry');
  el.removeAttribute('data-shino-question-card');
  el.removeAttribute('data-shino-plan-body');
  el.removeAttribute('data-shino-inline-code');
  el.removeAttribute('data-shino-card');
  el.style.removeProperty('backdrop-filter');
  el.style.removeProperty('-webkit-backdrop-filter');
  const cardFilters = el.querySelectorAll(':scope > [data-shino-card-filter]');
  for (const f of cardFilters) f.remove();
}

/* ----------------------------------------------- 菜单玻璃的自愈保护 */
const suppressedBackdrop = new Map();
function restoreSuppressedBackdrop() {
  for (const [el, original] of suppressedBackdrop) {
    if (original === undefined) {
      el.style.removeProperty('backdrop-filter');
      el.style.removeProperty('-webkit-backdrop-filter');
    } else {
      el.style.setProperty('backdrop-filter', original);
      el.style.setProperty('-webkit-backdrop-filter', original);
    }
  }
  suppressedBackdrop.clear();
}
function protectMenuGlass() {
  if (typeof document === 'undefined') return;
  restoreSuppressedBackdrop();
  const layers = document.querySelectorAll(MENU_GLASS_LAYER);
  for (const layer of layers) {
    // 自身滤镜丢失 -> 重挂。
    if (layer.getAttribute('data-shino-glass') !== null) {
      const bf = layer.style.backdropFilter || '';
      if (bf.indexOf('url(#') === -1 && bf.indexOf('blur(') === -1) {
        layer.removeAttribute('data-shino-glass');
        try {
          const glass = LG.makeGlass(layer);
          if (glass !== null && typeof glass.update === 'function') glass.update();
        } catch (error) {
          /* 画布不可用时保持无滤镜，下一轮再试。 */
        }
      }
    }
    // 压掉祖先的 backdrop-filter，让菜单层采样页面背景；跳过我们自己的玻璃目标。
    let parent = layer.parentElement;
    while (parent !== null && parent !== document.body) {
      if (parent.getAttribute('data-shino-glass') !== null
        || parent.getAttribute('data-shino-card') !== null
        || parent.getAttribute('data-shino-menu-surface') !== null
        || parent.getAttribute('data-glass') !== null) {
        parent = parent.parentElement;
        continue;
      }
      if (parent.getAttribute('data-menu-material') !== null) {
        parent = parent.parentElement;
        continue;
      }
      let filter = '';
      try { filter = window.getComputedStyle(parent).backdropFilter || ''; } catch (e) { filter = ''; }
      if (filter !== '' && filter !== 'none') {
        if (!suppressedBackdrop.has(parent)) {
          suppressedBackdrop.set(parent, parent.style.backdropFilter || undefined);
        }
        parent.style.setProperty('backdrop-filter', 'none', 'important');
        parent.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
      }
      parent = parent.parentElement;
    }
  }
}

/* ---------------------------------------------------------------- 样式组件 */
/** 组件内联样式表：随驱动组件一起卸载，不留全局残留。 */
function StyleTags() {
  const React = require('react');
  const h = React.createElement;
  return h(React.Fragment, null,
    h('style', { 'data-dsh-sea-explore': 'glass' }, GLASS_CSS),
    h('style', { 'data-dsh-sea-explore': 'menu' }, MENU_GLASS_CSS));
}

/* ------------------------------------------------ AI 工作状态的呼吸光同步 */
const AI_WORKING_CLASS = 'dsh-sea-explore-ai-working';
// 宿主稳定属性：助手消息正在流式输出 / 会话面板里仍有工作运行。
// 思考应该亮蓝灯；除此之外只要 AI 在运作就亮白灯。
const AI_THINKING_SELECTOR = '[data-variant="think"][data-state="running"]';
const AI_WORKING_SELECTOR = '[data-sending], [data-streaming], [data-session-panel-toggle][data-running], [data-variant="others"][data-state="running"]';
const AI_THINKING_CLASS = 'dsh-sea-explore-ai-thinking';
// 阶段切换（思考 → 工具 → 回答）之间宿主标识可能短暂全部消失；灯要保持到
// 工作真正结束或被中断，所以用一段时间窗锁存「执行中」，期间任何新信号续期。
const AI_GLOW_HOLD_MS = 3000;
let aiGlowLastActiveAt = 0;
let aiGlowTimer = null;

/** 把宿主状态折叠成 body 上的类名：working 表示 AI 在运作，thinking 表示正在思考。 */
function syncAiWorkingGlow() {
  if (typeof document === 'undefined' || document.body === null) return;
  let active = false;
  let thinking = false;
  try {
    thinking = document.querySelector(AI_THINKING_SELECTOR) !== null;
    active = thinking || document.querySelector(AI_WORKING_SELECTOR) !== null;
  } catch (error) { active = false; thinking = false; }

  const now = Date.now();
  if (active) aiGlowLastActiveAt = now;
  const working = active || (aiGlowLastActiveAt > 0 && now - aiGlowLastActiveAt < AI_GLOW_HOLD_MS);

  if (aiGlowTimer !== null) {
    clearTimeout(aiGlowTimer);
    aiGlowTimer = null;
  }
  if (!active && working && typeof setTimeout === 'function') {
    aiGlowTimer = setTimeout(syncAiWorkingGlow, AI_GLOW_HOLD_MS + 50);
  }

  document.body.classList.toggle(AI_WORKING_CLASS, working);
  document.body.classList.toggle(AI_THINKING_CLASS, thinking);
}

/**
 * 挂玻璃的驱动组件：坐在 root 级 shell.overlay 槽位里，每次 commit 后用
 * useLayoutEffect 补齐新冒出来的表面；再挂一个 MutationObserver 兜住
 * 「历史分页加载完、但本组件没有重渲染」的空窗。
 */
function GlassDriver() {
  const React = require('react');
  const h = React.createElement;

  React.useLayoutEffect(() => {
    paintGlass(document);
    installGlassEffectsOnce();
    syncAiWorkingGlow();
    const ownerToken = {};
    if (typeof window !== 'undefined') window.__dshSeaExploreAiOwner = ownerToken;
    // 按压缩放（data-glass）：带 data-glass 的控件按下缩到 0.9、松手回弹（引擎内幂等）。
    try { LG.installGlassPress(); } catch (error) { /* 环境不支持 WAAPI 时忽略 */ }

    if (typeof MutationObserver === 'undefined') return undefined;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        paintGlass(document);
        syncAiWorkingGlow();
      });
    };
    const observer = new MutationObserver(schedule);
    // 流式输出开始/结束时宿主增删的是属性，需要一并监听，否则呼吸光会卡住。
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-streaming', 'data-running', 'data-state'],
    });
    return () => {
      observer.disconnect();
      if (aiGlowTimer !== null) {
        clearTimeout(aiGlowTimer);
        aiGlowTimer = null;
      }
      if (typeof window !== 'undefined' && window.__dshSeaExploreAiOwner !== ownerToken) return;
      aiGlowLastActiveAt = 0;
      if (document.body !== null) {
        document.body.classList.remove(AI_WORKING_CLASS);
        document.body.classList.remove(AI_THINKING_CLASS);
      }
    };
  }, []);

  return h(StyleTags);
}

/* ---------------------------------------------------------------- 透明 token */

// 一个 token 覆盖四处表面：AppFrame 的 .frame（Windows 标题带）与
// .sidebarCol，以及 SidebarRoot 的 .root。
const CHROME_BACKGROUND_OVERRIDES = {
  '--dsw-specific-sidebar-fill': { light: 'transparent', dark: 'transparent' },
};

/* ------------------------------------------------- DSH 设置页：液态玻璃参数 */
/*
 * 以 settings.section 贡献一页「液态玻璃」，参数直接落在引擎自己读写的那组
 * localStorage 键上（LIQUID_GLASS_STORAGE_KEYS / LIQUID_GLASS_EFFECT_KEYS），
 * 每次改动再调引擎的 applyLiquidGlassParams / setLiquidGlass*Enabled 立即生效，
 * 无需重载。这里不引入任何宿主 Client 包作为模块，控件全部手写并用主题 token。
 */
const LG_SETTINGS_NS = 'dsh-sea-explore-settings';

const LG_SETTINGS_DICT = {
  zh: {
    liquidGlass: '液态玻璃',
    liquidGlassStrength: '折射强度',
    liquidGlassStrengthDesc: '玻璃边缘折射背后内容的强弱。',
    liquidGlassBend: '折射面距离',
    liquidGlassBendDesc: '边缘受折射的区域从边框向中心延伸多远。可用像素，也可用元素短边的百分比（50% 就延伸到中心）；数值越大，中间不受折射的平面区越小。',
    liquidGlassBendUnitPx: '像素',
    liquidGlassBendUnitPercent: '百分比',
    liquidGlassThickness: '玻璃厚度',
    liquidGlassThicknessDesc: '折射带里往内取多深的内容，按折射面距离的倍数计：1 倍只取到折射面本身（没有压扁），越大取的内容越深、边缘压得越扁。取到的深度仍受半个短边和圆角曲率限制。',
    liquidGlassGamma: '边缘衰减曲线',
    liquidGlassGammaDesc: '折射强度从边缘向中心衰减的曲线。数值越小，折射带越宽、过渡越平缓；数值越大，折射越集中在边框。',
    liquidGlassBlur: '模糊',
    liquidGlassBlurDesc: '透明元素模糊值。',
    liquidGlassSat: '饱和度',
    liquidGlassSatDesc: '透过玻璃看到的背景饱和度。',
    liquidGlassLight: '光效',
    liquidGlassLightDesc: '指针悬停在玻璃上时跟随的高光，按下时更亮。',
    liquidGlassJelly: '果冻效果',
    liquidGlassJellyDesc: '拖拽时拉伸、松手回弹。',
    liquidGlassReset: '恢复默认',
    liquidGlassUnavailable: '当前显卡偏好为省电，液态玻璃已停用。',
    background: '背景图片',
    bgEnabled: '启用背景图片',
    bgEnabledDesc: '在应用外壳背后铺一张图片，液态玻璃会折射它；图片随设置立即生效。',
    bgFile: '图片文件',
    bgFileDesc: '从本地选择图片，以 data URL 保存在当前浏览器；建议小于约 1.5 MB。',
    bgChoose: '选择图片…',
    bgUrl: '图片链接',
    bgUrlDesc: '也可以填入 http(s) 图片地址；填写后优先于上传的图片。',
    bgUrlPlaceholder: 'https://…（可选）',
    bgFit: '填充方式',
    bgFitDesc: '覆盖：铺满并裁切；适应：完整显示；平铺：按原尺寸重复。',
    bgFitCover: '覆盖',
    bgFitContain: '适应',
    bgFitRepeat: '平铺',
    bgOpacity: '不透明度',
    bgOpacityDesc: '图片叠加在外壳背后的强度。',
    mainAlpha: '主页面透明度',
    mainAlphaDesc: '主面板（中间列）薄纱里 --dsw-alias-bg-base 的占比；数值越小，背景透出越多。深色主题按此值减 20%。',
    bgClear: '移除图片',
    bgNoImage: '尚未设置图片。',
    bgErrorType: '请选择图片文件。',
    bgErrorSize: '图片过大，请选择更小的图片，或使用图片链接。',
    bgErrorRead: '读取图片失败，请重试。',
    webChatNav: '网页对话',
    webChatTitle: 'DeepSeek 网页对话',
    webChatBack: '返回对话',
  },
  en: {
    liquidGlass: 'Liquid glass',
    liquidGlassStrength: 'Refraction strength',
    liquidGlassStrengthDesc: 'How strongly the glass edge refracts the content behind it.',
    liquidGlassBend: 'Refraction band width',
    liquidGlassBendDesc: 'How far the refracted edge extends from the border toward the centre. Accepts pixels or a percentage of the element short side (50% reaches the centre); larger values shrink the flat centre.',
    liquidGlassBendUnitPx: 'Pixels',
    liquidGlassBendUnitPercent: 'Percent',
    liquidGlassThickness: 'Glass thickness',
    liquidGlassThicknessDesc: 'How deep into the band content is sampled, as a multiple of the band width: 1 samples only the refraction surface (no flattening); larger values sample deeper and flatten the edge more. The sampled depth is still capped by half the short side and the corner curvature.',
    liquidGlassGamma: 'Edge falloff curve',
    liquidGlassGammaDesc: 'How refraction falls off from the edge to the centre. Smaller values widen the band and smooth the transition; larger values concentrate refraction at the border.',
    liquidGlassBlur: 'Blur',
    liquidGlassBlurDesc: 'Blur radius applied to transparent elements.',
    liquidGlassSat: 'Saturation',
    liquidGlassSatDesc: 'Saturation of the background seen through the glass.',
    liquidGlassLight: 'Hover light',
    liquidGlassLightDesc: 'A highlight that follows the pointer over the glass and brightens on press.',
    liquidGlassJelly: 'Jelly effect',
    liquidGlassJellyDesc: 'Stretches while dragging and springs back on release.',
    liquidGlassReset: 'Reset to defaults',
    liquidGlassUnavailable: 'Liquid glass is disabled because the GPU preference is set to power saving.',
    background: 'Background image',
    bgEnabled: 'Enable background image',
    bgEnabledDesc: 'Places an image behind the app shell for the liquid glass to refract; changes apply immediately.',
    bgFile: 'Image file',
    bgFileDesc: 'Pick a local image, stored in this browser as a data URL; keep it under roughly 1.5 MB.',
    bgChoose: 'Choose image…',
    bgUrl: 'Image URL',
    bgUrlDesc: 'Or paste an http(s) image address; it takes precedence over the uploaded image.',
    bgUrlPlaceholder: 'https://… (optional)',
    bgFit: 'Fit',
    bgFitDesc: 'Cover fills and crops; contain shows the whole image; repeat tiles at natural size.',
    bgFitCover: 'Cover',
    bgFitContain: 'Contain',
    bgFitRepeat: 'Repeat',
    bgOpacity: 'Opacity',
    bgOpacityDesc: 'How strongly the image shows behind the shell.',
    mainAlpha: 'Main page opacity',
    mainAlphaDesc: 'Share of --dsw-alias-bg-base in the main panel (centre column) veil; lower values let more of the background through. Dark theme uses this value minus 20%.',
    bgClear: 'Remove image',
    bgNoImage: 'No image set yet.',
    bgErrorType: 'Please choose an image file.',
    bgErrorSize: 'The image is too large; choose a smaller one or use an image URL.',
    bgErrorRead: 'Could not read the image; please try again.',
    webChatNav: 'Web chat',
    webChatTitle: 'DeepSeek web chat',
    webChatBack: 'Back to conversation',
  },
};

/** props.t 由槽位的 locale 选项注入；缺席时按浏览器语言用内置字典兜底。 */
function lgT(props) {
  if (props !== null && typeof props === 'object' && typeof props.t === 'function') return props.t;
  const lang = (typeof navigator !== 'undefined' && /^zh/i.test(String(navigator.language || ''))) ? 'zh' : 'en';
  return (key) => (LG_SETTINGS_DICT[lang] && LG_SETTINGS_DICT[lang][key]) || key;
}

function lgNumber(value, fallback) {
  const n = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

function lgWriteStorage(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, String(value));
  } catch (error) { /* 隐私模式忽略 */ }
}

/** 从引擎自己的存储键读回当前值（设置面板未打开时也用用户调过的参数）。 */
function readLgSettings() {
  const defaults = LG.LIQUID_GLASS_DEFAULTS || {};
  let params = {};
  let effects = {};
  try {
    if (typeof LG.readStoredLiquidGlassParams === 'function') params = LG.readStoredLiquidGlassParams();
    if (typeof LG.readStoredLiquidGlassEffects === 'function') effects = LG.readStoredLiquidGlassEffects();
  } catch (error) { /* 用默认值 */ }
  return {
    strength: lgNumber(params.strength, lgNumber(defaults.strength, 2.5)),
    blur: lgNumber(params.blur, lgNumber(defaults.blur, 1)),
    sat: lgNumber(params.sat, lgNumber(defaults.sat, 180)),
    bend: lgNumber(params.bend, lgNumber(defaults.bend, 10)),
    bendUnit: params.bendUnit === '%' ? '%' : 'px',
    thickness: lgNumber(params.thickness, lgNumber(defaults.thickness, 5)),
    gamma: lgNumber(params.gamma, lgNumber(defaults.gamma, 2)),
    light: effects.light !== false,
    jelly: effects.jelly !== false,
  };
}

function lgBound(key, unit) {
  const bounds = LG.LIQUID_GLASS_PARAM_BOUNDS || {};
  if (key === 'bend') {
    const length = (LG.LIQUID_GLASS_LENGTH_BOUNDS || {})[unit] || { min: 0, max: unit === '%' ? 100 : 300 };
    return { min: length.min, max: length.max, step: length.step || 1 };
  }
  const b = bounds[key] || { min: 0, max: 100 };
  return { min: b.min, max: b.max, step: 1 };
}

/** 落盘 + 即时应用。参数写入引擎读取的同名 localStorage 键，重启后自动沿用。 */
function commitLgSettings(next) {
  const keys = LG.LIQUID_GLASS_STORAGE_KEYS || {};
  const effectKeys = LG.LIQUID_GLASS_EFFECT_KEYS || {};
  lgWriteStorage(keys.strength || 'liquidglass_strength', next.strength);
  lgWriteStorage(keys.blur || 'liquidglass_blur', next.blur);
  lgWriteStorage(keys.sat || 'liquidglass_sat', next.sat);
  lgWriteStorage(keys.bend || 'liquidglass_bend', next.bend);
  lgWriteStorage(keys.bendUnit || 'liquidglass_bend_unit', next.bendUnit);
  lgWriteStorage(keys.thickness || 'liquidglass_thickness', next.thickness);
  lgWriteStorage(keys.gamma || 'liquidglass_gamma', next.gamma);
  lgWriteStorage(effectKeys.light || 'liquidglass_light', next.light ? '1' : '0');
  lgWriteStorage(effectKeys.jelly || 'liquidglass_jelly', next.jelly ? '1' : '0');
  try {
    if (typeof LG.applyLiquidGlassParams === 'function') {
      LG.applyLiquidGlassParams({
        strength: next.strength, blur: next.blur, sat: next.sat,
        bend: next.bend, bendUnit: next.bendUnit, thickness: next.thickness, gamma: next.gamma,
      });
    }
    if (typeof LG.setLiquidGlassLightEnabled === 'function') LG.setLiquidGlassLightEnabled(next.light);
    if (typeof LG.setLiquidGlassJellyEnabled === 'function') LG.setLiquidGlassJellyEnabled(next.jelly);
  } catch (error) { /* 引擎缺失某个入口时不影响其它参数 */ }
}

const LG_SETTINGS_CSS = `
.dsh-sea-explore-lg { display:flex; flex-direction:column; }
.dsh-sea-explore-lg-head { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:0 0 8px; }
.dsh-sea-explore-lg-title { font-size:16px; line-height:24px; font-weight:600; }
.dsh-sea-explore-lg-reset {
  border:0.5px solid var(--dsw-alias-border-l2); border-radius:6px; padding:4px 10px;
  background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:12px; cursor:pointer;
}
.dsh-sea-explore-lg-reset:hover { background:var(--dsw-alias-interactive-bg-hover); color:var(--dsw-alias-label-primary); }
.dsh-sea-explore-lg-note { color:var(--dsw-alias-state-warn-primary); font-size:12px; line-height:18px; padding:4px 0 8px; }
.dsh-sea-explore-lg-row {
  display:flex; align-items:center; justify-content:space-between; gap:24px;
  padding:16px 0; border-bottom:0.5px solid var(--dsw-alias-border-l2);
}
.dsh-sea-explore-lg-copy { min-width:0; }
.dsh-sea-explore-lg-row-title { font-size:14px; line-height:20px; }
.dsh-sea-explore-lg-row-desc { margin-top:4px; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.dsh-sea-explore-lg-control { flex:none; display:flex; align-items:center; justify-content:flex-end; gap:10px; min-width:180px; }
.dsh-sea-explore-lg-range { display:flex; align-items:center; gap:8px; width:100%; }
.dsh-sea-explore-lg-range input[type='range'] { flex:1; min-width:110px; accent-color:var(--dsw-alias-brand-primary); }
.dsh-sea-explore-lg-value { min-width:52px; text-align:right; font-size:12px; font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-primary); }
.dsh-sea-explore-lg-seg { display:inline-flex; border:0.5px solid var(--dsw-alias-border-l2); border-radius:6px; overflow:hidden; }
.dsh-sea-explore-lg-seg button {
  border:0; background:transparent; color:var(--dsw-alias-label-secondary);
  padding:4px 10px; font:inherit; font-size:12px; cursor:pointer;
}
.dsh-sea-explore-lg-seg button[aria-pressed='true'] { background:var(--dsw-alias-interactive-bg-hover); color:var(--dsw-alias-label-primary); }
.dsh-sea-explore-lg-switch {
  position:relative; width:36px; height:20px; flex:none; padding:0; border:0; border-radius:10px;
  background:var(--dsw-alias-border-l2); cursor:pointer;
}
.dsh-sea-explore-lg-switch.is-on { background:var(--dsw-alias-brand-primary); }
.dsh-sea-explore-lg-switch-knob {
  position:absolute; top:2px; left:2px; width:16px; height:16px; border-radius:50%; background:#fff;
  transition:transform 120ms ease;
}
.dsh-sea-explore-lg-switch.is-on .dsh-sea-explore-lg-switch-knob { transform:translateX(16px); }
@media (max-width:768px) {
  .dsh-sea-explore-lg-row { flex-direction:column; align-items:flex-start; gap:8px; }
  .dsh-sea-explore-lg-control { min-width:0; width:100%; justify-content:flex-start; }
}
`;

function LgRow(props) {
  const React = require('react');
  const h = React.createElement;
  return h('div', { className: 'dsh-sea-explore-lg-row' },
    h('div', { className: 'dsh-sea-explore-lg-copy' },
      h('div', { className: 'dsh-sea-explore-lg-row-title' }, props.title),
      h('div', { className: 'dsh-sea-explore-lg-row-desc' }, props.desc)),
    h('div', { className: 'dsh-sea-explore-lg-control' }, props.children));
}

function LgRange(props) {
  const React = require('react');
  const h = React.createElement;
  return h('div', { className: 'dsh-sea-explore-lg-range' },
    h('input', {
      type: 'range', min: props.min, max: props.max, step: props.step, value: props.value,
      'aria-label': props.title,
      onChange: (event) => props.onChange(Number(event.target.value)),
    }),
    h('span', { className: 'dsh-sea-explore-lg-value' }, String(props.value) + (props.unit || '')));
}

function LgSwitch(props) {
  const React = require('react');
  const h = React.createElement;
  return h('button', {
    type: 'button', role: 'switch', 'aria-checked': props.checked ? 'true' : 'false',
    'aria-label': props.title,
    className: 'dsh-sea-explore-lg-switch' + (props.checked ? ' is-on' : ''),
    onClick: () => props.onChange(!props.checked),
  }, h('span', { className: 'dsh-sea-explore-lg-switch-knob' }));
}

/** 设置页主体：一个 settings.section 贡献，渲染全部滑杆与开关。 */
function LiquidGlassSettings(props) {
  const React = require('react');
  const h = React.createElement;
  const t = lgT(props);
  const [state, setState] = React.useState(readLgSettings);
  const current = React.useRef(state);
  current.current = state;

  const commit = (patch) => {
    let next = { ...current.current, ...patch };
    // 按引擎量程钳制（bend 的量程随单位走）。
    const clamp = (key, unit) => {
      const { min, max } = lgBound(key, unit);
      next[key] = Math.min(Math.max(next[key], min), max);
      return next[key];
    };
    if ('bendUnit' in patch) {
      next.bendUnit = next.bendUnit === '%' ? '%' : 'px';
      next.bend = clamp('bend', next.bendUnit);
    }
    if ('bend' in patch) next.bend = clamp('bend', next.bendUnit);
    for (const key of ['strength', 'blur', 'sat', 'thickness', 'gamma']) {
      if (key in patch) clamp(key);
    }
    current.current = next;
    setState(next);
    commitLgSettings(next);
  };

  const reset = () => {
    const defaults = LG.LIQUID_GLASS_DEFAULTS || {};
    const next = {
      strength: lgNumber(defaults.strength, 2.5),
      blur: lgNumber(defaults.blur, 1),
      sat: lgNumber(defaults.sat, 180),
      bend: lgNumber(defaults.bend, 10),
      bendUnit: 'px',
      thickness: lgNumber(defaults.thickness, 5),
      gamma: lgNumber(defaults.gamma, 2),
      light: true,
      jelly: true,
    };
    current.current = next;
    setState(next);
    commitLgSettings(next);
  };

  const bendBounds = lgBound('bend', state.bendUnit);
  const rangeRow = (key, unit) => {
    const b = lgBound(key);
    return h(LgRow, { key, title: t('liquidGlass' + key[0].toUpperCase() + key.slice(1)),
      desc: t('liquidGlass' + key[0].toUpperCase() + key.slice(1) + 'Desc') },
      h(LgRange, {
        title: t('liquidGlass' + key[0].toUpperCase() + key.slice(1)),
        min: b.min, max: b.max, step: b.step, value: state[key], unit,
        onChange: (value) => commit({ [key]: value }),
      }));
  };

  const children = [
    h('style', { key: 'css' }, LG_SETTINGS_CSS),
    h('div', { className: 'dsh-sea-explore-lg-head', key: 'head' },
      h('div', { className: 'dsh-sea-explore-lg-title' }, t('liquidGlass')),
      h('button', { type: 'button', className: 'dsh-sea-explore-lg-reset', onClick: reset }, t('liquidGlassReset'))),
  ];
  if (LG.LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE) {
    children.push(h('div', { className: 'dsh-sea-explore-lg-note', key: 'note' }, t('liquidGlassUnavailable')));
  }
  children.push(rangeRow('strength'));
  // 折射面距离：滑杆 + px / % 分段切换。
  children.push(h(LgRow, { key: 'bend', title: t('liquidGlassBend'), desc: t('liquidGlassBendDesc') },
    h(LgRange, {
      title: t('liquidGlassBend'), min: bendBounds.min, max: bendBounds.max, step: bendBounds.step,
      value: state.bend, unit: state.bendUnit,
      onChange: (value) => commit({ bend: value }),
    }),
    h('div', { className: 'dsh-sea-explore-lg-seg', key: 'unit' },
      h('button', {
        type: 'button', 'aria-pressed': state.bendUnit === 'px' ? 'true' : 'false',
        onClick: () => commit({ bendUnit: 'px' }),
      }, t('liquidGlassBendUnitPx')),
      h('button', {
        type: 'button', 'aria-pressed': state.bendUnit === '%' ? 'true' : 'false',
        onClick: () => commit({ bendUnit: '%' }),
      }, t('liquidGlassBendUnitPercent')))));
  children.push(rangeRow('thickness'));
  children.push(rangeRow('gamma'));
  children.push(rangeRow('blur'));
  children.push(rangeRow('sat'));
  children.push(h(LgRow, { key: 'light', title: t('liquidGlassLight'), desc: t('liquidGlassLightDesc') },
    h(LgSwitch, { title: t('liquidGlassLight'), checked: state.light, onChange: (value) => commit({ light: value }) })));
  children.push(h(LgRow, { key: 'jelly', title: t('liquidGlassJelly'), desc: t('liquidGlassJellyDesc') },
    h(LgSwitch, { title: t('liquidGlassJelly'), checked: state.jelly, onChange: (value) => commit({ jelly: value }) })));

  return h('div', { className: 'dsh-sea-explore-lg' }, ...children);
}

/** 设置页导航图标（水滴）。 */
function LiquidGlassSectionIcon(props) {
  const React = require('react');
  const h = React.createElement;
  const size = props && props.size ? props.size : 16;
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round',
    'stroke-linejoin': 'round', 'aria-hidden': true,
  }, h('path', { d: 'M12 2.5c3.2 4 6.5 7.6 6.5 11.2A6.5 6.5 0 0 1 5.5 13.7C5.5 10.1 8.8 6.5 12 2.5Z' }));
}

/* ------------------------------------------------ DSH 设置页：自定义背景图片 */
/*
 * 一张铺在应用外壳背后的图片，让液态玻璃有可折射的内容。
 * 图片来自本地文件（data URL）或 http(s) 链接，写入 localStorage 后即时生效；
 * 不改动宿主 DOM 结构，只在 body 尾部放一个固定定位、不可点击的图层。
 */
const BG_SETTINGS_ID = 'dsh-sea-explore-background';
const BG_LAYER_ID = 'dsh-sea-explore-bg';
const BG_STYLE_ID = 'dsh-sea-explore-bg-css';
const BG_KEYS = {
  enabled: 'dsh_sea_explore_bg_enabled',
  data: 'dsh_sea_explore_bg_data',
  url: 'dsh_sea_explore_bg_url',
  name: 'dsh_sea_explore_bg_name',
  fit: 'dsh_sea_explore_bg_fit',
  opacity: 'dsh_sea_explore_bg_opacity',
  mainAlpha: 'dsh_sea_explore_main_alpha',
};
// 主页面薄纱缺省占比：浅色 58% / 深色 38%（深色固定比浅色低 20 个百分点）。
const BG_MAIN_ALPHA_DEFAULT = 58;
const BG_MAIN_ALPHA_DARK_OFFSET = 20;
// data URL 存 localStorage，给浏览器常见的 5 MB 上限留足余量。
const BG_MAX_DATA_LENGTH = 2000000;
const BG_FITS = ['cover', 'contain', 'repeat'];

/** 读回背景设置。enabled 缺省为开启（没有图片时自然不显示）。 */
function bgRead() {
  const read = (key) => {
    try {
      return typeof localStorage !== 'undefined' ? (localStorage.getItem(key) || '') : '';
    } catch (error) { return ''; }
  };
  const fit = read(BG_KEYS.fit);
  const opacity = parseFloat(read(BG_KEYS.opacity));
  const mainAlpha = parseFloat(read(BG_KEYS.mainAlpha));
  return {
    enabled: read(BG_KEYS.enabled) !== '0',
    data: read(BG_KEYS.data),
    url: read(BG_KEYS.url),
    name: read(BG_KEYS.name),
    fit: BG_FITS.includes(fit) ? fit : 'cover',
    opacity: Number.isFinite(opacity) ? Math.min(100, Math.max(0, opacity)) : 100,
    mainAlpha: Number.isFinite(mainAlpha)
      ? Math.min(100, Math.max(0, mainAlpha)) : BG_MAIN_ALPHA_DEFAULT,
  };
}

/** 链接优先于上传的图片。 */
function bgImageOf(state) {
  const url = String(state.url || '').trim();
  return url !== '' ? url : (state.data || '');
}

function bgWrite(state) {
  const write = (key, value) => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, String(value));
    } catch (error) { /* 隐私模式或超额：忽略 */ }
  };
  write(BG_KEYS.enabled, state.enabled ? '1' : '0');
  write(BG_KEYS.data, state.data || '');
  write(BG_KEYS.url, state.url || '');
  write(BG_KEYS.name, state.name || '');
  write(BG_KEYS.fit, state.fit);
  write(BG_KEYS.opacity, state.opacity);
  write(BG_KEYS.mainAlpha, state.mainAlpha);
}

/** 把任意地址安全地包成 CSS url("…")。 */
function bgCssUrl(value) {
  return 'url("' + String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, '') + '")';
}

const BG_LAYER_CSS = `
/* 只在启用且有图片时掏空 body 底色，让图层透出来。 */
body[data-dsh-sea-explore-bg="1"] { background-color: transparent !important; }
#${BG_LAYER_ID} {
  position: fixed !important;
  inset: 0 !important;
  z-index: -1 !important;
  pointer-events: none !important;
  background-color: transparent !important;
  background-position: center !important;
}
`;

/** 取得（必要时创建）背景图层与样式节点。 */
function bgEnsureNodes() {
  if (typeof document === 'undefined' || document.body === null) return null;
  let layer = document.getElementById(BG_LAYER_ID);
  if (layer === null) {
    layer = document.createElement('div');
    layer.id = BG_LAYER_ID;
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  let style = document.getElementById(BG_STYLE_ID);
  if (style === null) {
    style = document.createElement('style');
    style.id = BG_STYLE_ID;
    style.textContent = BG_LAYER_CSS;
    (document.head || document.documentElement).appendChild(style);
  }
  return layer;
}

/** 把当前设置落到图层与主页面薄纱上，立即生效。 */
function bgApply(state) {
  // 主面板薄纱里 --dsw-alias-bg-base 的占比，交给 GLASS_CSS 的 color-mix 读取。
  // 深色主题沿用原有关系：比浅色低 20 个百分点。
  if (typeof document !== 'undefined' && document.body !== null) {
    const alpha = Math.min(100, Math.max(0, state.mainAlpha));
    document.body.style.setProperty('--dsh-sea-explore-main-alpha', alpha + '%');
    document.body.style.setProperty('--dsh-sea-explore-main-alpha-dark',
      Math.max(0, alpha - BG_MAIN_ALPHA_DARK_OFFSET) + '%');
  }
  const layer = bgEnsureNodes();
  if (layer === null) return;
  const image = bgImageOf(state);
  const show = state.enabled && image !== '';
  if (show) {
    const repeat = state.fit === 'repeat';
    layer.style.display = 'block';
    layer.style.backgroundImage = bgCssUrl(image);
    layer.style.backgroundSize = repeat ? 'auto' : state.fit;
    layer.style.backgroundRepeat = repeat ? 'repeat' : 'no-repeat';
    layer.style.opacity = String(state.opacity / 100);
    document.body.setAttribute('data-dsh-sea-explore-bg', '1');
  } else {
    layer.style.display = 'none';
    layer.style.backgroundImage = '';
    document.body.removeAttribute('data-dsh-sea-explore-bg');
  }
}

/* 模块加载即恢复已保存的图片，首帧就能看到背景（React 还没渲染）。 */
(function injectBackgroundEarly() {
  if (typeof document === 'undefined') return;
  try { bgApply(bgRead()); } catch (error) { /* 首帧失败不影响插件加载 */ }
})();

const BG_SETTINGS_CSS = `
.dsh-sea-explore-bg-hint { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; padding:4px 0 8px; }
.dsh-sea-explore-bg-error { color:var(--dsw-alias-state-error-primary); font-size:12px; line-height:18px; padding:4px 0 8px; }
.dsh-sea-explore-bg-pick { display:flex; flex-direction:column; align-items:flex-end; gap:6px; width:100%; }
.dsh-sea-explore-bg-pick-row { display:flex; align-items:center; justify-content:flex-end; gap:8px; flex-wrap:wrap; }
.dsh-sea-explore-bg-file {
  position:relative; display:inline-flex; align-items:center; justify-content:center;
  border:0.5px solid var(--dsw-alias-border-l2); border-radius:6px; padding:4px 10px;
  color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; cursor:pointer; overflow:hidden;
}
.dsh-sea-explore-bg-file:hover { background:var(--dsw-alias-interactive-bg-hover); }
.dsh-sea-explore-bg-file input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; }
.dsh-sea-explore-bg-thumb {
  width:32px; height:32px; flex:none; border-radius:6px;
  border:0.5px solid var(--dsw-alias-border-l2); background-position:center; background-size:cover;
}
.dsh-sea-explore-bg-name {
  max-width:150px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  color:var(--dsw-alias-label-secondary); font-size:12px;
}
.dsh-sea-explore-bg-url {
  box-sizing:border-box; width:100%; min-width:220px; padding:5px 8px;
  border:0.5px solid var(--dsw-alias-border-l2); border-radius:6px;
  background:transparent; color:var(--dsw-alias-label-primary); font:inherit; font-size:12px;
}
@media (max-width:768px) {
  .dsh-sea-explore-bg-pick { align-items:flex-start; }
  .dsh-sea-explore-bg-pick-row { justify-content:flex-start; }
}
`;

/** 设置页主体：启用、上传/链接、填充方式、不透明度。 */
function BackgroundSettings(props) {
  const React = require('react');
  const h = React.createElement;
  const t = lgT(props);
  const [state, setState] = React.useState(bgRead);
  const [error, setError] = React.useState('');
  const current = React.useRef(state);
  current.current = state;

  const commit = (patch) => {
    const next = { ...current.current, ...patch };
    if ('opacity' in patch) next.opacity = Math.min(100, Math.max(0, next.opacity));
    if ('mainAlpha' in patch) next.mainAlpha = Math.min(100, Math.max(0, next.mainAlpha));
    current.current = next;
    setState(next);
    bgWrite(next);
    bgApply(next);
  };

  const onFile = (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!/^image\//i.test(String(file.type))) { setError(t('bgErrorType')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const data = typeof reader.result === 'string' ? reader.result : '';
      if (data.length > BG_MAX_DATA_LENGTH) { setError(t('bgErrorSize')); return; }
      setError('');
      commit({ data, name: String(file.name || ''), url: '' });
    };
    reader.onerror = () => setError(t('bgErrorRead'));
    try { reader.readAsDataURL(file); } catch (failure) { setError(t('bgErrorRead')); }
  };

  const clear = () => {
    setError('');
    commit({ data: '', url: '', name: '' });
  };

  const image = bgImageOf(state);
  const children = [
    h('style', { key: 'css' }, BG_SETTINGS_CSS),
    h('div', { className: 'dsh-sea-explore-lg-head', key: 'head' },
      h('div', { className: 'dsh-sea-explore-lg-title' }, t('background')),
      h('button', { type: 'button', className: 'dsh-sea-explore-lg-reset', onClick: clear }, t('bgClear'))),
    h(LgRow, { key: 'enabled', title: t('bgEnabled'), desc: t('bgEnabledDesc') },
      h(LgSwitch, { title: t('bgEnabled'), checked: state.enabled, onChange: (value) => commit({ enabled: value }) })),
    h(LgRow, { key: 'file', title: t('bgFile'), desc: t('bgFileDesc') },
      h('div', { className: 'dsh-sea-explore-bg-pick' },
        h('div', { className: 'dsh-sea-explore-bg-pick-row', key: 'row' },
          h('label', { className: 'dsh-sea-explore-bg-file', key: 'choose' },
            t('bgChoose'),
            h('input', { type: 'file', accept: 'image/*', onChange: onFile })),
          image !== '' ? h('span', {
            key: 'thumb', className: 'dsh-sea-explore-bg-thumb',
            style: { backgroundImage: bgCssUrl(image) },
          }) : null,
          state.name !== '' && state.url === '' ? h('span', { key: 'name', className: 'dsh-sea-explore-bg-name' }, state.name) : null))),
    h(LgRow, { key: 'url', title: t('bgUrl'), desc: t('bgUrlDesc') },
      h('input', {
        type: 'text', className: 'dsh-sea-explore-bg-url', value: state.url,
        placeholder: t('bgUrlPlaceholder'), 'aria-label': t('bgUrl'),
        onChange: (event) => commit({ url: event.target.value, name: '' }),
      })),
    h(LgRow, { key: 'fit', title: t('bgFit'), desc: t('bgFitDesc') },
      h('div', { className: 'dsh-sea-explore-lg-seg' },
        ...BG_FITS.map((fit) => h('button', {
          key: fit, type: 'button', 'aria-pressed': state.fit === fit ? 'true' : 'false',
          onClick: () => commit({ fit }),
        }, t('bgFit' + fit[0].toUpperCase() + fit.slice(1)))))),
    h(LgRow, { key: 'opacity', title: t('bgOpacity'), desc: t('bgOpacityDesc') },
      h(LgRange, {
        title: t('bgOpacity'), min: 0, max: 100, step: 5, value: state.opacity, unit: '%',
        onChange: (value) => commit({ opacity: value }),
      })),
    h(LgRow, { key: 'mainAlpha', title: t('mainAlpha'), desc: t('mainAlphaDesc') },
      h(LgRange, {
        title: t('mainAlpha'), min: 0, max: 100, step: 1, value: state.mainAlpha, unit: '%',
        onChange: (value) => commit({ mainAlpha: value }),
      })),
  ];
  if (image === '') children.push(h('div', { className: 'dsh-sea-explore-bg-hint', key: 'empty' }, t('bgNoImage')));
  if (error !== '') children.push(h('div', { className: 'dsh-sea-explore-bg-error', key: 'error' }, error));

  return h('div', { className: 'dsh-sea-explore-lg' }, ...children);
}

/** 设置页导航图标（图片）。 */
function BackgroundSectionIcon(props) {
  const React = require('react');
  const h = React.createElement;
  const size = props && props.size ? props.size : 16;
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round',
    'stroke-linejoin': 'round', 'aria-hidden': true,
  },
    h('rect', { x: 2.5, y: 3.5, width: 19, height: 17, rx: 2.5 }),
    h('circle', { cx: 8.5, cy: 9, r: 1.5 }),
    h('path', { d: 'M3 17.5 8.5 12l3.5 3.5 3-3L21 18' }));
}

/* ------------------------------------------------ 主面板：DeepSeek 网页对话 */
/*
 * 从首页侧边栏进入的全局页面，右侧承载 chat.deepseek.com。
 * 宿主主进程对所有 <webview> 强制校验 will-attach-webview：只有 src 为
 * "about:blank#<lease>" 且 partition 与官方 IPC 分配的 lease 一致才放行，
 * 否则停在 about:blank；直接 src=https://… 或被 iframe 的 CSP 挡掉都会白屏。
 * 所以这里复刻宿主 sidebar browser 的做法：先 window.dshDesktop.browser.acquire()
 * 拿租约，再用 document.createElement 建 webview，dom-ready 后 loadURL。
 */
const WEB_CHAT_PANEL_ID = 'dsh-sea-explore-web-chat';
const WEB_CHAT_URL = 'https://chat.deepseek.com/';
const WEB_CHAT_WORKSPACE = 'dsh-sea-explore-web-chat';

/** Desktop preload 暴露的浏览器租约桥（web 平台缺席时返回 undefined）。 */
function webChatBrowserBridge() {
  const desktop = typeof window !== 'undefined' ? window.dshDesktop : undefined;
  return desktop && desktop.browser ? desktop.browser : undefined;
}

/** 侧边栏图标：带三点的对话气泡，跟随 currentColor。 */
function WebChatPanelIcon(props) {
  const React = require('react');
  const h = React.createElement;
  const size = props && typeof props.size === 'number' && props.size > 0 ? props.size : 18;
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round',
    'stroke-linejoin': 'round', 'aria-hidden': true, style: { display: 'block' },
  },
    h('path', { d: 'M20 11.5a7.8 7.8 0 0 1-7.8 7.8 9 9 0 0 1-3.3-.6L4 20l1.4-4.6A7.8 7.8 0 1 1 20 11.5Z' }),
    h('circle', { cx: 9, cy: 11.4, r: 0.95, fill: 'currentColor', stroke: 'none' }),
    h('circle', { cx: 12, cy: 11.4, r: 0.95, fill: 'currentColor', stroke: 'none' }),
    h('circle', { cx: 15, cy: 11.4, r: 0.95, fill: 'currentColor', stroke: 'none' }));
}

/** 网页对话主面板：带返回按钮的容器 + 租约化的 webview。 */
function WebChatPage(props) {
  const React = require('react');
  const h = React.createElement;
  const t = props && typeof props.t === 'function' ? props.t : (key) => key;
  const back = props && typeof props.back === 'function' ? props.back : () => {};
  const hostRef = React.useRef(null);

  React.useEffect(() => {
    const host = hostRef.current;
    const bridge = webChatBrowserBridge();
    if (host === null || bridge === undefined || typeof bridge.acquire !== 'function') return undefined;

    let disposed = false;
    let reservation;
    let webview;
    let onReady;

    bridge.acquire(WEB_CHAT_WORKSPACE).then((result) => {
      if (!result || !result.lease || !result.partition) return;
      if (disposed) {
        try { bridge.release(result.lease); } catch (error) { /* 已卸载 */ }
        return;
      }
      reservation = result;

      webview = document.createElement('webview');
      webview.setAttribute('name', reservation.lease);
      webview.setAttribute('partition', reservation.partition);
      webview.setAttribute('allowpopups', '');
      webview.setAttribute('src', 'about:blank#' + reservation.lease);
      webview.setAttribute('aria-label', t('webChatTitle'));
      Object.assign(webview.style, {
        flex: '1 1 auto', width: '100%', minWidth: '0',
        height: '100%', minHeight: '0', border: '0', display: 'block',
        background: 'var(--dsw-alias-bg-layer-1)',
      });

      onReady = () => {
        if (disposed || webview === undefined || typeof webview.loadURL !== 'function') return;
        webview.removeEventListener('dom-ready', onReady);
        try { webview.loadURL(WEB_CHAT_URL).catch(() => {}); } catch (error) { /* 忽略 */ }
      };
      webview.addEventListener('dom-ready', onReady);
      host.appendChild(webview);
    }).catch(() => { /* acquire 失败时保持空容器 */ });

    return () => {
      disposed = true;
      if (webview !== undefined) {
        if (onReady !== undefined) webview.removeEventListener('dom-ready', onReady);
        webview.remove();
        webview = undefined;
      }
      if (reservation !== undefined && typeof bridge.release === 'function') {
        try { bridge.release(reservation.lease); } catch (error) { /* 忽略 */ }
      }
    };
  }, [t]);

  const backButtonStyle = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 26, height: 26, padding: 0,
    border: '0.5px solid var(--dsw-alias-border-l1)', borderRadius: 6,
    background: 'transparent', color: 'var(--dsw-alias-label-primary)',
    cursor: 'pointer', fontSize: 17, lineHeight: 1,
  };
  return h('div', {
    style: {
      display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: 0,
      background: 'var(--dsw-alias-bg-base)', color: 'var(--dsw-alias-label-primary)',
    },
  },
    h('div', {
      style: {
        display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto', minHeight: 44,
        padding: '0 14px', borderBottom: '0.5px solid var(--dsw-alias-border-l1)',
        background: 'var(--dsw-alias-bg-layer-1)', fontSize: 13, fontWeight: 600,
      },
    },
      h('button', {
        type: 'button', onClick: back, title: t('webChatBack'),
        'aria-label': t('webChatBack'), style: backButtonStyle,
      }, '\u2039'),
      h('span', null, t('webChatTitle'))),
    h('div', {
      ref: hostRef,
      style: { flex: '1 1 auto', width: '100%', minHeight: 0, display: 'flex', background: 'var(--dsw-alias-bg-layer-1)' },
    }));
}

/* ---------------------------------------------------------------- 注册 */

return {
  inject: ['slots', 'locale'],
  apply(ctx) {
    const theme = ctx.get('theme');
    const locale = ctx.get('locale');

    // 重载清理：清空上一轮遗留的同名 filter，避免 lg-N 冲突导致
    // 滤镜缩减/错位；并建立跨重载幂等的光效安装标记。
    resetLiquidGlassState();

    // 侧边栏 / 顶部标题栏透明：
    //   1. CSS 已在模块 factory 执行时注入（见 injectChromeCssEarly）；
    //      这里接管它的卸载清理。
    //   2. token override 覆盖依赖该 token 的宿主样式，卸载时移除。
    if (typeof document !== 'undefined') {
      ctx.effect(() => {
        const id = 'dsh-sea-explore-chrome';
        let style = document.getElementById(id);
        if (style === null) {
          style = document.createElement('style');
          style.id = id;
          style.textContent = CHROME_TRANSPARENT_CSS;
          (document.head || document.documentElement).appendChild(style);
        }
        // 重载时新实例先注册、旧实例 cleanup 后跑；owner 令牌保证旧实例
        // 不会误删新实例正在用的样式节点。
        const ownerToken = {};
        if (typeof window !== 'undefined') window.__dshSeaExploreChromeOwner = ownerToken;
        const previous = document.body.style.getPropertyValue('--dsw-specific-sidebar-fill');
        const previousPriority = document.body.style.getPropertyPriority('--dsw-specific-sidebar-fill');
        keepChromeTransparent();
        return () => {
          if (typeof window !== 'undefined' && window.__dshSeaExploreChromeOwner !== ownerToken) return;
          style.remove();
          if (previousPriority === 'important') {
            document.body.style.setProperty('--dsw-specific-sidebar-fill', previous, 'important');
          } else if (previous !== '') {
            document.body.style.setProperty('--dsw-specific-sidebar-fill', previous);
          } else {
            document.body.style.removeProperty('--dsw-specific-sidebar-fill');
          }
        };
      }, 'dsh-sea-explore-chrome-css');
    }

    if (theme !== undefined && typeof theme.overrideTokens === 'function') {
      ctx.effect(
        () => theme.overrideTokens('dsh-sea-explore-chrome', CHROME_BACKGROUND_OVERRIDES),
        'dsh-sea-explore-chrome-transparent',
      );
    }

    // 玻璃驱动挂在 shell.overlay：root 作用域、全框架常驻。
    ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
      name: 'shell.overlay',
      id: 'dsh-sea-explore-glass-driver',
      order: 900,
    }, () => {
      const React = require('react');
      return React.createElement(GlassDriver);
    })), 'dsh-sea-explore-glass-driver');

    // DSH 设置页：液态玻璃参数。字典走 Client locale 服务，槽位用 locale 选项
    // 让每行拿到 t；section 的 id 与 icon 贡献的 id 必须一致，否则图标不显示。
    if (locale !== undefined && typeof locale.register === 'function') {
      try {
        ctx.effect(
          () => locale.register(LG_SETTINGS_NS, LG_SETTINGS_DICT),
          'dsh-sea-explore-settings-dictionaries',
        );
      } catch (error) { /* 已有同 ns 字典时保留现有内容 */ }
    }
    // 导航标签用绑定后的 t，跟随应用内语言切换；locale 服务缺席时退回 navigator 判定。
    let sectionLabel = (key) => lgT(null)(key);
    if (locale !== undefined && typeof locale.bind === 'function') {
      try { sectionLabel = locale.bind(LG_SETTINGS_NS); } catch (error) { /* 保留兜底 */ }
    }
    ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: 'dsh-sea-explore-liquid-glass',
      order: 80,
      label: () => sectionLabel('liquidGlass'),
      locale: LG_SETTINGS_NS,
      children: { 'dsh-sea-explore-liquid-glass.item': { kind: 'list', scope: 'root' } },
    }, LiquidGlassSettings)), 'dsh-sea-explore-settings-section');

    ctx.effect(() => ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
      name: 'settings.section.icon',
      id: 'dsh-sea-explore-liquid-glass',
    }, LiquidGlassSectionIcon)), 'dsh-sea-explore-settings-icon');

    // 背景图层：模块加载时已注入一次；这里接管卸载清理（owner 令牌兼容 HMR 重载）。
    ctx.effect(() => {
      const ownerToken = {};
      if (typeof window !== 'undefined') window.__dshSeaExploreBgOwner = ownerToken;
      bgApply(bgRead());
      return () => {
        if (typeof window !== 'undefined' && window.__dshSeaExploreBgOwner !== ownerToken) return;
        const layer = document.getElementById(BG_LAYER_ID);
        if (layer !== null) layer.remove();
        const style = document.getElementById(BG_STYLE_ID);
        if (style !== null) style.remove();
        if (document.body !== null) {
          document.body.removeAttribute('data-dsh-sea-explore-bg');
          document.body.style.removeProperty('--dsh-sea-explore-main-alpha');
          document.body.style.removeProperty('--dsh-sea-explore-main-alpha-dark');
        }
      };
    }, 'dsh-sea-explore-background-layer');

    // 主面板「网页对话」：侧边栏入口 + 右侧 webview 页面。
    // t 跟随应用内语言切换；locale 缺席时用内置字典兜底。
    const webChatT = sectionLabel;
    const webChatBack = () => {
      const layout = ctx.get('layout');
      if (layout !== undefined && typeof layout.selectPanel === 'function') layout.selectPanel(null);
    };
    ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
      name: 'main',
      key: WEB_CHAT_PANEL_ID,
      inject: () => ({ t: webChatT, back: webChatBack }),
    }, WebChatPage)), 'dsh-sea-explore-web-chat-page');

    ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist',
      id: WEB_CHAT_PANEL_ID,
      order: 71,
      label: () => webChatT('webChatNav'),
    }, WebChatPanelIcon)), 'dsh-sea-explore-web-chat-entry');

    // 背景图片设置页与它的导航图标（与液态玻璃页共用同一个 locale 命名空间）。
    ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: BG_SETTINGS_ID,
      order: 81,
      label: () => sectionLabel('background'),
      locale: LG_SETTINGS_NS,
      children: { 'dsh-sea-explore-background.item': { kind: 'list', scope: 'root' } },
    }, BackgroundSettings)), 'dsh-sea-explore-background-section');

    ctx.effect(() => ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
      name: 'settings.section.icon',
      id: BG_SETTINGS_ID,
    }, BackgroundSectionIcon)), 'dsh-sea-explore-background-icon');
  },
};
