import * as THREE from 'three';

const DEFAULTS = {
  segments: 32,
  size: 1,
  color: 0x4f9dff,
  metalness: 0.15,
  roughness: 0.55,
};

function makeMaterial(color = DEFAULTS.color) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: DEFAULTS.metalness,
    roughness: DEFAULTS.roughness,
    flatShading: false,
  });
}

function finalize(geometry, material, { position, rotation, scale, name } = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (position) mesh.position.set(position.x ?? 0, position.y ?? 0, position.z ?? 0);
  if (rotation) mesh.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
  if (scale) {
    if (typeof scale === 'number') mesh.scale.setScalar(scale);
    else mesh.scale.set(scale.x ?? 1, scale.y ?? 1, scale.z ?? 1);
  }
  if (name) mesh.name = name;
  return mesh;
}

export const Primitives = {
  cube({ size = DEFAULTS.size, color, ...opts } = {}) {
    const s = size;
    const geom = new THREE.BoxGeometry(s, s, s);
    return finalize(geom, makeMaterial(color), { name: 'cube', ...opts });
  },

  box({ width = 1, height = 1, depth = 1, color, ...opts } = {}) {
    const geom = new THREE.BoxGeometry(width, height, depth);
    return finalize(geom, makeMaterial(color), { name: 'box', ...opts });
  },

  sphere({ radius = DEFAULTS.size / 2, segments = DEFAULTS.segments, color, ...opts } = {}) {
    const geom = new THREE.SphereGeometry(radius, segments, segments);
    return finalize(geom, makeMaterial(color), { name: 'sphere', ...opts });
  },

  cylinder({ radius = 0.5, height = 1, segments = DEFAULTS.segments, color, ...opts } = {}) {
    const geom = new THREE.CylinderGeometry(radius, radius, height, segments);
    return finalize(geom, makeMaterial(color), { name: 'cylinder', ...opts });
  },

  cone({ radius = 0.5, height = 1, segments = DEFAULTS.segments, color, ...opts } = {}) {
    const geom = new THREE.ConeGeometry(radius, height, segments);
    return finalize(geom, makeMaterial(color), { name: 'cone', ...opts });
  },

  torus({ radius = 0.5, tube = 0.18, segments = DEFAULTS.segments, color, ...opts } = {}) {
    const geom = new THREE.TorusGeometry(radius, tube, 16, segments);
    return finalize(geom, makeMaterial(color), { name: 'torus', ...opts });
  },

  pyramid({ radius = 0.6, height = 1, color, ...opts } = {}) {
    const geom = new THREE.ConeGeometry(radius, height, 4);
    geom.rotateY(Math.PI / 4);
    return finalize(geom, makeMaterial(color), { name: 'pyramid', ...opts });
  },

  tetrahedron({ radius = 0.6, color, ...opts } = {}) {
    const geom = new THREE.TetrahedronGeometry(radius);
    return finalize(geom, makeMaterial(color), { name: 'tetrahedron', ...opts });
  },

  octahedron({ radius = 0.6, color, ...opts } = {}) {
    const geom = new THREE.OctahedronGeometry(radius);
    return finalize(geom, makeMaterial(color), { name: 'octahedron', ...opts });
  },

  dodecahedron({ radius = 0.6, color, ...opts } = {}) {
    const geom = new THREE.DodecahedronGeometry(radius);
    return finalize(geom, makeMaterial(color), { name: 'dodecahedron', ...opts });
  },

  icosahedron({ radius = 0.6, color, ...opts } = {}) {
    const geom = new THREE.IcosahedronGeometry(radius);
    return finalize(geom, makeMaterial(color), { name: 'icosahedron', ...opts });
  },

  capsule({ radius = 0.3, length = 0.8, color, ...opts } = {}) {
    const geom = new THREE.CapsuleGeometry(radius, length, 8, DEFAULTS.segments);
    return finalize(geom, makeMaterial(color), { name: 'capsule', ...opts });
  },

  plane({ width = 4, depth = 4, color = 0x202028, ...opts } = {}) {
    const geom = new THREE.PlaneGeometry(width, depth);
    geom.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0.0 });
    return finalize(geom, mat, { name: 'plane', ...opts });
  },

  ring({ inner = 0.3, outer = 0.6, segments = DEFAULTS.segments, color, ...opts } = {}) {
    const geom = new THREE.RingGeometry(inner, outer, segments);
    const mat = makeMaterial(color);
    mat.side = THREE.DoubleSide;
    return finalize(geom, mat, { name: 'ring', ...opts });
  },

  star({ points = 5, outer = 0.6, inner = 0.25, depth = 0.2, color, ...opts } = {}) {
    const shape = new THREE.Shape();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geom.center();
    return finalize(geom, makeMaterial(color), { name: 'star', ...opts });
  },
};

export const PRIMITIVE_NAMES = Object.keys(Primitives);

export function createPrimitive(name, options) {
  const fn = Primitives[name];
  if (!fn) throw new Error(`Unknown primitive: ${name}`);
  return fn(options);
}
