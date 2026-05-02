# 3D Prompt Studio

Веб-приложение на Three.js, которое строит 3D-сцены по текстовому запросу из библиотеки примитивов и умеет экспортировать сцену в STL прямо с iPhone.

## Что внутри

- `js/primitives.js` — библиотека примитивов: cube, box, sphere, cylinder, cone, torus, pyramid, tetrahedron, octahedron, dodecahedron, icosahedron, capsule, plane, ring, star.
- `js/parser.js` — парсер запросов на русском и английском: распознаёт фигуру, цвет, размер, количество и раскладку (ряд / круг / башня / сетка / случайно).
- `js/app.js` — Three.js-сцена с тенями, OrbitControls и STL-экспортом.
- `index.html` + `styles.css` — мобильный UI с safe-area, крупными кнопками и адаптивной раскладкой.
- `tests/` — node-тесты парсера и примитивов (THREE замокан).

## Запуск

```bash
python3 -m http.server 8765
```

Открой `http://<IP-компьютера>:8765/` с iPhone, подключённого к той же Wi-Fi-сети. Либо опубликуй каталог через GitHub Pages — приложение полностью статическое, three.js подгружается с unpkg через `importmap`.

## Примеры запросов

- `красный куб и синяя сфера`
- `5 жёлтых сфер кругом`
- `3 зелёных куба башней`
- `9 фиолетовых конусов сеткой`
- `золотой тор и серебряная капсула`
- `7 розовых звёзд случайно`
- `cube #ff8800 large`

## Тесты

```bash
node tests/parser.test.mjs
node tests/primitives.test.mjs
```
