'use strict';

function key(keyId, row, col, x, y, width = 1, aliases = [], iohookKeycodes = []) {
  return {
    keyId,
    row,
    col,
    x,
    y,
    width,
    height: keyId === 'NUMPAD_ADD' || keyId === 'NUMPAD_ENTER' ? 2 : 1,
    aliases,
    iohookKeycodes,
  };
}

// BlackWidow Elite uses the same 6x22 custom matrix shape already configured in
// razer-macos. x/y are key-center coordinates in ANSI key units with gaps for
// the navigation cluster, arrow island, and numpad so radial effects look less
// like a raw row/column rainbow. ISO/TR variants may need tuning.
const keys = [
  key('ESC', 0, 1, 0.5, 0, 1, ['Escape'], [1]),
  key('F1', 0, 3, 2.5, 0, 1, ['F1'], [59]),
  key('F2', 0, 4, 3.5, 0, 1, ['F2'], [60]),
  key('F3', 0, 5, 4.5, 0, 1, ['F3'], [61]),
  key('F4', 0, 6, 5.5, 0, 1, ['F4'], [62]),
  key('F5', 0, 7, 7.0, 0, 1, ['F5'], [63]),
  key('F6', 0, 8, 8.0, 0, 1, ['F6'], [64]),
  key('F7', 0, 9, 9.0, 0, 1, ['F7'], [65]),
  key('F8', 0, 10, 10.0, 0, 1, ['F8'], [66]),
  key('F9', 0, 11, 11.5, 0, 1, ['F9'], [67]),
  key('F10', 0, 12, 12.5, 0, 1, ['F10'], [68]),
  key('F11', 0, 13, 13.5, 0, 1, ['F11'], [87]),
  key('F12', 0, 14, 14.5, 0, 1, ['F12'], [88]),
  key('PRINT_SCREEN', 0, 15, 16.0, 0, 1, ['PrintScreen'], [91]),
  key('SCROLL_LOCK', 0, 16, 17.0, 0, 1, ['ScrollLock'], [92]),
  key('PAUSE', 0, 17, 18.0, 0, 1, ['Pause'], [93]),
  key('LOGO', 0, 20, 20.5, 0, 1, ['Logo'], []),

  key('GRAVE', 1, 1, 0.5, 1.35, 1, ['Backquote'], [41]),
  key('DIGIT1', 1, 2, 1.5, 1.35, 1, ['Digit1'], [2]),
  key('DIGIT2', 1, 3, 2.5, 1.35, 1, ['Digit2'], [3]),
  key('DIGIT3', 1, 4, 3.5, 1.35, 1, ['Digit3'], [4]),
  key('DIGIT4', 1, 5, 4.5, 1.35, 1, ['Digit4'], [5]),
  key('DIGIT5', 1, 6, 5.5, 1.35, 1, ['Digit5'], [6]),
  key('DIGIT6', 1, 7, 6.5, 1.35, 1, ['Digit6'], [7]),
  key('DIGIT7', 1, 8, 7.5, 1.35, 1, ['Digit7'], [8]),
  key('DIGIT8', 1, 9, 8.5, 1.35, 1, ['Digit8'], [9]),
  key('DIGIT9', 1, 10, 9.5, 1.35, 1, ['Digit9'], [10]),
  key('DIGIT0', 1, 11, 10.5, 1.35, 1, ['Digit0'], [11]),
  key('MINUS', 1, 12, 11.5, 1.35, 1, ['Minus'], [12]),
  key('EQUAL', 1, 13, 12.5, 1.35, 1, ['Equal'], [13]),
  key('BACKSPACE', 1, 14, 14.0, 1.35, 2, ['Backspace'], [14]),
  key('INSERT', 1, 15, 16.0, 1.35, 1, ['Insert'], [3666]),
  key('HOME', 1, 16, 17.0, 1.35, 1, ['Home'], [3655]),
  key('PAGE_UP', 1, 17, 18.0, 1.35, 1, ['PageUp'], [3657]),
  key('NUM_LOCK', 1, 18, 19.25, 1.35, 1, ['NumLock'], [69]),
  key('NUMPAD_DIVIDE', 1, 19, 20.25, 1.35, 1, ['NumpadDivide'], [3637]),
  key('NUMPAD_MULTIPLY', 1, 20, 21.25, 1.35, 1, ['NumpadMultiply'], [55]),
  key('NUMPAD_SUBTRACT', 1, 21, 22.25, 1.35, 1, ['NumpadSubtract'], [74]),

  key('TAB', 2, 1, 0.75, 2.35, 1.5, ['Tab'], [15]),
  key('Q', 2, 2, 1.75, 2.35, 1, ['KeyQ'], [16]),
  key('W', 2, 3, 2.75, 2.35, 1, ['KeyW'], [17]),
  key('E', 2, 4, 3.75, 2.35, 1, ['KeyE'], [18]),
  key('R', 2, 5, 4.75, 2.35, 1, ['KeyR'], [19]),
  key('T', 2, 6, 5.75, 2.35, 1, ['KeyT'], [20]),
  key('Y', 2, 7, 6.75, 2.35, 1, ['KeyY'], [21]),
  key('U', 2, 8, 7.75, 2.35, 1, ['KeyU'], [22]),
  key('I', 2, 9, 8.75, 2.35, 1, ['KeyI'], [23]),
  key('O', 2, 10, 9.75, 2.35, 1, ['KeyO'], [24]),
  key('P', 2, 11, 10.75, 2.35, 1, ['KeyP'], [25]),
  key('BRACKET_LEFT', 2, 12, 11.75, 2.35, 1, ['BracketLeft'], [26]),
  key('BRACKET_RIGHT', 2, 13, 12.75, 2.35, 1, ['BracketRight'], [27]),
  key('BACKSLASH', 2, 14, 14.0, 2.35, 1.5, ['Backslash'], [43]),
  key('DELETE', 2, 15, 16.0, 2.35, 1, ['Delete'], [3667]),
  key('END', 2, 16, 17.0, 2.35, 1, ['End'], [3663]),
  key('PAGE_DOWN', 2, 17, 18.0, 2.35, 1, ['PageDown'], [3665]),
  key('NUMPAD7', 2, 18, 19.25, 2.35, 1, ['Numpad7'], [71]),
  key('NUMPAD8', 2, 19, 20.25, 2.35, 1, ['Numpad8'], [72]),
  key('NUMPAD9', 2, 20, 21.25, 2.35, 1, ['Numpad9'], [73]),
  key('NUMPAD_ADD', 2, 21, 22.25, 2.85, 1, ['NumpadAdd'], [78]),

  key('CAPS_LOCK', 3, 1, 0.875, 3.35, 1.75, ['CapsLock'], [58]),
  key('A', 3, 2, 2.125, 3.35, 1, ['KeyA'], [30]),
  key('S', 3, 3, 3.125, 3.35, 1, ['KeyS'], [31]),
  key('D', 3, 4, 4.125, 3.35, 1, ['KeyD'], [32]),
  key('F', 3, 5, 5.125, 3.35, 1, ['KeyF'], [33]),
  key('G', 3, 6, 6.125, 3.35, 1, ['KeyG'], [34]),
  key('H', 3, 7, 7.125, 3.35, 1, ['KeyH'], [35]),
  key('J', 3, 8, 8.125, 3.35, 1, ['KeyJ'], [36]),
  key('K', 3, 9, 9.125, 3.35, 1, ['KeyK'], [37]),
  key('L', 3, 10, 10.125, 3.35, 1, ['KeyL'], [38]),
  key('SEMICOLON', 3, 11, 11.125, 3.35, 1, ['Semicolon'], [39]),
  key('QUOTE', 3, 12, 12.125, 3.35, 1, ['Quote'], [40]),
  key('ENTER', 3, 14, 13.875, 3.35, 2.25, ['Enter'], [28]),
  key('NUMPAD4', 3, 18, 19.25, 3.35, 1, ['Numpad4'], [75]),
  key('NUMPAD5', 3, 19, 20.25, 3.35, 1, ['Numpad5'], [76]),
  key('NUMPAD6', 3, 20, 21.25, 3.35, 1, ['Numpad6'], [77]),

  key('SHIFT_LEFT', 4, 1, 1.125, 4.35, 2.25, ['ShiftLeft'], [42]),
  key('Z', 4, 3, 2.625, 4.35, 1, ['KeyZ'], [44]),
  key('X', 4, 4, 3.625, 4.35, 1, ['KeyX'], [45]),
  key('C', 4, 5, 4.625, 4.35, 1, ['KeyC'], [46]),
  key('V', 4, 6, 5.625, 4.35, 1, ['KeyV'], [47]),
  key('B', 4, 7, 6.625, 4.35, 1, ['KeyB'], [48]),
  key('N', 4, 8, 7.625, 4.35, 1, ['KeyN'], [49]),
  key('M', 4, 9, 8.625, 4.35, 1, ['KeyM'], [50]),
  key('COMMA', 4, 10, 9.625, 4.35, 1, ['Comma'], [51]),
  key('PERIOD', 4, 11, 10.625, 4.35, 1, ['Period'], [52]),
  key('SLASH', 4, 12, 11.625, 4.35, 1, ['Slash'], [53]),
  key('SHIFT_RIGHT', 4, 14, 13.625, 4.35, 2.75, ['ShiftRight'], [54]),
  key('ARROW_UP', 4, 16, 17.0, 4.35, 1, ['ArrowUp'], [57416]),
  key('NUMPAD1', 4, 18, 19.25, 4.35, 1, ['Numpad1'], [79]),
  key('NUMPAD2', 4, 19, 20.25, 4.35, 1, ['Numpad2'], [80]),
  key('NUMPAD3', 4, 20, 21.25, 4.35, 1, ['Numpad3'], [81]),
  key('NUMPAD_ENTER', 4, 21, 22.25, 4.85, 1, ['NumpadEnter'], [3612]),

  key('CTRL_LEFT', 5, 1, 0.625, 5.35, 1.25, ['ControlLeft'], [29]),
  key('META_LEFT', 5, 2, 1.875, 5.35, 1.25, ['MetaLeft', 'OSLeft'], [3675]),
  key('ALT_LEFT', 5, 3, 3.125, 5.35, 1.25, ['AltLeft'], [56]),
  key('SPACE', 5, 7, 6.875, 5.35, 6, ['Space'], [57]),
  key('ALT_RIGHT', 5, 11, 11.125, 5.35, 1.25, ['AltRight'], [3640]),
  key('FN', 5, 13, 12.375, 5.35, 1.25, ['Fn'], [0]),
  key('CONTEXT_MENU', 5, 14, 13.625, 5.35, 1.25, ['ContextMenu'], [3613]),
  key('CTRL_RIGHT', 5, 15, 14.875, 5.35, 1.25, ['ControlRight'], [57419]),
  key('ARROW_LEFT', 5, 16, 16.0, 5.35, 1, ['ArrowLeft'], [57424]),
  key('ARROW_DOWN', 5, 17, 17.0, 5.35, 1, ['ArrowDown'], [57421]),
  key('ARROW_RIGHT', 5, 18, 18.0, 5.35, 1, ['ArrowRight'], []),
  key('NUMPAD0', 5, 19, 19.75, 5.35, 2, ['Numpad0'], [82]),
  key('NUMPAD_DECIMAL', 5, 20, 21.25, 5.35, 1, ['NumpadDecimal'], [83]),
];

function createBlackWidowEliteLayout() {
  const keyMap = {};
  const aliasMap = {};
  const iohookMap = {};

  for (const entry of keys) {
    entry.groups = getGroupsForKey(entry.keyId);
    keyMap[entry.keyId] = entry;
    aliasMap[entry.keyId] = entry.keyId;
    for (const alias of entry.aliases) {
      aliasMap[alias] = entry.keyId;
    }
    for (const code of entry.iohookKeycodes) {
      iohookMap[code] = entry.keyId;
    }
  }

  return {
    id: 'blackwidow-elite-us-ansi',
    name: 'Razer BlackWidow Elite US ANSI',
    rows: 6,
    cols: 22,
    keys,
    keyMap,
    aliasMap,
    iohookMap,
    bounds: {
      minX: 0,
      minY: 0,
      maxX: 22.75,
      maxY: 5.7,
    },
  };
}

function getGroupsForKey(keyId) {
  const groups = [];
  if (/^[A-Z]$/.test(keyId)) {
    groups.push('letters');
  }
  if (['W', 'A', 'S', 'D'].includes(keyId)) {
    groups.push('wasd');
  }
  if (keyId.startsWith('F') || ['ESC', 'PRINT_SCREEN', 'SCROLL_LOCK', 'PAUSE'].includes(keyId)) {
    groups.push('functionRow');
  }
  if (keyId.startsWith('NUMPAD') || keyId === 'NUM_LOCK') {
    groups.push('numpad');
  }
  if (keyId.startsWith('ARROW')) {
    groups.push('arrows');
  }
  if (['INSERT', 'HOME', 'PAGE_UP', 'DELETE', 'END', 'PAGE_DOWN'].includes(keyId)) {
    groups.push('navigation');
  }
  return groups;
}

module.exports = {
  createBlackWidowEliteLayout,
};
