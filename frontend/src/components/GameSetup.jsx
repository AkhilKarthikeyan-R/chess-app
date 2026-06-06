import React, { useState } from "react";
import "./GameSetup.css";

export default function GameSetup({ onStart }) {
  const [mode, setMode] = useState("pvp");
  const [difficulty, setDifficulty] = useState(5);
  const [playerColor, setPlayerColor] = useState("white");

  const difficultyLabel = ["", "Novice","Beginner","Easy","Easy+","Medium","Medium+","Intermediate","Advanced","Expert","Master","Grandmaster","Grandmaster+","Elite","Elite+","Magnus","Magnus+","God","God+","God++","Terminator","Impossible"][difficulty] || "Custom";

  return (
    <div className="setup-container">
      <div className="setup-card">
        <div className="setup-header">
          <div className="logo-icon">♟</div>
          <h1>KnightFall</h1>
          <p className="tagline">Play. Learn. Dominate.</p>
        </div>

        <div className="setup-body">
          {/* Mode */}
          <div className="field-group">
            <label>Game Mode</label>
            <div className="toggle-group">
              {[["pvp","⚔ Player vs Player"],["pvc","🤖 Player vs AI"]].map(([val, label]) => (
                <button
                  key={val}
                  className={`toggle-btn ${mode===val?"active":""}`}
                  onClick={() => setMode(val)}
                >{label}</button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="field-group">
            <label>Play as</label>
            <div className="color-picker">
              {[["white","☀ White"],["black","☾ Black"],["random","⚄ Random"]].map(([val,label]) => (
                <button
                  key={val}
                  className={`color-btn ${playerColor===val?"active":""}`}
                  onClick={() => setPlayerColor(val)}
                >{label}</button>
              ))}
            </div>
          </div>

          {/* Difficulty – only for AI */}
          {mode === "pvc" && (
            <div className="field-group">
              <label>
                AI Difficulty — <span className="diff-label">{difficultyLabel}</span>
              </label>
              <div className="slider-wrapper">
                <input
                  type="range" min="1" max="20"
                  value={difficulty}
                  onChange={e => setDifficulty(Number(e.target.value))}
                  className="diff-slider"
                />
                <div className="slider-ticks">
                  <span>1</span><span>5</span><span>10</span><span>15</span><span>20</span>
                </div>
              </div>
            </div>
          )}

          <button
            className="btn btn-gold start-btn"
            onClick={() => {
              const color = playerColor === "random"
                ? (Math.random() > 0.5 ? "white" : "black")
                : playerColor;
              onStart({ mode, difficulty, playerColor: color });
            }}
          >
            Start Game
          </button>
        </div>

        <div className="setup-footer">
          <span>⚡ Powered by Stockfish AI</span>
          <span>·</span>
          <span>Built with FastAPI + React</span>
        </div>
      </div>
    </div>
  );
}
