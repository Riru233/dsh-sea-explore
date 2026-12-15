// Build-time stub for the upstream liquidglass.ts import.
//
// The reference `liquidglass.ts` calls `applyTextGlassParams(next)` at the end of
// `applyLiquidGlassParams()` so the text-glass module ([data-text-glass]) follows
// the same settings. This plugin has no text-glass surfaces, so the import is
// satisfied with a no-op instead of pulling in the full text module.
// Nothing else in this package imports this file.
export const applyLiquidGlassParams = (_next: unknown): void => {};
export const makeTextGlass = (_el: HTMLElement): void => {};
