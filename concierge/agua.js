// Sample three travelling surface waves in the pool's projected coordinates.
// Only draw reflected light, leaving the source image and its railings untouched.
function waterSurface() {
  const surface = document.createElement("canvas");
  surface.width = 224;
  surface.height = 152;
  const brush = surface.getContext("2d");
  const image = brush.createImageData(surface.width, surface.height);
  const path = new Path2D(
    "M1343 515 L1486 553 L1340 638 L1314 619 L1241 672 L1265 689 L1090 807 L1060 789 L1215 655 L1198 590 Z",
  );
  const sine = Float32Array.from({ length: 1024 }, (_, i) =>
    Math.sin((i * Math.PI) / 512),
  );
  const light = new Float32Array(surface.width);
  return (ctx,phase) => {
    for (let i = 0; i < light.length; i++) {
      light[i] = 0.36 + 0.64 * Math.cos(i * 0.056 + phase) ** 6;
    }
    for (let y = 0; y < 152; y++) {
      const shift = (phase * 1024) / (2 * Math.PI);
      for (let x = 0; x < 224; x++) {
        const a = sine[(x * 23 + y * 65 - 3 * shift) & 1023];
        const b = sine[(x * 48 - y * 31 + 2 * shift + 55 * a) & 1023];
        const c = sine[(x * 18 + y * 105 + 4 * shift + 88 * b) & 1023];
        const normal = 0.51 * a + 0.34 * b + 0.15 * c;
        const shine = Math.max(0, 1 - 6 * Math.abs(normal - 0.48));
        const glint = shine * shine * light[x];
        const j = (y * 224 + x) * 4;
        image.data[j] = glint > 0.1 ? 255 : 1;
        image.data[j + 1] = glint > 0.1 ? 239 : 95;
        image.data[j + 2] = glint > 0.1 ? 189 : 108;
        image.data[j + 3] = Math.max(glint * 222, 34 - 30 * normal);
      }
    }
    brush.putImageData(image, 0, 0);
    ctx.save();
    ctx.clip(path);
    ctx.globalAlpha = 1;
    ctx.drawImage(surface, 1052, 508, 448, 304);
    ctx.restore();
  };
}
