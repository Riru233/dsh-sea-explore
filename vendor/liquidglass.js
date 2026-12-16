/* AUTO-GENERATED from folia-major/src/shinoinject by tools/convert.cjs — do not edit by hand. */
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

  // example-tsx/shinoexpose.ts
  var shinoexpose_exports = {};
  __export(shinoexpose_exports, {
    LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE: () => LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE,
    LIQUID_GLASS_DEFAULTS: () => LIQUID_GLASS_DEFAULTS,
    LIQUID_GLASS_DISTORTION_SUPPORTED: () => LIQUID_GLASS_DISTORTION_SUPPORTED,
    LIQUID_GLASS_EFFECT_KEYS: () => LIQUID_GLASS_EFFECT_KEYS,
    LIQUID_GLASS_LENGTH_BOUNDS: () => LIQUID_GLASS_LENGTH_BOUNDS,
    LIQUID_GLASS_PARAM_BOUNDS: () => LIQUID_GLASS_PARAM_BOUNDS,
    LIQUID_GLASS_STORAGE_KEYS: () => LIQUID_GLASS_STORAGE_KEYS,
    applyLiquidGlassParams: () => applyLiquidGlassParams2,
    clampLiquidGlassParam: () => clampLiquidGlassParam,
    clampLiquidGlassUnit: () => clampLiquidGlassUnit,
    installGlassJelly: () => installGlassJelly,
    installGlassLight: () => installGlassLight,
    installGlassPress: () => installGlassPress,
    isGlassJellyDragging: () => isGlassJellyDragging,
    makeGlass: () => makeGlass,
    readStoredLiquidGlassEffects: () => readStoredLiquidGlassEffects,
    readStoredLiquidGlassParams: () => readStoredLiquidGlassParams,
    releaseGlassJelly: () => releaseGlassJelly,
    setLiquidGlassJellyEnabled: () => setLiquidGlassJellyEnabled,
    setLiquidGlassLightEnabled: () => setLiquidGlassLightEnabled
  });

  // shino-stub:platform-stub
  var isWindowsPlatform = /Windows|Win32|Win64|WOW64/i.test(typeof navigator === "undefined" ? "" : String(navigator.userAgent || "")) || /^Win/i.test(typeof navigator === "undefined" ? "" : String(navigator.platform || ""));
  var isApplePlatform = /Mac OS X|Macintosh|iPhone|iPad|iPod/i.test(typeof navigator === "undefined" ? "" : String(navigator.userAgent || "")) || /^Mac/i.test(typeof navigator === "undefined" ? "" : String(navigator.platform || ""));
  var isChromiumRenderer = /Chrome\/|Chromium\/|Edg\/|OPR\//.test(typeof navigator === "undefined" ? "" : String(navigator.userAgent || ""));

  // example-tsx/liquidglasstext.ts
  var applyLiquidGlassParams = (_next) => {
  };

  // example-tsx/liquidGlassPresets.ts
  var LIQUID_GLASS_PRESETS = [
    // 毛玻璃与节能没有折射带，厚度用不到，跟通透一样写 5，套用完与出厂值一致。
    { id: "frosted", strength: 0, blur: 12, bend: 0, thickness: 5, needsDistortion: false },
    { id: "clear", strength: 2.5, blur: 1, bend: 10, thickness: 5, needsDistortion: true },
    // 朦胧流体：同样的折射面距离，往里多取一截内容，压扁得更厉害。
    { id: "hazy", strength: 2.5, blur: 6, bend: 10, thickness: 8, needsDistortion: true },
    { id: "eco", strength: 0, blur: 0, bend: 0, thickness: 5, needsDistortion: false }
  ];
  var LIQUID_GLASS_DEFAULT_PRESET_ID = {
    distortion: "clear",
    noDistortion: "frosted"
  };
  var liquidGlassPreset = (id) => {
    const preset = LIQUID_GLASS_PRESETS.find((candidate) => candidate.id === id);
    if (!preset) throw new Error(`[liquidGlassPresets] 预设表里没有 ${id}`);
    return preset;
  };
  var resolveDefaultLiquidGlassPreset = (distortionSupported) => liquidGlassPreset(
    distortionSupported ? LIQUID_GLASS_DEFAULT_PRESET_ID.distortion : LIQUID_GLASS_DEFAULT_PRESET_ID.noDistortion
  );

  // example-tsx/liquidglass.ts
  var uid = 0;
  var SVGNS = "http://www.w3.org/2000/svg";
  var LIQUID_GLASS_DISTORTION_SUPPORTED = isWindowsPlatform || isApplePlatform && isChromiumRenderer();
  var factoryPreset = resolveDefaultLiquidGlassPreset(LIQUID_GLASS_DISTORTION_SUPPORTED);
  var global = {
    strength: factoryPreset.strength,
    blur: factoryPreset.blur,
    sat: 180,
    bend: factoryPreset.bend,
    bendUnit: "px",
    thickness: factoryPreset.thickness,
    gamma: 2
  };
  var LIQUID_GLASS_DEFAULTS = { ...global };
  var LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE = typeof window !== "undefined" && localStorage.getItem("gpu_preference") === "low-power";
  var LIQUID_GLASS_STORAGE_KEYS = {
    strength: "liquidglass_strength",
    blur: "liquidglass_blur",
    sat: "liquidglass_sat",
    bend: "liquidglass_bend",
    bendUnit: "liquidglass_bend_unit",
    thickness: "liquidglass_thickness",
    gamma: "liquidglass_gamma"
  };
  var LIQUID_GLASS_PARAM_BOUNDS = {
    strength: { min: 0, max: 6 },
    blur: { min: 0, max: 40 },
    sat: { min: 100, max: 300 },
    // ★ 配置位置③：设置面板滑杆量程（像素值最终还会被容器半个短边封顶，见 rebuild）。
    bend: { min: 0, max: 300 },
    // 玻璃厚度的量程（折射面距离的倍数）：1 以下比折射带还浅，20 已经厚到取样点必然被两个上限压住。
    thickness: { min: 0, max: 20 },
    // 设置面板滑杆量程；小于 1 让折射带更宽，大于 1 更集中在边缘。
    // 只限制设置面板（以及全局值），data-glass-gamma 单元素覆盖不受上限约束，可传更大的值。
    gamma: { min: 1, max: 80 }
  };
  var LIQUID_GLASS_LENGTH_BOUNDS = {
    px: { min: 0, max: 300, step: 2 },
    "%": { min: 0, max: 100, step: 1 }
  };
  var clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  var lengthToPx = (length, shortSide) => length.unit === "%" ? length.value / 100 * shortSide : length.value;
  var clampLiquidGlassUnit = (value, fallback) => value === "px" || value === "%" ? value : fallback;
  var clampLiquidGlassParam = (key, value, unit = "px") => {
    if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "strength") return LIQUID_GLASS_DEFAULTS.strength;
    if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "sat") return 1;
    if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "bend") return LIQUID_GLASS_DEFAULTS.bend;
    if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "thickness") return LIQUID_GLASS_DEFAULTS.thickness;
    if (!LIQUID_GLASS_DISTORTION_SUPPORTED && key === "gamma") return LIQUID_GLASS_DEFAULTS.gamma;
    if (key === "bend") {
      const { min: min2, max: max2 } = LIQUID_GLASS_LENGTH_BOUNDS[unit];
      return Number.isFinite(value) ? clamp(value, min2, max2) : LIQUID_GLASS_DEFAULTS[key];
    }
    const { min, max } = LIQUID_GLASS_PARAM_BOUNDS[key];
    return Number.isFinite(value) ? clamp(value, min, max) : LIQUID_GLASS_DEFAULTS[key];
  };
  var readStoredParam = (key, unit) => {
    if (typeof window === "undefined") return LIQUID_GLASS_DEFAULTS[key];
    const saved = localStorage.getItem(LIQUID_GLASS_STORAGE_KEYS[key]);
    return saved === null ? LIQUID_GLASS_DEFAULTS[key] : clampLiquidGlassParam(key, parseFloat(saved), unit);
  };
  var readStoredUnit = (key) => {
    if (typeof window === "undefined") return LIQUID_GLASS_DEFAULTS[key];
    const saved = localStorage.getItem(LIQUID_GLASS_STORAGE_KEYS[key]);
    return saved === null ? LIQUID_GLASS_DEFAULTS[key] : clampLiquidGlassUnit(saved, LIQUID_GLASS_DEFAULTS[key]);
  };
  var readStoredLiquidGlassParams = () => {
    const bendUnit = readStoredUnit("bendUnit");
    return {
      strength: readStoredParam("strength"),
      blur: readStoredParam("blur"),
      sat: readStoredParam("sat"),
      bend: readStoredParam("bend", bendUnit),
      bendUnit,
      thickness: readStoredParam("thickness"),
      gamma: readStoredParam("gamma")
    };
  };
  var LIQUID_GLASS_EFFECT_KEYS = {
    light: "liquidglass_light",
    jelly: "liquidglass_jelly"
  };
  var readStoredFlag = (key) => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem(key) !== "0";
  };
  var readStoredLiquidGlassEffects = () => ({
    light: readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.light),
    jelly: readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.jelly)
  });
  Object.assign(global, readStoredLiquidGlassParams());
  var roundedRectSDF = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r;
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
  };
  var EDGE_NORMAL_SOFT = 1.5;
  var REFRACT_FOCUS_RATIO = 0.5;
  var glassRadiusOf = (el, w, h) => {
    const override = parseFloat(el.dataset.glassRadius ?? "");
    if (Number.isFinite(override) && override >= 0) return Math.min(override, w / 2, h / 2);
    const cs = getComputedStyle(el);
    const read = (value) => {
      const n = parseFloat(value);
      return Number.isFinite(n) && n > 0 ? n : 0;
    };
    const max = Math.max(
      read(cs.borderTopLeftRadius),
      read(cs.borderTopRightRadius),
      read(cs.borderBottomLeftRadius),
      read(cs.borderBottomRightRadius)
    );
    return Math.min(max, w / 2, h / 2);
  };
  var roundedRectNormal = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r;
    const sx = x < 0 ? -1 : 1, sy = y < 0 ? -1 : 1;
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    const h = Math.hypot(ax, ay);
    const innerW = 1 / (1 + Math.exp(Math.max(qx, qy) / EDGE_NORMAL_SOFT));
    const edgeW = 1 / (1 + Math.exp(-(qx - qy) / EDGE_NORMAL_SOFT));
    const gx = sx * (edgeW * innerW + (h > 0 ? ax / h : 0));
    const gy = sy * ((1 - edgeW) * innerW + (h > 0 ? ay / h : 0));
    const g = Math.hypot(gx, gy) || 1;
    return [gx / g, gy / g];
  };
  var ownDefs = null;
  var getDefs = () => {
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
  var MAX_DISPLACE_DIM = 512;
  var REBUILD_GAP = 64;
  var GLASS_LEN_MIN = 0.2;
  var GLASS_LEN_MAX = 4;
  var glasses = /* @__PURE__ */ new WeakMap();
  var buildDisplacementMap = (w, h, bw, bh, radius, bezel, depth, gamma, intensity, zoom, lens) => {
    const canvas = document.createElement("canvas");
    canvas.width = bw;
    canvas.height = bh;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("[liquidglass] 2d canvas context unavailable");
    const img = ctx.createImageData(bw, bh);
    const raw = new Float32Array(bw * bh * 2);
    let maxD = 1e-4;
    const hw = w / 2, hh = h / 2;
    const amp = clamp(intensity, 0, 1);
    const lensK = lens === 1 ? 0 : 1 / lens - 1;
    const stepX = w / bw, stepY = h / bh;
    for (let y = 0; y < bh; y++) {
      for (let x = 0; x < bw; x++) {
        const cx = (x + 0.5) * stepX - hw, cy = (y + 0.5) * stepY - hh;
        const d = roundedRectSDF(cx, cy, hw, hh, radius);
        const t = clamp(-d, 0, bezel);
        const m = Math.pow(1 - t / bezel, gamma);
        const [nx, ny] = roundedRectNormal(cx, cy, hw, hh, radius);
        const centerX = (cx < 0 ? -1 : 1) * (hw - radius), centerY = (cy < 0 ? -1 : 1) * (hh - radius);
        const toCenter = Math.hypot(cx - centerX, cy - centerY);
        const cap = Math.min(Math.min(w, h) / 2, REFRACT_FOCUS_RATIO * Math.max(toCenter, bezel));
        const s0 = Math.max(bezel, Math.min(depth, cap));
        const s = bezel + (s0 - bezel) * m;
        const disp = (s - t) * amp;
        const dx = -nx * disp - cx * zoom + cx * lensK;
        const dy = -ny * disp - cy * zoom + cy * lensK;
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
  var buildGlassEdgeUrl = (w, h, radius) => {
    const r = Math.max(0, radius - 0.5);
    const svg = `<svg xmlns="${SVGNS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff2"/><stop offset="0.1" stop-color="#fffc"/><stop offset="0.9" stop-color="#fffc"/><stop offset="1" stop-color="#fff2"/></linearGradient></defs><rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${r}" ry="${r}" fill="none" stroke="url(#e)" stroke-width="1"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };
  var parseGlassOverride = (raw, key) => {
    if (raw === void 0) return null;
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed)) return null;
    if (key === "gamma") {
      if (!LIQUID_GLASS_DISTORTION_SUPPORTED) return LIQUID_GLASS_DEFAULTS.gamma;
      return parsed > 0 ? parsed : null;
    }
    return clampLiquidGlassParam(key, parsed);
  };
  var parseGlassBend = (raw) => {
    if (raw === void 0) return null;
    const text = raw.trim();
    const unit = text.endsWith("%") ? "%" : "px";
    const parsed = parseFloat(text);
    if (!Number.isFinite(parsed)) return null;
    if (!LIQUID_GLASS_DISTORTION_SUPPORTED) return null;
    const { min, max } = LIQUID_GLASS_LENGTH_BOUNDS[unit];
    return { value: clamp(parsed, min, max), unit };
  };
  var parseGlassLen = (raw) => {
    if (raw === void 0) return null;
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return null;
    return clamp(parsed, GLASS_LEN_MIN, GLASS_LEN_MAX);
  };
  var parseGlassThickness = (raw) => {
    if (raw === void 0) return null;
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed)) return null;
    return clampLiquidGlassParam("thickness", parsed);
  };
  var makeGlass = (el) => {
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
    let feEdge = null;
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
      feDisp.setAttribute("result", "refracted");
      feEdge = document.createElementNS(SVGNS, "feImage");
      feEdge.setAttribute("result", "edge");
      feEdge.setAttribute("preserveAspectRatio", "none");
      const edgeOver = document.createElementNS(SVGNS, "feComposite");
      edgeOver.setAttribute("in", "edge");
      edgeOver.setAttribute("in2", "refracted");
      edgeOver.setAttribute("operator", "over");
      filter.append(feImage, feDisp, feEdge, edgeOver);
      defs.appendChild(filter);
    }
    const g = {
      el,
      filter,
      feImage,
      feDisp,
      feEdge,
      id,
      strength: parseFloat(el.dataset.strength || "0.5"),
      zoom: parseFloat(el.dataset.zoom || "0"),
      blurOverride: parseGlassOverride(el.dataset.glassBlur, "blur"),
      strengthOverride: parseGlassOverride(el.dataset.glassStrength, "strength"),
      satOverride: parseGlassOverride(el.dataset.glassSat, "sat"),
      bendOverride: parseGlassBend(el.dataset.glassBend),
      gammaOverride: parseGlassOverride(el.dataset.glassGamma, "gamma"),
      lenOverride: parseGlassLen(el.dataset.glassLen),
      // data-glass-thickness 是新名字（倍数），data-glass-depth 是旧名，仍然认，含义一样。
      thicknessOverride: parseGlassThickness(el.dataset.glassThickness ?? el.dataset.glassDepth),
      builtW: 0,
      builtH: 0,
      builtKey: "",
      builtAt: 0,
      rebuildTimer: 0,
      // 在元素当前尺寸上逐像素重建成图（贵的那步，O(w·h) + PNG 编码），成功后刷新指纹与时刻。
      rebuild() {
        const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
        if (!w || !h) return;
        const { filter: curFilter, feImage: curFeImage, feDisp: curFeDisp, feEdge: curEdge } = this;
        const effGlobalStrength = this.strengthOverride ?? global.strength;
        const shortSide = Math.min(w, h);
        const halfShort = shortSide / 2;
        const effBend = this.bendOverride ?? { value: global.bend, unit: global.bendUnit };
        const bendPx = lengthToPx(effBend, shortSide);
        const effThickness = this.thicknessOverride ?? global.thickness;
        const effGamma = this.gammaOverride ?? global.gamma;
        const effLens = this.lenOverride ?? 1;
        const lensOn = effLens !== 1;
        let radius = 0;
        if (curFilter && curFeImage && curFeDisp && curEdge) {
          radius = glassRadiusOf(el, w, h);
          curFilter.setAttribute("width", String(w));
          curFilter.setAttribute("height", String(h));
          curFeImage.setAttribute("width", String(w));
          curFeImage.setAttribute("height", String(h));
          curFilter.setAttribute("x", "0");
          curFilter.setAttribute("y", "0");
          curEdge.setAttribute("width", String(w));
          curEdge.setAttribute("height", String(h));
          curEdge.setAttribute("x", "0");
          curEdge.setAttribute("y", "0");
          curEdge.setAttribute("href", buildGlassEdgeUrl(w, h, radius));
          if (lensOn || this.strength > 0 && effGlobalStrength > 0 && bendPx > 0) {
            const bezel = clamp(bendPx, 0, halfShort);
            const depth = clamp(bezel * effThickness, bezel, halfShort);
            const k = Math.min(1, MAX_DISPLACE_DIM / Math.max(w, h));
            const { url, scale } = buildDisplacementMap(
              w,
              h,
              Math.max(1, Math.round(w * k)),
              Math.max(1, Math.round(h * k)),
              radius,
              bezel,
              depth,
              effGamma,
              // 折射强度 = 每元素 strength × 全局 strength（1 = 边框处正好取到 depth），
              // 由 buildDisplacementMap 钳到 0~1，取样点不会越出元素。
              this.strength * effGlobalStrength,
              this.zoom * effGlobalStrength,
              effLens
            );
            curFeImage.setAttribute("href", url);
            curFeDisp.setAttribute("scale", scale.toFixed(2));
          } else {
            curFeDisp.setAttribute("scale", "0");
          }
        }
        this.builtW = w;
        this.builtH = h;
        this.builtKey = `${w}x${h}|${radius}|${this.strength}|${this.zoom}|${effGlobalStrength}|${bendPx}|${effThickness}|${effGamma}|${effLens}`;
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
        const { filter: curFilter, feImage: curFeImage, feDisp: curFeDisp, feEdge: curEdge } = this;
        if (curFilter && curFeImage && curFeDisp && curEdge) {
          curFilter.setAttribute("width", String(w));
          curFilter.setAttribute("height", String(h));
          curFeImage.setAttribute("width", String(w));
          curFeImage.setAttribute("height", String(h));
          curEdge.setAttribute("width", String(w));
          curEdge.setAttribute("height", String(h));
          curFilter.setAttribute("x", "0");
          curFilter.setAttribute("y", "0");
          curEdge.setAttribute("x", "0");
          curEdge.setAttribute("y", "0");
        }
        const blur = this.blurOverride ?? global.blur;
        const sat = this.satOverride ?? global.sat;
        const effGlobalStrength = this.strengthOverride ?? global.strength;
        const effBend = this.bendOverride ?? { value: global.bend, unit: global.bendUnit };
        const bendPx = lengthToPx(effBend, Math.min(w, h));
        const effThickness = this.thicknessOverride ?? global.thickness;
        const effGamma = this.gammaOverride ?? global.gamma;
        const effLens = this.lenOverride ?? 1;
        const parts = [];
        if (curFilter) parts.push(`saturate(${sat}%)`);
        if (blur > 0) parts.push(`blur(${blur}px)`);
        if (curFilter) parts.push(`url(#${id})`);
        const backdrop = parts.length ? parts.join(" ") : "none";
        el.style.backdropFilter = backdrop;
        el.style.setProperty("-webkit-backdrop-filter", backdrop);
        if (!curFilter || !curFeImage || !curFeDisp || !curEdge) return;
        const radiusKey = glassRadiusOf(el, w, h);
        const key = `${w}x${h}|${radiusKey}|${this.strength}|${this.zoom}|${effGlobalStrength}|${bendPx}|${effThickness}|${effGamma}|${effLens}`;
        if (key === this.builtKey) return;
        if (w !== this.builtW || h !== this.builtH) this.scheduleRebuild();
        else this.rebuild();
      }
    };
    new ResizeObserver(() => g.update()).observe(el);
    let radiusAttrFrame = 0;
    let lastRadiusKey = "";
    new MutationObserver(() => {
      if (radiusAttrFrame) return;
      const r = glassRadiusOf(el, el.offsetWidth, el.offsetHeight);
      if (r === lastRadiusKey) return;
      lastRadiusKey = r;
      radiusAttrFrame = requestAnimationFrame(() => {
        radiusAttrFrame = 0;
        g.update();
      });
    }).observe(el, { attributes: true, attributeFilter: ["style", "class", "data-glass-radius"] });
    g.update();
    glasses.set(el, g);
    return g;
  };
  var refreshQueued = false;
  var refreshAllGlasses = () => {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => {
      refreshQueued = false;
      document.querySelectorAll("[data-glass]").forEach((el) => glasses.get(el)?.update());
    });
  };
  var applyLiquidGlassParams2 = (next) => {
    if (next.strength !== void 0) global.strength = clampLiquidGlassParam("strength", next.strength);
    if (next.blur !== void 0) global.blur = clampLiquidGlassParam("blur", next.blur);
    if (next.sat !== void 0) global.sat = clampLiquidGlassParam("sat", next.sat);
    if (next.bendUnit !== void 0) global.bendUnit = clampLiquidGlassUnit(next.bendUnit, global.bendUnit);
    if (next.bend !== void 0) global.bend = clampLiquidGlassParam("bend", next.bend, global.bendUnit);
    if (next.thickness !== void 0) global.thickness = clampLiquidGlassParam("thickness", next.thickness);
    if (next.gamma !== void 0) global.gamma = clampLiquidGlassParam("gamma", next.gamma);
    refreshAllGlasses();
    applyLiquidGlassParams(next);
  };
  var JELLY_TRANS_DELTA_MAX = 60;
  var JELLY_TRANS_RATIO = 10;
  var JELLY_DEFORM_RATIO = 20;
  var JELLY_SIZE_DELTA_MAX = 20;
  var JELLY_PERP = 0.35;
  var JELLY_SIZE_MIN_RATIO = 0.5;
  var JELLY_SIZE_MAX_RATIO = 1.4;
  var JELLY_POS_K = 400;
  var JELLY_POS_C = 24;
  var JELLY_STR_K = 120;
  var JELLY_STR_C = 27;
  var JELLY_POS_K_BACK = 6e3;
  var JELLY_POS_C_BACK = 100;
  var JELLY_STR_K_BACK = 6e3;
  var JELLY_STR_C_BACK = 160;
  var JELLY_STEP = 1 / 120;
  var JELLY_MAX_SUBSTEPS = 8;
  var JELLY_REST_OFF = 0.05;
  var JELLY_REST_SIZE_OFF = 0.05;
  var JELLY_REST_V = 0.6;
  var JELLY_REST_SIZE_V = 2;
  var jellySaturate = (d, max, k) => max * d / (d + k);
  var jellyIntegrate = (x, v, target, dt, k, c) => {
    const a = k * (target - x) - c * v;
    const v2 = v + a * dt;
    return [x + v2 * dt, v2];
  };
  var jellyInstalled = false;
  var jellyEnabled = !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE && readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.jelly);
  var jEl = null;
  var jPointerId = -1;
  var jTouchId = null;
  var jDragging = false;
  var jStartPX = 0;
  var jStartPY = 0;
  var jPx = 0;
  var jPy = 0;
  var jOx = 0;
  var jVoX = 0;
  var jOy = 0;
  var jVoY = 0;
  var jW0 = 0;
  var jH0 = 0;
  var jW = 0;
  var jVW = 0;
  var jH = 0;
  var jVH = 0;
  var jTW = 0;
  var jTH = 0;
  var jTOx = 0;
  var jTOy = 0;
  var jBase = "";
  var jLastWritten = null;
  var jRaf = 0;
  var jLastFrame = 0;
  var jAcc = 0;
  var jellyStopLoop = () => {
    if (jRaf) cancelAnimationFrame(jRaf);
    jRaf = 0;
    jLastFrame = 0;
    jAcc = 0;
  };
  var jellyFinish = () => {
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
  var jellyAtRest = () => Math.abs(jOx - jTOx) < JELLY_REST_OFF && Math.abs(jOy - jTOy) < JELLY_REST_OFF && Math.abs(jW - jTW) < JELLY_REST_SIZE_OFF && Math.abs(jH - jTH) < JELLY_REST_SIZE_OFF && Math.abs(jVoX) < JELLY_REST_V && Math.abs(jVoY) < JELLY_REST_V && Math.abs(jVW) < JELLY_REST_SIZE_V && Math.abs(jVH) < JELLY_REST_SIZE_V;
  var jellyUpdateTarget = () => {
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
  var jellyReadBase = (value) => {
    const trimmed = value.trim();
    return !trimmed || trimmed === "none" ? "" : trimmed;
  };
  var jellyWrite = () => {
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
  var jellyFrame = (t) => {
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
  var jellyEnsureLoop = () => {
    if (!jRaf) {
      jLastFrame = 0;
      jRaf = requestAnimationFrame(jellyFrame);
    }
  };
  var jellyOnPointerDown = (e) => {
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
  var jellyOnPointerMove = (e) => {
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
  var jellyEndPointer = () => {
    if (!jDragging) return;
    jDragging = false;
    jPointerId = -1;
    jTouchId = null;
    jTOx = jTOy = 0;
    jTW = jW0;
    jTH = jH0;
    jellyEnsureLoop();
  };
  var JELLY_TOUCH_SLOP = 8;
  var jellyTouchPoint = (e) => {
    if (jTouchId === null) return e.touches[0] ?? null;
    for (let i = 0; i < e.touches.length; i += 1) {
      if (e.touches[i].identifier === jTouchId) return e.touches[i];
    }
    return null;
  };
  var jellyOnTouchStart = (e) => {
    if (!jDragging || jTouchId !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    jTouchId = t.identifier;
  };
  var jellyOnTouchMove = (e) => {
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
  var jellyOnTouchEnd = () => {
    if (!jDragging) return;
    jellyEndPointer();
  };
  var jellyOnPointerCancel = (e) => {
    if (e.pointerType !== "mouse") return;
    jellyEndPointer();
  };
  var installGlassJelly = () => {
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
  var setLiquidGlassJellyEnabled = (enabled) => {
    jellyEnabled = enabled && !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE;
    if (!jellyEnabled) jellyFinish();
  };
  var releaseGlassJelly = () => {
    if (jEl || jDragging) jellyFinish();
  };
  var isGlassJellyDragging = () => jDragging;
  var LIGHT_DEFAULT_RANGE = 160;
  var LIGHT_FALLBACK_COLOR = "rgba(255,255,255,0.6)";
  var LIGHT_FADE_MS = 200;
  var LIGHT_HOVER_OPACITY = 0.32;
  var LIGHT_PRESS_OPACITY = 1;
  var lightInstalled = false;
  var lightEnabled = !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE && readStoredFlag(LIQUID_GLASS_EFFECT_KEYS.light);
  var lightEl = null;
  var lightLayer = null;
  var lightHoverEl = null;
  var lightPressEl = null;
  var lightPointerId = -1;
  var lightX = 0;
  var lightY = 0;
  var lightRange = LIGHT_DEFAULT_RANGE;
  var lightForcedRelative = false;
  var parseLightRange = (el) => {
    const raw = parseFloat(el.dataset.glassLight || "");
    return Number.isFinite(raw) && raw > 0 ? Math.min(raw, 4e3) : LIGHT_DEFAULT_RANGE;
  };
  var lightLocalPoint = (el, clientX, clientY) => {
    const rect = el.getBoundingClientRect();
    const sx = rect.width ? el.offsetWidth / rect.width : 1;
    const sy = rect.height ? el.offsetHeight / rect.height : 1;
    return { x: (clientX - rect.left) * sx, y: (clientY - rect.top) * sy };
  };
  var lightPaint = (el, clientX, clientY) => {
    if (!lightLayer) return;
    const { x, y } = lightLocalPoint(el, clientX, clientY);
    lightLayer.style.background = `radial-gradient(circle ${lightRange}px at ${x}px ${y}px, var(--lg-light-color, ${LIGHT_FALLBACK_COLOR}), transparent ${lightRange}px)`;
  };
  var lightUnmount = () => {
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
  var lightMount = (el, clientX, clientY, opacity) => {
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
  var lightSync = () => {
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
  var lightHoverTarget = (e) => e.pointerType === "mouse" && e.target instanceof Element ? e.target.closest("[data-glass-light]") : null;
  var lightReduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lightOnPointerOver = (e) => {
    if (!lightEnabled || lightReduceMotion()) return;
    const el = lightHoverTarget(e);
    if (el === lightHoverEl) return;
    lightHoverEl = el;
    lightSync();
  };
  var lightOnPointerOut = (e) => {
    if (!lightEnabled) return;
    const to = e.pointerType === "mouse" && e.relatedTarget instanceof Element ? e.relatedTarget.closest("[data-glass-light]") : null;
    if (to === lightHoverEl) return;
    lightHoverEl = to;
    lightSync();
  };
  var lightOnPointerDown = (e) => {
    if (!lightEnabled || lightReduceMotion()) return;
    const el = e.target instanceof Element ? e.target.closest("[data-glass-light]") : null;
    if (!el) return;
    lightPressEl = el;
    lightPointerId = e.pointerId;
    lightX = e.clientX;
    lightY = e.clientY;
    lightSync();
  };
  var lightOnPointerMove = (e) => {
    if (!lightEnabled || !lightLayer) return;
    if (lightPressEl) {
      if (e.pointerId !== lightPointerId) return;
    } else if (!lightHoverEl) return;
    lightX = e.clientX;
    lightY = e.clientY;
    lightPaint(lightPressEl ?? lightHoverEl, lightX, lightY);
  };
  var lightOnPointerCancel = (e) => {
    if (e.pointerType !== "mouse") return;
    lightEndPress(e);
  };
  var lightOnTouchMove = (e) => {
    if (!lightEnabled || !lightLayer || !lightPressEl || !lightPressEl.isConnected) return;
    const t = e.touches[0];
    if (!t) return;
    lightX = t.clientX;
    lightY = t.clientY;
    lightPaint(lightPressEl, lightX, lightY);
  };
  var lightEndPress = (e) => {
    if (!lightPressEl) return;
    if (e && typeof e.pointerId === "number" && e.pointerId !== lightPointerId) return;
    lightPressEl = null;
    lightPointerId = -1;
    lightSync();
  };
  var lightOnTouchEnd = () => {
    lightEndPress();
  };
  var lightEndAll = () => {
    lightPressEl = null;
    lightPointerId = -1;
    lightHoverEl = null;
    lightSync();
  };
  var installGlassLight = () => {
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
  var setLiquidGlassLightEnabled = (enabled) => {
    lightEnabled = enabled && !LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE;
    if (!lightEnabled) {
      lightPressEl = null;
      lightPointerId = -1;
      lightHoverEl = null;
      lightSync();
    }
  };
  var PRESS_SCALE = 0.9;
  var PRESS_DOWN_MS = 90;
  var PRESS_UP_MS = 190;
  var PRESS_DOWN_EASE = "cubic-bezier(0.3, 0.7, 0.4, 1)";
  var PRESS_UP_EASE = "cubic-bezier(0.22, 1.35, 0.36, 1)";
  var PRESS_CANCEL_SLOP_PX = 8;
  var PRESS_CONTROL_SELECTOR = 'button, a[href], input, textarea, select, [role="button"], [role="tab"], [contenteditable="true"]';
  var PRESS_CHILD_CONTROL_SELECTOR = 'button, a[href], input, textarea, select, [role="button"], [role="tab"], [role="slider"], [contenteditable="true"]';
  var pressInstalled = false;
  var pressEl = null;
  var pressAnim = null;
  var pressPointerId = -1;
  var pressStartX = 0;
  var pressStartY = 0;
  var pressRelease = () => {
    const el = pressEl;
    if (!el) return;
    pressEl = null;
    pressPointerId = -1;
    const down = pressAnim;
    pressAnim = null;
    const current = getComputedStyle(el).scale;
    down?.cancel();
    if (!el.isConnected) return;
    const up = el.animate(
      [{ scale: current === "none" ? "1" : current }, { scale: "1" }],
      { duration: PRESS_UP_MS, easing: PRESS_UP_EASE }
    );
    up.onfinish = () => up.cancel();
  };
  var pressOnPointerDown = (event) => {
    if (event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    const el = target?.closest("[data-glass]") ?? null;
    if (!el) return;
    const control = target?.closest(PRESS_CONTROL_SELECTOR) ?? null;
    if (control && control !== el) return;
    if (!el.matches(PRESS_CONTROL_SELECTOR) && el.querySelector(PRESS_CHILD_CONTROL_SELECTOR)) return;
    if (pressEl && pressEl !== el) pressRelease();
    else if (pressEl === el) return;
    pressEl = el;
    pressPointerId = event.pointerId;
    pressStartX = event.clientX;
    pressStartY = event.clientY;
    pressAnim = el.animate([{ scale: String(PRESS_SCALE) }], {
      duration: PRESS_DOWN_MS,
      easing: PRESS_DOWN_EASE,
      fill: "forwards"
    });
  };
  var pressOnPointerMove = (event) => {
    if (!pressEl || event.pointerId !== pressPointerId) return;
    if (Math.abs(event.clientX - pressStartX) + Math.abs(event.clientY - pressStartY) > PRESS_CANCEL_SLOP_PX) {
      pressRelease();
    }
  };
  var installGlassPress = () => {
    if (pressInstalled || typeof window === "undefined") return;
    pressInstalled = true;
    window.addEventListener("pointerdown", pressOnPointerDown, { capture: true });
    window.addEventListener("pointermove", pressOnPointerMove, { passive: true });
    window.addEventListener("pointerup", pressRelease, { capture: true });
    window.addEventListener("pointercancel", pressRelease, { capture: true });
    window.addEventListener("blur", pressRelease);
    document.addEventListener("visibilitychange", pressRelease);
  };
  return __toCommonJS(shinoexpose_exports);
})();
