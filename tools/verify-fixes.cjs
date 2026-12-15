// 验证两项修复：1) 滤镜圆角与容器圆角对齐；2) 单产物改动卡 header 透明化+玻璃。
const fs = require('fs')
const path = require('path')
const code = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
let bad = 0
function check (label, ok, detail) {
  console.log((ok ? 'OK   ' : 'FAIL ') + label + (detail ? ' -> ' + detail : ''))
  if (!ok) bad++
}

// ---- 1. 圆角对齐 ----
check('engine reads all four computed corners',
  code.includes('borderTopLeftRadius') && code.includes('borderTopRightRadius')
  && code.includes('borderBottomLeftRadius') && code.includes('borderBottomRightRadius'))
check('engine has glassRadiusOf helper', code.includes('glassRadiusOf'))
check('data-glass-radius override supported', code.includes('data-glass-radius'))
check('radius included in rebuild fingerprint', code.includes('radiusKey'))
check('angle observer watches style/class/data-glass-radius',
  /attributeFilter: \["style", "class", "data-glass-radius"\]/.test(code))
check('no single parseFloat(borderRadius) left', !code.includes('parseFloat(cs.borderRadius)'))

// ---- 2. 单产物 header 透明化 + 玻璃 ----
check('header marked without data-glass', /mark: 'data-shino-changed-header', noGlass: true/.test(code))
check('HOHHba_header selector used', code.includes('.HOHHba_header'))
check('header translucent background rule',
  /\[data-changed-files\] \.HOHHba_header,[\s\S]{0,300}?color-mix\(in srgb, var\(--dsw-alias-card-fill\) 60%, transparent\)/.test(code))
check('header hover translucent rule',
  /HOHHba_header:hover[\s\S]{0,300}?--dsw-alias-card-fill-hover\) 68%, transparent\)/.test(code))
check('changed-header mark cleaned on reload', code.includes("'[data-shino-changed-header]'"))
check('changed-header mark stripped', code.includes("el.removeAttribute('data-shino-changed-header')"))
check('no overly broad button > header rule', !code.includes('button > [class*="header"]'))
check('noGlass skips data-glass attachment', /target\.noGlass === true\) continue;/.test(code))

console.log(bad ? '\n' + bad + ' FAILURES' : '\nALL FIX CHECKS PASS')
process.exit(bad ? 1 : 0)
