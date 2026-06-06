# ♟ KnightFall – Chess App

A full-stack chess application inspired by chess.com, built with:
- **Backend**: Python + FastAPI + python-chess + Stockfish AI
- **Frontend**: React 18 + custom CSS (no UI framework)
- **Features**: Player vs Player, Player vs AI (20 difficulty levels), move validation, undo, hints, captured pieces, move history, promotion modal, check/checkmate detection

---

## 🗂 Project Structure

```
chess-app/
├── backend/
│   ├── main.py           # FastAPI server, game logic, Stockfish AI
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx / App.css
│   │   ├── components/
│   │   │   ├── GameSetup   – mode/difficulty/color picker
│   │   │   ├── ChessGame   – main game orchestrator
│   │   │   ├── Board       – interactive chess board
│   │   │   ├── MoveHistory – scrolling move list
│   │   │   ├── CapturedPieces
│   │   │   └── GameStatus  – turn/check/result display
│   │   └── index.js
│   └── package.json
└── README.md
```

---

## 🚀 Running Locally

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn
- (Optional) Stockfish – for AI. Without it, AI plays random moves.

### 1 — Install Stockfish (Optional, for AI)

**macOS:**
```bash
brew install stockfish
```

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install -y stockfish
```

**Windows:**
Download from https://stockfishchess.org/download/ and add to PATH.

---

### 2 — Backend Setup

```bash
cd chess-app/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at → http://localhost:8000  
API docs (Swagger) → http://localhost:8000/docs

---

### 3 — Frontend Setup

Open a **new terminal**:

```bash
cd chess-app/frontend

# Install dependencies
npm install

# Start dev server
npm start
```

Frontend runs at → http://localhost:3000

---

### 4 — Play!

Open http://localhost:3000 in your browser.

---

## 🐳 Docker (Optional)

```bash
# Backend
docker build -t chess-backend ./backend
docker run -p 8000:8000 chess-backend

# Frontend
docker build -t chess-frontend ./frontend
docker run -p 3000:80 chess-frontend
```

---

## 📤 Pushing to GitHub

```bash
# Initialize git (from chess-app/ root)
git init
git add .
git commit -m "feat: initial chess app – FastAPI + React"

# Create a repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/chess-app.git
git branch -M main
git push -u origin main
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/game/new` | Start new game |
| POST | `/api/game/move` | Make a move (UCI notation) |
| GET  | `/api/game/{id}` | Get current game state |
| POST | `/api/game/{id}/undo` | Undo last move |
| GET  | `/api/game/{id}/hint` | Get AI hint |
| WS   | `/ws/{id}/{player}` | WebSocket for real-time PvP |

---

## 🎮 Features

- ♟ Full chess rules (castling, en passant, promotion)
- 🤖 AI via Stockfish (20 skill levels, fallback random if not installed)
- ⏪ Undo move
- 💡 Hint system (shows best move)
- ⟳ Flip board
- 📋 Move history (UCI notation)
- 💀 Captured pieces display
- ✅ Check / Checkmate / Stalemate detection
- 🌑 Dark luxury theme

---

## 🤝 Contributing

PRs welcome! Fork → branch → PR.

---

## 📄 License

MIT
