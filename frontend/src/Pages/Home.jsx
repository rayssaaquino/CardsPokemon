import { useState, useEffect } from "react";
import axios from "axios";
import PokemonCard from "../components/PokemonCard";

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

const TYPE_COLORS = {
  fire: "bg-orange-400", water: "bg-blue-400", grass: "bg-green-500",
  electric: "bg-yellow-400", psychic: "bg-pink-400", ice: "bg-cyan-400",
  dragon: "bg-indigo-500", dark: "bg-gray-700", fairy: "bg-fuchsia-400",
  fighting: "bg-red-500", poison: "bg-purple-500", ground: "bg-amber-500",
  rock: "bg-stone-500", ghost: "bg-violet-600", steel: "bg-slate-500",
  bug: "bg-lime-500", normal: "bg-gray-400", flying: "bg-sky-400",
};

const Home = ({ time, onAddTime, onRemoveTime }) => {
  const [pokemonDia, setPokemonDia] = useState(null);
  const [loadingDia, setLoadingDia] = useState(true);

  const [search, setSearch] = useState("");
  const [pokemonBuscado, setPokemonBuscado] = useState(null);
  const [loadingBusca, setLoadingBusca] = useState(false);
  const [erroBusca, setErroBusca] = useState(null);
  const [currentId, setCurrentId] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_URL}/${getPokemonDoDia()}`)
      .then((r) => setPokemonDia(r.data))
      .finally(() => setLoadingDia(false));
  }, []);

  const fetchPokemon = async (nameOrId) => {
    if (!nameOrId) return;
    setLoadingBusca(true);
    setErroBusca(null);
    setPokemonBuscado(null);
    try {
      const r = await axios.get(`${API_URL}/${nameOrId}`);
      setPokemonBuscado(r.data);
      setCurrentId(r.data.id);
    } catch (e) {
      setErroBusca(
        e.response?.status === 404
          ? `"${nameOrId}" não existe na Pokédex`
          : "Erro ao conectar ao servidor"
      );
    } finally {
      setLoadingBusca(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) fetchPokemon(search.trim());
  };

  const handleAleatorio = () => {
    setSearch("");
    fetchPokemon(Math.floor(Math.random() * TOTAL_POKEMON) + 1);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">

      {/* 🔥 TOPO: lado a lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">

        {/* 🔎 Busca */}
        <section className="bg-white p-6 rounded-2xl shadow-md">
          <h2 className="text-2xl font-extrabold text-gray-800 mb-1">
            🔍 Buscar Pokémon
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Procure por nome ou número e adicione ao seu time.
          </p>

          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value.toLowerCase())}
              placeholder="Ex: bulbasaur ou 1"
              className="flex-1 p-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400"
            />
            <button
              type="submit"
              className="bg-red-600 text-white px-5 py-3 rounded-xl hover:bg-red-700 transition font-bold shadow"
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={handleAleatorio}
              className="bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 transition font-bold shadow"
            >
              🎲
            </button>
          </form>

          

          {loadingBusca && <p className="text-gray-500">Carregando...</p>}

          {!loadingBusca && (pokemonBuscado || erroBusca) && (
            <PokemonCard
              pokemon={pokemonBuscado}
              error={erroBusca}
              time={time}
              onAddTime={onAddTime}
              onRemoveTime={onRemoveTime}
            />
          )}
        </section>

        {/* ⭐ Pokémon do Dia */}
        <section className="bg-white p-6 rounded-2xl shadow-md">
          <h2 className="text-2xl font-extrabold text-gray-800 mb-1">
            🌟 Pokémon do Dia
          </h2>

          {loadingDia ? (
            <p className="text-gray-500">Carregando...</p>
          ) : (
            <PokemonCard
              pokemon={pokemonDia}
              time={time}
              onAddTime={onAddTime}
              onRemoveTime={onRemoveTime}
            />
          )}
        </section>
      </div>

      {/* 🎮 Meu Time (embaixo) */}
      <section className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-extrabold text-gray-800 mb-1">
          ⚔️ Meu Time
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          {time.length}/6 Pokémon — adicione pelo card acima ou pela Pokédex.
        </p>

        {time.length === 0 ? (
          <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center text-gray-400">
            <p className="text-4xl mb-3">🎮</p>
            <p className="font-semibold">Seu time está vazio!</p>
            <p className="text-sm">
              Busque um Pokémon e clique em "Adicionar ao Time".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {time.map((p) => {
              const cor = TYPE_COLORS[p.type[0]] || "bg-gray-400";
              return (
                <div
                  key={p.id}
                  className={`${cor} rounded-2xl p-3 flex flex-col items-center text-white shadow-lg relative group`}
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-20 h-20 object-contain"
                  />
                  <p className="font-bold capitalize text-sm mt-1">{p.name}</p>
                  <p className="text-xs opacity-75">
                    #{String(p.id).padStart(3, "0")}
                  </p>
                  <button
                    onClick={() => onRemoveTime(p.id)}
                    className="absolute top-1 right-2 text-white opacity-0 group-hover:opacity-100 transition"
                  >
                    ×
                  </button>
                </div>
              );
            })}

            {Array.from({ length: 6 - time.length }).map((_, i) => (
              <div
                key={`vazio-${i}`}
                className="border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-gray-300 min-h-[120px]"
              >
                <p className="text-3xl">+</p>
                <p className="text-xs">Vazio</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;