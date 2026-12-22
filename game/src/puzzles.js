// The close-up puzzles: the door keypad, the three-symbol star dial,
// and the clue views (star chart, stained glass, torn note).
// Each builder fills the modal and calls back into main.js on success.

import { DIAL_SYMBOLS, DIAL_NAMES, DIAL_SOLUTION, CODE_SOLUTION } from './state.js';
import { sfx } from './audio.js';

export function keypadPuzzle(state, { onSolved, onWrong }) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <p>The keypad wants <b>four digits</b>. Somewhere in this room, a time
       is being kept very deliberately…</p>
    <div class="keypad-display" id="kp-display">····</div>
    <div class="keypad-grid"></div>`;
  const display = wrap.querySelector('#kp-display');
  const grid = wrap.querySelector('.keypad-grid');
  let entry = state.codeEntry || '';
  const paint = () => { display.textContent = (entry + '····').slice(0, 4); };
  paint();
  const press = (key) => {
    sfx.keypad();
    if (key === 'C') { entry = ''; }
    else if (key === '⌫') { entry = entry.slice(0, -1); }
    else if (entry.length < 4) { entry += key; }
    state.codeEntry = entry;
    display.classList.remove('err');
    paint();
    if (entry.length === 4) {
      if (entry === CODE_SOLUTION) { setTimeout(onSolved, 220); }
      else {
        display.classList.add('err');
        sfx.denied(); onWrong();
        setTimeout(() => { entry = ''; state.codeEntry = ''; display.classList.remove('err'); paint(); }, 650);
      }
    }
  };
  for (const key of ['1','2','3','4','5','6','7','8','9','C','0','⌫']) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = key;
    if (key === 'C' || key === '⌫') b.className = 'wide';
    b.addEventListener('click', () => press(key));
    grid.appendChild(b);
  }
  wrap._pressKey = press; // main.js forwards physical keyboard digits here
  return wrap;
}

export function dialPuzzle(state, { onSolved, onTurn }) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <p>Three brass dials. Click one to turn it through
       <b>☾ moon · ★ star · ☀ sun · ☄ comet</b>.<br>
       The room already shows the order — in plain sight, twice.</p>
    <div class="dial-row"></div>
    <p id="dial-status"></p>`;
  const row = wrap.querySelector('.dial-row');
  const status = wrap.querySelector('#dial-status');
  const paint = () => {
    row.innerHTML = '';
    state.dials.forEach((value, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dial';
      b.innerHTML = `${DIAL_SYMBOLS[value]}<small>${DIAL_NAMES[value]}</small>`;
      b.setAttribute('aria-label', `Dial ${i + 1}: ${DIAL_NAMES[value]}. Click to turn.`);
      b.addEventListener('click', () => {
        state.dials[i] = (state.dials[i] + 1) % DIAL_SYMBOLS.length;
        sfx.dialTurn(); onTurn(); paint();
        if (state.dials.every((v, j) => v === DIAL_SOLUTION[j])) setTimeout(onSolved, 260);
      });
      row.appendChild(b);
    });
    const right = state.dials.filter((v, j) => v === DIAL_SOLUTION[j]).length;
    status.textContent = right === 3 ? 'The dials align with a deep, satisfied clunk…'
      : `${right} of 3 dials sit where the window says they should.`;
  };
  paint();
  return wrap;
}

export function chartView() {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="chart-art">
      ✦ &nbsp;·&nbsp; ✧ &nbsp;&nbsp;·&nbsp; ✦<br>
      A ringed constellation, drawn and redrawn.<br>
      Beneath it, in a careful hand:<br>
      <b>“the hour the clock keeps”</b>
    </div>
    <p>The clockmaker hid the keypad code in plain sight — it is simply
       the time her clock stopped. Look at the grandfather clock.</p>`;
  return wrap;
}

export function windowView() {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="chart-art" style="font-size:44px;line-height:1.4">
      <span style="color:#ffe9a8">☾</span> &nbsp;·&nbsp;
      <span style="color:#ffd98a">☄</span> &nbsp;·&nbsp;
      <span style="color:#fff3c4">★</span>
    </div>
    <p>The stained glass reads left to right: <b>moon, comet, star</b>.
       The same three symbols are worn into the rug.
       That is the order the door's star dial wants.</p>`;
  return wrap;
}

export function noteView() {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="note-art">
      “If you are reading this, the vault has you too.<br>
      The clock keeps the hour. The window keeps the order.<br>
      What the vent hides, the clock is hungry for.<br>
      — E.”
    </div>
    <p>Every lock in this room answers to something already in it.</p>`;
  return wrap;
}
