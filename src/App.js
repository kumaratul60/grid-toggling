import { useState } from "react";
import { getRandomHexColor } from "./randonColor";

// const COLORS = ["red", "blue", "green", "orange", "purple"];
const SIZE = 9;

export default function Grid() {
  const [grid, setGrid] = useState(Array(SIZE).fill("white"));
  const [order, setOrder] = useState([]);
  const [locked, setLocked] = useState(false);

  // const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];
  const randomColor = getRandomHexColor;

  const handleClick = (i) => {
    if (grid[i] !== "white" || locked) return;

    const color = randomColor();

    setGrid((g) => {
      const n = [...g];
      n[i] = color;
      return n;
    });

    setOrder((o) => {
      const next = [...o, i];
      if (next.length === SIZE) reverse(next);
      return next;
    });
  };

  const reverse = (order) => {
    setLocked(true);

    order.forEach((idx, step) => {
      setTimeout(() => {
        setGrid((g) => {
          const n = [...g];
          n[idx] = "white";
          return n;
        });

        if (step === order.length - 1) {
          setOrder([]);
          setLocked(false);
        }
      }, step * 300);
    });
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 60px)",
        gap: 8,
      }}
    >
      {grid.map((c, i) => (
        <div
          key={i}
          onClick={() => handleClick(i)}
          style={{
            width: 60,
            height: 60,
            background: c,
            border: "1px solid #333",
            cursor: "pointer",
          }}
        />
      ))}
    </div>
  );
}
