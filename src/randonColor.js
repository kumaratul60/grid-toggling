// HEX output
export function getRandomHexColor() {
  return `#${Math.random().toString(16).slice(2, 8).padEnd(6, "0")}`;
}

// HSL-based,

let lastHue = null;

export function getRandomColor() {
  let hue;

  do {
    hue = Math.floor(Math.random() * 360);
  } while (hue === lastHue);

  lastHue = hue;
  return `hsl(${hue}, 70%, 50%)`;
}
