// Mocks just enough of three.js for primitives.js to construct meshes
// without requiring WebGL or the real three module.

import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

// Build inline ESM source for the THREE mock and write to temp file
const mockSource = `
class Vec { constructor(){this.min={x:-1,y:-1,z:-1};this.max={x:1,y:1,z:1};} }
class GeomBase {
  constructor(...args){ this.args = args; this.boundingBox = new Vec(); }
  rotateX(){return this;} rotateY(){return this;} rotateZ(){return this;}
  center(){return this;} computeBoundingBox(){ this.boundingBox = new Vec(); }
  dispose(){}
}
export class BoxGeometry extends GeomBase {}
export class SphereGeometry extends GeomBase {}
export class CylinderGeometry extends GeomBase {}
export class ConeGeometry extends GeomBase {}
export class TorusGeometry extends GeomBase {}
export class TetrahedronGeometry extends GeomBase {}
export class OctahedronGeometry extends GeomBase {}
export class DodecahedronGeometry extends GeomBase {}
export class IcosahedronGeometry extends GeomBase {}
export class CapsuleGeometry extends GeomBase {}
export class PlaneGeometry extends GeomBase {}
export class RingGeometry extends GeomBase {}
export class ExtrudeGeometry extends GeomBase {}
export class Shape {
  constructor(){ this.cmds = []; }
  moveTo(x,y){ this.cmds.push(['M',x,y]); }
  lineTo(x,y){ this.cmds.push(['L',x,y]); }
  closePath(){ this.cmds.push(['Z']); }
}
export class MeshStandardMaterial {
  constructor(opts={}){ Object.assign(this, opts); }
  dispose(){}
}
export class Mesh {
  constructor(geometry, material){
    this.geometry = geometry; this.material = material;
    this.position = { x:0, y:0, z:0, set(x,y,z){this.x=x;this.y=y;this.z=z;} };
    this.rotation = { x:0, y:0, z:0, set(x,y,z){this.x=x;this.y=y;this.z=z;} };
    this.scale = { x:1, y:1, z:1, set(x,y,z){this.x=x;this.y=y;this.z=z;}, setScalar(s){this.x=this.y=this.z=s;} };
    this.castShadow = false; this.receiveShadow = false;
    this.name = '';
  }
}
export const DoubleSide = 2;
`;

const tmpDir = fs.mkdtempSync(path.join(process.cwd(), '.three-mock-'));
const mockPath = path.join(tmpDir, 'three.mjs');
fs.writeFileSync(mockPath, mockSource);

// Use import map via custom resolver hook
const loaderSrc = `
const mockUrl = ${JSON.stringify(pathToFileURL(mockPath).href)};
export function resolve(specifier, context, nextResolve) {
  if (specifier === 'three') return { url: mockUrl, shortCircuit: true };
  return nextResolve(specifier, context);
}
`;
const loaderPath = path.join(tmpDir, 'loader.mjs');
fs.writeFileSync(loaderPath, loaderSrc);
register(pathToFileURL(loaderPath));

const { Primitives, PRIMITIVE_NAMES, createPrimitive } = await import('../js/primitives.js');

let pass = 0, fail = 0;
function check(cond, msg) {
  if (cond) { pass++; console.log(`✓ ${msg}`); }
  else { fail++; console.log(`✗ ${msg}`); }
}

check(PRIMITIVE_NAMES.length >= 14, `PRIMITIVE_NAMES has ${PRIMITIVE_NAMES.length} entries`);

for (const name of PRIMITIVE_NAMES) {
  try {
    const mesh = createPrimitive(name, { color: 0xff0000 });
    check(mesh && mesh.geometry && mesh.material, `${name}: mesh built with geometry+material`);
    check(mesh.material.color === 0xff0000, `${name}: color applied`);
  } catch (e) {
    check(false, `${name}: threw ${e.message}`);
  }
}

// Star uses Shape — verify it works
try {
  const star = Primitives.star({ points: 6, color: 0x00ff00 });
  check(star.name === 'star', 'star mesh has name');
  check(star.material.color === 0x00ff00, 'star color');
} catch (e) {
  check(false, `star failed: ${e.message}`);
}

// Unknown primitive
try {
  createPrimitive('blob');
  check(false, 'unknown primitive should throw');
} catch {
  check(true, 'unknown primitive throws');
}

// Cleanup
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nPrimitives: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
