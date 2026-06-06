import React, { useMemo } from "react";
import "./Board.css";

const FILES = ["a","b","c","d","e","f","g","h"];
const RANKS = [8,7,6,5,4,3,2,1];

const PIECE_UNICODE = {
  K:"♔", Q:"♕", R:"♖", B:"♗", N:"♘", P:"♙",
  k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟",
};

function parseFen(fen) {
  const board = {};
  const rows = fen.split(" ")[0].split("/");
  rows.forEach((row, ri) => {
    let ci = 0;
    for (const ch of row) {
      if (/[1-8]/.test(ch)) {
        ci += parseInt(ch);
      } else {
        const file = FILES[ci];
        const rank = 8 - ri;
        board[`${file}${rank}`] = ch;
        ci++;
      }
    }
  });
  return board;
}

export default function Board({ fen, flipped, selected, legalMoves, lastMove, hint, status, onSquareClick }) {
  const pieces = useMemo(() => parseFen(fen), [fen]);

  const legalTargets = useMemo(() => {
    if (!selected) return new Set();
    return new Set(legalMoves.filter(m => m.startsWith(selected)).map(m => m.slice(2,4)));
  }, [selected, legalMoves]);

  const ranks = flipped ? [1,2,3,4,5,6,7,8] : RANKS;
  const files = flipped ? [...FILES].reverse() : FILES;

  return (
    <div className="board-wrapper">
      {/* File labels top */}
      <div className="file-labels">
        <div className="corner-label" />
        {files.map(f => <div key={f} className="file-label">{f}</div>)}
        <div className="corner-label" />
      </div>

      <div className="board-row-group">
        {/* Rank labels left */}
        <div className="rank-labels">
          {ranks.map(r => <div key={r} className="rank-label">{r}</div>)}
        </div>

        {/* Board */}
        <div className={`chess-board ${status === "check" ? "in-check" : ""}`}>
          {ranks.map((rank, ri) =>
            files.map((file, fi) => {
              const sq = `${file}${rank}`;
              const isLight = (FILES.indexOf(file) + rank) % 2 === 1;
              const piece = pieces[sq];
              const isSelected = selected === sq;
              const isTarget = legalTargets.has(sq);
              const isLastFrom = lastMove?.from === sq;
              const isLastTo = lastMove?.to === sq;
              const isHintFrom = hint?.from === sq;
              const isHintTo = hint?.to === sq;
              const isOccupied = !!piece;

              return (
                <div
                  key={sq}
                  className={[
                    "square",
                    isLight ? "light" : "dark",
                    isSelected ? "selected" : "",
                    isLastFrom || isLastTo ? "last-move" : "",
                    isHintFrom || isHintTo ? "hint-sq" : "",
                  ].filter(Boolean).join(" ")}
                  onClick={() => onSquareClick(sq)}
                >
                  {/* Move dot / capture ring */}
                  {isTarget && (
                    <div className={isOccupied ? "capture-ring" : "move-dot"} />
                  )}

                  {/* Piece */}
                  {piece && (
                    <span
                      className={[
                        "piece",
                        piece === piece.toUpperCase() ? "white-piece" : "black-piece",
                        isSelected ? "piece-selected" : "",
                      ].filter(Boolean).join(" ")}
                    >
                      {PIECE_UNICODE[piece]}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Rank labels right */}
        <div className="rank-labels">
          {ranks.map(r => <div key={r} className="rank-label">{r}</div>)}
        </div>
      </div>

      {/* File labels bottom */}
      <div className="file-labels">
        <div className="corner-label" />
        {files.map(f => <div key={f} className="file-label">{f}</div>)}
        <div className="corner-label" />
      </div>
    </div>
  );
}
