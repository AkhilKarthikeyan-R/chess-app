import React, { useEffect, useRef } from "react";
import "./MoveHistory.css";

function uciFriendly(uci) {
  return uci; // Keep UCI for now; SAN would need chess.js on frontend
}

export default function MoveHistory({ moves }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [moves]);

  const pairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({ n: Math.floor(i/2)+1, white: moves[i], black: moves[i+1] });
  }

  return (
    <div className="move-history">
      <div className="panel-title">Move History</div>
      <div className="moves-scroll" ref={ref}>
        {pairs.length === 0 && <div className="no-moves">No moves yet</div>}
        {pairs.map(p => (
          <div key={p.n} className={`move-row ${p.n % 2 === 0 ? "even" : ""}`}>
            <span className="move-num">{p.n}.</span>
            <span className="move-cell">{uciFriendly(p.white)}</span>
            <span className="move-cell dimmed">{p.black ? uciFriendly(p.black) : ""}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
