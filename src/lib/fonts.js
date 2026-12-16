/** Canvas textures need the brand fonts loaded before they draw text. */
let ready = null;
export function ensureFonts() {
  if (ready) return ready;
  const faces = [
    '700 40px "Archivo Variable"',
    '500 40px "Archivo Variable"',
    'italic 400 40px "Source Serif 4 Variable"',
    '400 20px "JetBrains Mono"',
    '600 20px "JetBrains Mono"',
  ];
  ready = Promise.race([
    Promise.all(faces.map((f) => document.fonts.load(f))).then(() => document.fonts.ready),
    new Promise((r) => setTimeout(r, 2500)),
  ]).catch(() => {});
  return ready;
}
