// Finite-State Machine (FSM): State decides what is allowed
/*
Imagine a traffic light 🚦.

🔴 Red → cars must stop

🟡 Yellow → cars get ready

🟢 Green → cars go

Cars can’t decide on their own.
They follow rules.

👉 That rule system = Finite-State Machine (FSM)

IDLE      → nothing happening, user can click
FILLING   → user is filling cells
REVERSING → app is auto-clearing cells
IDLE → FILLING → REVERSING → IDLE


*/

import { useReducer, useEffect } from "react";

const COLORS = ["red", "blue", "green", "orange", "purple"];

const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/* ---------- FSM STATE ---------- */
const createInitialState = (n) => ({
  size: n,
  grid: Array(n * n).fill("white"),
  order: [],
  status: "IDLE", // IDLE | FILLING | REVERSING
});

/* ---------- REDUCER (RULE BOOK) ---------- */
function reducer(state, action) {
  switch (action.type) {
    case "FILL_CELL": {
      // rule: no clicks during reversing
      if (
        state.status === "REVERSING" ||
        state.grid[action.index] !== "white"
      ) {
        return state;
      }

      const grid = [...state.grid];
      grid[action.index] = action.color;

      const order = [...state.order, action.index];
      const isFull = order.length === grid.length;

      return {
        ...state,
        grid,
        order,
        status: isFull ? "REVERSING" : "FILLING",
      };
    }

    case "RESET_CELL": {
      const grid = [...state.grid];
      grid[action.index] = "white";
      return { ...state, grid };
    }

    case "RESET_ALL":
      return {
        ...state,
        grid: Array(state.size * state.size).fill("white"),
        order: [],
        status: "IDLE",
      };

    default:
      return state;
  }
}

/* ---------- COMPONENT ---------- */
export function Grid({ n = 3 }) {
  const [state, dispatch] = useReducer(reducer, n, createInitialState);

  /* ---------- SIDE EFFECT (ROBOT WORK) ---------- */
  useEffect(() => {
    if (state.status !== "REVERSING") return;

    state.order.forEach((index, step) => {
      setTimeout(() => {
        dispatch({ type: "RESET_CELL", index });

        if (step === state.order.length - 1) {
          dispatch({ type: "RESET_ALL" });
        }
      }, step * 300);
    });
  }, [state.status]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${state.size}, 60px)`,
        gap: 8,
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
            cursor: "pointer",
          }}
        />
      ))}
    </div>
  );
}
