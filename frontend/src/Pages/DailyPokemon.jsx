import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5001/api/pokemon";
const TOTAL_POKEMON = 1010;

function getPokemonDoDia() {
  const hoje = new Date();
  const semente =
    hoje.getFullYear() * 10000 +
    (hoje.getMonth() + 1) * 100 +
    hoje.getDate();
  return (semente % TOTAL_POKEMON) + 1;
}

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
  hp: "HP",
  attack: "ATK",
  defense: "DEF",
  "special-attack": "SpA",
  "special-defense": "SpD",
  speed: "SPE",
};

function statBarColor(value) {
  if (value >= 100) return "#16a34a";
  if (value >= 70) return "#65a30d";
  return "#f59e0b";
}

const DailyPokemon = () => {
  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/${getPokemonDoDia()}`)
      .then((r) => setPokemon(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-400 animate-pulse text-lg">Carregando...</p>
      </div>
    );
  }

  if (!pokemon) return null;

  const mainType = pokemon.type[0];
  const cores = TYPE_BG[mainType] || TYPE_BG.normal;

  return (
    <div className="max-w-3xl mx-auto">

      {/* Cabecalho */}
<div className="mb-8 flex flex-col gap-1">
  <p className="text-xs font-bold uppercase tracking-widest text-red-500">
    {new Date().toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })}
  </p>
  <h1 className="text-4xl font-black tracking-tight text-gray-800 leading-none">
    Pokemon do Dia
  </h1>
  <p className="text-gray-400 text-base mt-1">
    A cada amanhecer, um novo Pokemon e revelado. Volte amanha para descobrir o proximo.
  </p>
  <div className="mt-3 w-12 h-1 bg-red-500 rounded-full" />
</div>

      {/* Card grande */}
      <div
        className="rounded-3xl overflow-hidden border border-black/10 shadow-lg"
        style={{ background: cores.card }}
      >
        {/* Topo: imagem + info basica */}
        <div className="flex flex-col md:flex-row items-center gap-8 px-10 py-10">

          <img
            src={pokemon.image}
            alt={pokemon.name}
            className="w-56 h-56 object-contain drop-shadow-lg"
          />

          <div className="flex flex-col gap-4 flex-1">
            <div>
              <p className="text-sm font-bold text-gray-400">
                #{String(pokemon.id).padStart(3, "0")}
              </p>
              <h2 className="text-4xl font-black capitalize text-gray-800 mt-0.5">
                {pokemon.name}
              </h2>
            </div>

            {/* Tipos */}
            <div className="flex gap-2 flex-wrap">
              {pokemon.type.map((t) => {
                const c = TYPE_BG[t] || TYPE_BG.normal;
                return (
                  <span
                    key={t}
                    className="text-sm font-bold px-4 py-1.5 rounded-full capitalize"
                    style={{ background: c.badge, color: c.text }}
                  >
                    {t}
                  </span>
                );
              })}
            </div>

            {/* Descricao */}
            <p className="text-gray-500 text-sm italic leading-relaxed">
              {pokemon.description}
            </p>

            {/* Altura e Peso */}
            <div className="flex gap-4">
              <div className="bg-white/60 px-5 py-3 rounded-2xl text-center">
                <p className="text-xs text-gray-400">Altura</p>
                <p className="font-extrabold text-gray-700">{pokemon.height} m</p>
              </div>
              <div className="bg-white/60 px-5 py-3 rounded-2xl text-center">
                <p className="text-xs text-gray-400">Peso</p>
                <p className="font-extrabold text-gray-700">{pokemon.weight} kg</p>
              </div>
            </div>
          </div>
        </div>

        {/* Fundo branco: stats + habilidades */}
        <div className="bg-white px-10 py-8 flex flex-col md:flex-row gap-10">

          {/* Stats */}
          <div className="flex-1">
            <h3 className="font-extrabold text-gray-700 mb-4 text-sm uppercase tracking-widest">
              Stats
            </h3>
            <div className="flex flex-col gap-3">
              {pokemon.stats?.map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-10 text-right uppercase">
                    {STAT_NAMES[s.name] || s.name}
                  </span>
                  <span className="text-sm font-bold text-gray-700 w-8 text-right">
                    {s.value}
                  </span>
                  <div className="flex-1 bg-gray-100 h-2.5 rounded-full">
                    <div
                      className="h-2.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${(s.value / 255) * 100}%`,
                        background: statBarColor(s.value),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Habilidades */}
          <div className="md:w-48">
            <h3 className="font-extrabold text-gray-700 mb-4 text-sm uppercase tracking-widest">
              Habilidades
            </h3>
            <div className="flex flex-col gap-2">
              {pokemon.abilities.map((a) => (
                <span
                  key={a}
                  className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl text-sm capitalize font-semibold"
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyPokemon;