import React from "react";
import "./CapturedPieces.css";

const SYM_WHITE = { p:"♙", n:"♘", b:"♗", r:"♖", q:"♕", P:"♙", N:"♘", B:"♗", R:"♖", Q:"♕" };
const SYM_BLACK = { p:"♟", n:"♞", b:"♝", r:"♜", q:"♛", P:"♟", N:"♞", B:"♝", R:"♜", Q:"♛" };

export default function CapturedPieces({ pieces, color }) {
  if (!pieces || pieces.length === 0) return null;
  const symbols = color === "white" ? SYM_WHITE : SYM_BLACK;
  return (
    <div className="captured">
      {pieces.map((p, i) => (
        <span key={i} className={`cap-piece ${color}-cap`}>
          {symbols[p] || p}
        </span>
      ))}
    </div>
  );
}
