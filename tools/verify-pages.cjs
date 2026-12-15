// 校验：驱动 root 常驻、所有页面薄纱、菜单玻璃自愈、无侧边栏脚本注入。
const fs = require('fs')
const path = require('path')
const s = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')

const checks = {
  'driver in shell.overlay (root scope)': s.includes("ctx.slots.inject('shell.overlay'"),
  'driver id present': s.includes("id: 'dsh-sea-explore-glass-driver'"),
  'driver order 900': s.includes('order: 900'),
  'no status strip slot': !s.includes("ctx.slots.inject('conversation.composer.dock'") && !s.includes("id: 'dsh-sea-explore-strip'"),
  'no sidebar DOM migration': !s.includes('function applySidebarLayout(') && !s.includes('data-shino-navcol'),
  'no sidebar click/context-menu scripts': !s.includes('function installSidebarNavClicks(') && !s.includes('function showPanelContextMenu('),
  'no modal close-event interception': !s.includes('function installModalExitAnimation(') && !s.includes('data-shino-modal-exit'),
  'no session status component': !s.includes('function ShinoStrip(') && !s.includes('shino-strip'),
  'centerCol veil rule': s.includes('[class*="centerCol_"]') && s.includes('[class$="centerCol"]'),
  'frame veil rule with :has': s.includes('[class*="frame"]:has(> [class*="centerCol"])'),
  'menu layer self-heal exists': s.includes('function protectMenuGlass()'),
  'self-heal called in paint': s.includes('protectMenuGlass();'),
  'restores suppressed filters': s.includes('function restoreSuppressedBackdrop()'),
  'url(#lg-) check': s.includes("indexOf('url(#')"),
  'ancestor filter set none important': s.includes("setProperty('backdrop-filter', 'none', 'important')"),
  'reduced motion guard intact': s.includes('prefers-reduced-motion: reduce'),
  'unified [data-glass] edge rule': /\[data-glass\]\{[\s\S]{0,160}?outline: 1px solid rgba\(35,35,35,0\.3\)/.test(s),
  'all timing intact': s.includes('shino-menu-item-in 0.3s') && s.includes('var(--shino-menu-index, 0) * 0.1s'),
}

let bad = 0
for (const [k, v] of Object.entries(checks)) {
  console.log((v ? 'OK   ' : 'FAIL ') + k)
  if (!v) bad++
}
process.exit(bad ? 1 : 0)
