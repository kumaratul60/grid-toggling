import { useReducer, useEffect, useRef } from "react";
import { getRandomColor } from "./randonColor";

// const COLORS = ["red", "blue", "green", "orange", "purple"];
// const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

const randomColor = getRandomColor;

/* ---------- INITIAL STATE ---------- */
const createInitialState = (n) => ({
  size: n,
  grid: Array(n * n).fill("white"),
  order: [],
  status: "IDLE", // IDLE | FILLING | REVERSING | PAUSED
  step: 0,

  // timers
  fillStart: null,
  fillTime: 0,
  reverseStart: null,
  reverseTime: 0,
});

/* ---------- REDUCER (FSM RULE BOOK) ---------- */
function reducer(state, action) {
  switch (action.type) {
    case "FILL_CELL": {
      if (
        state.status === "REVERSING" ||
        state.status === "PAUSED" ||
        state.grid[action.index] !== "white"
      )
        return state;

      const now = Date.now();
      const isFirstFill = state.order.length === 0;

      const grid = [...state.grid];
      grid[action.index] = action.color;

      const order = [...state.order, action.index];
      const isFull = order.length === grid.length;

      return {
        ...state,
        grid,
        order,
        fillStart: isFirstFill ? now : state.fillStart,
        fillTime: isFull ? now - state.fillStart : state.fillTime,
        reverseStart: isFull ? now : state.reverseStart,
        status: isFull ? "REVERSING" : "FILLING",
      };
    }

    case "RESET_NEXT": {
      const grid = [...state.grid];
      grid[state.order[state.step]] = "white";

      return {
        ...state,
        grid,
        step: state.step + 1,
      };
    }

    case "PAUSE":
      return state.status === "REVERSING"
        ? { ...state, status: "PAUSED" }
        : state;

    case "RESUME":
      return state.status === "PAUSED"
        ? { ...state, status: "REVERSING" }
        : state;

    case "RESET_ALL": {
      const now = Date.now();

      return {
        ...state,
        grid: Array(state.size * state.size).fill("white"),
        order: [],
        step: 0,
        status: "IDLE",
        reverseTime: state.reverseStart ? now - state.reverseStart : 0,
        reverseStart: null,
      };
    }

    default:
      return state;
  }
}

/* ---------- COMPONENT ---------- */
export function Grid({ n = 3 }) {
  const [state, dispatch] = useReducer(reducer, n, createInitialState);

  const timerRef = useRef(null);

  /* ---------- REVERSE SIDE EFFECT ---------- */
  useEffect(() => {
    if (state.status !== "REVERSING") return;

    if (state.step === state.order.length) {
      dispatch({ type: "RESET_ALL" });
      return;
    }

    timerRef.current = setTimeout(() => {
      dispatch({ type: "RESET_NEXT" });
    }, 300);

    return () => clearTimeout(timerRef.current);
  }, [state.status, state.step]);

  const toSec = (ms) => (ms / 1000).toFixed(2);

  return (
    <>
      <p>Status: {state.status}</p>
      <p>Fill time: {toSec(state.fillTime)} sec</p>
      <p>Reverse time: {toSec(state.reverseTime)} sec</p>

      <button
        onClick={() => dispatch({ type: "PAUSE" })}
        disabled={state.status !== "REVERSING"}
      >
        Pause
      </button>

      <button
        onClick={() => dispatch({ type: "RESUME" })}
        disabled={state.status !== "PAUSED"}
      >
        Resume
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${state.size}, 60px)`,
          gap: 8,
          marginTop: 12,
        }}
      >
        {state.grid.map((color, i) => (
          <div
            key={i}
            onClick={() =>
              dispatch({
                type: "FILL_CELL",
                index: i,
                color: randomColor(),
              })
            }
            style={{
              width: 60,
              height: 60,
              background: color,
              border: "1px solid #333",
              cursor:
                state.status === "REVERSING" || state.status === "PAUSED"
                  ? "not-allowed"
                  : "pointer",
            }}
          />
        ))}
      </div>
    </>
  );
}
