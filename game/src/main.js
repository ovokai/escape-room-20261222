// The Clockmaker's Vault — main game logic.
// Click objects in the room, carry what you find in the inventory bar,
// and open the vault door's three locks: brass key, keypad, star dial.
// Puzzle chain: plant pot → small key → desk drawer → screwdriver + note
// → wall vent → brass crank → grandfather clock → brass key; the stopped
// clock (7:14) is the keypad code; the stained glass (moon·comet·star)
// is the dial order. Every clue is in plain sight in the one room.

import { ITEMS, freshState, has, give, locksOpen, allLocksOpen, nextHint } from './state.js';
import { renderRoom, HOTSPOTS } from './room.js';
import { keypadPuzzle, dialPuzzle, chartView, windowView, noteView } from './puzzles.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
let state = freshState();
let modalKeyHandler = null;
let toastTimer = 0;

function say(html) { $('message').innerHTML = html; }
function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function paint() {
  $('room').innerHTML = renderRoom(state);
  for (const [lock, chip] of [['key', 'chip-key'], ['code', 'chip-code'], ['dial', 'chip-dial']]) {
    const el = $(chip);
    el.classList.toggle('open', state.locks[lock]);
    el.textContent = `${state.locks[lock] ? '🔓' : '🔒'} ${{ key: 'Brass key', code: 'Keypad', dial: 'Star dial' }[lock]}`;
  }
  paintInventory();
  paintHotspots();
}

function paintInventory() {
  const bar = $('inventory'); bar.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const item = state.inventory[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot' + (item ? ' filled' : '') + (item && state.selected === item ? ' selected' : '');
    slot.setAttribute('role', 'option');
    if (item) {
      slot.innerHTML = `<span class="num">${i + 1}</span><span class="icon">${ITEMS[item].icon}</span><span class="name">${ITEMS[item].name}</span>`;
      slot.title = ITEMS[item].blurb;
      slot.addEventListener('click', () => selectItem(item));
    } else {
      slot.innerHTML = `<span class="num">${i + 1}</span><span class="icon" style="opacity:.25">·</span><span class="name">empty</span>`;
      slot.disabled = true;
    }
    bar.appendChild(slot);
  }
}

function paintHotspots() {
  const layer = $('hotspots'); layer.innerHTML = '';
  for (const h of HOTSPOTS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hotspot'; b.dataset.id = h.id;
    b.style.cssText = `left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%`;
    b.innerHTML = `<span class="tag">${h.label}</span>`;
    b.setAttribute('aria-label', h.label);
    b.addEventListener('click', () => clickHotspot(h.id, b));
    layer.appendChild(b);
  }
}

function selectItem(item) {
  if (item === 'note') { openModal('Torn note', noteView()); sfx.click(); return; }
  state.selected = state.selected === item ? null : item;
  sfx.click(); paintInventory();
  say(state.selected
    ? `<b>${ITEMS[item].name}</b> in hand. ${ITEMS[item].blurb} Now click where to use it.`
    : 'You put it away. Click an object in the room to examine it.');
}

function pickup(item, message) {
  give(state, item); sfx.pickup(); paint();
  const slots = $('inventory').children;
  const idx = state.inventory.indexOf(item);
  if (slots[idx]) slots[idx].classList.add('pop');
  toast(`${ITEMS[item].icon} Got: ${ITEMS[item].name}`);
  say(message);
}

function denied(el, message) {
  sfx.denied(); say(message);
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
}

function openModal(title, bodyEl, keyHandler = null) {
  $('modal-title').textContent = title;
  const body = $('modal-body'); body.innerHTML = ''; body.appendChild(bodyEl);
  $('modal-backdrop').hidden = false;
  modalKeyHandler = keyHandler;
}
function closeModal() { $('modal-backdrop').hidden = true; modalKeyHandler = null; }

function lockOpened(which, message) {
  state.locks[which] = true; state.lastProgressAt = Date.now();
  sfx.unlock(); setTimeout(() => sfx.thunk(), 180);
  closeModal(); paint();
  toast(`🔓 Lock open — ${locksOpen(state)} of 3`);
  if (allLocksOpen(state)) say(`${message} <b>All three locks are open.</b> Click the vault door and walk out.`);
  else say(message);
}

function openDoorMenu() {
  const wrap = document.createElement('div');
  const L = state.locks;
  wrap.innerHTML = `<p>Three locks hold the vault door. Work on whichever you can —
    the room holds every answer.</p>`;
  const mk = (label, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'modal-action'; b.style.display = 'block';
    b.style.margin = '10px auto'; b.style.minWidth = '280px'; b.textContent = label;
    b.addEventListener('click', fn); wrap.appendChild(b);
  };
  mk(L.code ? '🔓 2 · Keypad — open (0714)' : '🔒 2 · Keypad — enter four digits', () => {
    if (L.code) { say('The keypad glows green. That lock is done.'); closeModal(); return; }
    const kp = keypadPuzzle(state, {
      onSolved: () => lockOpened('code', 'The keypad accepts <b>0714</b> — the hour the clock keeps. A bolt slides back inside the door.'),
      onWrong: () => say('The keypad buzzes red. Wrong hour. The clock in this room stopped at one particular time…'),
    });
    openModal('Door keypad', kp, (k) => kp._pressKey(k));
  });
  mk(L.dial ? '🔓 3 · Star dial — open (☾ ☄ ★)' : '🔒 3 · Star dial — set three symbols', () => {
    if (L.dial) { say('Moon, comet, star — the dial sits exactly as the window ordered.'); closeModal(); return; }
    openModal('Star dial', dialPuzzle(state, {
      onTurn: () => { state.clicks++; },
      onSolved: () => lockOpened('dial', '<b>☾ ☄ ★</b> — moon, comet, star, just as the stained glass reads. The dial lock releases with a clunk.'),
    }));
  });
  mk(L.key ? '🔓 1 · Brass key — turned' : '🔒 1 · Brass keyhole', () => {
    closeModal();
    if (L.key) { say('The brass key already turned. That lock is done.'); return; }
    if (has(state, 'brassKey')) useBrassKey();
    else denied(null, 'A heavy brass keyhole. You need the <b>brass key</b> — the clockmaker would keep it somewhere that ticks.');
  });
  openModal('The vault door', wrap);
}

function useBrassKey() {
  state.selected = null;
  lockOpened('key', 'The brass key turns like it was oiled yesterday. One lock down.');
}

function win() {
  state.won = true; paint(); sfx.fanfare();
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  $('win-stats').textContent =
    `time ${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')} · clicks ${state.clicks} · hints ${state.hintsUsed}`;
  $('win-screen').hidden = false;
  say('Morning air. You are out. 🎉');
}

function clickHotspot(id, el) {
  if (state.won) return;
  state.clicks++;
  const f = state.flags, sel = state.selected;
  switch (id) {
    case 'window':
      f.windowSeen = true; sfx.click();
      openModal('Stained-glass window', windowView());
      say('Moon, comet, star — set in coloured glass where anyone can see. A clue in plain sight.');
      break;
    case 'chart':
      f.chartSeen = true; sfx.click();
      openModal('Star chart', chartView());
      say('“The hour the clock keeps.” The chart points at the grandfather clock.');
      break;
    case 'rug':
      sfx.click();
      say('Worn into the rug, left to right: <b>☾ moon · ☄ comet · ★ star</b>. The same order as the window. Someone wanted this remembered.');
      break;
    case 'books':
      sfx.click();
      say('Clockmaking manuals, and four book-spines picked out in gold leaf: <b>7 : 1 4</b>. Even the bookshelf keeps the hour.');
      break;
    case 'plant':
      if (!f.potSearched) {
        f.potSearched = true;
        pickup('smallKey', 'Buried in the plant soil: a <b>small iron key</b>. It looks drawer-sized. Select it, then click the desk drawer.');
      } else { sfx.click(); say('Just soil and roots now. The plant forgives you.'); }
      break;
    case 'desk':
      if (f.drawerOpen) { sfx.click(); say('The drawer is empty — screwdriver and note already yours.'); }
      else if (sel === 'smallKey') {
        f.drawerOpen = true; state.selected = null; sfx.unlock(); paint();
        give(state, 'note');
        pickup('screwdriver', 'The small key turns. Inside: a <b>screwdriver</b> and a <b>torn note</b> (click it in your inventory to read).');
      } else denied(el, 'The desk drawer is <b>locked</b>. A small key would do it — check somewhere soft and green.');
      break;
    case 'vent':
      if (f.ventOpen) { sfx.click(); say('The vent gapes empty. Whatever it hid, you carry now.'); }
      else if (sel === 'screwdriver') {
        f.ventOpen = true; state.selected = null; sfx.screw(); paint();
        setTimeout(() => pickup('crank', 'Four screws later, behind the vent: a <b>brass crank</b> with a square socket. The note said the clock is hungry for what the vent hides.'), 350);
        say('The screwdriver bites. One… two… three… four screws.');
      } else denied(el, 'A wall vent, screwed shut with four screws. You need a <b>screwdriver</b>.');
      break;
    case 'clock':
      if (f.clockWound) { sfx.click(); say('The clock ticks again, pendulum swinging, hands still remembering <b>7:14</b>.'); }
      else if (sel === 'crank') {
        f.clockWound = true; state.selected = null; sfx.chime(); paint();
        toast('🕰️ The clock chimes…');
        setTimeout(() => pickup('brassKey', 'You wind the clock. It chimes four soft notes, and a compartment clicks open in its base: the <b>brass vault key</b>.'), 900);
        say('The crank fits the square socket. You wind — and the stopped clock wakes.');
      } else {
        sfx.click();
        say('A grandfather clock, stopped at <b>7:14</b>. Its winding socket is square and empty, and a little compartment in the base will not budge. It wants its <b>crank</b>.');
      }
      break;
    case 'door':
      if (allLocksOpen(state)) { win(); break; }
      if (sel === 'brassKey' && !state.locks.key) { useBrassKey(); break; }
      sfx.click(); openDoorMenu();
      break;
  }
}

function restart() {
  state = freshState();
  $('win-screen').hidden = true; closeModal(); paint();
  say('You wake on the rug. The vault door has three locks — and the room is full of answers.');
}

$('hint-btn').addEventListener('click', () => {
  state.hintsUsed++; sfx.click();
  say(`💡 <b>Hint:</b> ${nextHint(state)}`);
  const target = { potSearched: 'plant', drawerOpen: 'desk', ventOpen: 'vent', clockWound: 'clock' };
  const f = state.flags;
  const id = !f.potSearched ? 'plant' : !f.drawerOpen ? 'desk' : !f.ventOpen ? 'vent' : !f.clockWound ? 'clock' : 'door';
  document.querySelectorAll('.hotspot').forEach(h => h.classList.toggle('pulse', h.dataset.id === id));
  setTimeout(() => document.querySelectorAll('.hotspot').forEach(h => h.classList.remove('pulse')), 5000);
});
$('restart-btn').addEventListener('click', restart);
$('play-again').addEventListener('click', restart);
$('modal-close').addEventListener('click', closeModal);
$('modal-backdrop').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal(); return; }
  if (!$('modal-backdrop').hidden && modalKeyHandler && /^[0-9]$/.test(e.key)) { modalKeyHandler(e.key); return; }
  if (e.key >= '1' && e.key <= '5') {
    const item = state.inventory[Number(e.key) - 1];
    if (item) selectItem(item);
  } else if (e.key.toLowerCase() === 'h') { $('hint-btn').click(); }
});

setInterval(() => {
  if (state.won) return;
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  $('timer').textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
}, 500);

// Screenshot staging (?shot=cover|keypad|dial|win): real game states,
// reached by setting the same flags play would set, for the entry photos.
function applyShot(name) {
  const f = state.flags;
  if (name === 'cover' || name === 'keypad' || name === 'dial' || name === 'win') {
    f.potSearched = f.drawerOpen = f.ventOpen = true;
    state.inventory = ['smallKey', 'screwdriver', 'note', 'crank'];
    state.locks.code = name !== 'keypad';
    say('Inventory in hand, one lock already green. The clock reads <b>7:14</b>, the window reads <b>☾ ☄ ★</b> — now the crank, the clock, the brass key.');
  }
  if (name === 'win') {
    f.clockWound = true;
    state.inventory = ['smallKey', 'screwdriver', 'note', 'crank', 'brassKey'];
    state.locks = { key: true, code: true, dial: true };
    state.dials = [0, 3, 1]; state.clicks = 23; state.hintsUsed = 1;
    state.startedAt = Date.now() - 214000;
    paint(); win(); return;
  }
  paint();
  if (name === 'keypad') {
    state.codeEntry = '07';
    const kp = keypadPuzzle(state, { onSolved() {}, onWrong() {} });
    openModal('Door keypad', kp, (k) => kp._pressKey(k));
    say('Four digits. The clock keeps the hour — <b>7:14</b> is written all over this room.');
  }
  if (name === 'dial') {
    state.dials = [0, 3, 2]; // moon, comet, sun — one turn from the window's order
    openModal('Star dial', dialPuzzle(state, { onTurn() {}, onSolved() {} }));
    say('Moon and comet already match the stained glass. One dial to turn: sun → star.');
  }
}

paint();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
