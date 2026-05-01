import { useState, useRef, useCallback } from "react";

const MULTS = {
  8: {
    low:    [5.6,2.1,1.1,1.0,0.5,1.0,1.1,2.1,5.6],
    medium: [13,3,1.3,0.7,0.4,0.7,1.3,3,13],
    high:   [29,4,1.5,0.3,0.2,0.3,1.5,4,29],
  },
  12: {
    low:    [8.9,3,1.6,1.4,1.1,1.0,0.5,1.0,1.1,1.4,1.6,3,8.9],
    medium: [33,11,4,2,1.1,0.6,0.3,0.6,1.1,2,4,11,33],
    high:   [170,24,8.1,2,0.7,0.2,0.2,0.2,0.7,2,8.1,24,170],
  },
  16: {
    low:    [16,9,2,1.4,1.4,1.2,1.1,1.0,0.5,1.0,1.1,1.2,1.4,1.4,2,9,16],
    medium: [110,41,10,5,3,1.5,1,0.5,0.3,0.5,1,1.5,3,5,10,41,110],
    high:   [1000,130,26,9,4,2,0.2,0.2,0.2,0.2,0.2,2,4,9,26,130,1000],
  },
};

function mColor(m) {
  if (m >= 100) return "#ef4444";
  if (m >= 20)  return "#f97316";
  if (m >= 8)   return "#eab308";
  if (m >= 4)   return "#84cc16";
  if (m >= 2)   return "#22c55e";
  if (m >= 1.5) return "#06b6d4";
  if (m >= 1.0) return "#3b82f6";
  if (m >= 0.5) return "#8b5cf6";
  return "#475569";
}

function fmt(m) {
  if (m >= 1000) return "1k×";
  return m + "×";
}

function mkPath(rows) {
  let pos = 0;
  const steps = [{ pos: 0, row: -1 }];
  for (let r = 0; r < rows; r++) {
    steps.push({ pos, row: r });
    pos += Math.random() < 0.5 ? 0 : 1;
  }
  steps.push({ pos, row: rows });
  return { steps, slot: pos };
}

const BTN = {
  base: {
    border: "none", cursor: "pointer", fontFamily: "inherit",
    transition: "all 0.15s",
  },
};

export default function Plinko() {
  const [bal, setBal] = useState(1000);
  const [bet, setBet] = useState(10);
  const [rows, setRows] = useState(12);
  const [risk, setRisk] = useState("medium");
  const [going, setGoing] = useState(false);
  const [ball, setBall] = useState(null);
  const [hitSlot, setHitSlot] = useState(null);
  const [res, setRes] = useState(null);
  const [trail, setTrail] = useState([]);
  const [hist, setHist] = useState([]);
  const tmr = useRef(null);

  const W = 500;
  const TP = 38;
  const SH = 44;
  const PS = Math.min(36, (W - 40) / rows);
  const RH = Math.min(33, 450 / rows);
  const CX = W / 2;
  const BH = TP + rows * RH + SH + 12;
  const mults = MULTS[rows][risk];
  const sw = PS - 3;

  const pegs = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c <= r + 1; c++)
      pegs.push({ x: CX + (c - (r + 1) / 2) * PS, y: TP + r * RH });

  function posToXY(pos, row) {
    if (row === -1) return { x: CX, y: TP - 22 };
    if (row === rows) return { x: CX + (pos - rows / 2) * PS, y: TP + rows * RH + SH / 2 };
    return { x: CX + (pos - row / 2) * PS, y: TP + row * RH };
  }

  const drop = useCallback(() => {
    const b = parseFloat(bet);
    if (!b || b <= 0 || b > bal || going) return;
    setBal(p => +(p - b).toFixed(2));
    setGoing(true);
    setHitSlot(null);
    setRes(null);
    setTrail([]);

    const { steps, slot } = mkPath(rows);
    let i = 0;
    const pts = [];

    const tick = () => {
      if (i < steps.length) {
        const step = steps[i];
        const p = posToXY(step.pos, step.row);
        setBall(p);
        pts.push(p);
        setTrail([...pts]);
        if (step.row === rows) setHitSlot(step.pos);
        i++;
        const isLast = i >= steps.length;
        tmr.current = setTimeout(tick, isLast ? 0 : step.row === rows - 1 ? 120 : 80);
      } else {
        const m = mults[slot];
        const win = +(b * m).toFixed(2);
        const prof = +(win - b).toFixed(2);
        setBal(p => +(p + win).toFixed(2));
        setRes({ m, win, prof });
        setHist(h => [{ m, prof }, ...h.slice(0, 14)]);
        setTimeout(() => {
          setGoing(false);
          setBall(null);
          setTrail([]);
          setHitSlot(null);
        }, 1800);
      }
    };
    tick();
  }, [bet, bal, going, rows, mults]);

  const betVal = parseFloat(bet) || 0;
  const canDrop = !going && betVal > 0 && betVal <= bal;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#05080f",
      color: "#fff",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "center",
      gap: 14,
      padding: "16px 10px",
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      flexWrap: "wrap",
    }}>

      {/* ── LEFT PANEL ── */}
      <div style={{
        background: "#0a1020",
        border: "1px solid #14203a",
        borderRadius: 20,
        padding: 20,
        width: 210,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        marginTop: 4,
        flexShrink: 0,
      }}>

        {/* Brand */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 7, color: "#00d9ff", lineHeight: 1 }}>
            PLINKO
          </div>
          <div style={{ fontSize: 9, color: "#1a3050", letterSpacing: 3, marginTop: 4 }}>
            DROP · BOUNCE · WIN
          </div>
        </div>

        {/* Balance */}
        <div style={{
          background: "#060910",
          border: "1px solid #14203a",
          borderRadius: 14,
          padding: "12px 16px",
          textAlign: "center",
        }}>
          <div style={{ fontSize: 9, color: "#1a3050", letterSpacing: 3, textTransform: "uppercase" }}>Balance</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#f0b429", marginTop: 3, letterSpacing: 1 }}>
            ${bal.toFixed(2)}
          </div>
        </div>

        {/* Bet */}
        <div>
          <div style={{ fontSize: 9, color: "#1a3050", letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>
            Bet Amount
          </div>
          <input
            type="number"
            value={bet}
            min={0.01}
            step={0.01}
            onChange={e => setBet(e.target.value)}
            disabled={going}
            style={{
              width: "100%",
              boxSizing: "border-box",
              background: "#060910",
              border: "1px solid #14203a",
              borderRadius: 10,
              color: "#fff",
              fontSize: 19,
              fontWeight: 700,
              padding: "10px 12px",
              outline: "none",
              fontFamily: "inherit",
            }}
          />
          <div style={{ display: "flex", gap: 5, marginTop: 7 }}>
            {[
              ["½", () => setBet(p => Math.max(0.01, parseFloat(p || 0) / 2).toFixed(2))],
              ["2×", () => setBet(p => (parseFloat(p || 0) * 2).toFixed(2))],
              ["Max", () => setBet(bal.toFixed(2))],
            ].map(([label, fn]) => (
              <button key={label} onClick={fn} disabled={going} style={{
                ...BTN.base,
                flex: 1,
                padding: "7px 0",
                background: "#060910",
                border: "1px solid #14203a",
                borderRadius: 8,
                color: "#2a4a70",
                fontSize: 11,
                fontWeight: 700,
              }}>{label}</button>
            ))}
          </div>
        </div>

        {/* Rows */}
        <div>
          <div style={{ fontSize: 9, color: "#1a3050", letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>
            Rows
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[8, 12, 16].map(r => {
              const on = rows === r;
              return (
                <button key={r} onClick={() => { if (!going) setRows(r); }} style={{
                  ...BTN.base,
                  flex: 1,
                  padding: "10px 0",
                  background: on ? "#001622" : "#060910",
                  border: `1px solid ${on ? "#00d9ff" : "#14203a"}`,
                  borderRadius: 10,
                  color: on ? "#00d9ff" : "#1a3050",
                  fontSize: 15,
                  fontWeight: 800,
                }}>{r}</button>
              );
            })}
          </div>
        </div>

        {/* Risk */}
        <div>
          <div style={{ fontSize: 9, color: "#1a3050", letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>
            Risk Level
          </div>
          {["low", "medium", "high"].map(r => {
            const on = risk === r;
            return (
              <button key={r} onClick={() => { if (!going) setRisk(r); }} style={{
                ...BTN.base,
                display: "block",
                width: "100%",
                marginBottom: 5,
                padding: "9px",
                background: on ? "#001622" : "transparent",
                border: `1px solid ${on ? "#00d9ff" : "#14203a"}`,
                borderRadius: 10,
                color: on ? "#00d9ff" : "#1a3050",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 3,
                textTransform: "uppercase",
              }}>{r}</button>
            );
          })}
        </div>

        {/* Drop Button */}
        <button onClick={drop} disabled={!canDrop} style={{
          ...BTN.base,
          padding: "16px",
          borderRadius: 14,
          background: canDrop
            ? "linear-gradient(135deg, #00d9ff 0%, #007faa 100%)"
            : "#0a1020",
          border: canDrop ? "none" : "1px solid #14203a",
          color: canDrop ? "#000" : "#1a3050",
          fontSize: 14,
          fontWeight: 900,
          letterSpacing: 4,
          textTransform: "uppercase",
          cursor: canDrop ? "pointer" : "not-allowed",
        }}>
          {going ? "● ● ●" : "Drop Ball"}
        </button>

        {/* Result card */}
        {res && (
          <div style={{
            textAlign: "center",
            background: res.prof >= 0 ? "#041008" : "#100404",
            border: `1px solid ${res.prof >= 0 ? "#14532d" : "#7f1d1d"}`,
            borderRadius: 14,
            padding: "14px 10px",
          }}>
            <div style={{ fontSize: 32, fontWeight: 900, color: res.prof >= 0 ? "#4ade80" : "#f87171", lineHeight: 1 }}>
              {res.m}×
            </div>
            <div style={{ fontSize: 14, color: res.prof >= 0 ? "#4ade80" : "#f87171", opacity: 0.8, marginTop: 6 }}>
              {res.prof >= 0 ? "+" : ""}{res.prof.toFixed(2)} USD
            </div>
          </div>
        )}
      </div>

      {/* ── BOARD ── */}
      <div style={{
        background: "#080c18",
        border: "1px solid #0f1a2e",
        borderRadius: 22,
        padding: 14,
        overflow: "hidden",
        flexShrink: 0,
      }}>
        <svg width={W} height={BH} style={{ display: "block" }}>
          <defs>
            <pattern id="pg" width={PS} height={RH} patternUnits="userSpaceOnUse">
              <path d={`M${PS} 0L0 0 0${RH}`} fill="none" stroke="#0c1428" strokeWidth={0.5} />
            </pattern>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Background grid */}
          <rect width={W} height={BH} fill="url(#pg)" />

          {/* Ball trail */}
          {trail.length > 1 && (
            <polyline
              points={trail.map(p => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="#00d9ff"
              strokeWidth={1.5}
              strokeOpacity={0.18}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Pegs */}
          {pegs.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={4.5} fill="#0d1a2e" stroke="#00d9ff" strokeWidth={0.8} strokeOpacity={0.4} />
            </g>
          ))}

          {/* Slots */}
          {mults.map((m, i) => {
            const x = CX + (i - rows / 2) * PS;
            const y = TP + rows * RH + 5;
            const active = hitSlot === i;
            const col = mColor(m);
            const fs = Math.min(10, sw / 3.8);
            return (
              <g key={i}>
                <rect x={x - sw / 2} y={y} width={sw} height={SH - 10} rx={5}
                  fill={col} opacity={active ? 1 : 0.6}
                />
                {active && (
                  <>
                    <rect x={x - sw / 2 - 1.5} y={y - 1.5} width={sw + 3} height={SH - 7}
                      rx={7} fill="none" stroke="#fff" strokeWidth={2}
                    />
                    <rect x={x - sw / 2} y={y} width={sw} height={SH - 10} rx={5}
                      fill={col} opacity={0.4}
                    />
                  </>
                )}
                <text
                  x={x} y={y + (SH - 10) / 2 + 4}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize={fs}
                  fontWeight="800"
                  fontFamily="system-ui"
                >
                  {fmt(m)}
                </text>
              </g>
            );
          })}

          {/* Ball */}
          {ball && (
            <g>
              <circle cx={ball.x} cy={ball.y} r={14} fill="#ffe066" fillOpacity={0.1} />
              <circle cx={ball.x} cy={ball.y} r={8.5} fill="#ffe066" />
              <circle cx={ball.x - 2.5} cy={ball.y - 2.5} r={2.2} fill="#fff" fillOpacity={0.65} />
            </g>
          )}
        </svg>
      </div>

      {/* ── HISTORY ── */}
      {hist.length > 0 && (
        <div style={{
          background: "#0a1020",
          border: "1px solid #14203a",
          borderRadius: 20,
          padding: 18,
          width: 148,
          marginTop: 4,
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 9, color: "#1a3050", letterSpacing: 3, textTransform: "uppercase", marginBottom: 10 }}>
            History
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {hist.map((h, i) => (
              <div key={i} style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "5px 9px",
                background: h.prof > 0 ? "#041008" : h.prof === 0 ? "#080c14" : "#100404",
                borderRadius: 8,
                fontSize: 12,
              }}>
                <span style={{ color: mColor(h.m), fontWeight: 800 }}>{h.m}×</span>
                <span style={{ color: h.prof > 0 ? "#4ade80" : h.prof === 0 ? "#334155" : "#f87171", fontWeight: 700 }}>
                  {h.prof > 0 ? "+" : ""}{h.prof.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Stats */}
          {hist.length >= 3 && (() => {
            const wins = hist.filter(h => h.prof > 0).length;
            const total = hist.length;
            const totalProfit = hist.reduce((s, h) => s + h.prof, 0);
            return (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #14203a" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#1a3050", marginBottom: 5 }}>
                  <span>Win rate</span>
                  <span style={{ color: "#4a6a8a" }}>{Math.round(wins / total * 100)}%</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#1a3050" }}>
                  <span>Net P/L</span>
                  <span style={{ color: totalProfit >= 0 ? "#4ade80" : "#f87171" }}>
                    {totalProfit >= 0 ? "+" : ""}{totalProfit.toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}