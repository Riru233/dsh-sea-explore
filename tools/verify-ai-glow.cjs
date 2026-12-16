// 验证「AI 工作时输入框蓝色呼吸光」：宿主状态选择器、CSS 动画与状态同步函数。
const { JSDOM } = require('C:/Users/11251/node_modules/jsdom')
const fs = require('fs')
const path = require('path')

const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
// 被单独取出的函数引用了模块级常量，这里提供同值定义。
const AI_WORKING_CLASS = 'dsh-sea-explore-ai-working'
const AI_WORKING_SELECTOR = '[data-streaming], [data-session-panel-toggle][data-running]'
let bad = 0
function check(label, ok) {
  console.log((ok ? 'OK   ' : 'FAIL ') + label)
  if (!ok) bad++
}

// ---- 静态结构 ----
check('host working-state selector', code.includes('[data-streaming], [data-session-panel-toggle][data-running]'))
check('body class name', code.includes("AI_WORKING_CLASS = 'dsh-sea-explore-ai-working'"))
check('glow targets composer card', code.includes('body.dsh-sea-explore-ai-working [data-composer-card][data-shino-card]'))
check('breathe keyframes defined', code.includes('@keyframes dsh-sea-explore-ai-breathe'))
check('blue glow in keyframes', code.includes('rgba(59, 130, 246, 0.75)'))
check('reduced-motion static fallback', code.includes('box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.6)'))
check('observer watches streaming attribute', code.includes("attributeFilter: ['data-streaming', 'data-running']"))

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

  const withStreaming = new JSDOM('<!doctype html><html><body><div data-streaming></div></body></html>')
  globalThis.document = withStreaming.window.document
  syncAiWorkingGlow()
  check('streaming turns glow on', document.body.classList.contains('dsh-sea-explore-ai-working'))

  const withRunning = new JSDOM('<!doctype html><html><body><button data-session-panel-toggle data-running></button></body></html>')
  globalThis.document = withRunning.window.document
  syncAiWorkingGlow()
  check('running work turns glow on', document.body.classList.contains('dsh-sea-explore-ai-working'))

  const idle = new JSDOM('<!doctype html><html><body><div></div></body></html>')
  globalThis.document = idle.window.document
  syncAiWorkingGlow()
  check('idle turns glow off', !document.body.classList.contains('dsh-sea-explore-ai-working'))
}

console.log(bad ? '\n' + bad + ' FAILURES' : '\nALL AI GLOW CHECKS PASS')
process.exit(bad ? 1 : 0)
