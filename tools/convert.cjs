/**
 * 把 example-tsx 下 folia-major 的液态玻璃参考实现无损打包成纯 JS。
 *
 * 新引擎是三个模块：
 *   liquidGlassPresets.ts  预设表与出厂预设（折射面距离 bend / 玻璃厚度 thickness）
 *   liquidglass.ts         位移图算法（圆角矩形法线采样）、滤镜、光效、果冻、按压
 *   liquidglasstext.ts     liquidglass.ts 里 applyLiquidGlassParams 的转调依赖（本包用 no-op stub）
 * 入口 shinoexpose.ts 把它们再导出到旧全局名 __ShinoLiquidGlass，app-body.js 不用改引用。
 *
 * 两处必要改写（都只影响模块边界，不碰算法）：
 *   1. 源文件从 `@/utils/platform` 导入平台判定，这里用等价的 navigator 探测替换。
 *   2. 输出 IIFE（globalName），供浏览器模块加载器内嵌，无需模块解析器。
 *
 * 用法：node tools/convert.cjs
 * 产出：vendor/liquidglass.js
 */
const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('C:/Users/11251/node_modules/esbuild')

const root = path.resolve(__dirname, '..')
const entry = path.join(root, 'example-tsx', 'shinoexpose.ts')
const outDir = path.join(root, 'vendor')
const outFile = path.join(outDir, 'liquidglass.js')

// 等价于 folia-major 的 @/utils/platform 判定。
//   isWindowsPlatform  —— UA / platform 里出现 Windows
//   isApplePlatform    —— macOS / iOS / iPadOS
//   isChromiumRenderer —— 带 Chrome 内核标记（Safari 的 UA 没有 Chrome/ 或 Edg/）
const platformStub = `export const isWindowsPlatform = /Windows|Win32|Win64|WOW64/i.test(typeof navigator === 'undefined' ? '' : String(navigator.userAgent || '')) || /^Win/i.test(typeof navigator === 'undefined' ? '' : String(navigator.platform || ''));
export const isApplePlatform = /Mac OS X|Macintosh|iPhone|iPad|iPod/i.test(typeof navigator === 'undefined' ? '' : String(navigator.userAgent || '')) || /^Mac/i.test(typeof navigator === 'undefined' ? '' : String(navigator.platform || ''));
export const isChromiumRenderer = /Chrome\\/|Chromium\\/|Edg\\/|OPR\\//.test(typeof navigator === 'undefined' ? '' : String(navigator.userAgent || ''));`

const platformPlugin = {
  name: 'platform-shim',
  setup(build) {
    build.onResolve({ filter: /^@\/utils\/platform$/ }, () => ({ path: 'platform-stub', namespace: 'shino-stub' }))
    build.onLoad({ filter: /.*/, namespace: 'shino-stub' }, () => ({ contents: platformStub, loader: 'js' }))
  },
}

async function main() {
const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: '__ShinoLiquidGlass',
  target: 'es2022',
  charset: 'utf8',
  legalComments: 'inline',
  plugins: [platformPlugin],
})

fs.mkdirSync(outDir, { recursive: true })
const banner = `/* AUTO-GENERATED from folia-major/src/shinoinject by tools/convert.cjs — do not edit by hand. */
`
const code = result.outputFiles[0].text
fs.writeFileSync(outFile, banner + code, 'utf8')

// 新引擎关键符号自检：算法/预设若没被 bundle 进来就立刻失败，避免静默产出旧玻璃。
for (const symbol of ['roundedRectNormal', 'installGlassPress', 'thickness', 'buildGlassEdgeUrl']) {
  if (!code.includes(symbol)) throw new Error('bundle is missing expected liquidglass symbol: ' + symbol)
}

const warnings = result.warnings ?? []
console.log('converted ->', path.relative(root, outFile))
console.log('bytes:', code.length, 'warnings:', warnings.length)
for (const w of warnings) console.log('  warn:', w.text, w.location && w.location.line)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
