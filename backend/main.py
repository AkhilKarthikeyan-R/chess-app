from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict
import chess
import chess.engine
import json
import uuid
import asyncio
import os
import shutil

app = FastAPI(title="Chess App API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory game store
games: Dict[str, dict] = {}


def get_stockfish_path():
    """Try to find stockfish binary."""
    paths = [
        shutil.which("stockfish"),
        "/usr/games/stockfish",
        "/usr/bin/stockfish",
        "/usr/local/bin/stockfish",
    ]
    for p in paths:
        if p and os.path.isfile(p):
            return p
    return None


def board_to_fen_info(board: chess.Board) -> dict:
    """Extract full board state info."""
    return {
        "fen": board.fen(),
        "turn": "white" if board.turn == chess.WHITE else "black",
        "is_check": board.is_check(),
        "is_checkmate": board.is_checkmate(),
        "is_stalemate": board.is_stalemate(),
        "is_game_over": board.is_game_over(),
        "legal_moves": [m.uci() for m in board.legal_moves],
        "move_history": [m.uci() for m in board.move_stack],
        "halfmove_clock": board.halfmove_clock,
        "fullmove_number": board.fullmove_number,
        "result": board.result() if board.is_game_over() else None,
    }


# ─── REST Endpoints ────────────────────────────────────────────────────────────

class NewGameRequest(BaseModel):
    mode: str = "pvp"          # pvp | pvc
    difficulty: int = 5        # 1-20 (stockfish skill)
    player_color: str = "white"


class MoveRequest(BaseModel):
    game_id: str
    move: str  # UCI notation, e.g. "e2e4"


@app.get("/")
def root():
    return {"status": "Chess API running 🎉"}


@app.post("/api/game/new")
def new_game(req: NewGameRequest):
    game_id = str(uuid.uuid4())
    board = chess.Board()
    games[game_id] = {
        "board": board,
        "mode": req.mode,
        "difficulty": req.difficulty,
        "player_color": req.player_color,
        "captured": {"white": [], "black": []},
    }
    return {"game_id": game_id, **board_to_fen_info(board)}


@app.post("/api/game/move")
async def make_move(req: MoveRequest):
    if req.game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")

    game = games[req.game_id]
    board: chess.Board = game["board"]

    try:
        move = chess.Move.from_uci(req.move)
        if move not in board.legal_moves:
            raise HTTPException(status_code=400, detail="Illegal move")

        # Track captures
        if board.is_capture(move):
            captured_piece = board.piece_at(move.to_square)
            if captured_piece:
                color_key = "white" if board.turn == chess.WHITE else "black"
                game["captured"][color_key].append(captured_piece.symbol())

        board.push(move)
        state = board_to_fen_info(board)

        # AI move if pvc mode and not game over
        ai_move = None
        if game["mode"] == "pvc" and not board.is_game_over():
            ai_move = await get_ai_move(board, game["difficulty"])
            if ai_move:
                if board.is_capture(chess.Move.from_uci(ai_move)):
                    cap = board.piece_at(chess.Move.from_uci(ai_move).to_square)
                    if cap:
                        color_key = "white" if board.turn == chess.WHITE else "black"
                        game["captured"][color_key].append(cap.symbol())
                board.push(chess.Move.from_uci(ai_move))
                state = board_to_fen_info(board)

        return {
            **state,
            "ai_move": ai_move,
            "captured": game["captured"],
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid move format: {e}")


@app.get("/api/game/{game_id}")
def get_game(game_id: str):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    game = games[game_id]
    return {**board_to_fen_info(game["board"]), "captured": game["captured"]}


@app.post("/api/game/{game_id}/undo")
def undo_move(game_id: str):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    board: chess.Board = games[game_id]["board"]
    if board.move_stack:
        board.pop()
        # If vs AI, undo AI move too
        if games[game_id]["mode"] == "pvc" and board.move_stack:
            board.pop()
    return board_to_fen_info(board)


@app.get("/api/game/{game_id}/hint")
async def get_hint(game_id: str):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    board: chess.Board = games[game_id]["board"]
    hint = await get_ai_move(board, skill=10)
    return {"hint": hint}


# ─── AI (Stockfish) ────────────────────────────────────────────────────────────

async def get_ai_move(board: chess.Board, skill: int = 5) -> Optional[str]:
    stockfish_path = get_stockfish_path()
    if not stockfish_path:
        # Fallback: random legal move
        import random
        moves = list(board.legal_moves)
        if moves:
            return random.choice(moves).uci()
        return None

    try:
        transport, engine = await chess.engine.popen_uci(stockfish_path)
        await engine.configure({"Skill Level": max(0, min(20, skill))})
        result = await engine.play(
            board,
            chess.engine.Limit(time=0.5),
        )
        await engine.quit()
        return result.move.uci() if result.move else None
    except Exception as e:
        print(f"Stockfish error: {e}")
        import random
        moves = list(board.legal_moves)
        return random.choice(moves).uci() if moves else None


# ─── WebSocket for real-time (2-player) ────────────────────────────────────────

class ConnectionManager:
    def __init__(self):
        self.rooms: Dict[str, list] = {}

    async def connect(self, ws: WebSocket, room: str):
        await ws.accept()
        self.rooms.setdefault(room, []).append(ws)

    def disconnect(self, ws: WebSocket, room: str):
        if room in self.rooms:
            self.rooms[room].remove(ws)

    async def broadcast(self, room: str, message: dict):
        for ws in self.rooms.get(room, []):
            try:
                await ws.send_text(json.dumps(message))
            except Exception:
                pass


manager = ConnectionManager()


@app.websocket("/ws/{game_id}/{player_id}")
async def websocket_endpoint(ws: WebSocket, game_id: str, player_id: str):
    await manager.connect(ws, game_id)
    try:
        while True:
            data = await ws.receive_text()
            msg = json.loads(data)

            if msg.get("type") == "move" and game_id in games:
                board: chess.Board = games[game_id]["board"]
                try:
                    move = chess.Move.from_uci(msg["move"])
                    if move in board.legal_moves:
                        board.push(move)
                        state = board_to_fen_info(board)
                        await manager.broadcast(game_id, {"type": "state", **state})
                except Exception:
                    await ws.send_text(json.dumps({"type": "error", "detail": "Illegal move"}))
    except WebSocketDisconnect:
        manager.disconnect(ws, game_id)
