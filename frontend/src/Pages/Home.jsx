import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import PokemonCard from "../components/PokemonCard";
import PokemonModal from "../components/PokemonModal";

const API_URL = "http://localhost:5001/api/pokemons";
const PAGE_SIZE = 12;

const Home = ({ time, onAddTime, onRemoveTime }) => {
  const [pokemons, setPokemons] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [selectedPokemon, setSelectedPokemon] = useState(null);

  // filtros
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sort, setSort] = useState("id");

  const observer = useRef();

  // scroll infinito
  const lastPokemonRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  // fetch API
  const fetchPokemons = async () => {
    setLoading(true);
    try {
      const r = await axios.get(
        `${API_URL}?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`
      );
      setPokemons((prev) =>
        page === 0 ? r.data.pokemons : [...prev, ...r.data.pokemons]
      );
      if (r.data.pokemons.length < PAGE_SIZE) setHasMore(false);
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPokemons();
  }, [page]);

  const filteredPokemons = pokemons
    .filter((p) => {
      const term = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(term) ||
        String(p.id).includes(term)
      );
    })
    .filter((p) => {
      if (!typeFilter) return true;
      if (Array.isArray(p.type)) {
        return p.type.includes(typeFilter);
      }
      return p.type === typeFilter;
    })
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      return a.id - b.id;
    });

  return (
    <div className="px-8 pt-4 pb-8 min-h-screen">

      {/* HEADER DA PÁGINA */}
      <div className="mb-6">
        <h1 className="text-4xl font-black tracking-tight text-gray-800 leading-none">
          Enciclopedia Pokémon
        </h1>
        <p className="text-gray-500 mt-1 text-sm">
          Todos os Pokemon registrados pelo Professor Carvalho
        </p>
        <div className="mt-3 w-12 h-1.5 bg-red-500 rounded-full" />
      </div>

      {/* FILTROS */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">

        <input
          type="text"
          placeholder="Buscar por nome ou número..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-3 border rounded-xl flex-1 focus:outline-none focus:ring-2 focus:ring-red-400"
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          <option value="">Todos os tipos</option>
          <option value="fire">Fogo</option>
          <option value="water">Água</option>
          <option value="grass">Planta</option>
          <option value="electric">Elétrico</option>
          <option value="psychic">Psíquico</option>
          <option value="ice">Gelo</option>
          <option value="dragon">Dragão</option>
          <option value="dark">Sombrio</option>
          <option value="fairy">Fada</option>
          <option value="fighting">Lutador</option>
          <option value="poison">Veneno</option>
          <option value="ground">Terra</option>
          <option value="rock">Pedra</option>
          <option value="ghost">Fantasma</option>
          <option value="steel">Aço</option>
          <option value="bug">Inseto</option>
          <option value="normal">Normal</option>
          <option value="flying">Voador</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          <option value="id">Ordenar por Número</option>
          <option value="name">Ordenar por Nome</option>
        </select>
      </div>

      {/* CONTAGEM */}
      <p className="text-sm text-gray-400 mb-4">
        {filteredPokemons.length} Pokémon encontrado
        {filteredPokemons.length !== 1 ? "s" : ""}
      </p>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPokemons.map((p, index) => {
          const isLast = filteredPokemons.length === index + 1;
          return (
            <div ref={isLast ? lastPokemonRef : null} key={p.id}>
              <PokemonCard
                pokemon={p}
                time={time}
                onAddTime={onAddTime}
                onRemoveTime={onRemoveTime}
                onClick={() => setSelectedPokemon(p)}
              />
            </div>
          );
        })}
      </div>

      {/* LOADING */}
      {loading && (
        <p className="text-center mt-6 text-gray-500 animate-pulse">
          Carregando Pokémon...
        </p>
      )}

      {/* SEM RESULTADOS */}
      {!loading && filteredPokemons.length === 0 && (
        <p className="text-center mt-12 text-gray-400 text-lg">
          Nenhum Pokémon encontrado com esses filtros.
        </p>
      )}

      {/* MODAL */}
      {selectedPokemon && (
        <PokemonModal
          pokemon={selectedPokemon}
          onClose={() => setSelectedPokemon(null)}
          time={time}
          onAddTime={onAddTime}
          onRemoveTime={onRemoveTime}
        />
      )}
    </div>
  );
};

export default Home;