import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API_URL = "http://localhost:5001/api/pokemon";

const TYPE_BG = {
  fire:     { card: "#fff7ed", badge: "#f9731622", text: "#f97316" },
  water:    { card: "#eff6ff", badge: "#3b82f622", text: "#3b82f6" },
  grass:    { card: "#f0fdf4", badge: "#22c55e22", text: "#22c55e" },
  electric: { card: "#fefce8", badge: "#eab30822", text: "#ca8a04" },
  psychic:  { card: "#fdf2f8", badge: "#ec489922", text: "#ec4899" },
  ice:      { card: "#ecfeff", badge: "#06b6d422", text: "#06b6d4" },
  dragon:   { card: "#eef2ff", badge: "#6366f122", text: "#6366f1" },
  dark:     { card: "#f9fafb", badge: "#37415122", text: "#374151" },
  fairy:    { card: "#fdf4ff", badge: "#d946ef22", text: "#d946ef" },
  fighting: { card: "#fff1f2", badge: "#ef444422", text: "#ef4444" },
  poison:   { card: "#faf5ff", badge: "#a855f722", text: "#a855f7" },
  ground:   { card: "#fffbeb", badge: "#d9770622", text: "#d97706" },
  rock:     { card: "#fafaf9", badge: "#78716c22", text: "#78716c" },
  ghost:    { card: "#f5f3ff", badge: "#7c3aed22", text: "#7c3aed" },
  steel:    { card: "#f8fafc", badge: "#64748b22", text: "#64748b" },
  bug:      { card: "#f7fee7", badge: "#84cc1622", text: "#65a30d" },
  normal:   { card: "#f9fafb", badge: "#9ca3af22", text: "#6b7280" },
  flying:   { card: "#f0f9ff", badge: "#38bdf822", text: "#0ea5e9" },
};

const STAT_NAMES = {
  hp: "HP", attack: "ATK", defense: "DEF",
  "special-attack": "SpA", "special-defense": "SpD", speed: "SPE",
};

const getStat = (stats, name) => stats?.find((s) => s.name === name)?.value ?? 0;

function statBarColor(value) {
  if (value >= 100) return "#16a34a";
  if (value >= 70) return "#65a30d";
  return "#f59e0b";
}

function simularBatalha(a, b) {
  const log = [];
  let hpA = getStat(a.stats, "hp");
  let hpB = getStat(b.stats, "hp");
  const atkA = getStat(a.stats, "attack");
  const defA = getStat(a.stats, "defense");
  const spAA = getStat(a.stats, "special-attack");
  const spDA = getStat(a.stats, "special-defense");
  const spdA = getStat(a.stats, "speed");
  const atkB = getStat(b.stats, "attack");
  const defB = getStat(b.stats, "defense");
  const spAB = getStat(b.stats, "special-attack");
  const spDB = getStat(b.stats, "special-defense");
  const spdB = getStat(b.stats, "speed");

  let vezA = spdA >= spdB;
  let numTurno = 1;

  const calcDano = (atk, spAtk, def, spDef) => {
    const fis = Math.max(1, Math.floor((atk / def) * 10 + Math.random() * 5));
    const esp = Math.max(1, Math.floor((spAtk / spDef) * 10 + Math.random() * 5));
    return Math.floor((fis + esp) / 2);
  };

  while (hpA > 0 && hpB > 0 && numTurno <= 60) {
    if (vezA) {
      const dano = calcDano(atkA, spAA, defB, spDB);
      hpB = Math.max(0, hpB - dano);
      log.push({ turno: numTurno, atacante: a.name, defensor: b.name, dano, hpA, hpB, lado: "A" });
    } else {
      const dano = calcDano(atkB, spAB, defA, spDA);
      hpA = Math.max(0, hpA - dano);
      log.push({ turno: numTurno, atacante: b.name, defensor: a.name, dano, hpA, hpB, lado: "B" });
      numTurno++;
    }
    vezA = !vezA;
  }

  const vencedor = hpA > 0 ? a : hpB > 0 ? b : null;
  return { log, vencedor };
}

// ── POKÉBOLA SVG ─────────────────────────────────────────────────────
const Pokebola = ({ color, size = 96 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill={color} />
    <path d="M2 50 Q2 2 50 2 Q98 2 98 50 Z" fill="rgba(255,255,255,0.15)" />
    <rect x="2" y="46" width="96" height="8" fill="rgba(0,0,0,0.3)" />
    <circle cx="50" cy="50" r="14" fill="white" />
    <circle cx="50" cy="50" r="14" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="2" />
    <circle cx="50" cy="50" r="7" fill={color} />
    <circle cx="45" cy="45" r="3" fill="white" opacity="0.5" />
  </svg>
);

// ── HP BAR ───────────────────────────────────────────────────────────
const BarraHP = ({ hpAtual, hpMax, height = "h-3" }) => {
  const pct = Math.max(0, Math.min(100, (hpAtual / hpMax) * 100));
  const cor = pct > 50 ? "#16a34a" : pct > 25 ? "#f59e0b" : "#ef4444";
  return (
    <div className={`w-full bg-black/10 rounded-full ${height}`}>
      <div
        className={`${height} rounded-full`}
        style={{ width: `${pct}%`, background: cor, transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)" }}
      />
    </div>
  );
};

// ── SLOT VAZIO ───────────────────────────────────────────────────────
const SlotVazio = ({ lado, onBuscar, loading }) => {
  const [input, setInput] = useState("");
  const handleBuscar = () => {
    if (input.trim()) { onBuscar(input.trim().toLowerCase()); setInput(""); }
  };
  const isA = lado === "A";
  const color = isA ? "#ef4444" : "#3b82f6";
  const accent = isA
    ? { bg: "bg-red-50", ring: "border-red-200 focus:border-red-500", btn: "bg-red-600 hover:bg-red-700", label: "text-red-500" }
    : { bg: "bg-blue-50", ring: "border-blue-200 focus:border-blue-500", btn: "bg-blue-600 hover:bg-blue-700", label: "text-blue-500" };

  return (
    <div className="flex-1 rounded-3xl border-2 border-gray-200 bg-white flex flex-col items-center justify-center gap-5 p-7 min-h-0">
      <div className={`w-28 h-28 rounded-full ${accent.bg} flex items-center justify-center`} style={{ opacity: 0.7 }}>
        <Pokebola color={color} size={76} />
      </div>
      <div className="text-center">
        <p className={`text-sm font-black uppercase tracking-widest mb-1 ${accent.label}`}>
          {isA ? "Lutador 1" : "Lutador 2"}
        </p>
        <p className="text-gray-400 text-sm">Escolha um Pokémon para batalhar</p>
      </div>
      <div className="flex gap-2 w-full max-w-xs">
        <input
          type="text"
          placeholder="Nome ou número..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleBuscar()}
          className={`flex-1 border-2 rounded-xl px-3 py-2.5 text-sm focus:outline-none transition ${accent.ring}`}
        />
        <button
          onClick={handleBuscar}
          disabled={loading}
          className={`text-white font-bold px-5 rounded-xl transition disabled:opacity-50 text-sm ${accent.btn}`}
        >
          {loading ? "..." : "OK"}
        </button>
      </div>
    </div>
  );
};

// ── SLOT POKÉMON (seleção) ────────────────────────────────────────────
const SlotPokemon = ({ pokemon, onTrocar, lado }) => {
  const cores = TYPE_BG[pokemon.type[0]] || TYPE_BG.normal;
  const isA = lado === "A";
  return (
    <div
      className="flex-1 rounded-3xl border border-black/10 overflow-hidden min-h-0"
      style={{ background: cores.card }}
    >
      <div className="flex flex-col items-center gap-3 p-6 h-full">
        <div className={`w-8 h-1 rounded-full ${isA ? "bg-red-500" : "bg-blue-500"}`} />
        <p className={`text-xs font-black uppercase tracking-widest ${isA ? "text-red-500" : "text-blue-500"}`}>
          {isA ? "Lutador 1" : "Lutador 2"}
        </p>
        <img src={pokemon.image} alt={pokemon.name} className="w-40 h-40 object-contain drop-shadow-xl" />
        <div className="text-center">
          <p className="text-xs text-gray-400">#{String(pokemon.id).padStart(3, "0")}</p>
          <p className="text-2xl font-black text-gray-800 capitalize">{pokemon.name}</p>
        </div>
        <div className="flex gap-2 flex-wrap justify-center">
          {pokemon.type.map((t) => {
            const c = TYPE_BG[t] || TYPE_BG.normal;
            return (
              <span key={t} className="text-xs font-bold px-3 py-1.5 rounded-full capitalize"
                style={{ background: c.badge, color: c.text }}>{t}</span>
            );
          })}
        </div>
        <div className="w-full bg-white/70 rounded-2xl p-3 flex flex-col gap-1.5">
          {pokemon.stats.map((s) => (
            <div key={s.name} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-9 text-right uppercase font-bold">{STAT_NAMES[s.name] || s.name}</span>
              <span className="text-xs font-black text-gray-700 w-7 text-right">{s.value}</span>
              <div className="flex-1 bg-gray-200 h-1.5 rounded-full">
                <div className="h-1.5 rounded-full" style={{ width: `${(s.value / 255) * 100}%`, background: statBarColor(s.value) }} />
              </div>
            </div>
          ))}
        </div>
        <button onClick={onTrocar} className={`text-xs hover:opacity-100 opacity-40 transition underline mt-auto ${isA ? "text-red-600" : "text-blue-600"}`}>
          Trocar Pokémon
        </button>
      </div>
    </div>
  );
};

// ── POKEMON CARD DE BATALHA ───────────────────────────────────────────
const BattleCard = ({ pokemon, hpAtual, hpMax, lado, destaque, shake }) => {
  const cores = TYPE_BG[pokemon.type[0]] || TYPE_BG.normal;
  const isA = lado === "A";
  const pct = Math.max(0, Math.min(100, (hpAtual / hpMax) * 100));

  return (
    <div
      className="rounded-3xl border-2 overflow-hidden flex flex-col h-full transition-all duration-300"
      style={{
        background: cores.card,
        borderColor: destaque ? (isA ? "#ef4444" : "#3b82f6") : "rgba(0,0,0,0.08)",
        boxShadow: destaque ? `0 0 0 4px ${isA ? "#fecaca66" : "#bfdbfe66"}` : "none",
        animation: shake ? "shake 0.35s ease" : "none",
      }}
    >
      <div className="flex flex-col items-center gap-4 p-5 h-full">
        <p className={`text-xs font-black uppercase tracking-widest ${isA ? "text-red-500" : "text-blue-500"}`}>
          {isA ? "Lutador 1" : "Lutador 2"}
        </p>
        <div className="flex-1 flex items-center justify-center min-h-0">
          <img
            src={pokemon.image}
            alt={pokemon.name}
            className="object-contain"
            style={{
              maxWidth: "190px",
              maxHeight: "190px",
              width: "100%",
              filter: destaque ? `drop-shadow(0 0 14px ${isA ? "#ef4444" : "#3b82f6"})` : "drop-shadow(0 4px 8px rgba(0,0,0,0.12))",
              transition: "filter 0.3s ease",
            }}
          />
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">#{String(pokemon.id).padStart(3, "0")}</p>
          <p className="text-lg font-black text-gray-800 capitalize">{pokemon.name}</p>
          <div className="flex gap-1 mt-1 flex-wrap justify-center">
            {pokemon.type.map((t) => {
              const c = TYPE_BG[t] || TYPE_BG.normal;
              return (
                <span key={t} className="text-xs font-bold px-2.5 py-0.5 rounded-full capitalize"
                  style={{ background: c.badge, color: c.text }}>{t}</span>
              );
            })}
          </div>
        </div>
        <div className="w-full flex flex-col gap-1.5">
          <div className="flex justify-between items-baseline">
            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">HP</span>
            <span className="text-sm font-black text-gray-700">
              {hpAtual}<span className="text-xs text-gray-400 font-normal"> / {hpMax}</span>
            </span>
          </div>
          <BarraHP hpAtual={hpAtual} hpMax={hpMax} height="h-3" />
          <p className="text-right text-xs text-gray-400">{Math.round(pct)}%</p>
        </div>
      </div>
    </div>
  );
};

// ── LOG ENTRY ─────────────────────────────────────────────────────────
const LogEntry = ({ entry, index }) => {
  const isA = entry.lado === "A";
  return (
    <div
      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs ${isA ? "bg-red-50 text-red-800" : "bg-blue-50 text-blue-800"}`}
      style={{ animation: `fadeInUp 0.25s ease ${index * 0.03}s both` }}
    >
      <span className={`font-black text-center opacity-40 w-5 ${isA ? "text-red-600" : "text-blue-600"}`}>{entry.turno}</span>
      <span className="flex-1 capitalize">
        <span className="font-bold">{entry.atacante}</span>{" causou "}
        <span className="font-bold">{entry.dano} dano</span>{" em "}
        <span className="font-bold">{entry.defensor}</span>
      </span>
      <span className={`font-black px-2 py-0.5 rounded-lg ${isA ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
        {entry.lado === "A" ? entry.hpB : entry.hpA} HP
      </span>
    </div>
  );
};

// ── ARENA PRINCIPAL ───────────────────────────────────────────────────
const Arena = () => {
  const [pokemonA, setPokemonA] = useState(null);
  const [pokemonB, setPokemonB] = useState(null);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [erroA, setErroA] = useState("");
  const [erroB, setErroB] = useState("");
  const [resultado, setResultado] = useState(null);
  const [turnoVisivel, setTurnoVisivel] = useState(0);
  const [batalhaIniciada, setBatalhaIniciada] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [shakeA, setShakeA] = useState(false);
  const [shakeB, setShakeB] = useState(false);
  const [danoPopup, setDanoPopup] = useState(null);
  const logRef = useRef(null);
  const autoRef = useRef(null);

  const buscarPokemon = async (query, lado) => {
    lado === "A" ? setLoadingA(true) : setLoadingB(true);
    lado === "A" ? setErroA("") : setErroB("");
    try {
      const r = await axios.get(`${API_URL}/${query}`);
      lado === "A" ? setPokemonA(r.data) : setPokemonB(r.data);
    } catch {
      lado === "A" ? setErroA("Pokémon não encontrado.") : setErroB("Pokémon não encontrado.");
    } finally {
      lado === "A" ? setLoadingA(false) : setLoadingB(false);
    }
  };

  const iniciarBatalha = () => {
    if (!pokemonA || !pokemonB) return;
    const res = simularBatalha(pokemonA, pokemonB);
    setResultado(res);
    setTurnoVisivel(0);
    setBatalhaIniciada(true);
    setAutoPlay(false);
  };

  const triggerAtaque = (entry) => {
    if (!entry) return;
    if (entry.lado === "A") { setShakeB(true); setTimeout(() => setShakeB(false), 400); }
    else { setShakeA(true); setTimeout(() => setShakeA(false), 400); }
    setDanoPopup({ dano: entry.dano, lado: entry.lado, key: Date.now() });
    setTimeout(() => setDanoPopup(null), 900);
  };

  const avancarTurno = () => {
    if (!resultado) return;
    const next = turnoVisivel;
    if (next >= resultado.log.length) return;
    triggerAtaque(resultado.log[next]);
    setTurnoVisivel((prev) => prev + 1);
  };

  useEffect(() => {
    if (autoPlay && resultado && turnoVisivel < resultado.log.length) {
      autoRef.current = setTimeout(avancarTurno, 900);
    } else if (autoPlay && resultado && turnoVisivel >= resultado.log.length) {
      setAutoPlay(false);
    }
    return () => clearTimeout(autoRef.current);
  }, [autoPlay, turnoVisivel, resultado]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = 0;
  }, [turnoVisivel]);

  const resetar = () => {
    setResultado(null);
    setBatalhaIniciada(false);
    setTurnoVisivel(0);
    setAutoPlay(false);
    setPokemonA(null);
    setPokemonB(null);
  };

  const hpMaxA = getStat(pokemonA?.stats ?? [], "hp");
  const hpMaxB = getStat(pokemonB?.stats ?? [], "hp");
  const hpAtualA = turnoVisivel === 0 ? hpMaxA : resultado.log[turnoVisivel - 1].hpA;
  const hpAtualB = turnoVisivel === 0 ? hpMaxB : resultado.log[turnoVisivel - 1].hpB;

  const batalhaTerminou = resultado && turnoVisivel >= resultado.log.length;
  const entradaAtual = resultado?.log[turnoVisivel - 1];
  const destaqueA = !!entradaAtual && entradaAtual.lado === "A";
  const destaqueB = !!entradaAtual && entradaAtual.lado === "B";
  const logPassado = resultado ? resultado.log.slice(0, turnoVisivel).reverse() : [];

  // ── TELA DE SELEÇÃO — original, sem alterações ────────────────────
  if (!batalhaIniciada) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-8 pt-6 pb-4 flex-shrink-0">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500">Que o melhor vença</p>
          <h1 className="text-4xl font-black tracking-tight text-gray-800 leading-none mt-0.5">Arena de Batalha</h1>
          <p className="text-gray-400 text-base mt-1">Escolha dois Pokémon e simule um combate baseado nos stats reais</p>
          <div className="mt-3 w-12 h-1 bg-red-500 rounded-full" />
        </div>
        <div className="flex-1 px-8 pb-6 flex flex-col gap-4 min-h-0">
          <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
            {pokemonA
              ? <SlotPokemon pokemon={pokemonA} lado="A" onTrocar={() => { setPokemonA(null); setResultado(null); }} />
              : <SlotVazio lado="A" onBuscar={(q) => buscarPokemon(q, "A")} loading={loadingA} />}
            <div className="flex items-center justify-center px-4 flex-shrink-0">
              <span className="text-5xl font-black text-gray-200">VS</span>
            </div>
            {pokemonB
              ? <SlotPokemon pokemon={pokemonB} lado="B" onTrocar={() => { setPokemonB(null); setResultado(null); }} />
              : <SlotVazio lado="B" onBuscar={(q) => buscarPokemon(q, "B")} loading={loadingB} />}
          </div>
          {(erroA || erroB) && (
            <div className="flex justify-between text-sm text-red-500 px-1 flex-shrink-0">
              <span>{erroA}</span><span>{erroB}</span>
            </div>
          )}
          {pokemonA && pokemonB && (
            <div className="flex justify-center flex-shrink-0">
              <button
                onClick={iniciarBatalha}
                className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black mt-9 text-2xl px-20 py-5 rounded-2xl shadow-lg transition"
              >
                 Batalhar!
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── TELA DE BATALHA ──────────────────────────────────────────────
  // position: fixed faz a tela de batalha cobrir 100% do viewport
  // independente do pai — sem scroll, sem espaço em branco
  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%     { transform: translateX(-8px); }
          40%     { transform: translateX(8px); }
          60%     { transform: translateX(-5px); }
          80%     { transform: translateX(5px); }
        }
        @keyframes dano-pop {
          0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
          30%  { opacity: 1; transform: translate(-50%, calc(-50% - 24px)) scale(1.2); }
          70%  { opacity: 1; transform: translate(-50%, calc(-50% - 40px)) scale(1); }
          100% { opacity: 0; transform: translate(-50%, calc(-50% - 60px)) scale(0.8); }
        }
        @keyframes winner-in {
          from { opacity: 0; transform: scale(0.85) translateY(16px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      <div style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: "#f9fafb",
        zIndex: 10,
      }}>

        {/* ── TOP BAR ────────────────────────────────────────────────── */}
        <div
          className="flex-shrink-0 flex items-center justify-between px-6 py-4"
          style={{
            background: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
            boxShadow: "0 3px 16px rgba(239,68,68,0.35)",
          }}
        >
          <div className="flex items-center gap-3">
            <div style={{ opacity: 0.5, lineHeight: 0 }}>
              <Pokebola color="white" size={30} />
            </div>
            <div>
              <p className="text-white font-black text-xl leading-tight tracking-tight">Arena de Batalha</p>
              <p className="text-red-100 text-sm font-semibold mt-0.5">
                {batalhaTerminou
                  ? ` Batalha encerrada • ${resultado.log.length} ataques`
                  : turnoVisivel === 0
                    ? " Pronto para começar"
                    : ` Ataque ${turnoVisivel} / ${resultado.log.length}`}
              </p>
            </div>
          </div>
          <button
            onClick={resetar}
            className="text-white font-bold text-sm px-4 py-2 rounded-xl transition hover:opacity-80"
            style={{ background: "rgba(255,255,255,0.18)" }}
          >
            ← Nova Batalha
          </button>
        </div>

        {/* ── CONTEÚDO PRINCIPAL ─────────────────────────────────────── */}
        <div className="flex-1 flex min-h-0 overflow-hidden">

          {/* COLUNA ESQUERDA — Pokémon A */}
          <div className="flex-shrink-0 p-4 relative" style={{ width: "280px" }}>
            <div className="h-full relative">
              <BattleCard
                pokemon={pokemonA}
                hpAtual={hpAtualA}
                hpMax={hpMaxA}
                lado="A"
                destaque={destaqueA}
                shake={shakeA}
              />
              {danoPopup && danoPopup.lado === "B" && (
                <div
                  key={danoPopup.key}
                  className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 font-black text-4xl pointer-events-none select-none"
                  style={{ color: "#ef4444", animation: "dano-pop 0.9s ease forwards", textShadow: "0 2px 10px rgba(0,0,0,0.2)" }}
                >
                  -{danoPopup.dano}
                </div>
              )}
            </div>
          </div>

          {/* CENTRO */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "16px", gap: "12px", minWidth: 0, minHeight: 0, overflow: "hidden" }}>

            {/* Painel de ação — ocupa todo espaço disponível */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "16px",
                background: "#ffffff",
                border: "1px solid #e5e7eb",
                overflow: "hidden",
              }}
            >
              {turnoVisivel === 0 ? (
                <div className="text-center flex flex-col items-center gap-3 px-8">
                  <p className="text-gray-800 text-xl font-black">A batalha está prestes a começar!</p>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {getStat(pokemonA.stats, "speed") >= getStat(pokemonB.stats, "speed")
                      ? `${pokemonA.name} ataca primeiro por ter maior Speed`
                      : `${pokemonB.name} ataca primeiro por ter maior Speed`}
                  </p>
                </div>
              ) : batalhaTerminou ? (
                <div
                  className="flex flex-col items-center gap-4 text-center px-8"
                  style={{ animation: "winner-in 0.5s cubic-bezier(0.34,1.56,0.64,1) both" }}
                >
                  <p className="text-xb font-black uppercase tracking-widest text-yellow-500"> Vencedor</p>
                  {resultado.vencedor ? (
                    <>
                      <img
                        src={resultado.vencedor.image}
                        alt={resultado.vencedor.name}
                        style={{ width: "130px", height: "130px", objectFit: "contain", filter: "drop-shadow(0 0 20px gold)" }}
                      />
                      <p className="text-3xl font-black capitalize" style={{ color: "#b45309" }}>
                        {resultado.vencedor.name}!
                      </p>
                      <p className="text-gray-400 text-sm">Encerrado em {resultado.log.length} ataques</p>
                    </>
                  ) : (
                    <p className="text-3xl font-black text-gray-500">Empate!</p>
                  )}
                </div>
              ) : entradaAtual ? (
                <div
                  key={turnoVisivel}
                  className="flex flex-col items-center gap-3 text-center px-8"
                  style={{ animation: "fadeInUp 0.22s ease both" }}
                >
                  <p className={`text-xs font-black uppercase tracking-widest ${entradaAtual.lado === "A" ? "text-red-400" : "text-blue-400"}`}>
                    Turno {entradaAtual.turno}
                  </p>
                  <img
                    src={entradaAtual.lado === "A" ? pokemonA.image : pokemonB.image}
                    alt={entradaAtual.atacante}
                    style={{
                      width: "96px", height: "96px", objectFit: "contain",
                      filter: `drop-shadow(0 0 14px ${entradaAtual.lado === "A" ? "#ef4444" : "#3b82f6"})`,
                    }}
                  />
                  <p className="text-lg font-black text-gray-800">
                    <span className="capitalize">{entradaAtual.atacante}</span>
                    <span className="text-gray-400 font-normal"> atacou </span>
                    <span className="capitalize">{entradaAtual.defensor}</span>!
                  </p>
                  <p style={{
                    fontSize: "52px", lineHeight: 1, fontWeight: 900,
                    color: entradaAtual.lado === "A" ? "#ef4444" : "#3b82f6",
                    textShadow: `0 0 24px ${entradaAtual.lado === "A" ? "#ef444444" : "#3b82f644"}`,
                  }}>
                    -{entradaAtual.dano}
                  </p>
                  <p className="text-gray-400 text-sm">
                    <span className="capitalize">{entradaAtual.defensor}</span> ficou com{" "}
                    <span className="text-gray-800 font-black">
                      {entradaAtual.lado === "A" ? entradaAtual.hpB : entradaAtual.hpA} HP
                    </span>
                  </p>
                </div>
              ) : null}
            </div>

            {/* Histórico — altura fixa, não desloca botão */}
            <div
              className="flex-shrink-0 rounded-2xl overflow-hidden"
              style={{ height: "152px", background: "#f3f4f6", border: "1px solid #e5e7eb" }}
            >
              {logPassado.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <p className="text-xs text-gray-300 uppercase tracking-widest font-bold">Histórico</p>
                </div>
              ) : (
                <>
                  <div className="px-4 py-2 flex items-center justify-between flex-shrink-0" style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400">Histórico</p>
                    <p className="text-xs text-gray-300">{logPassado.length} ataques</p>
                  </div>
                  <div ref={logRef} className="p-2 flex flex-col gap-1 overflow-y-auto" style={{ height: "119px" }}>
                    {logPassado.map((entry, i) => (
                      <LogEntry key={i} entry={entry} index={i} />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-2 flex-shrink-0">
              {!batalhaTerminou ? (
                <button
                  onClick={avancarTurno}
                  disabled={autoPlay}
                  className="flex-1 text-white font-bold text-sm py-2.5 rounded-xl transition active:scale-95 disabled:opacity-40"
                  style={{ background: "linear-gradient(135deg, #ef4444, #b91c1c)" }}
                >
                  {turnoVisivel === 0 ? " Iniciar Batalha" : "Próximo Ataque →"}
                </button>
              ) : (
                <button
                  onClick={resetar}
                  className="flex-1 text-white font-bold text-sm py-2.5 rounded-xl transition active:scale-95"
                  style={{ background: "linear-gradient(135deg, #ef4444, #b91c1c)" }}
                >
                   Nova Batalha
                </button>
              )}
            </div>
          </div>

          {/* COLUNA DIREITA — Pokémon B */}
          <div className="flex-shrink-0 p-4 relative" style={{ width: "280px" }}>
            <div className="h-full relative">
              <BattleCard
                pokemon={pokemonB}
                hpAtual={hpAtualB}
                hpMax={hpMaxB}
                lado="B"
                destaque={destaqueB}
                shake={shakeB}
              />
              {danoPopup && danoPopup.lado === "A" && (
                <div
                  key={danoPopup.key}
                  className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 font-black text-4xl pointer-events-none select-none"
                  style={{ color: "#3b82f6", animation: "dano-pop 0.9s ease forwards", textShadow: "0 2px 10px rgba(0,0,0,0.2)" }}
                >
                  -{danoPopup.dano}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Arena;