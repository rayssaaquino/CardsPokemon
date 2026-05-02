const TYPE_BG = {
  fire: "#f97316",
  water: "#3b82f6",
  grass: "#22c55e",
  electric: "#eab308",
  psychic: "#ec4899",
  ice: "#06b6d4",
  dragon: "#6366f1",
  dark: "#374151",
  fairy: "#d946ef",
  fighting: "#ef4444",
  poison: "#a855f7",
  ground: "#d97706",
  rock: "#78716c",
  ghost: "#7c3aed",
  steel: "#64748b",
  bug: "#65a30d",
  normal: "#6b7280",
  flying: "#0ea5e9",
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

const PokemonModal = ({ pokemon, onClose, time, onAddTime, onRemoveTime }) => {
  if (!pokemon) return null;

  const noTime = time?.some((p) => p.id === pokemon.id);
  const timeCheio = time?.length >= 6 && !noTime;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative overflow-y-auto max-h-[90vh]"
      >
        {/* ❌ fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl font-bold"
        >
          ×
        </button>

        {/* 🔥 HEADER */}
        <div className="flex flex-col items-center text-center mb-6">
          <span className="text-gray-400 font-bold">
            #{String(pokemon.id).padStart(3, "0")}
          </span>

          <h2 className="text-3xl font-extrabold capitalize">
            {pokemon.name}
          </h2>

          <img
            src={pokemon.image}
            alt={pokemon.name}
            className="w-40 h-40 object-contain my-4"
          />

          {/* Tipos */}
          <div className="flex gap-2 flex-wrap justify-center">
            {pokemon.type.map((t) => (
              <span
                key={t}
                className="text-white text-sm px-3 py-1 rounded-full capitalize font-bold"
                style={{ background: TYPE_BG[t] }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* 📖 Descrição */}
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-1">Descrição</h3>
          <p className="text-gray-600 text-sm">{pokemon.description}</p>
        </div>

        {/* 📊 Info básica */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-100 p-3 rounded-xl text-center">
            <p className="text-xs text-gray-500">Altura</p>
            <p className="font-bold">{pokemon.height} m</p>
          </div>
          <div className="bg-gray-100 p-3 rounded-xl text-center">
            <p className="text-xs text-gray-500">Peso</p>
            <p className="font-bold">{pokemon.weight} kg</p>
          </div>
        </div>

        {/* ✨ Habilidades */}
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-2">Habilidades</h3>
          <div className="flex flex-wrap gap-2">
            {pokemon.abilities.map((a) => (
              <span
                key={a}
                className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs capitalize font-semibold"
              >
                {a}
              </span>
            ))}
          </div>
        </div>

        {/* 📊 Stats */}
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-2">Stats</h3>

          <div className="flex flex-col gap-2">
            {pokemon.stats?.map((s) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="text-gray-400 text-xs w-10 uppercase text-right">
                  {STAT_NAMES[s.name]}
                </span>

                <span className="text-gray-700 font-bold text-xs w-6 text-right">
                  {s.value}
                </span>

                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full"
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

        {/* ⚔️ BOTÃO TIME */}
        {onAddTime && (
          noTime ? (
            <button
              onClick={() => onRemoveTime(pokemon.id)}
              className="w-full bg-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-200 transition"
            >
              ❌ Remover do Time
            </button>
          ) : (
            <button
              onClick={() => onAddTime(pokemon)}
              disabled={timeCheio}
              className="w-full bg-green-100 text-green-700 py-3 rounded-xl font-bold hover:bg-green-200 transition disabled:opacity-40"
            >
              {timeCheio ? "Time cheio (6/6)" : "✚ Adicionar ao Time"}
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default PokemonModal;