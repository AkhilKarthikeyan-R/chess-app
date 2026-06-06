import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Board from "./Board";
import MoveHistory from "./MoveHistory";
import CapturedPieces from "./CapturedPieces";
import GameStatus from "./GameStatus";
import "./ChessGame.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function ChessGame({ config, onHome }) {
  const [gameId, setGameId] = useState(null);
  const [fen, setFen] = useState("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  const [turn, setTurn] = useState("white");
  const [legalMoves, setLegalMoves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [moveHistory, setMoveHistory] = useState([]);
  const [captured, setCaptured] = useState({ white: [], black: [] });
  const [status, setStatus] = useState(null); // null | 'check' | 'checkmate' | 'stalemate' | 'draw'
  const [result, setResult] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [hint, setHint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [flipped, setFlipped] = useState(config.playerColor === "black");
  const [promotion, setPromotion] = useState(null); // { from, to }
  const [error, setError] = useState(null);

  // Start game
  useEffect(() => {
    const start = async () => {
      try {
        const res = await axios.post(`${API}/api/game/new`, {
          mode: config.mode,
          difficulty: config.difficulty,
          player_color: config.playerColor,
        });
        setGameId(res.data.game_id);
        applyState(res.data);
      } catch (e) {
        setError("Failed to connect to server. Is the backend running?");
      }
    };
    start();
  }, []);

  const applyState = (data) => {
    setFen(data.fen);
    setTurn(data.turn);
    setLegalMoves(data.legal_moves || []);
    setMoveHistory(data.move_history || []);
    if (data.captured) setCaptured(data.captured);
    setResult(data.result || null);
    if (data.is_checkmate) setStatus("checkmate");
    else if (data.is_stalemate) setStatus("stalemate");
    else if (data.is_check) setStatus("check");
    else setStatus(null);
  };

  const isPlayerTurn = useCallback(() => {
    if (config.mode === "pvp") return true;
    return turn === config.playerColor;
  }, [turn, config]);

  const handleSquareClick = useCallback((square) => {
    if (result) return;
    if (!isPlayerTurn()) return;
    if (loading || aiThinking) return;
    setHint(null);

    if (!selected) {
      // Select a piece
      const movesFrom = legalMoves.filter(m => m.startsWith(square));
      if (movesFrom.length > 0) {
        setSelected(square);
      }
      return;
    }

    if (selected === square) {
      setSelected(null);
      return;
    }

    // Attempt move
    const uci = selected + square;
    const possibleMoves = legalMoves.filter(m => m.startsWith(selected + square));

    if (possibleMoves.length === 0) {
      // Maybe selecting another own piece
      const newMoves = legalMoves.filter(m => m.startsWith(square));
      setSelected(newMoves.length > 0 ? square : null);
      return;
    }

    // Check promotion
    const isPromotion = possibleMoves.some(m => m.length === 5);
    if (isPromotion) {
      setPromotion({ from: selected, to: square });
      setSelected(null);
      return;
    }

    sendMove(uci);
    setSelected(null);
  }, [selected, legalMoves, result, isPlayerTurn, loading, aiThinking]);

  const sendMove = async (uci) => {
    if (!gameId) return;
    setLoading(true);
    if (config.mode === "pvc") setAiThinking(true);
    try {
      const res = await axios.post(`${API}/api/game/move`, { game_id: gameId, move: uci });
      setLastMove({ from: uci.slice(0,2), to: uci.slice(2,4) });
      applyState(res.data);
      if (res.data.ai_move) {
        setLastMove({ from: res.data.ai_move.slice(0,2), to: res.data.ai_move.slice(2,4) });
      }
    } catch (e) {
      setError(e.response?.data?.detail || "Move failed");
      setTimeout(() => setError(null), 2500);
    }
    setLoading(false);
    setAiThinking(false);
  };

  const handlePromotion = async (piece) => {
    if (!promotion) return;
    const uci = promotion.from + promotion.to + piece;
    setPromotion(null);
    await sendMove(uci);
  };

  const handleUndo = async () => {
    if (!gameId || !moveHistory.length) return;
    const res = await axios.post(`${API}/api/game/${gameId}/undo`);
    setLastMove(null);
    setSelected(null);
    applyState(res.data);
  };

  const handleHint = async () => {
    if (!gameId) return;
    const res = await axios.get(`${API}/api/game/${gameId}/hint`);
    if (res.data.hint) {
      setHint({ from: res.data.hint.slice(0,2), to: res.data.hint.slice(2,4) });
      setTimeout(() => setHint(null), 3000);
    }
  };

  const handleNewGame = () => onHome();

  return (
    <div className="game-container">
      {/* Top Bar */}
      <header className="game-header">
        <div className="logo-small" onClick={onHome} style={{cursor:"pointer"}}>♟ KnightFall</div>
        <div className="header-actions">
          <button className="btn btn-ghost" onClick={() => setFlipped(f => !f)}>⟳ Flip</button>
          {config.mode === "pvc" && (
            <button className="btn btn-ghost" onClick={handleHint} disabled={loading || !!result}>💡 Hint</button>
          )}
          <button className="btn btn-ghost" onClick={handleUndo} disabled={!moveHistory.length || !!result}>↩ Undo</button>
          <button className="btn btn-gold" onClick={handleNewGame}>New Game</button>
        </div>
      </header>

      <main className="game-main">
        {/* Left Panel */}
        <aside className="side-panel left-panel">
          <div className="player-card">
            <div className="player-avatar">{flipped ? "♟" : "♙"}</div>
            <div>
              <div className="player-name">{flipped ? "Black" : "White"}</div>
              <div className="player-tag">{config.mode === "pvc" && (flipped ? config.playerColor === "black" ? "You" : "AI" : config.playerColor === "white" ? "You" : "AI")}</div>
            </div>
            {turn === (flipped ? "black" : "white") && !result && (
              <div className="turn-dot" />
            )}
          </div>

          <CapturedPieces pieces={captured[flipped ? "black" : "white"]} color={flipped ? "black" : "white"} />

          <div className="spacer" />

          <CapturedPieces pieces={captured[flipped ? "white" : "black"]} color={flipped ? "white" : "black"} />
          <div className="player-card">
            <div className="player-avatar">{flipped ? "♙" : "♟"}</div>
            <div>
              <div className="player-name">{flipped ? "White" : "Black"}</div>
              <div className="player-tag">{config.mode === "pvc" && (flipped ? config.playerColor === "white" ? "You" : "AI" : config.playerColor === "black" ? "You" : "AI")}</div>
            </div>
            {turn === (flipped ? "white" : "black") && !result && (
              <div className="turn-dot" />
            )}
          </div>
        </aside>

        {/* Board */}
        <section className="board-section">
          {error && <div className="error-toast">{error}</div>}

          <Board
            fen={fen}
            flipped={flipped}
            selected={selected}
            legalMoves={legalMoves}
            lastMove={lastMove}
            hint={hint}
            status={status}
            onSquareClick={handleSquareClick}
          />

          {aiThinking && (
            <div className="ai-thinking">
              <span className="thinking-dots">AI thinking<span>.</span><span>.</span><span>.</span></span>
            </div>
          )}
        </section>

        {/* Right Panel */}
        <aside className="side-panel right-panel">
          <GameStatus status={status} result={result} turn={turn} config={config} />
          <MoveHistory moves={moveHistory} />
        </aside>
      </main>

      {/* Promotion Modal */}
      {promotion && (
        <div className="modal-overlay">
          <div className="promotion-modal">
            <h3>Choose Promotion</h3>
            <div className="promotion-pieces">
              {(turn === "white" ? ["q","r","b","n"] : ["q","r","b","n"]).map(p => (
                <button key={p} className="promo-btn" onClick={() => handlePromotion(p)}>
                  {pieceSymbol(p, turn)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function pieceSymbol(p, color) {
  const w = { q:"♛", r:"♜", b:"♝", n:"♞" };
  const b = { q:"♕", r:"♖", b:"♗", n:"♘" };
  return color === "white" ? w[p] : b[p];
}
