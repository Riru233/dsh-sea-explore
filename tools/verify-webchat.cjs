// 验证「网页对话」已整合进 dsh-sea-explore：sidecar 入口、main 面板与 guest webview 流程。
const { JSDOM } = require('C:/Users/11251/node_modules/jsdom')
const fs = require('fs')
const path = require('path')

const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
let bad = 0
function check(label, ok) {
  console.log((ok ? 'OK   ' : 'FAIL ') + label)
  if (!ok) bad++
}

// ---- 静态结构 ----
check('panel id constant', code.includes("WEB_CHAT_PANEL_ID = 'dsh-sea-explore-web-chat'"))
check('main slot injected', code.includes("ctx.slots.inject('main'"))
check('sidebar panellist slot injected', code.includes("ctx.slots.inject('sidebar.panellist'"))
check('main key uses panel id', code.includes('key: WEB_CHAT_PANEL_ID'))
check('sidebar id uses panel id', code.includes('id: WEB_CHAT_PANEL_ID'))
check('sidebar label thunk', code.includes("label: () => webChatT('webChatNav')"))
check('no title bar button', !code.includes('webChatBack)'))
check('webview via createElement', code.includes("document.createElement('webview')"))
check('webview absolute inset 0', code.includes("position: 'absolute', inset: '0', width: '100%', height: '100%'"))
check('webview keeps display flex (internal iframe fills)', code.includes("flex: '1 1 auto', minWidth: '0', minHeight: '0', border: '0', display: 'flex'"))
check('webview not display block', !code.includes("border: '0', display: 'block'"))
check('root absolute inset 0', code.includes("position: 'absolute', inset: 0, width: '100%', height: '100%', minHeight: 0, overflow: 'hidden'"))
check('main panel positioning css', code.includes('[data-global-panel]{position:relative !important;}'))
check('lease src form', code.includes("'about:blank#' + reservation.lease"))
check('partition from lease', code.includes("setAttribute('partition', reservation.partition)"))
check('allowpopups set', code.includes("setAttribute('allowpopups', '')"))
check('loadURL after dom-ready', code.includes("webview.loadURL(WEB_CHAT_URL)"))
check('lease released on unmount', code.includes('bridge.release(reservation.lease)'))
check('bridge acquire used', code.includes('bridge.acquire(WEB_CHAT_WORKSPACE)'))
check('webview url target', code.includes("WEB_CHAT_URL = 'https://chat.deepseek.com/'"))
check('i18n zh nav', code.includes("webChatNav: '网页对话'"))
check('i18n en nav', code.includes("webChatNav: 'Web chat'"))
check('no standalone plugin id', !code.includes('43e4c0f7-5337-4b52-9ef5-5bdceffd1507'))

// ---- 运行时：apply 注册了正确的槽位 ----
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>')
const d = dom.window.document
globalThis.window = globalThis
globalThis.document = d
globalThis.localStorage = { getItem: () => null, setItem: () => {} }
globalThis.navigator = { language: 'zh-CN' }
globalThis.matchMedia = () => ({ matches: false })
globalThis.getComputedStyle = () => ({})
globalThis.requestAnimationFrame = fn => { fn(); return 1 }
globalThis.cancelAnimationFrame = () => {}
globalThis.MutationObserver = class { observe () {} disconnect () {} }
globalThis.ResizeObserver = class { observe () {} disconnect () {} }
let captured
globalThis.__ModuleLoader__ = { load (m) { captured = m } }
eval(code)
const React = {
  Fragment: Symbol('F'),
  createElement: (type, props, ...children) => ({ type, props, children }),
  useLayoutEffect: () => {},
  useEffect: () => {},
  useRef: v => ({ current: v }),
  useState: v => [typeof v === 'function' ? v() : v, () => {}],
}
const plugin = captured.factory(n => (n === 'react' ? React : (() => { throw new Error(n) })()))

const registered = []
let currentInjectKey = null
const ctx = {
  get: n => (n === 'locale' ? { register: () => () => {}, bind: ns => key => key } : undefined),
  effect: fn => { fn(); return () => {} },
  slots: {
    inject: (key, cb) => { currentInjectKey = key; cb(); currentInjectKey = null; return () => {} },
    register: (opts, comp) => {
      registered.push({ key: currentInjectKey || opts.name, opts, comp })
      return () => {}
    },
  },
}
plugin.apply(ctx)

const page = registered.find(r => r.key === 'main' && r.opts.key === 'dsh-sea-explore-web-chat')
check('main panel registered at runtime', page !== undefined)
check('main inject supplies t', (() => {
  if (!page || typeof page.opts.inject !== 'function') return false
  const injected = page.opts.inject()
  return typeof injected.t === 'function'
})())
const entry = registered.find(r => r.key === 'sidebar.panellist' && r.opts.id === 'dsh-sea-explore-web-chat')
check('sidebar entry registered at runtime', entry !== undefined)
check('sidebar entry order near other tools', entry && entry.opts.order === 71)

console.log(bad ? '\n' + bad + ' FAILURES' : '\nALL WEBCHAT CHECKS PASS')
process.exit(bad ? 1 : 0)
