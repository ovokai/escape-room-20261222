// Game state for The Clockmaker's Vault: what you carry, what is open,
// and the three locks on the vault door. Pure data + tiny helpers, no DOM.

export const ITEMS = {
  smallKey:   { icon: '🗝️', name: 'Small key',    blurb: 'A small iron key, cold from the plant soil.' },
  screwdriver:{ icon: '🪛', name: 'Screwdriver',  blurb: 'A brass-handled screwdriver. Four screws somewhere are nervous.' },
  note:       { icon: '📜', name: 'Torn note',    blurb: '“The clock keeps the hour. The window keeps the order. — E.”' },
  crank:      { icon: '⚙️', name: 'Brass crank',  blurb: 'A winding crank with a square socket. It wants a clock.' },
  brassKey:   { icon: '🔑', name: 'Brass key',    blurb: 'Heavy, warm, unmistakably the vault door key.' },
};

export const DIAL_SYMBOLS = ['☾', '★', '☀', '☄'];
export const DIAL_NAMES = ['Moon', 'Star', 'Sun', 'Comet'];
// The stained-glass window reads, left to right: moon, comet, star.
export const DIAL_SOLUTION = [0, 3, 1];
// The grandfather clock stopped at 7:14 — the keypad wants the hour it keeps.
export const CODE_SOLUTION = '0714';

export function freshState() {
  return {
    inventory: [],          // item ids, in pickup order
    selected: null,         // item id currently in hand
    flags: {
      potSearched: false,   // small key found in the plant
      drawerOpen: false,    // desk drawer unlocked + looted
      ventOpen: false,      // vent unscrewed, crank taken
      clockWound: false,    // crank used, brass key revealed
      chartSeen: false,     // star chart examined (clue in plain sight)
      windowSeen: false,    // stained glass examined
    },
    locks: { key: false, code: false, dial: false },
    dials: [2, 0, 3],       // sun, moon, comet — not the window's order
    codeEntry: '',
    clicks: 0,
    hintsUsed: 0,
    startedAt: Date.now(),
    won: false,
    lastProgressAt: Date.now(),
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
  state.lastProgressAt = Date.now();
}

export function locksOpen(state) {
  return (state.locks.key ? 1 : 0) + (state.locks.code ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

export function allLocksOpen(state) { return locksOpen(state) === 3; }

// The next useful hint, worked out from what is still undone. Hints are
// offered freely but counted, so a clean escape still means something.
export function nextHint(state) {
  const f = state.flags;
  if (!f.potSearched) return 'Something glints in the plant pot, left of the desk. Search the soil.';
  if (!f.drawerOpen) return 'Select the small key (press 1), then click the desk drawer.';
  if (!f.ventOpen) return 'The screwdriver fits the vent screws, low on the right wall.';
  if (!f.clockWound) return 'The brass crank belongs to the grandfather clock. Wind it and listen.';
  if (!state.locks.code) return 'The clock stopped at a particular hour. Four digits, hour first, with a leading zero — try the keypad on the door.';
  if (!state.locks.dial) return 'The stained-glass window shows three symbols left to right. Set the star dial on the door to match.';
  if (!state.locks.key) return 'You hold the brass key. Select it, then click the vault door.';
  return 'All three locks are open. Click the door and walk out.';
}
