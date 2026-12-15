/* ============================================================================
 * dsh-sea-explore —— 浏览器产物（勿手改）
 *
 * 由 tools/build.cjs 从下面两部分拼装：
 *   vendor/liquidglass.js  —— example-tsx/liquidglass.ts 的无损转译产物
 *                             （tools/convert.cjs，esbuild 只剥离类型）
 *   src/app-body.js        —— 插件的接入与界面逻辑
 *
 * 功能：
 *   1. 聊天消息气泡、输入框、菜单等宿主表面做成液态玻璃
 *   2. 侧边栏与 Windows 顶部标题带透明（纯 CSS/token，无 DOM 搬迁）
 * ========================================================================== */
window.__ModuleLoader__.load({
  id: 'dsh-sea-explore',
  factory(require) {
      /* AUTO-GENERATED from example-tsx/liquidglass.ts by tools/convert.cjs — do not edit by hand. */
      var __ShinoLiquidGlass = (() => {
        var __defProp = Object.defineProperty;
        var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
        var __getOwnPropNames = Object.getOwnPropertyNames;
        var __hasOwnProp = Object.prototype.hasOwnProperty;
        var __export = (target, all) => {
          for (var name in all)
            __defProp(target, name, { get: all[name], enumerable: true });
        };
        var __copyProps = (to, from, except, desc) => {
          if (from && typeof from === "object" || typeof from === "function") {
            for (let key of __getOwnPropNames(from))
              if (!__hasOwnProp.call(to, key) && key !== except)
                __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
          }
          return to;
        };
        var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
        var stdin_exports = {};
        __export(stdin_exports, {
          LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE: () => LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE,
          LIQUID_GLASS_DEFAULTS: () => LIQUID_GLASS_DEFAULTS,
          LIQUID_GLASS_DISTORTION_SUPPORTED: () => LIQUID_GLASS_DISTORTION_SUPPORTED,
          LIQUID_GLASS_EFFECT_KEYS: () => LIQUID_GLASS_EFFECT_KEYS,
          LIQUID_GLASS_PARAM_BOUNDS: () => LIQUID_GLASS_PARAM_BOUNDS,
          LIQUID_GLASS_PRESETS: () => LIQUID_GLASS_PRESETS,
          LIQUID_GLASS_STORAGE_KEYS: () => LIQUID_GLASS_STORAGE_KEYS,
          applyLiquidGlassParams: () => applyLiquidGlassParams,
          clampLiquidGlassParam: () => clampLiquidGlassParam,
          installGlassJelly: () => installGlassJelly,
          installGlassLight: () => installGlassLight,
          isGlassJellyDragging: () => isGlassJellyDragging,
          makeGlass: () => makeGlass,
          readStoredLiquidGlassEffects: () => readStoredLiquidGlassEffects,
          readStoredLiquidGlassParams: () => readStoredLiquidGlassParams,
          releaseGlassJelly: () => releaseGlassJelly,
          setLiquidGlassJellyEnabled: () => setLiquidGlassJellyEnabled,
          setLiquidGlassLightEnabled: () => setLiquidGlassLightEnabled
        });
        const __ua = typeof navigator === "undefined" ? "" : String(navigator.userAgent || "");
        const __platform = typeof navigator === "undefined" ? "" : String(navigator.platform || "");
        const isWindowsPlatform = /Windows|Win32|Win64|WOW64/i.test(__ua) || /^Win/i.test(__platform);
        const isApplePlatform = /Mac OS X|Macintosh|iPhone|iPad|iPod/i.test(__ua) || /^Mac/i.test(__platform);
        const isChromiumRenderer = /Chrome\/|Chromium\/|Edg\/|OPR\//.test(__ua);
        let uid = 0;
        const SVGNS = "http://www.w3.org/2000/svg";
        const global = { strength: 2.5, blur: 2.5, sat: 180, bend: 15, gamma: 2 };
        const LIQUID_GLASS_DEFAULTS = { ...global };
        const LIQUID_GLASS_DISTORTION_SUPPORTED = isWindowsPlatform || isApplePlatform && isChromiumRenderer();
        const LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE = typeof window !== "undefined" && localStorage.getItem("gpu_preference") === "low-power";
        const LIQUID_GLASS_STORAGE_KEYS = {
          strength: "liquidglass_strength",
          blur: "liquidglass_blur",
          sat: "liquidglass_sat",
          bend: "liquidglass_bend",
          gamma: "liquidglass_gamma"
        };
        const LIQUID_GLASS_PARAM_BOUNDS = {
          strength: { min: 0, max: 6 },
          blur: { min: 0, max: 40 },
          sat: { min: 100, max: 300 },
          // ★ 配置位置③：设置面板滑杆量程（弯曲距离最终还会被容器半个短边封顶，见 rebuild）。
          bend: { min: 0, max: 300 },
          // 设置面板滑杆量程；小于 1 让折射带更宽，大于 1 更集中在边缘。
          // 只限制设置面板（以及全局值），data-glass-gamma 单元素覆盖不受上限约束，可传更大的值。
          gamma: { min: 1, max: 3 }
        };
        const LIQUID_GLASS_PRESETS = [
          { id: "frosted", strength: 0, blur: 12, bend: 0, needsDistortion: false },
          { id: "clear", strength: 2.5, blur: 2.5, bend: 15, needsDistortion: true },
          { id: "hazy", strength: 2.5, blur: 6, bend: 15, needsDistortion: true },
          { id: "eco", strength: 0, blur: 0, bend: 0, needsDistortion: false }
        ];
        const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
        const clampLiquidGlassParam = (key, value) => {
          if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "strength") return LIQUID_GLASS_DEFAULTS.strength;
          if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "sat") return 1;
          if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "bend") return LIQUID_GLASS_DEFAULTS.bend;
          if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "gamma") return LIQUID_GLASS_DEFAULTS.gamma;
          const { min, max } = LIQUID_GLASS_PARAM_BOUNDS[key];
          return Number.isFinite(value) ? clamp(value, min, max) : LIQUID_GLASS_DEFAULTS[key];
        };
        const readStoredParam = (key) => {
          if (typeof window === "undefined") return LIQUID_GLASS_DEFAULTS[key];
          const saved = localStorage.getItem(LIQUID_GLASS_STORAGE_KEYS[key]);
          return saved === null ? LIQUID_GLASS_DEFAULTS[key] : clampLiquidGlassParam(key, parseFloat(saved));
        };
        const readStoredLiquidGlassParams = () => ({
          strength: readStoredParam("strength"),
          blur: readStoredParam("blur"),
          sat: readStoredParam("sat"),
          bend: readStoredParam("bend"),
          gamma: readStoredParam("gamma")
        });
        const LIQUID_GLASS_EFFECT_KEYS = {
          light: "liquidglass_light",
          jelly: "liquidglass_jelly"
        };
        const readStoredFlag = (key) => {
          if (typeof window === "undefined") return true;
          return localStorage.getItem(key) !== "0";
        };
        const readStoredLiquidGlassEffects = () => ({
          light: readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.light),
          jelly: readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.jelly)
        });
        Object.assign(global, readStoredLiquidGlassParams());
        const roundedRectSDF = (x, y, hw, hh, r) => {
          const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r;
          return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
        };
        let ownDefs = null;
        const getDefs = () => {
          const shared = document.querySelector("#filter-defs");
          if (shared) return shared;
          if (ownDefs && ownDefs.isConnected) return ownDefs;
          const svg = document.createElementNS(SVGNS, "svg");
          svg.setAttribute("width", "0");
          svg.setAttribute("height", "0");
          svg.setAttribute("aria-hidden", "true");
          svg.style.position = "absolute";
          const defs = document.createElementNS(SVGNS, "defs");
          svg.append(defs);
          document.documentElement.append(svg);
          ownDefs = defs;
          return defs;
        };
        const MAX_DISPLACE_DIM = 512;
        const REBUILD_GAP = 64;
        const GLASS_LEN_MIN = 0.2;
        const GLASS_LEN_MAX = 4;
        const glasses = /* @__PURE__ */ new WeakMap();
        const buildDisplacementMap = (w, h, bw, bh, radius, bezel, gamma, strength, zoom, lens) => {
          const canvas = document.createElement("canvas");
          canvas.width = bw;
          canvas.height = bh;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("[liquidglass] 2d canvas context unavailable");
          const img = ctx.createImageData(bw, bh);
          const raw = new Float32Array(bw * bh * 2);
          let maxD = 1e-4;
          const hw = w / 2, hh = h / 2;
          const k = strength * global.strength;
          const lensK = lens === 1 ? 0 : 1 / lens - 1;
          const stepX = w / bw, stepY = h / bh;
          for (let y = 0; y < bh; y++) {
            for (let x = 0; x < bw; x++) {
              const cx = (x + 0.5) * stepX - hw, cy = (y + 0.5) * stepY - hh;
              const d = roundedRectSDF(cx, cy, hw, hh, radius);
              const e = clamp(1 + d / bezel, 0, 1);
              const m = Math.pow(e, gamma);
              const len = Math.hypot(cx, cy) || 1;
              const dx = -(cx / len) * m * k * bezel - cx * zoom + cx * lensK;
              const dy = -(cy / len) * m * k * bezel - cy * zoom + cy * lensK;
              const i = (y * bw + x) * 2;
              raw[i] = dx;
              raw[i + 1] = dy;
              maxD = Math.max(maxD, Math.abs(dx), Math.abs(dy));
            }
          }
          const scale = maxD * 2;
          const data = img.data;
          for (let i = 0, p = 0; i < raw.length; i += 2, p += 4) {
            data[p] = clamp(raw[i] / scale + 0.5, 0, 1) * 255;
            data[p + 1] = clamp(raw[i + 1] / scale + 0.5, 0, 1) * 255;
            data[p + 2] = 128;
            data[p + 3] = 255;
          }
          ctx.putImageData(img, 0, 0);
          return { url: canvas.toDataURL(), scale };
        };
        const parseGlassOverride = (raw, key) => {
          if (raw === void 0) return null;
          const parsed = parseFloat(raw);
          if (!Number.isFinite(parsed)) return null;
          if (key === "gamma") {
            if (!LIQUID_GLASS_DISTORTION_SUPPORTED) return LIQUID_GLASS_DEFAULTS.gamma;
            return parsed > 0 ? parsed : null;
          }
          return clampLiquidGlassParam(key, parsed);
        };
        const parseGlassLen = (raw) => {
          if (raw === void 0) return null;
          const parsed = parseFloat(raw);
          if (!Number.isFinite(parsed) || parsed <= 0) return null;
          return clamp(parsed, GLASS_LEN_MIN, GLASS_LEN_MAX);
        };
        const makeGlass = (el) => {
          const existing = glasses.get(el);
          if (existing) {
            const nextLens = parseGlassLen(el.dataset.glassLen);
            if (nextLens !== existing.lenOverride) {
              existing.lenOverride = nextLens;
              existing.update();
            }
            return existing;
          }
          if (LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE) return null;
          const id = "lg-" + uid++;
          let filter = null;
          let feImage = null;
          let feDisp = null;
          if (LIQUID_GLASS_DISTORTION_SUPPORTED) {
            const defs = getDefs();
            filter = document.createElementNS(SVGNS, "filter");
            filter.setAttribute("id", id);
            filter.setAttribute("filterUnits", "userSpaceOnUse");
            filter.setAttribute("color-interpolation-filters", "sRGB");
            feImage = document.createElementNS(SVGNS, "feImage");
            feImage.setAttribute("result", "map");
            feImage.setAttribute("preserveAspectRatio", "none");
            feDisp = document.createElementNS(SVGNS, "feDisplacementMap");
            feDisp.setAttribute("in", "SourceGraphic");
            feDisp.setAttribute("in2", "map");
            feDisp.setAttribute("xChannelSelector", "R");
            feDisp.setAttribute("yChannelSelector", "G");
            filter.append(feImage, feDisp);
            defs.appendChild(filter);
          }
          const g = {
            el,
            filter,
            feImage,
            feDisp,
            id,
            strength: parseFloat(el.dataset.strength || "0.5"),
            zoom: parseFloat(el.dataset.zoom || "0"),
            blurOverride: parseGlassOverride(el.dataset.glassBlur, "blur"),
            strengthOverride: parseGlassOverride(el.dataset.glassStrength, "strength"),
            satOverride: parseGlassOverride(el.dataset.glassSat, "sat"),
            bendOverride: parseGlassOverride(el.dataset.glassBend, "bend"),
            gammaOverride: parseGlassOverride(el.dataset.glassGamma, "gamma"),
            lenOverride: parseGlassLen(el.dataset.glassLen),
            builtW: 0,
            builtH: 0,
            builtKey: "",
            builtAt: 0,
            rebuildTimer: 0,
            // 在元素当前尺寸上逐像素重建成图（贵的那步，O(w·h) + PNG 编码），成功后刷新指纹与时刻。
            rebuild() {
              const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
              if (!w || !h) return;
              const { filter: curFilter, feImage: curFeImage, feDisp: curFeDisp } = this;
              const effGlobalStrength = this.strengthOverride ?? global.strength;
              const effBend = this.bendOverride ?? global.bend;
              const effGamma = this.gammaOverride ?? global.gamma;
              const effLens = this.lenOverride ?? 1;
              const lensOn = effLens !== 1;
              if (!(curFilter && (lensOn || this.strength > 0 && effGlobalStrength > 0 && effBend > 0))) return;
              if (curFilter && curFeImage && curFeDisp) {
                const cs = getComputedStyle(el);
                let radius = parseFloat(cs.borderRadius) || 0;
                radius = Math.min(radius, w / 2, h / 2);
                const bezel = Math.min(effBend, Math.min(w, h) / 2);
                const k = Math.min(1, MAX_DISPLACE_DIM / Math.max(w, h));
                const { url, scale } = buildDisplacementMap(
                  w,
                  h,
                  Math.max(1, Math.round(w * k)),
                  Math.max(1, Math.round(h * k)),
                  radius,
                  bezel,
                  effGamma,
                  this.strength,
                  this.zoom * effGlobalStrength,
                  effLens
                );
                curFilter.setAttribute("width", String(w));
                curFilter.setAttribute("height", String(h));
                curFeImage.setAttribute("width", String(w));
                curFeImage.setAttribute("height", String(h));
                curFilter.setAttribute("x", "0");
                curFilter.setAttribute("y", "0");
                curFeImage.setAttribute("href", url);
                curFeDisp.setAttribute("scale", scale.toFixed(2));
              }
              this.builtW = w;
              this.builtH = h;
              this.builtKey = `${w}x${h}|${this.strength}|${this.zoom}|${effGlobalStrength}|${effBend}|${effGamma}|${effLens}`;
              this.builtAt = performance.now();
            },
            // 长宽变化的节流入口：窗口内只排一次尾补（窗口到期才成图），窗口已过则同步成图。
            // 首图（builtKey 为空）不节流：保证挂上玻璃的第一帧位移图就是对的。
            scheduleRebuild() {
              if (this.rebuildTimer) return;
              const wait = REBUILD_GAP - (performance.now() - this.builtAt);
              if (wait <= 0 || !this.builtKey) {
                this.rebuild();
                return;
              }
              this.rebuildTimer = window.setTimeout(() => {
                this.rebuildTimer = 0;
                this.rebuild();
              }, wait);
            },
            update() {
              const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
              if (!w || !h) return;
              const { filter: curFilter, feImage: curFeImage, feDisp: curFeDisp } = this;
              if (curFilter && curFeImage && curFeDisp) {
                curFilter.setAttribute("width", String(w));
                curFilter.setAttribute("height", String(h));
                curFeImage.setAttribute("width", String(w));
                curFeImage.setAttribute("height", String(h));
                curFilter.setAttribute("x", "0");
                curFilter.setAttribute("y", "0");
              }
              const blur = this.blurOverride ?? global.blur;
              const sat = this.satOverride ?? global.sat;
              const effGlobalStrength = this.strengthOverride ?? global.strength;
              const effBend = this.bendOverride ?? global.bend;
              const effGamma = this.gammaOverride ?? global.gamma;
              const effLens = this.lenOverride ?? 1;
              const lensOn = effLens !== 1;
              const refractionOn = !!curFilter && (lensOn || this.strength > 0 && effGlobalStrength > 0 && effBend > 0);
              const parts = [];
              if (curFilter) parts.push(`saturate(${sat}%)`);
              if (blur > 0) parts.push(`blur(${blur}px)`);
              if (refractionOn) parts.push(`url(#${id})`);
              const backdrop = parts.length ? parts.join(" ") : "none";
              el.style.backdropFilter = backdrop;
              el.style.setProperty("-webkit-backdrop-filter", backdrop);
              if (!curFilter || !curFeImage || !curFeDisp) return;
              const key = `${w}x${h}|${this.strength}|${this.zoom}|${effGlobalStrength}|${effBend}|${effGamma}|${effLens}`;
              if (key === this.builtKey) return;
              if (!refractionOn) return;
              if (w !== this.builtW || h !== this.builtH) this.scheduleRebuild();
              else this.rebuild();
            }
          };
          new ResizeObserver(() => g.update()).observe(el);
          glasses.set(el, g);
          return g;
        };
        let refreshQueued = false;
        const refreshAllGlasses = () => {
          if (refreshQueued) return;
          refreshQueued = true;
          requestAnimationFrame(() => {
            refreshQueued = false;
            document.querySelectorAll("[data-glass]").forEach((el) => glasses.get(el)?.update());
          });
        };
        const applyLiquidGlassParams = (next) => {
          if (next.strength !== void 0) global.strength = clampLiquidGlassParam("strength", next.strength);
          if (next.blur !== void 0) global.blur = clampLiquidGlassParam("blur", next.blur);
          if (next.sat !== void 0) global.sat = clampLiquidGlassParam("sat", next.sat);
          if (next.bend !== void 0) global.bend = clampLiquidGlassParam("bend", next.bend);
          if (next.gamma !== void 0) global.gamma = clampLiquidGlassParam("gamma", next.gamma);
          refreshAllGlasses();
        };
        const JELLY_TRANS_DELTA_MAX = 60;
        const JELLY_TRANS_RATIO = 10;
        const JELLY_DEFORM_RATIO = 20;
        const JELLY_SIZE_DELTA_MAX = 20;
        const JELLY_PERP = 0.35;
        const JELLY_SIZE_MIN_RATIO = 0.5;
        const JELLY_SIZE_MAX_RATIO = 1.4;
        const JELLY_POS_K = 400;
        const JELLY_POS_C = 24;
        const JELLY_STR_K = 120;
        const JELLY_STR_C = 27;
        const JELLY_POS_K_BACK = 6e3;
        const JELLY_POS_C_BACK = 100;
        const JELLY_STR_K_BACK = 6e3;
        const JELLY_STR_C_BACK = 160;
        const JELLY_STEP = 1 / 120;
        const JELLY_MAX_SUBSTEPS = 8;
        const JELLY_REST_OFF = 0.05;
        const JELLY_REST_SIZE_OFF = 0.05;
        const JELLY_REST_V = 0.6;
        const JELLY_REST_SIZE_V = 2;
        const jellySaturate = (d, max, k) => max * d / (d + k);
        const jellyIntegrate = (x, v, target, dt, k, c) => {
          const a = k * (target - x) - c * v;
          const v2 = v + a * dt;
          return [x + v2 * dt, v2];
        };
        let jellyInstalled = false;
        let jellyEnabled = !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE && readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.jelly);
        let jEl = null;
        let jPointerId = -1;
        let jTouchId = null;
        let jDragging = false;
        let jStartPX = 0;
        let jStartPY = 0;
        let jPx = 0;
        let jPy = 0;
        let jOx = 0;
        let jVoX = 0;
        let jOy = 0;
        let jVoY = 0;
        let jW0 = 0;
        let jH0 = 0;
        let jW = 0;
        let jVW = 0;
        let jH = 0;
        let jVH = 0;
        let jTW = 0;
        let jTH = 0;
        let jTOx = 0;
        let jTOy = 0;
        let jBase = "";
        let jLastWritten = null;
        let jRaf = 0;
        let jLastFrame = 0;
        let jAcc = 0;
        const jellyStopLoop = () => {
          if (jRaf) cancelAnimationFrame(jRaf);
          jRaf = 0;
          jLastFrame = 0;
          jAcc = 0;
        };
        const jellyFinish = () => {
          jellyStopLoop();
          const el = jEl;
          const ownsTransform = el !== null && el.style.transform === jLastWritten;
          jEl = null;
          jDragging = false;
          jPointerId = -1;
          jTouchId = null;
          jOx = jVoX = jOy = jVoY = 0;
          jW = jVW = jH = jVH = 0;
          jTW = jTH = 0;
          jW0 = jH0 = 0;
          jTOx = jTOy = 0;
          jLastWritten = null;
          if (el?.isConnected && ownsTransform) el.style.transform = jBase;
        };
        const jellyAtRest = () => Math.abs(jOx - jTOx) < JELLY_REST_OFF && Math.abs(jOy - jTOy) < JELLY_REST_OFF && Math.abs(jW - jTW) < JELLY_REST_SIZE_OFF && Math.abs(jH - jTH) < JELLY_REST_SIZE_OFF && Math.abs(jVoX) < JELLY_REST_V && Math.abs(jVoY) < JELLY_REST_V && Math.abs(jVW) < JELLY_REST_SIZE_V && Math.abs(jVH) < JELLY_REST_SIZE_V;
        const jellyUpdateTarget = () => {
          const dx = jPx - jStartPX;
          const dy = jPy - jStartPY;
          const d = Math.hypot(dx, dy);
          if (d < 1) {
            jTOx = jTOy = 0;
            jTW = jW0;
            jTH = jH0;
            return;
          }
          const tk = JELLY_TRANS_DELTA_MAX * JELLY_TRANS_RATIO;
          const t = jellySaturate(d, JELLY_TRANS_DELTA_MAX, tk);
          jTOx = dx / d * t;
          jTOy = dy / d * t;
          if (!jW0 || !jH0) return;
          const adx = Math.abs(dx);
          const ady = Math.abs(dy);
          const dw = clamp((adx - ady * JELLY_PERP) / JELLY_DEFORM_RATIO, -JELLY_SIZE_DELTA_MAX, JELLY_SIZE_DELTA_MAX);
          const dh = clamp((ady - adx * JELLY_PERP) / JELLY_DEFORM_RATIO, -JELLY_SIZE_DELTA_MAX, JELLY_SIZE_DELTA_MAX);
          jTW = clamp(jW0 + dw, jW0 * JELLY_SIZE_MIN_RATIO, jW0 * JELLY_SIZE_MAX_RATIO);
          jTH = clamp(jH0 + dh, jH0 * JELLY_SIZE_MIN_RATIO, jH0 * JELLY_SIZE_MAX_RATIO);
        };
        const jellyReadBase = (value) => {
          const trimmed = value.trim();
          return !trimmed || trimmed === "none" ? "" : trimmed;
        };
        const jellyWrite = () => {
          const el = jEl;
          if (!el || !el.isConnected) {
            jellyFinish();
            return;
          }
          const cur = el.style.transform;
          if (cur !== jLastWritten) jBase = jellyReadBase(cur);
          const sx = jW0 ? jW / jW0 : 1;
          const sy = jH0 ? jH / jH0 : 1;
          if (Math.abs(jOx) < 0.01 && Math.abs(jOy) < 0.01 && Math.abs(sx - 1) < 1e-3 && Math.abs(sy - 1) < 1e-3) {
            el.style.transform = jBase;
            jLastWritten = jBase;
            return;
          }
          el.style.transform = `${jBase ? jBase + " " : ""}translate(${jOx.toFixed(2)}px, ${jOy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
          jLastWritten = el.style.transform;
        };
        const jellyFrame = (t) => {
          jRaf = 0;
          const dtMs = jLastFrame ? Math.min(t - jLastFrame, 64) : JELLY_STEP * 1e3;
          jLastFrame = t;
          jAcc += dtMs / 1e3;
          let steps = 0;
          const back = !jDragging;
          const pk = back ? JELLY_POS_K_BACK : JELLY_POS_K;
          const pc = back ? JELLY_POS_C_BACK : JELLY_POS_C;
          const sk = back ? JELLY_STR_K_BACK : JELLY_STR_K;
          const sc = back ? JELLY_STR_C_BACK : JELLY_STR_C;
          while (jAcc >= JELLY_STEP && steps < JELLY_MAX_SUBSTEPS) {
            [jOx, jVoX] = jellyIntegrate(jOx, jVoX, jTOx, JELLY_STEP, pk, pc);
            [jOy, jVoY] = jellyIntegrate(jOy, jVoY, jTOy, JELLY_STEP, pk, pc);
            [jW, jVW] = jellyIntegrate(jW, jVW, jTW, JELLY_STEP, sk, sc);
            [jH, jVH] = jellyIntegrate(jH, jVH, jTH, JELLY_STEP, sk, sc);
            jAcc -= JELLY_STEP;
            steps++;
          }
          if (steps >= JELLY_MAX_SUBSTEPS) jAcc = 0;
          if (!jDragging && jellyAtRest()) {
            jellyFinish();
            return;
          }
          jellyWrite();
          if (jDragging && jellyAtRest()) {
            jellyStopLoop();
            return;
          }
          jRaf = requestAnimationFrame(jellyFrame);
        };
        const jellyEnsureLoop = () => {
          if (!jRaf) {
            jLastFrame = 0;
            jRaf = requestAnimationFrame(jellyFrame);
          }
        };
        const jellyOnPointerDown = (e) => {
          if (!jellyEnabled || jDragging || typeof window === "undefined") return;
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          if (e.pointerType === "touch" && !e.isPrimary) return;
          const el = e.target instanceof Element ? e.target.closest("[data-glass-jelly]") : null;
          if (!el) return;
          if (jEl) jellyFinish();
          jEl = el;
          jPointerId = e.pointerId;
          jTouchId = null;
          jDragging = true;
          jStartPX = jPx = e.clientX;
          jStartPY = jPy = e.clientY;
          jOx = jVoX = jOy = jVoY = 0;
          jW0 = el.offsetWidth;
          jH0 = el.offsetHeight;
          jW = jTW = jW0;
          jH = jTH = jH0;
          jVW = jVH = 0;
          jTOx = jTOy = 0;
          jBase = jellyReadBase(el.style.transform);
          jLastWritten = el.style.transform;
        };
        const jellyOnPointerMove = (e) => {
          if (!jDragging || e.pointerId !== jPointerId) return;
          if (!jEl?.isConnected) {
            jellyFinish();
            return;
          }
          jPx = e.clientX;
          jPy = e.clientY;
          jellyUpdateTarget();
          jellyEnsureLoop();
        };
        const jellyEndPointer = () => {
          if (!jDragging) return;
          jDragging = false;
          jPointerId = -1;
          jTouchId = null;
          jTOx = jTOy = 0;
          jTW = jW0;
          jTH = jH0;
          jellyEnsureLoop();
        };
        const JELLY_TOUCH_SLOP = 8;
        const jellyTouchPoint = (e) => {
          if (jTouchId === null) return e.touches[0] ?? null;
          for (let i = 0; i < e.touches.length; i += 1) {
            if (e.touches[i].identifier === jTouchId) return e.touches[i];
          }
          return null;
        };
        const jellyOnTouchStart = (e) => {
          if (!jDragging || jTouchId !== null) return;
          const t = e.changedTouches[0];
          if (!t) return;
          jTouchId = t.identifier;
        };
        const jellyOnTouchMove = (e) => {
          if (!jDragging) return;
          const t = jellyTouchPoint(e);
          if (!t) return;
          if (jTouchId === null) jTouchId = t.identifier;
          if (!jEl?.isConnected) {
            jellyFinish();
            return;
          }
          if (Math.hypot(t.clientX - jStartPX, t.clientY - jStartPY) < JELLY_TOUCH_SLOP) return;
          jPx = t.clientX;
          jPy = t.clientY;
          jellyUpdateTarget();
          jellyEnsureLoop();
        };
        const jellyOnTouchEnd = () => {
          if (!jDragging) return;
          jellyEndPointer();
        };
        const jellyOnPointerCancel = (e) => {
          if (e.pointerType !== "mouse") return;
          jellyEndPointer();
        };
        const installGlassJelly = () => {
          if (jellyInstalled || typeof window === "undefined") return;
          jellyInstalled = true;
          window.addEventListener("pointerdown", jellyOnPointerDown, { capture: true });
          window.addEventListener("pointermove", jellyOnPointerMove, { passive: true });
          window.addEventListener("pointerup", jellyEndPointer);
          window.addEventListener("pointercancel", jellyOnPointerCancel);
          window.addEventListener("touchstart", jellyOnTouchStart, { passive: true });
          window.addEventListener("touchmove", jellyOnTouchMove, { passive: true });
          window.addEventListener("touchend", jellyOnTouchEnd);
          window.addEventListener("touchcancel", jellyOnTouchEnd);
          window.addEventListener("blur", jellyEndPointer);
          document.addEventListener("visibilitychange", jellyEndPointer);
        };
        const setLiquidGlassJellyEnabled = (enabled) => {
          jellyEnabled = enabled && !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE;
          if (!jellyEnabled) jellyFinish();
        };
        const releaseGlassJelly = () => {
          if (jEl || jDragging) jellyFinish();
        };
        const isGlassJellyDragging = () => jDragging;
        const LIGHT_DEFAULT_RANGE = 160;
        const LIGHT_FALLBACK_COLOR = "rgba(255,255,255,0.6)";
        const LIGHT_FADE_MS = 200;
        const LIGHT_HOVER_OPACITY = 0.32;
        const LIGHT_PRESS_OPACITY = 1;
        let lightInstalled = false;
        let lightEnabled = !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE && readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.light);
        let lightEl = null;
        let lightLayer = null;
        let lightHoverEl = null;
        let lightPressEl = null;
        let lightPointerId = -1;
        let lightX = 0;
        let lightY = 0;
        let lightRange = LIGHT_DEFAULT_RANGE;
        let lightForcedRelative = false;
        const parseLightRange = (el) => {
          const raw = parseFloat(el.dataset.glassLight || "");
          return Number.isFinite(raw) && raw > 0 ? Math.min(raw, 4e3) : LIGHT_DEFAULT_RANGE;
        };
        const lightLocalPoint = (el, clientX, clientY) => {
          const rect = el.getBoundingClientRect();
          const sx = rect.width ? el.offsetWidth / rect.width : 1;
          const sy = rect.height ? el.offsetHeight / rect.height : 1;
          return { x: (clientX - rect.left) * sx, y: (clientY - rect.top) * sy };
        };
        const lightPaint = (el, clientX, clientY) => {
          if (!lightLayer) return;
          const { x, y } = lightLocalPoint(el, clientX, clientY);
          lightLayer.style.background = `radial-gradient(circle ${lightRange}px at ${x}px ${y}px, var(--lg-light-color, ${LIGHT_FALLBACK_COLOR}), transparent ${lightRange}px)`;
        };
        const lightUnmount = () => {
          const el = lightEl;
          lightEl = null;
          if (lightLayer) {
            const layer = lightLayer;
            lightLayer = null;
            layer.style.opacity = "0";
            window.setTimeout(() => layer.remove(), LIGHT_FADE_MS + 40);
          }
          if (el && lightForcedRelative) el.style.position = "";
          lightForcedRelative = false;
        };
        const lightMount = (el, clientX, clientY, opacity) => {
          if (getComputedStyle(el).position === "static") {
            el.style.position = "relative";
            lightForcedRelative = true;
          }
          const layer = document.createElement("div");
          layer.setAttribute("aria-hidden", "true");
          layer.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:0;opacity:0;transition:opacity ${LIGHT_FADE_MS}ms ease;`;
          layer.style.setProperty("border-radius", "inherit", "important");
          lightLayer = layer;
          lightRange = parseLightRange(el);
          lightPaint(el, clientX, clientY);
          el.appendChild(layer);
          void layer.offsetWidth;
          lightEl = el;
          layer.style.opacity = String(opacity);
        };
        const lightSync = () => {
          if (!lightEnabled) {
            lightUnmount();
            return;
          }
          const want = lightPressEl && lightPressEl.isConnected ? lightPressEl : lightHoverEl && lightHoverEl.isConnected ? lightHoverEl : null;
          const opacity = lightPressEl ? LIGHT_PRESS_OPACITY : LIGHT_HOVER_OPACITY;
          if (!want) {
            lightUnmount();
            return;
          }
          if (lightEl !== want) {
            lightUnmount();
            lightMount(want, lightX, lightY, opacity);
            return;
          }
          lightPaint(want, lightX, lightY);
          if (lightLayer) lightLayer.style.opacity = String(opacity);
        };
        const lightHoverTarget = (e) => e.pointerType === "mouse" && e.target instanceof Element ? e.target.closest("[data-glass-light]") : null;
        const lightReduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const lightOnPointerOver = (e) => {
          if (!lightEnabled || lightReduceMotion()) return;
          const el = lightHoverTarget(e);
          if (el === lightHoverEl) return;
          lightHoverEl = el;
          lightSync();
        };
        const lightOnPointerOut = (e) => {
          if (!lightEnabled) return;
          const to = e.pointerType === "mouse" && e.relatedTarget instanceof Element ? e.relatedTarget.closest("[data-glass-light]") : null;
          if (to === lightHoverEl) return;
          lightHoverEl = to;
          lightSync();
        };
        const lightOnPointerDown = (e) => {
          if (!lightEnabled || lightReduceMotion()) return;
          const el = e.target instanceof Element ? e.target.closest("[data-glass-light]") : null;
          if (!el) return;
          lightPressEl = el;
          lightPointerId = e.pointerId;
          lightX = e.clientX;
          lightY = e.clientY;
          lightSync();
        };
        const lightOnPointerMove = (e) => {
          if (!lightEnabled || !lightLayer) return;
          if (lightPressEl) {
            if (e.pointerId !== lightPointerId) return;
          } else if (!lightHoverEl) return;
          lightX = e.clientX;
          lightY = e.clientY;
          lightPaint(lightPressEl ?? lightHoverEl, lightX, lightY);
        };
        const lightOnPointerCancel = (e) => {
          if (e.pointerType !== "mouse") return;
          lightEndPress(e);
        };
        const lightOnTouchMove = (e) => {
          if (!lightEnabled || !lightLayer || !lightPressEl || !lightPressEl.isConnected) return;
          const t = e.touches[0];
          if (!t) return;
          lightX = t.clientX;
          lightY = t.clientY;
          lightPaint(lightPressEl, lightX, lightY);
        };
        const lightEndPress = (e) => {
          if (!lightPressEl) return;
          if (e && typeof e.pointerId === "number" && e.pointerId !== lightPointerId) return;
          lightPressEl = null;
          lightPointerId = -1;
          lightSync();
        };
        const lightOnTouchEnd = () => {
          lightEndPress();
        };
        const lightEndAll = () => {
          lightPressEl = null;
          lightPointerId = -1;
          lightHoverEl = null;
          lightSync();
        };
        const installGlassLight = () => {
          if (lightInstalled || typeof window === "undefined") return;
          lightInstalled = true;
          window.addEventListener("pointerover", lightOnPointerOver, { capture: true });
          window.addEventListener("pointerout", lightOnPointerOut, { capture: true });
          window.addEventListener("pointerdown", lightOnPointerDown, { capture: true });
          window.addEventListener("pointermove", lightOnPointerMove, { passive: true });
          window.addEventListener("pointerup", lightEndPress);
          window.addEventListener("pointercancel", lightOnPointerCancel);
          window.addEventListener("touchmove", lightOnTouchMove, { passive: true });
          window.addEventListener("touchend", lightOnTouchEnd);
          window.addEventListener("touchcancel", lightOnTouchEnd);
          window.addEventListener("blur", lightEndAll);
          document.addEventListener("visibilitychange", lightEndAll);
        };
        const setLiquidGlassLightEnabled = (enabled) => {
          lightEnabled = enabled && !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE;
          if (!lightEnabled) {
            lightPressEl = null;
            lightPointerId = -1;
            lightHoverEl = null;
            lightSync();
          }
        };
        return __toCommonJS(stdin_exports);
      })();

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
          '[data-shino-code-block]', '[data-shino-guide-entry]',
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

      // 全局统一的玻璃边饰。outline 在所有玻璃表面上保持同一个值，
      // 不随深浅色切换——它是玻璃的物理轮廓，不是主题色。
      const GLASS_EDGE_CSS = `
      [data-composer-card][data-shino-card],
      [data-message-bubble][data-shino-glass],
      [data-presented-file][data-shino-glass],
      [role="dialog"][aria-modal="true"][data-shino-glass],
      [data-sidebar-right-guide-entry][data-shino-glass],
      [data-shino-guide-entry][data-shino-glass],
      [data-shino-new-session][data-shino-glass],
      [data-shino-code-block][data-shino-glass],
      [data-shino-question-card],
      [data-shino-plan-body],
      [data-shino-inline-code],
      [data-question-reply] > div > div[data-shino-glass],
      [data-changed-files][data-shino-glass],
      header[data-window-drag]:has(> [data-conversation-header-leading])[data-shino-glass] {
        border: 0 !important;
        border-top: 1px solid #fff6 !important;
        border-bottom: 1px solid #fff6 !important;
        outline: 1px solid rgba(35, 35, 35, 0.3) !important;
        box-shadow: 0 8px 16px rgba(40, 40, 40, 0.2) !important;
      }

      /* 菜单：边饰画在**表面**上，不在材质层上。 */
      [data-menu-material] {
        border: 0 !important;
        border-top: 1px solid #fff6 !important;
        border-bottom: 1px solid #fff6 !important;
        outline: 1px solid rgba(35, 35, 35, 0.3) !important;
        box-shadow: 0 8px 16px rgba(40, 40, 40, 0.2) !important;
      }

      /* 暗色只加深投影，outline 一律保持上面那条。 */
      body[data-ds-dark-theme] [data-composer-card][data-shino-card],
      body[data-ds-dark-theme] [data-message-bubble][data-shino-glass],
      body[data-ds-dark-theme] [data-presented-file][data-shino-glass],
      body[data-ds-dark-theme] [data-menu-material],
      body[data-ds-dark-theme] [role="dialog"][aria-modal="true"][data-shino-glass],
      body[data-ds-dark-theme] [data-sidebar-right-guide-entry][data-shino-glass],
      body[data-ds-dark-theme] [data-shino-guide-entry][data-shino-glass],
      body[data-ds-dark-theme] [data-shino-new-session][data-shino-glass],
      body[data-ds-dark-theme] [data-shino-code-block][data-shino-glass],
      body[data-ds-dark-theme] [data-shino-question-card],
      body[data-ds-dark-theme] [data-shino-plan-body],
      body[data-ds-dark-theme] [data-shino-inline-code],
      body[data-ds-dark-theme] [data-question-reply] > div > div[data-shino-glass],
      body[data-ds-dark-theme] [data-changed-files][data-shino-glass],
      body[data-ds-dark-theme] header[data-window-drag]:has(> [data-conversation-header-leading])[data-shino-glass] {
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.45) !important;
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
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 30%, transparent) !important;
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

      /* 输入框的滤镜层：铺满卡片，压在卡片的最底层。 */
      [data-shino-card-filter] {
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: inherit;
        pointer-events: none;
        background: color-mix(in srgb, var(--dsw-specific-input-major) 22%, transparent) !important;
      }

      /* 用户消息气泡：半透明底。 */
      [data-message-bubble][data-shino-glass] {
        background: color-mix(in srgb, var(--dsw-specific-bubble) 38%, transparent) !important;
      }

      body[data-ds-dark-theme] [data-message-bubble][data-shino-glass] {
        background: color-mix(in srgb, var(--dsw-specific-bubble) 58%, transparent) !important;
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

      /* 产物改动展示卡。 */
      [data-changed-files][data-shino-glass] {
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 34%, transparent) !important;
      }

      [data-changed-files][data-shino-glass] > [class*="header"] {
        background: color-mix(in srgb, var(--dsw-alias-card-fill) 70%, transparent) !important;
        transition: background-color 120ms ease;
      }

      [data-changed-files][data-shino-glass] > [class*="header"]:hover,
      [data-changed-files][data-shino-glass] > [class*="header"]:focus-visible {
        background: color-mix(in srgb, var(--dsw-alias-card-fill-hover) 78%, transparent) !important;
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
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 30%, transparent) !important;
      }

      [data-sidebar-right-guide-entry][data-shino-glass]:hover,
      [data-shino-guide-entry][data-shino-glass]:hover {
        background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover) 60%, transparent) !important;
      }

      /* 侧边栏「新会话」按钮。 */
      [data-shino-new-session][data-shino-glass] {
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 26%, transparent) !important;
      }

      [data-shino-new-session][data-shino-glass]:hover {
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 40%, transparent) !important;
      }

      /* 中间列薄纱：覆盖所有主面板页面。 */
      [data-phase][class]:has(> [data-conversation-content]),
      [class*="centerCol_"],
      [class$="centerCol"] {
        background: color-mix(in srgb, var(--dsw-alias-bg-base) 58%, transparent) !important;
      }

      body[data-ds-dark-theme] [data-phase][class]:has(> [data-conversation-content]),
      body[data-ds-dark-theme] [class*="centerCol_"],
      body[data-ds-dark-theme] [class$="centerCol"] {
        background: color-mix(in srgb, var(--dsw-alias-bg-base) 38%, transparent) !important;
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
        [data-phase][class]:has(> [data-conversation-content]),
        [class*="centerCol_"],
        [class$="centerCol"] {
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

          if (typeof MutationObserver === 'undefined') return undefined;
          let queued = false;
          const schedule = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
              queued = false;
              paintGlass(document);
            });
          };
          const observer = new MutationObserver(schedule);
          observer.observe(document.body, { childList: true, subtree: true });
          return () => {
            observer.disconnect();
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

      /* ---------------------------------------------------------------- 注册 */

      return {
        inject: ['slots'],
        apply(ctx) {
          const theme = ctx.get('theme');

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
        },
      };
  },
});
