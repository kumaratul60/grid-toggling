import { useReducer, useEffect, useRef } from "react";

const COLORS = ["red", "blue", "green", "orange", "purple"];
const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/* ---------- STATE ---------- */
const createInitialState = (n) => ({
  size: n,
  grid: Array(n * n).fill("white"),
  order: [],
  status: "IDLE", // IDLE | FILLING | REVERSING | PAUSED
  step: 0,
});

/* ---------- REDUCER ---------- */
function reducer(state, action) {
  switch (action.type) {
    case "FILL_CELL": {
      if (
        state.status === "REVERSING" ||
        state.status === "PAUSED" ||
        state.grid[action.index] !== "white"
      )
        return state;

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
      if (state.status !== "REVERSING") return state;
      return { ...state, status: "PAUSED" };

    case "RESUME":
      if (state.status !== "PAUSED") return state;
      return { ...state, status: "REVERSING" };

    case "RESET_ALL":
      return {
        ...state,
        grid: Array(state.size * state.size).fill("white"),
        order: [],
        step: 0,
        status: "IDLE",
      };

    default:
      return state;
  }
}

/* ---------- COMPONENT ---------- */
export function Grid({ n = 3 }) {
  const [state, dispatch] = useReducer(reducer, n, createInitialState);

  const timerRef = useRef(null);

  /* ---------- SIDE EFFECT ---------- */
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

  return (
    <>
      {/* <button onClick={() => dispatch({ type: "PAUSE" })}>Pause</button>
      <button onClick={() => dispatch({ type: "RESUME" })}>Resume</button> */}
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
          marginTop: 10,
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
            }}
          />
        ))}
      </div>
    </>
  );
}
