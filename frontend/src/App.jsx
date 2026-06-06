import React, { useState } from "react";
import GameSetup from "./components/GameSetup";
import ChessGame from "./components/ChessGame";
import "./App.css";

export default function App() {
  const [gameConfig, setGameConfig] = useState(null);

  return (
    <div className="app">
      {!gameConfig ? (
        <GameSetup onStart={setGameConfig} />
      ) : (
        <ChessGame config={gameConfig} onHome={() => setGameConfig(null)} />
      )}
    </div>
  );
}
