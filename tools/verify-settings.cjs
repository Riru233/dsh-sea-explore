// 验证 DSH 设置页注入：settings.section + icon 注册、i18n 字典、参数读写/即时应用。
const { JSDOM } = require('C:/Users/11251/node_modules/jsdom')
const fs = require('fs')
const path = require('path')

const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
let bad = 0
function check (label, ok, detail) {
  console.log((ok ? 'OK   ' : 'FAIL ') + label + (detail ? ' -> ' + detail : ''))
  if (!ok) bad++
}

// ---- 静态结构 ----
check('settings.section slot injected', code.includes("ctx.slots.inject('settings.section'"))
check('icon slot injected', code.includes("ctx.slots.inject('settings.section.icon'"))
check('section id consistent with icon id',
  (code.match(/id: 'dsh-sea-explore-liquid-glass'/g) || []).length >= 2)
check('settings locale namespace', code.includes("LG_SETTINGS_NS = 'dsh-sea-explore-settings'"))
check('locale registered', code.includes('locale.register(LG_SETTINGS_NS, LG_SETTINGS_DICT)'))
check('settings svg icon component', code.includes('function LiquidGlassSectionIcon('))
check('settings page component', code.includes('function LiquidGlassSettings('))
check('inject declares locale', /inject: \['slots', 'locale'\]/.test(code))

// 用户给出的 i18n 文案必须原样出现在字典里（zh 段）。
for (const [key, value] of Object.entries({
  liquidGlassStrength: '折射强度',
  liquidGlassStrengthDesc: '玻璃边缘折射背后内容的强弱。',
  liquidGlassBend: '折射面距离',
  liquidGlassBendUnitPx: '像素',
  liquidGlassBendUnitPercent: '百分比',
  liquidGlassThickness: '玻璃厚度',
  liquidGlassGamma: '边缘衰减曲线',
  liquidGlassBlur: '模糊',
  liquidGlassSat: '饱和度',
  liquidGlassLight: '光效',
  liquidGlassJelly: '果冻效果',
})) {
  check('i18n zh:' + key, code.includes(key + ": '" + value + "'"))
}
check('i18n zh bend desc verbatim',
  code.includes('边缘受折射的区域从边框向中心延伸多远。可用像素，也可用元素短边的百分比（50% 就延伸到中心）；数值越大，中间不受折射的平面区越小。'))
check('i18n zh thickness desc verbatim',
  code.includes('折射带里往内取多深的内容，按折射面距离的倍数计：1 倍只取到折射面本身（没有压扁），越大取的内容越深、边缘压得越扁。取到的深度仍受半个短边和圆角曲率限制。'))
check('i18n zh gamma desc verbatim',
  code.includes('折射强度从边缘向中心衰减的曲线。数值越小，折射带越宽、过渡越平缓；数值越大，折射越集中在边框。'))

// 参数覆盖全部要求项。
for (const key of ['strength', 'bend', 'bendUnit', 'thickness', 'gamma', 'blur', 'sat', 'light', 'jelly']) {
  check('covers param ' + key, code.includes(key))
}
check('reads engine stored params', code.includes('LG.readStoredLiquidGlassParams()'))
check('reads engine effect flags', code.includes('LG.readStoredLiquidGlassEffects()'))
check('applies params live', code.includes('LG.applyLiquidGlassParams('))
check('toggles light live', code.includes('LG.setLiquidGlassLightEnabled('))
check('toggles jelly live', code.includes('LG.setLiquidGlassJellyEnabled('))

// ---- 运行时：apply() 注册了正确的槽位 ----
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>')
const d = dom.window.document
globalThis.window = globalThis
globalThis.document = d
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
globalThis.matchMedia = () => ({ matches: false })
globalThis.navigator = { userAgent: 'x', platform: 'Win32', language: 'zh-CN' }
const store = {}
globalThis.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v) },
}
globalThis.getComputedStyle = () => ({ backdropFilter: '', borderRadius: '12px', position: '' })
globalThis.requestAnimationFrame = fn => { fn(); return 1 }
globalThis.cancelAnimationFrame = () => {}
globalThis.MutationObserver = class { observe () {} disconnect () {} }
globalThis.ResizeObserver = class { constructor (cb) { this.cb = cb } observe () {} disconnect () {} }

let captured = null
globalThis.__ModuleLoader__ = { load (m) { captured = m } }
eval(code)
const React = {
  Fragment: Symbol('F'),
  createElement: (t, p, ...c) => ({ type: t, props: p, children: c }),
  useLayoutEffect: () => {},
  useRef: v => ({ current: v }),
  useState: v => [typeof v === 'function' ? v() : v, () => {}],
}
const plugin = captured.factory(n => (n === 'react' ? React : (() => { throw new Error(n) })()))

const registered = []
const dictionaries = []
let currentInjectKey = null
const ctx = {
  get: n => (n === 'theme' ? { overrideTokens: () => () => {} }
    : n === 'locale' ? {
      register: (ns, dict) => { dictionaries.push({ ns, dict }); return () => {} },
      bind: ns => (key) => key,
    }
      : undefined),
  effect: (fn, id) => { fn(); return { id, dispose: () => {} } },
  slots: {
    inject: (key, cb) => { currentInjectKey = key; cb(); currentInjectKey = null; return () => {} },
    register: (opts, comp) => {
      registered.push({ key: currentInjectKey || opts.name, id: opts.id, opts, comp })
      return () => {}
    },
  },
}
plugin.apply(ctx)

const section = registered.find(r => r.key === 'settings.section' && r.id === 'dsh-sea-explore-liquid-glass')
check('settings.section registered at runtime', section !== undefined)
check('section has child seat', section && section.opts.children && !!section.opts.children['dsh-sea-explore-liquid-glass.item'])
check('section has locale', section && section.opts.locale === 'dsh-sea-explore-settings')
check('section label thunk', section && typeof section.opts.label === 'function' && section.opts.label() === 'liquidGlass')
const icon = registered.find(r => r.key === 'settings.section.icon' && r.id === 'dsh-sea-explore-liquid-glass')
check('settings.section.icon registered at runtime', icon !== undefined)
check('dictionary registered under settings ns', dictionaries.some(x => x.ns === 'dsh-sea-explore-settings'))
const dict = dictionaries.find(x => x.ns === 'dsh-sea-explore-settings')
check('dictionary carries zh strings', dict && dict.dict.zh && dict.dict.zh.liquidGlassStrength === '折射强度')

// ---- 自定义背景图片 ----
check('background section id consistent with icon id',
  (code.match(/id: BG_SETTINGS_ID/g) || []).length >= 2)
check('background page component', code.includes('function BackgroundSettings('))
check('background svg icon component', code.includes('function BackgroundSectionIcon('))
check('background layer id', code.includes("BG_LAYER_ID = 'dsh-sea-explore-bg'"))
for (const key of ['enabled', 'data', 'url', 'fit', 'opacity']) {
  check('background storage ' + key, code.includes("dsh_sea_explore_bg_" + key))
}
check('main alpha storage', code.includes("mainAlpha: 'dsh_sea_explore_main_alpha'"))
check('main alpha color-mix light', code.includes('var(--dsw-alias-bg-base) var(--dsh-sea-explore-main-alpha, 58%)'))
check('main alpha color-mix dark', code.includes('var(--dsw-alias-bg-base) var(--dsh-sea-explore-main-alpha-dark, 38%)'))
check('main alpha i18n zh', code.includes("mainAlpha: '主页面透明度'"))
check('main veil covers ConversationRoot across slot wrappers',
  code.includes('[data-phase][class]:has([data-conversation-content])')
    && code.includes('[data-conversation-content],'))
check('composer seat gradient', code.includes('color-mix(in srgb, var(--dsw-alias-bg-base) 0%, transparent) 50%')
  && code.includes('[data-phase="active"] [data-composer-seat]')
  && code.includes('[data-content-phase="active"] [data-composer-seat]'))
check('background i18n zh', code.includes("background: '背景图片'") && code.includes("bgEnabled: '启用背景图片'"))
check('background applies live', code.includes('bgApply(next)'))
check('background writes storage', code.includes('bgWrite(next)'))
check('easyrewrite bubble shares user bubble glass fill',
  code.includes('[data-message-bubble][data-shino-glass],')
    && code.includes('[data-dsh-easyrewrite] > .dsh-easyrewrite-bubble {'))
check('easyrewrite bubble light fill', code.includes('color-mix(in srgb, #7c9fd3 50%, transparent)'))
check('easyrewrite bubble dark fill', code.includes('color-mix(in srgb, #0660c4 30%, transparent)'))

const bgSection = registered.find(r => r.key === 'settings.section' && r.id === 'dsh-sea-explore-background')
check('background section registered at runtime', bgSection !== undefined)
check('background section has child seat', bgSection && !!bgSection.opts.children['dsh-sea-explore-background.item'])
check('background section label thunk', bgSection && typeof bgSection.opts.label === 'function'
  && bgSection.opts.label() === 'background')
const bgIcon = registered.find(r => r.key === 'settings.section.icon' && r.id === 'dsh-sea-explore-background')
check('background section icon registered at runtime', bgIcon !== undefined)
check('background layer created at runtime', d.querySelectorAll('#dsh-sea-explore-bg').length === 1)
check('background layer css inserted at runtime', d.getElementById('dsh-sea-explore-bg-css') !== null)
check('background dictionary carries zh strings', dict && dict.dict.zh && dict.dict.zh.background === '背景图片')
check('main alpha applied at runtime (light)', d.body.style.getPropertyValue('--dsh-sea-explore-main-alpha') === '58%')
check('main alpha applied at runtime (dark)', d.body.style.getPropertyValue('--dsh-sea-explore-main-alpha-dark') === '38%')

console.log(bad ? '\n' + bad + ' FAILURES' : '\nALL SETTINGS CHECKS PASS')
process.exit(bad ? 1 : 0)
