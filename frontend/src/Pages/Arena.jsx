import { useState } from "react";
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

const getStat = (stats, name) => stats.find((s) => s.name === name)?.value ?? 0;

function statBarColor(value) {
  if (value >= 100) return "#16a34a";
  if (value >= 70) return "#65a30d";
  return "#f59e0b";
}

// Cada entrada do log guarda o HP dos dois após o ataque
function simularBatalha(a, b) {
  const log = [];
  let hpA = getStat(a.stats, "hp");
  let hpB = getStat(b.stats, "hp");
  const atkA  = getStat(a.stats, "attack");
  const defA  = getStat(a.stats, "defense");
  const spAA  = getStat(a.stats, "special-attack");
  const spDA  = getStat(a.stats, "special-defense");
  const spdA  = getStat(a.stats, "speed");
  const atkB  = getStat(b.stats, "attack");
  const defB  = getStat(b.stats, "defense");
  const spAB  = getStat(b.stats, "special-attack");
  const spDB  = getStat(b.stats, "special-defense");
  const spdB  = getStat(b.stats, "speed");

  // quem ataca primeiro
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
      numTurno++; // turno completo = A atacou + B atacou
    }
    vezA = !vezA;
  }

  const vencedor = hpA > 0 ? a : hpB > 0 ? b : null;
  return { log, vencedor };
}

// ── HP BAR ──────────────────────────────────────────────────────────
const BarraHP = ({ hpAtual, hpMax }) => {
  const pct = Math.max(0, Math.min(100, (hpAtual / hpMax) * 100));
  const cor = pct > 50 ? "#16a34a" : pct > 25 ? "#f59e0b" : "#ef4444";
  return (
    <div className="w-full bg-gray-200 rounded-full h-3">
      <div className="h-3 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: cor }} />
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

  return (
    <div
      className="flex-1 rounded-3xl border-2 border-dashed border-gray-200 bg-white
                 flex flex-col items-center justify-center gap-7 p-10"
      style={{ minHeight: "380px" }}
    >
      <div className={`w-36 h-36 rounded-full flex items-center justify-center ${isA ? "bg-red-50" : "bg-blue-50"}`}>
        <svg viewBox="0 0 100 100" className="w-24 h-24 opacity-15">
          <circle cx="50" cy="35" r="22" fill={isA ? "#FF2C2C" : "#3b82f6"} />
          <ellipse cx="50" cy="80" rx="28" ry="18" fill={isA ? "#FF2C2C" : "#3b82f6"} />
        </svg>
      </div>
      <div className="text-center">
        <p className={`text-sm font-black uppercase tracking-widest mb-1.5 ${isA ? "text-orange-400" : "text-blue-400"}`}>
          {isA ? "Lutador 1" : "Lutador 2"}
        </p>
        <p className="text-gray-400">Escolha um Pokémon para batalhar</p>
      </div>
      <div className="flex gap-2 w-full max-w-xs">
        <input
          type="text"
          placeholder="Nome ou número..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleBuscar()}
          className={`flex-1 border-2 rounded-xl px-4 py-3 text-sm focus:outline-none transition ${
            isA ? "border-orange-200 focus:border-orange-400" : "border-blue-200 focus:border-blue-400"
          }`}
        />
        <button
          onClick={handleBuscar}
          disabled={loading}
          className={`text-white font-bold px-5 rounded-xl transition disabled:opacity-50 ${
            isA ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-500 hover:bg-blue-600"
          }`}
        >
          {loading ? "..." : "OK"}
        </button>
      </div>
    </div>
  );
};

// ── SLOT POKÉMON (seleção) ───────────────────────────────────────────
const SlotPokemon = ({ pokemon, onTrocar }) => {
  const cores = TYPE_BG[pokemon.type[0]] || TYPE_BG.normal;
  return (
    <div
      className="flex-1 rounded-3xl border border-black/10 overflow-hidden"
      style={{ background: cores.card, minHeight: "380px" }}
    >
      <div className="flex flex-col items-center gap-4 p-8 h-full">
        <img src={pokemon.image} alt={pokemon.name} className="w-52 h-52 object-contain drop-shadow-lg" />
        <div className="text-center">
          <p className="text-xs text-gray-400">#{String(pokemon.id).padStart(3, "0")}</p>
          <p className="text-2xl font-black text-gray-800 capitalize">{pokemon.name}</p>
        </div>
        <div className="flex gap-2 flex-wrap justify-center">
          {pokemon.type.map((t) => {
            const c = TYPE_BG[t] || TYPE_BG.normal;
            return (
              <span key={t} className="text-xs font-bold px-3 py-1 rounded-full capitalize"
                style={{ background: c.badge, color: c.text }}>{t}</span>
            );
          })}
        </div>
        <div className="w-full bg-white/70 rounded-2xl p-4 flex flex-col gap-2">
          {pokemon.stats.map((s) => (
            <div key={s.name} className="flex items-center gap-2">
              <span className="text-xs text-gray-400 w-9 text-right uppercase font-bold">{STAT_NAMES[s.name] || s.name}</span>
              <span className="text-xs font-black text-gray-700 w-7 text-right">{s.value}</span>
              <div className="flex-1 bg-gray-200 h-1.5 rounded-full">
                <div className="h-1.5 rounded-full" style={{ width: `${(s.value / 255) * 100}%`, background: statBarColor(s.value) }} />
              </div>
            </div>
          ))}
        </div>
        <button onClick={onTrocar} className="text-xs text-gray-400 hover:text-red-500 transition underline mt-auto">
          Trocar Pokémon
        </button>
      </div>
    </div>
  );
};

// ── CARD DE BATALHA (horizontal, tela inteira) ───────────────────────
const SlotBatalha = ({ pokemon, hpAtual, hpMax, destaque }) => {
  const cores = TYPE_BG[pokemon.type[0]] || TYPE_BG.normal;
  return (
    <div
      className="rounded-2xl border-2 overflow-hidden transition-all duration-300"
      style={{
        background: cores.card,
        borderColor: destaque ? "#facc15" : "rgba(0,0,0,0.08)",
        boxShadow: destaque ? "0 0 0 4px #fef08a44" : "none",
      }}
    >
      <div className="flex flex-col items-center gap-3 px-5 py-5">
        <img src={pokemon.image} alt={pokemon.name} className="w-24 h-24 object-contain drop-shadow-sm" />
        <div className="w-full text-center">
          <p className="text-xs text-gray-400">#{String(pokemon.id).padStart(3, "0")}</p>
          <p className="text-lg font-black text-gray-800 capitalize leading-tight">{pokemon.name}</p>
          <div className="flex gap-1 mt-1 flex-wrap justify-center">
            {pokemon.type.map((t) => {
              const c = TYPE_BG[t] || TYPE_BG.normal;
              return (
                <span key={t} className="text-xs font-bold px-2 py-0.5 rounded-full capitalize"
                  style={{ background: c.badge, color: c.text }}>{t}</span>
              );
            })}
          </div>
        </div>
        <div className="w-full flex flex-col gap-1">
          <div className="flex justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase">HP</span>
            <span className="text-xs font-bold text-gray-600">{hpAtual} / {hpMax}</span>
          </div>
          <BarraHP hpAtual={hpAtual} hpMax={hpMax} />
        </div>
      </div>
    </div>
  );
};

// ── ARENA PRINCIPAL ──────────────────────────────────────────────────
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
  };

  const avancarTurno = () => {
    if (!resultado) return;
    setTurnoVisivel((prev) => Math.min(prev + 1, resultado.log.length));
  };

  const resetar = () => {
    setResultado(null);
    setBatalhaIniciada(false);
    setTurnoVisivel(0);
    setPokemonA(null);
    setPokemonB(null);
  };

  const hpMaxA = getStat(pokemonA?.stats ?? [], "hp");
  const hpMaxB = getStat(pokemonB?.stats ?? [], "hp");

  // HP atual = valor registrado no log após o último ataque visível
  // Antes de qualquer ataque mostrar o HP inicial
  const hpAtualA = turnoVisivel === 0
    ? hpMaxA
    : resultado.log[turnoVisivel - 1].hpA;

  const hpAtualB = turnoVisivel === 0
    ? hpMaxB
    : resultado.log[turnoVisivel - 1].hpB;

  const batalhaTerminou = resultado && turnoVisivel >= resultado.log.length;
  const entradaAtual = resultado?.log[turnoVisivel - 1];
  const destaqueA = !!entradaAtual && entradaAtual.lado === "A";
  const destaqueB = !!entradaAtual && entradaAtual.lado === "B";

  return (
    <div>
      {/* HEADER */}
      <div className="px-8 py-6">
        <p className="text-xs font-bold uppercase tracking-widest text-red-500">Que o melhor vença</p>
        <h1 className="text-4xl font-black tracking-tight text-gray-800 leading-none mt-0.5">Arena de Batalha</h1>
        <p className="text-gray-400 text-base mt-1">Escolha dois Pokémon e simule um combate baseado nos stats reais</p>
        <div className="mt-3 w-12 h-1 bg-red-500 rounded-full" />
      </div>

      <div className="px-8 pb-12 max-w-7xl mx-auto flex flex-col gap-6">

        {/* ═══ SELEÇÃO ═══ */}
        {!batalhaIniciada && (
          <>
            <div className="flex flex-col md:flex-row gap-4 items-stretch">
              {pokemonA
                ? <SlotPokemon pokemon={pokemonA} onTrocar={() => { setPokemonA(null); setResultado(null); }} />
                : <SlotVazio lado="A" onBuscar={(q) => buscarPokemon(q, "A")} loading={loadingA} />}

              <div className="flex items-center justify-center px-4 flex-shrink-0">
                <span className="text-5xl font-black text-gray-200">VS</span>
              </div>

              {pokemonB
                ? <SlotPokemon pokemon={pokemonB} onTrocar={() => { setPokemonB(null); setResultado(null); }} />
                : <SlotVazio lado="B" onBuscar={(q) => buscarPokemon(q, "B")} loading={loadingB} />}
            </div>

            {(erroA || erroB) && (
              <div className="flex justify-between text-sm text-red-500 px-1">
                <span>{erroA}</span><span>{erroB}</span>
              </div>
            )}

            {pokemonA && pokemonB && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={iniciarBatalha}
                  className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-2xl px-20 py-5 rounded-2xl shadow-lg transition"
                >
                  ⚔️ Batalhar!
                </button>
              </div>
            )}
          </>
        )}

        {/* ═══ BATALHA — horizontal ═══ */}
        {batalhaIniciada && resultado && (
          <div className="flex flex-col md:flex-row gap-5 items-start">

            {/* ESQUERDA — Pokémon lado a lado */}
            <div className="flex flex-row gap-3 md:flex-col md:w-80 flex-shrink-0 w-full">
              <SlotBatalha pokemon={pokemonA} hpAtual={hpAtualA} hpMax={hpMaxA} destaque={destaqueA} />
              <div className="flex items-center justify-center">
                <span className="text-xl font-black text-gray-200">VS</span>
              </div>
              <SlotBatalha pokemon={pokemonB} hpAtual={hpAtualB} hpMax={hpMaxB} destaque={destaqueB} />
            </div>

            {/* DIREITA — Log, histórico, botões */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">

              {/* Turno atual */}
              {turnoVisivel === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 flex flex-col items-center gap-3 text-center h-full justify-center">
                  <p className="text-gray-500">A batalha está prestes a começar...</p>
                  <p className="text-sm text-gray-300">
                    {getStat(pokemonA.stats, "speed") >= getStat(pokemonB.stats, "speed")
                      ? `${pokemonA.name} ataca primeiro por ter maior Speed`
                      : `${pokemonB.name} ataca primeiro por ter maior Speed`}
                  </p>
                </div>
              ) : entradaAtual && (
                <div className={`rounded-2xl border shadow-sm p-7 flex flex-col items-center gap-3 text-center ${
                  entradaAtual.lado === "A" ? "bg-orange-50 border-orange-100" : "bg-blue-50 border-blue-100"
                }`}>
                  <p className={`text-xs font-black uppercase tracking-widest ${
                    entradaAtual.lado === "A" ? "text-orange-400" : "text-blue-400"
                  }`}>Turno {entradaAtual.turno}</p>
                  <img
                    src={entradaAtual.lado === "A" ? pokemonA.image : pokemonB.image}
                    className="w-24 h-24 object-contain"
                  />
                  <p className={`text-xl font-black ${entradaAtual.lado === "A" ? "text-orange-900" : "text-blue-900"}`}>
                    <span className="capitalize">{entradaAtual.atacante}</span>{" atacou "}
                    <span className="capitalize">{entradaAtual.defensor}</span>!
                  </p>
                  <p className={`text-4xl font-black ${entradaAtual.lado === "A" ? "text-orange-500" : "text-blue-500"}`}>
                    -{entradaAtual.dano} HP
                  </p>
                  <p className={`text-sm ${entradaAtual.lado === "A" ? "text-orange-700" : "text-blue-700"}`}>
                    <span className="capitalize">{entradaAtual.defensor}</span> ficou com{" "}
                    <span className="font-black">
                      {entradaAtual.lado === "A" ? entradaAtual.hpB : entradaAtual.hpA} HP
                    </span>
                  </p>
                </div>
              )}

              {/* Histórico */}
              {turnoVisivel > 1 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-3 border-b border-gray-100">
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Histórico ({turnoVisivel - 1} ataques anteriores)
                    </p>
                  </div>
                  <div className="p-3 max-h-52 overflow-y-auto flex flex-col gap-1.5">
                    {resultado.log.slice(0, turnoVisivel - 1).reverse().map((entry, i) => (
                      <div key={i} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${
                        entry.lado === "A" ? "bg-orange-50 text-orange-800" : "bg-blue-50 text-blue-800"
                      }`}>
                        <span className="font-black w-4 text-center opacity-50">{entry.turno}</span>
                        <span className="flex-1 capitalize">
                          <span className="font-bold">{entry.atacante}</span> causou{" "}
                          <span className="font-bold">{entry.dano} dano</span> em{" "}
                          <span className="font-bold">{entry.defensor}</span>
                        </span>
                        <span className="opacity-60">
                          {entry.lado === "A" ? entry.hpB : entry.hpA} HP
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vencedor */}
              {batalhaTerminou && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col items-center gap-4 text-center">
                  {resultado.vencedor ? (
                    <>
                      <p className="text-xs font-black uppercase tracking-widest text-gray-400">Vencedor</p>
                      <img src={resultado.vencedor.image} alt={resultado.vencedor.name}
                        className="w-32 h-32 object-contain drop-shadow-md" />
                      <p className="text-3xl font-black text-gray-800 capitalize">{resultado.vencedor.name}!</p>
                      <p className="text-gray-400 text-sm">Batalha encerrada em {resultado.log.length} ataques</p>
                    </>
                  ) : (
                    <p className="text-2xl font-black text-gray-500">Empate!</p>
                  )}
                  <button onClick={resetar}
                    className="mt-2 bg-red-600 hover:bg-red-700 text-white font-bold px-12 py-3 rounded-xl transition text-base">
                    Nova Batalha
                  </button>
                </div>
              )}

              {/* Botão avançar */}
              {!batalhaTerminou && (
                <div className="flex justify-center">
                  <button onClick={avancarTurno}
                    className="bg-gray-800 hover:bg-gray-900 active:scale-95 text-white font-black text-lg px-14 py-4 rounded-2xl transition w-full">
                    {turnoVisivel === 0 ? "Iniciar Batalha" : "Próximo Ataque →"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Arena;