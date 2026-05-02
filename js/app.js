import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

import { Primitives, createPrimitive } from './primitives.js';
import { parsePrompt, layoutPositions, PARSER_INFO } from './parser.js';

const canvas = document.getElementById('viewer');
const promptInput = document.getElementById('prompt');
const buildBtn = document.getElementById('build');
const clearBtn = document.getElementById('clear');
const exportBtn = document.getElementById('export');
const exampleBtns = document.querySelectorAll('.example');
const statusEl = document.getElementById('status');
const helpToggle = document.getElementById('help-toggle');
const helpPanel = document.getElementById('help-panel');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0b10);
scene.fog = new THREE.Fog(0x0b0b10, 18, 55);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
camera.position.set(5, 4.5, 7);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2;
controls.maxDistance = 40;
controls.maxPolarAngle = Math.PI * 0.49;
controls.target.set(0, 0.5, 0);

const ambient = new THREE.HemisphereLight(0xc0d8ff, 0x202028, 0.7);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(6, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -10;
sun.shadow.camera.right = 10;
sun.shadow.camera.top = 10;
sun.shadow.camera.bottom = -10;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 30;
sun.shadow.bias = -0.0005;
scene.add(sun);

const rim = new THREE.DirectionalLight(0x6aa9ff, 0.4);
rim.position.set(-5, 3, -4);
scene.add(rim);

const ground = Primitives.plane({ width: 30, depth: 30, color: 0x18181f });
ground.position.y = -0.001;
scene.add(ground);

const grid = new THREE.GridHelper(30, 30, 0x2a2a35, 0x1d1d26);
grid.position.y = 0.002;
scene.add(grid);

const objectGroup = new THREE.Group();
objectGroup.name = 'objects';
scene.add(objectGroup);

function setStatus(text, kind = 'info') {
  statusEl.textContent = text;
  statusEl.dataset.kind = kind;
}

function clearObjects() {
  while (objectGroup.children.length) {
    const child = objectGroup.children.pop();
    child.geometry?.dispose?.();
    if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
    else child.material?.dispose?.();
  }
}

function lift(mesh) {
  mesh.geometry.computeBoundingBox();
  const bbox = mesh.geometry.boundingBox;
  const minY = bbox.min.y * (mesh.scale.y || 1);
  if (mesh.name === 'plane' || mesh.name === 'ring') return;
  mesh.position.y += -minY;
}

function buildScene(prompt) {
  const items = parsePrompt(prompt);
  if (!items.length) {
    setStatus('Не распознал ни одной фигуры. Попробуй: «3 синих куба в ряд» или «красная сфера».', 'warn');
    return false;
  }
  clearObjects();

  let cursorX = 0;
  const groupsCount = items.length;
  const totalSpan = groupsCount * 4;

  items.forEach((item, idx) => {
    const baseSize = item.sizeMul ?? 1;
    const positions = layoutPositions(item.count, item.arrangement, 1.4 * baseSize + 0.4);
    const colorOpt = item.color != null ? { color: item.color } : {};

    const groupOffset = groupsCount > 1 ? (idx - (groupsCount - 1) / 2) * (totalSpan / groupsCount) : 0;

    positions.forEach((p) => {
      const opts = { ...colorOpt };
      const mesh = createPrimitive(item.shape, opts);
      mesh.scale.setScalar(baseSize);
      mesh.position.set(groupOffset + p.x, p.y, p.z);
      lift(mesh);
      objectGroup.add(mesh);
    });
  });

  frameScene();
  const summary = items
    .map((i) => `${i.count}× ${i.shape}${i.arrangement ? ` (${i.arrangement})` : ''}`)
    .join(', ');
  setStatus(`Готово: ${summary}. Всего мешей: ${objectGroup.children.length}.`, 'ok');
  return true;
}

function frameScene() {
  if (!objectGroup.children.length) return;
  const box = new THREE.Box3().setFromObject(objectGroup);
  if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const dist = Math.max(4, maxDim * 2.2);
  controls.target.copy(center);
  camera.position.set(center.x + dist * 0.7, center.y + dist * 0.6, center.z + dist * 0.85);
  camera.near = Math.max(0.1, dist / 100);
  camera.far = Math.max(100, dist * 10);
  camera.updateProjectionMatrix();
}

function exportSTL() {
  if (!objectGroup.children.length) {
    setStatus('Сначала собери сцену, потом экспортируй STL.', 'warn');
    return;
  }
  const exporter = new STLExporter();
  const stl = exporter.parse(objectGroup, { binary: true });
  const blob = new Blob([stl], { type: 'model/stl' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  a.href = url;
  a.download = `scene-${ts}.stl`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  setStatus('STL отправлен на скачивание. На iPhone откроется «Поделиться» → сохрани в Файлы.', 'ok');
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

const ro = new ResizeObserver(resize);
ro.observe(canvas);
resize();

function animate() {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

buildBtn.addEventListener('click', () => {
  const text = promptInput.value.trim();
  if (!text) { setStatus('Введи текстовый запрос.', 'warn'); return; }
  buildScene(text);
});

clearBtn.addEventListener('click', () => {
  clearObjects();
  setStatus('Сцена очищена.', 'info');
});

exportBtn.addEventListener('click', exportSTL);

promptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) buildBtn.click();
});

exampleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    promptInput.value = btn.dataset.prompt;
    buildBtn.click();
  });
});

helpToggle?.addEventListener('click', () => {
  helpPanel.classList.toggle('open');
});

const help = document.getElementById('help-content');
if (help) {
  help.innerHTML = `
    <p><b>Фигуры:</b> ${PARSER_INFO.shapes.join(', ')}</p>
    <p><b>Цвета:</b> red/blue/green/yellow/orange/purple/pink/white/black/gray/gold/silver или по-русски (красный, синий, зелёный…). Поддерживается hex: <code>#ff8800</code>.</p>
    <p><b>Размеры:</b> маленький, средний, большой, огромный (small / medium / big / huge).</p>
    <p><b>Количество:</b> числом (<code>5 кубов</code>) или словом (<code>три сферы</code>).</p>
    <p><b>Раскладка:</b> в ряд, кругом, башней, сеткой, случайно (row / circle / tower / grid / random).</p>
    <p><b>Несколько объектов:</b> разделяй запятой или «и»: <code>красный куб и синяя сфера</code>.</p>
  `;
}

setStatus('Готов к работе. Введи запрос или нажми пример.', 'info');
buildScene('красный куб и синяя сфера');
