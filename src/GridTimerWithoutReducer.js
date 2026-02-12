import { useState, useEffect, useRef } from "react";

const COLORS = ["red", "blue", "green", "orange", "purple"];
const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export function Grid({ n = 3 }) {
  const [grid, setGrid] = useState(Array(n * n).fill("white"));
  const [order, setOrder] = useState([]);
  const [status, setStatus] = useState("IDLE"); // IDLE | FILLING | REVERSING | PAUSED
  const [step, setStep] = useState(0);

  // timers
  const [fillStart, setFillStart] = useState(null);
  const [fillTime, setFillTime] = useState(0);
  const [reverseStart, setReverseStart] = useState(null);
  const [reverseTime, setReverseTime] = useState(0);

  const timerRef = useRef(null);

  /* ---------- CLICK ---------- */
  const handleClick = (index) => {
    if (
      status === "REVERSING" ||
      status === "PAUSED" ||
      grid[index] !== "white"
    )
      return;

    const now = Date.now();

    setGrid((g) => {
      const next = [...g];
      next[index] = randomColor();
      return next;
    });

    setOrder((o) => {
      if (o.length === 0) setFillStart(now);
      const next = [...o, index];

      if (next.length === grid.length) {
        setFillTime(now - fillStart);
        setReverseStart(now);
        setStatus("REVERSING");
      } else {
        setStatus("FILLING");
      }
      return next;
    });
  };

  /* ---------- REVERSE EFFECT ---------- */
  useEffect(() => {
    if (status !== "REVERSING") return;

    if (step === order.length) {
      setReverseTime(Date.now() - reverseStart);
      setGrid(Array(n * n).fill("white"));
      setOrder([]);
      setStep(0);
      setStatus("IDLE");
      return;
    }

    timerRef.current = setTimeout(() => {
      setGrid((g) => {
        const next = [...g];
        next[order[step]] = "white";
        return next;
      });
      setStep((s) => s + 1);
    }, 300);

    return () => clearTimeout(timerRef.current);
  }, [status, step]);

  return (
    <>
      <p>Status: {status}</p>
      <p>Fill time: {(fillTime / 1000).toFixed(2)} sec</p>
      <p>Reverse time: {(reverseTime / 1000).toFixed(2)} sec</p>

      <button
        onClick={() => setStatus("PAUSED")}
        disabled={status !== "REVERSING"}
      >
        Pause
      </button>

      <button
        onClick={() => setStatus("REVERSING")}
        disabled={status !== "PAUSED"}
      >
        Resume
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${n}, 60px)`,
          gap: 8,
        }}
      >
        {grid.map((color, i) => (
          <div
            key={i}
            onClick={() => handleClick(i)}
            style={{
              width: 60,
              height: 60,
              background: color,
              border: "1px solid #333",
              cursor:
                status === "REVERSING" || status === "PAUSED"
                  ? "not-allowed"
                  : "pointer",
            }}
          />
        ))}
      </div>
    </>
  );
}
