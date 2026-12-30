// Load the game's scripts into one context, the way the page does. Pass extra names to export.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ORDER = ['core', 'rules', 'clubs', 'sim', 'book', 'history', 'staff', 'farm', 'scout', 'front', 'bonus', 'ops', 'league', 'autogm', 'store'];
module.exports = function load(seed) {
  const dir = path.join(__dirname, '..', 'js'), c = vm.createContext({ console, setTimeout, performance, structuredClone });
  let src = ORDER.map(f => path.join(dir, f + '.js')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8').replace(/^'use strict';/, '')).join('\n');
  const names = [...src.matchAll(/^(?:async )?(?:function\*?|const|let|class) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1]).concat(['P', 'PK', 'env', 'eraPlus', 'obp', 'slg', 'ops', 'whip', 'tb', 'newPl', 'ipS']);
  src += `\n;globalThis.X = {${[...new Set(names)].filter(n => n !== '_').join(',')}};`;
  vm.runInContext(src, c, { filename: 'game.js' }); if (seed !== undefined) c.X.R.seed(seed); return c.X;
};
