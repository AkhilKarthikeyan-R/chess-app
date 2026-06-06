import React from "react";
import "./GameStatus.css";

export default function GameStatus({ status, result, turn, config }) {
  if (result) {
    const winner = result === "1-0" ? "White" : result === "0-1" ? "Black" : null;
    const isDraw = result === "1/2-1/2";
    return (
      <div className={`status-banner ${isDraw ? "draw" : "win"}`}>
        <div className="status-icon">{isDraw ? "🤝" : "🏆"}</div>
        <div className="status-text">
          {isDraw ? "Draw!" : `${winner} wins!`}
        </div>
        <div className="status-sub">{result}</div>
      </div>
    );
  }

  if (status === "check") {
    return (
      <div className="status-banner check">
        <div className="status-icon">⚠️</div>
        <div className="status-text">Check!</div>
        <div className="status-sub">{turn === "white" ? "White" : "Black"} is in check</div>
      </div>
    );
  }

  return (
    <div className="status-banner idle">
      <div className="status-icon">{turn === "white" ? "♙" : "♟"}</div>
      <div className="status-text">{turn === "white" ? "White" : "Black"} to move</div>
      <div className="status-sub">
        {config.mode === "pvc"
          ? turn === config.playerColor ? "Your turn" : "AI thinking..."
          : "Player vs Player"}
      </div>
    </div>
  );
}
