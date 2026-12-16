// 验证「AI 运作呼吸光」：思考蓝灯、其余运作白灯，以及宿主状态到 body 类的同步。
const { JSDOM } = require('C:/Users/11251/node_modules/jsdom')
const fs = require('fs')
const path = require('path')

const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
// 被单独取出的函数引用了模块级常量，这里提供同值定义。
const AI_WORKING_CLASS = 'dsh-sea-explore-ai-working'
const AI_THINKING_CLASS = 'dsh-sea-explore-ai-thinking'
const AI_WORKING_SELECTOR = '[data-sending], [data-streaming], [data-session-panel-toggle][data-running], [data-variant="others"][data-state="running"]'
const AI_THINKING_SELECTOR = '[data-variant="think"][data-state="running"]'
const AI_GLOW_HOLD_MS = 3000
let aiGlowLastActiveAt = 0
let aiGlowTimer = null
let bad = 0
function check(label, ok) {
  console.log((ok ? 'OK   ' : 'FAIL ') + label)
  if (!ok) bad++
}

// ---- 静态结构 ----
check('host working-state selector', code.includes(AI_WORKING_SELECTOR))
check('host thinking-state selector', code.includes(AI_THINKING_SELECTOR))
check('body working class', code.includes("AI_WORKING_CLASS = 'dsh-sea-explore-ai-working'"))
check('body thinking class', code.includes("AI_THINKING_CLASS = 'dsh-sea-explore-ai-thinking'"))
check('white breathe keyframes', code.includes('@keyframes dsh-sea-explore-ai-breathe-white')
  && code.includes('rgba(255, 255, 255, 0.8)'))
check('blue breathe keyframes kept', code.includes('@keyframes dsh-sea-explore-ai-breathe')
  && code.includes('rgba(59, 130, 246, 0.75)'))
check('glow targets composer card', code.includes('body.dsh-sea-explore-ai-working [data-composer-card][data-shino-card]'))
check('thinking overrides working animation', (() => {
  const w = code.indexOf('body.dsh-sea-explore-ai-working [data-composer-card][data-shino-card]')
  const t = code.indexOf('body.dsh-sea-explore-ai-thinking [data-composer-card][data-shino-card]')
  return w >= 0 && t > w
})())
check('reduced-motion fallback for both', code.includes('rgba(255, 255, 255, 0.6)')
  && code.includes('rgba(59, 130, 246, 0.6)'))
check('observer watches data-state', code.includes("attributeFilter: ['data-streaming', 'data-running', 'data-state']"))

// ---- 运行时：把源码里的同步函数单独取出来跑，避免依赖整个浏览器环境 ----
// 生成产物整体缩进了一层，按函数声明的缩进找到对应的结束大括号。
let match = null
const lines = code.split('\n')
const start = lines.findIndex(line => line.includes('function syncAiWorkingGlow() {'))
if (start >= 0) {
  const indent = (lines[start].match(/^\s*/) || [''])[0]
  let end = -1
  for (let i = start + 1; i < lines.length; i += 1) {
    if (lines[i] === indent + '}') { end = i; break }
  }
  if (end >= 0) match = { 0: lines.slice(start, end + 1).join('\n') }
}
check('sync function extractable', !!match)
if (match) {
  // eslint-disable-next-line no-eval
  eval(match[0])
  const classes = () => ({
    working: document.body.classList.contains(AI_WORKING_CLASS),
    thinking: document.body.classList.contains(AI_THINKING_CLASS),
  })

  const cases = [
    ['thinking is blue', '<div data-variant="think" data-state="running"></div>', 0, { working: true, thinking: true }],
    ['streaming answer is white', '<div data-streaming></div>', 0, { working: true, thinking: false }],
    ['command work is white', '<div data-variant="others" data-state="running"></div>', 0, { working: true, thinking: false }],
    ['session work is white', '<button data-session-panel-toggle data-running></button>', 0, { working: true, thinking: false }],
    ['sending turns light on immediately', '<button data-sending></button>', 0, { working: true, thinking: false }],
    ['idle is off', '<div></div>', 0, { working: false, thinking: false }],
    ['glow held between stages', '<div></div>', Date.now() - 1000, { working: true, thinking: false }],
    ['glow off after hold expires', '<div></div>', Date.now() - (AI_GLOW_HOLD_MS + 500), { working: false, thinking: false }],
  ]
  for (const [label, html, lastActive, want] of cases) {
    if (aiGlowTimer !== null) { clearTimeout(aiGlowTimer); aiGlowTimer = null }
    aiGlowLastActiveAt = lastActive
    const dom = new JSDOM('<!doctype html><html><body>' + html + '</body></html>')
    globalThis.document = dom.window.document
    syncAiWorkingGlow()
    const got = classes()
    check(label, got.working === want.working && got.thinking === want.thinking)
    if (aiGlowTimer !== null) { clearTimeout(aiGlowTimer); aiGlowTimer = null }
  }
}

console.log(bad ? '\n' + bad + ' FAILURES' : '\nALL AI GLOW CHECKS PASS')
process.exit(bad ? 1 : 0)
