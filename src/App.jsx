import React, { useState, useEffect, useRef } from "react";

const EMOJIS = ["🍎", "🚀", "🐶", "🌟", "🎵", "⚽", "🍕", "🎲"];

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function App() {
  const [cards, setCards] = useState([]);
  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [best, setBest] = useState(() => {
    const val = localStorage.getItem("memory-best-moves");
    return val ? Number(val) : null;
  });
  const [startedAt, setStartedAt] = useState(null);
  const [time, setTime] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    resetGame();
  }, []);


  useEffect(() => {
    if (startedAt) {
      timerRef.current = setInterval(() => {
        setTime(Math.floor((Date.now() - startedAt) / 1000));
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [startedAt]);

  
  useEffect(() => {
    if (matches === EMOJIS.length) {
      clearInterval(timerRef.current);
      if (best === null || moves < best) {
        setBest(moves);
        localStorage.setItem("memory-best-moves", String(moves));
      }
    }
  }, [matches, moves, best]);


  useEffect(() => {
    if (first && second) {
      setDisabled(true);
      if (first.emoji === second.emoji) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === first.id || c.id === second.id ? { ...c, matched: true } : c
          )
        );
        setFirst(null);
        setSecond(null);
        setMatches((m) => m + 1);
        setDisabled(false);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, flipped: false }
                : c
            )
          );
          setFirst(null);
          setSecond(null);
          setDisabled(false);
        }, 800);
      }
      setMoves((m) => m + 1);
    }
  }, [second]);

  function makeDeck() {
    const deck = [];
    EMOJIS.forEach((e, idx) => {
      deck.push({ id: idx * 2, emoji: e, flipped: false, matched: false });
      deck.push({ id: idx * 2 + 1, emoji: e, flipped: false, matched: false });
    });
    return shuffle(deck);
  }

  function resetGame() {
    clearInterval(timerRef.current);
    setStartedAt(null);
    setTime(0);
    setMoves(0);
    setMatches(0);
    setFirst(null);
    setSecond(null);
    setDisabled(false);
    setCards(makeDeck());
  }

  function handleFlip(card) {
    if (disabled) return;
    if (!startedAt) setStartedAt(Date.now());
    if (card.flipped || card.matched) return;
    setCards((prev) =>
      prev.map((c) => (c.id === card.id ? { ...c, flipped: true } : c))
    );
    if (!first) {
      setFirst({ ...card, flipped: true });
    } else if (!second) {
      setSecond({ ...card, flipped: true });
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Memory Match</h1>
        <p className="subtitle">Match all pairs — test your memory 🎮</p>
      </header>

      <section className="controls">
        <div>Moves: <strong>{moves}</strong></div>
        <div>Time: <strong>{time}s</strong></div>
        <div>Matches: <strong>{matches}/{EMOJIS.length}</strong></div>
        <div>Best: <strong>{best ?? "—"}</strong></div>
        <div className="buttons">
          <button onClick={resetGame} className="btn primary">Reset</button>
          <button
            onClick={() => {
              localStorage.removeItem("memory-best-moves");
              setBest(null);
            }}
            className="btn"
          >
            Clear Best
          </button>
        </div>
      </section>

      <main>
        <div className="grid">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`card ${card.flipped || card.matched ? "flipped" : ""}`}
              onClick={() => handleFlip(card)}
            >
              <div className="inner">
                <div className="front">{card.emoji}</div>
                <div className="back">?</div>
              </div>
            </div>
          ))}
        </div>
      </main>

     
    </div>
  );
}
