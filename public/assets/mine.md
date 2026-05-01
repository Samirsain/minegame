import { useState, useCallback } from "react";

const GRID = 25;
const HOUSE_EDGE = 0.97;

function choose(n, k) {
  if (k > n) return 0;
  if (k === 0 || k === n) return 1;
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return r;
}

function calcMultiplier(m, k) {
  if (k === 0) return 1;
  return (choose(GRID, k) / choose(GRID - m, k)) * HOUSE_EDGE;
}

function placeMines(count) {
  const s = new Set();
  while (s.size < count) s.add(Math.floor(Math.random() * GRID));
  return s;
}

const styles = {
  wrap: {
    minHeight: "100vh",
    background: "linear-gradient(135deg,#0a1628 0%,#0d1f3c 50%,#0a1628 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Trebuchet MS',sans-serif",
    padding: "20px",
    gap: "20px",
  },
  title: {
    fontSize: 32,
    fontWeight: 800,
    letterSpacing: 6,
    color: "#f0b429",
    textTransform: "uppercase",
    textShadow: "0 0 30px rgba(240,180,41,0.5)",
    margin: 0,
  },
  statsBar: {
    display: "flex",
    gap: 24,
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: "12px 28px",
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },
  statLabel: { fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: 2, textTransform: "uppercase" },
  statValue: { fontSize: 20, fontWeight: 700, color: "#fff" },
  mainArea: {
    display: "flex",
    gap: 24,
    alignItems: "flex-start",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 80px)",
    gap: 8,
    background: "rgba(0,0,0,0.3)",
    padding: 16,
    borderRadius: 20,
    border: "1px solid rgba(255,255,255,0.06)",
  },
  panel: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 24,
    width: 220,
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  panelLabel: { fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    color: "#fff",
    fontSize: 18,
    fontWeight: 700,
    padding: "10px 14px",
    outline: "none",
    boxSizing: "border-box",
  },
  mineSelect: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
  },
  minePill: (active) => ({
    padding: "5px 10px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    background: active ? "#f0b429" : "rgba(255,255,255,0.07)",
    color: active ? "#0a1628" : "rgba(255,255,255,0.7)",
    border: active ? "1px solid #f0b429" : "1px solid rgba(255,255,255,0.1)",
    transition: "all 0.15s",
  }),
  btnStart: {
    width: "100%",
    padding: "14px",
    borderRadius: 12,
    background: "linear-gradient(135deg,#f0b429,#e07b00)",
    color: "#0a1628",
    fontSize: 16,
    fontWeight: 800,
    border: "none",
    cursor: "pointer",
    letterSpacing: 2,
    textTransform: "uppercase",
    boxShadow: "0 4px 20px rgba(240,180,41,0.3)",
    transition: "transform 0.1s, box-shadow 0.1s",
  },
  btnCashout: {
    width: "100%",
    padding: "14px",
    borderRadius: 12,
    background: "linear-gradient(135deg,#22c55e,#15803d)",
    color: "#fff",
    fontSize: 16,
    fontWeight: 800,
    border: "none",
    cursor: "pointer",
    letterSpacing: 1,
    textTransform: "uppercase",
    boxShadow: "0 4px 20px rgba(34,197,94,0.3)",
    transition: "transform 0.1s",
  },
  multBox: {
    background: "rgba(240,180,41,0.08)",
    border: "1px solid rgba(240,180,41,0.25)",
    borderRadius: 12,
    padding: "12px 16px",
    textAlign: "center",
  },
  multVal: {
    fontSize: 28,
    fontWeight: 900,
    color: "#f0b429",
  },
  multSub: {
    fontSize: 11,
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  banner: (type) => ({
    padding: "10px 28px",
    borderRadius: 12,
    fontWeight: 800,
    fontSize: 16,
    letterSpacing: 2,
    textTransform: "uppercase",
    background: type === "won" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
    border: `1px solid ${type === "won" ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)"}`,
    color: type === "won" ? "#4ade80" : "#f87171",
    textAlign: "center",
  }),
};

function Cell({ idx, mines, revealed, gameState, onClick }) {
  const isRevealed = revealed.has(idx);
  const isMine = mines.has(idx);
  const gameOver = gameState === "lost" || gameState === "won";

  let bg, content, cursor, scale;

  if (!isRevealed && gameOver && isMine) {
    bg = "rgba(239,68,68,0.25)";
    content = "💣";
    cursor = "default";
    scale = 1;
  } else if (!isRevealed) {
    bg = gameState === "playing"
      ? "linear-gradient(145deg,#1e4080,#162e5e)"
      : "linear-gradient(145deg,#1a2f50,#13233d)";
    content = gameState === "idle" ? "?" : null;
    cursor = gameState === "playing" ? "pointer" : "default";
    scale = 1;
  } else if (isMine) {
    bg = "linear-gradient(145deg,#7f1d1d,#991b1b)";
    content = "💣";
    cursor = "default";
    scale = 1;
  } else {
    bg = "linear-gradient(145deg,#14532d,#166534)";
    content = "⭐";
    cursor = "default";
    scale = 1;
  }

  return (
    <div
      onClick={() => onClick(idx)}
      style={{
        width: 80,
        height: 80,
        borderRadius: 14,
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: isRevealed ? 28 : (gameState === "idle" ? 22 : 14),
        color: "rgba(255,255,255,0.35)",
        fontWeight: 700,
        cursor,
        transition: "transform 0.1s, background 0.2s",
        border: isRevealed
          ? isMine
            ? "1px solid rgba(239,68,68,0.5)"
            : "1px solid rgba(34,197,94,0.3)"
          : "1px solid rgba(255,255,255,0.07)",
        userSelect: "none",
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        boxShadow: isRevealed && !isMine
          ? "0 0 12px rgba(34,197,94,0.15)"
          : isRevealed && isMine
          ? "0 0 12px rgba(239,68,68,0.2)"
          : undefined,
      }}
    >
      {content}
    </div>
  );
}

export default function MinesGame() {
  const [balance, setBalance] = useState(1000);
  const [bet, setBet] = useState(50);
  const [minesCount, setMinesCount] = useState(3);
  const [gameState, setGameState] = useState("idle");
  const [mines, setMines] = useState(new Set());
  const [revealed, setRevealed] = useState(new Set());
  const [safeReveals, setSafeReveals] = useState(0);
  const [message, setMessage] = useState(null);

  const currentMult = calcMultiplier(minesCount, safeReveals);
  const nextMult = calcMultiplier(minesCount, safeReveals + 1);
  const safeCells = GRID - minesCount;

  const startGame = () => {
    const b = parseFloat(bet);
    if (!b || b <= 0 || b > balance) return;
    setMines(placeMines(minesCount));
    setRevealed(new Set());
    setSafeReveals(0);
    setBalance((p) => parseFloat((p - b).toFixed(2)));
    setGameState("playing");
    setMessage(null);
  };

  const handleCell = useCallback((idx) => {
    if (gameState !== "playing" || revealed.has(idx)) return;
    const newRev = new Set(revealed);
    newRev.add(idx);
    setRevealed(newRev);

    if (mines.has(idx)) {
      setGameState("lost");
      setMessage({ type: "lost", text: `💣 Boom! Lost $${parseFloat(bet).toFixed(2)}` });
    } else {
      const ns = safeReveals + 1;
      setSafeReveals(ns);
      if (ns === safeCells) {
        const winMult = calcMultiplier(minesCount, ns);
        const win = parseFloat((bet * winMult).toFixed(2));
        setBalance((p) => parseFloat((p + win).toFixed(2)));
        setGameState("won");
        setMessage({ type: "won", text: `🎉 Max win! +$${win.toFixed(2)}` });
      }
    }
  }, [gameState, revealed, mines, safeReveals, safeCells, bet, minesCount]);

  const cashOut = () => {
    if (gameState !== "playing" || safeReveals === 0) return;
    const win = parseFloat((bet * currentMult).toFixed(2));
    setBalance((p) => parseFloat((p + win).toFixed(2)));
    setGameState("won");
    setMessage({ type: "won", text: `✅ Cashed out! +$${win.toFixed(2)}` });
  };

  const isPlaying = gameState === "playing";
  const isDone = gameState === "won" || gameState === "lost";

  return (
    <div style={styles.wrap}>
      <h1 style={styles.title}>💣 Mines</h1>

      <div style={styles.statsBar}>
        <div style={styles.statItem}>
          <span style={styles.statLabel}>Balance</span>
          <span style={styles.statValue}>${balance.toFixed(2)}</span>
        </div>
        <div style={{ width: 1, background: "rgba(255,255,255,0.08)" }} />
        <div style={styles.statItem}>
          <span style={styles.statLabel}>Mines</span>
          <span style={{ ...styles.statValue, color: "#f87171" }}>{minesCount}</span>
        </div>
        <div style={{ width: 1, background: "rgba(255,255,255,0.08)" }} />
        <div style={styles.statItem}>
          <span style={styles.statLabel}>Safe cells</span>
          <span style={{ ...styles.statValue, color: "#4ade80" }}>{safeCells}</span>
        </div>
      </div>

      <div style={styles.mainArea}>
        <div style={styles.grid}>
          {Array.from({ length: GRID }, (_, i) => (
            <Cell
              key={i}
              idx={i}
              mines={mines}
              revealed={revealed}
              gameState={gameState}
              onClick={handleCell}
            />
          ))}
        </div>

        <div style={styles.panel}>
          <div>
            <div style={styles.panelLabel}>Bet Amount</div>
            <input
              type="number"
              min={1}
              max={balance}
              value={bet}
              onChange={(e) => setBet(e.target.value)}
              disabled={isPlaying}
              style={styles.input}
            />
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              {[0.5, 2].map((m) => (
                <button
                  key={m}
                  disabled={isPlaying}
                  onClick={() => setBet((p) => Math.max(1, parseFloat((parseFloat(p) * m).toFixed(2))))}
                  style={{ flex: 1, padding: "6px", borderRadius: 8, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
                >
                  {m === 0.5 ? "½x" : "2x"}
                </button>
              ))}
              <button
                disabled={isPlaying}
                onClick={() => setBet(balance)}
                style={{ flex: 1, padding: "6px", borderRadius: 8, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                Max
              </button>
            </div>
          </div>

          <div>
            <div style={styles.panelLabel}>Mines Count</div>
            <div style={styles.mineSelect}>
              {[1, 2, 3, 5, 8, 10, 15, 20, 24].map((n) => (
                <button
                  key={n}
                  disabled={isPlaying}
                  onClick={() => setMinesCount(n)}
                  style={styles.minePill(minesCount === n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.multBox}>
            <div style={styles.multSub}>Multiplier</div>
            <div style={styles.multVal}>{currentMult.toFixed(2)}x</div>
            {isPlaying && safeReveals < safeCells && (
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 4 }}>
                Next: {nextMult.toFixed(2)}x
              </div>
            )}
          </div>

          {isPlaying && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                onClick={cashOut}
                disabled={safeReveals === 0}
                style={{
                  ...styles.btnCashout,
                  opacity: safeReveals === 0 ? 0.4 : 1,
                  cursor: safeReveals === 0 ? "not-allowed" : "pointer",
                }}
              >
                Cash Out ${safeReveals > 0 ? (bet * currentMult).toFixed(2) : "0.00"}
              </button>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", textAlign: "center" }}>
                {safeReveals}/{safeCells} safe cells found
              </div>
            </div>
          )}

          {!isPlaying && (
            <button
              onClick={startGame}
              disabled={!bet || parseFloat(bet) <= 0 || parseFloat(bet) > balance}
              style={{
                ...styles.btnStart,
                opacity: (!bet || parseFloat(bet) <= 0 || parseFloat(bet) > balance) ? 0.5 : 1,
                cursor: (!bet || parseFloat(bet) <= 0 || parseFloat(bet) > balance) ? "not-allowed" : "pointer",
              }}
            >
              {isDone ? "Play Again" : "Start Game"}
            </button>
          )}

          {message && (
            <div style={styles.banner(message.type)}>
              {message.text}
            </div>
          )}
        </div>
      </div>

      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.15)", letterSpacing: 1 }}>
        3% house edge · For entertainment only
      </div>
    </div>
  );
}