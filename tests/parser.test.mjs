import { parsePrompt, layoutPositions, PARSER_INFO } from '../js/parser.js';

let pass = 0, fail = 0;
const fails = [];

function eq(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) { pass++; console.log(`✓ ${msg}`); }
  else { fail++; fails.push({ msg, actual, expected }); console.log(`✗ ${msg}\n  got: ${a}\n  expected: ${e}`); }
}

function check(cond, msg) {
  if (cond) { pass++; console.log(`✓ ${msg}`); }
  else { fail++; fails.push({ msg }); console.log(`✗ ${msg}`); }
}

// Single shapes (RU)
let r = parsePrompt('красный куб');
eq(r.length, 1, 'one item');
eq(r[0].shape, 'cube', 'shape: cube (red куб)');
eq(r[0].color, 0xff3b30, 'color red');
eq(r[0].count, 1, 'count default 1');

r = parsePrompt('синяя сфера');
eq(r[0].shape, 'sphere', 'shape sphere');
eq(r[0].color, 0x0a84ff, 'color blue');

// English
r = parsePrompt('green cylinder');
eq(r[0].shape, 'cylinder', 'cylinder EN');
eq(r[0].color, 0x34c759, 'green EN');

// Count parsing
r = parsePrompt('5 жёлтых сфер кругом');
eq(r[0].count, 5, 'count 5');
eq(r[0].arrangement, 'circle', 'arrangement circle');
eq(r[0].shape, 'sphere', 'shape spheres');

r = parsePrompt('три зелёных куба башней');
eq(r[0].count, 3, 'count three');
eq(r[0].arrangement, 'tower', 'tower');
eq(r[0].shape, 'cube', 'cube');

// Multiple clauses
r = parsePrompt('красный куб и синяя сфера');
eq(r.length, 2, 'two clauses via и');
eq(r[0].shape, 'cube', 'first cube');
eq(r[1].shape, 'sphere', 'second sphere');

r = parsePrompt('cube, sphere, cone');
eq(r.length, 3, 'three via comma');

// Size
r = parsePrompt('большая пирамида');
eq(r[0].shape, 'pyramid', 'pyramid');
eq(r[0].sizeMul, 1.6, 'big size');

r = parsePrompt('маленький конус');
eq(r[0].sizeMul, 0.6, 'small size');

// Hex color
r = parsePrompt('cube #ff8800');
eq(r[0].color, 0xff8800, 'hex color');

// Unknown
r = parsePrompt('абракадабра');
eq(r.length, 0, 'unknown returns empty');

// Layout
let pos = layoutPositions(1, null);
eq(pos.length, 1, 'layout 1');
eq(pos[0], { x: 0, y: 0, z: 0 }, 'single at origin');

pos = layoutPositions(3, 'tower', 1.0);
eq(pos.length, 3, 'tower 3 positions');
eq(pos[0].y, 0, 'tower y0');
eq(pos[2].y, 2, 'tower y2');

pos = layoutPositions(4, 'grid', 2);
eq(pos.length, 4, 'grid 4');
check(pos.every(p => p.y === 0), 'grid all y=0');

pos = layoutPositions(6, 'circle', 1);
eq(pos.length, 6, 'circle 6');

// Info exports
check(PARSER_INFO.shapes.includes('cube'), 'PARSER_INFO contains cube');
check(PARSER_INFO.colors.includes('red'), 'PARSER_INFO contains red');

console.log(`\nResults: ${pass} passed, ${fail} failed`);
if (fail > 0) {
  console.error('FAILURES:', fails);
  process.exit(1);
}
