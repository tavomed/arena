// ============================================================
// MODULE REGISTRY — Central registry for all game modules
// ============================================================
// Each module activates with a proctor code.
// Master code activates ALL modules.

const GAME_MODULES = {};
const MODULE_MASTER_CODE = 'RUMBO2026';

// Module registration helper
function registerModule(mod) {
  GAME_MODULES[mod.id] = mod;
}
