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
  if (value >= 70)  return "#65a30d";
  return "#f59e0b";
}

const PokemonCard = ({ pokemon, error, time, onAddTime, onRemoveTime }) => {
  if (error) {
    return (
      <div className="max-w-xl mx-auto mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl text-center">
        <p className="text-red-500 font-semibold text-sm">⚠️ {error}</p>
      </div>
    );
  }

  if (!pokemon) return null;

  const mainType = pokemon.type[0];
  const cores = TYPE_BG[mainType] || TYPE_BG.normal;

  const noTime = time?.some((p) => p.id === pokemon.id);
  const timeCheio = time?.length >= 6 && !noTime;

  return (
    <div
      className="flex max-w-xl mx-auto mt-6 rounded-2xl overflow-hidden border-2 border-black/10 shadow-md hover:shadow-lg transition-shadow duration-300"
      style={{ background: cores.card }}
    >
      {/* Esquerda — imagem e tipos */}
      <div
        className="flex flex-col items-center justify-center gap-3 px-5 py-5 shrink-0"
        style={{ background: cores.card, minWidth: "160px" }}
      >
        <span className="text-xs font-bold text-gray-400 tracking-widest">
          #{String(pokemon.id).padStart(3, "0")}
        </span>
        <img
          src={pokemon.image}
          alt={pokemon.name}
          className="w-32 h-32 object-contain drop-shadow-lg"
        />
        <div className="flex gap-2 flex-wrap justify-center">
          {pokemon.type.map((t) => {
            const c = TYPE_BG[t] || TYPE_BG.normal;
            return (
              <span
                key={t}
                className="text-xs font-bold px-3 py-1 rounded-full capitalize"
                style={{ background: c.badge, color: c.text }}
              >
                {t}
              </span>
            );
          })}
        </div>
      </div>

      {/* Direita — info */}
      <div className="flex-1 bg-white px-5 py-5 flex flex-col gap-3">
        {/* Nome */}
        <h2 className="text-2xl font-black capitalize text-gray-900 leading-none">
          {pokemon.name}
        </h2>

        {/* Descrição */}
        <p className="text-xs text-gray-500 italic leading-relaxed border-l-4 border-gray-100 pl-3">
          {pokemon.description}
        </p>

        {/* Stats */}
        <div className="flex flex-col gap-1.5">
          {pokemon.stats?.map((s) => (
            <div key={s.name} className="flex items-center gap-2">
              <span className="text-gray-400 font-bold text-xs w-8 text-right shrink-0 uppercase">
                {STAT_NAMES[s.name] || s.name}
              </span>
              <span className="text-gray-700 font-bold text-xs w-6 text-right shrink-0">
                {s.value}
              </span>
              <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min((s.value / 255) * 100, 100).toFixed(1)}%`,
                    background: statBarColor(s.value),
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Botão time */}
        {onAddTime && (
          noTime ? (
            <button
              onClick={() => onRemoveTime(pokemon.id)}
              className="mt-auto self-start text-xs px-4 py-2 rounded-xl bg-red-100 text-red-600 font-bold hover:bg-red-200 transition"
            >
              ❌ Remover do Time
            </button>
          ) : (
            <button
              onClick={() => onAddTime(pokemon)}
              disabled={timeCheio}
              className="mt-auto self-start text-xs px-4 py-2 rounded-xl bg-green-100 text-green-700 font-bold hover:bg-green-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {timeCheio ? "Time cheio (6/6)" : "✚ Adicionar ao Time"}
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default PokemonCard;