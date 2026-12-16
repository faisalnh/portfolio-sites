// The filter samples outward, pulling the row ends inward so their midpoints bow outward.
export function glassSample(x, y) {
  return [x * (x * x + y * y), y * (x * x + y * y)].map(value => Math.round(128 + 63 * value));
}

export function curveTerminal(screen) {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return;
  const map = context.createImageData(size, size);

  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const [red, green] = glassSample(2 * column / (size - 1) - 1, 2 * row / (size - 1) - 1);
      map.data.set([red, green, 128, 255], 4 * (row * size + column));
    }
  }

  context.putImageData(map, 0, 0);
  const image = document.getElementById('crt-displacement-map');
  image.setAttribute('href', canvas.toDataURL());
  screen.classList.add('crt-curved');
}
