import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import PokemonCard from "../components/PokemonCard";
import PokemonModal from "../components/PokemonModal";

const API_URL = "http://localhost:5001/api/pokemons";
const PAGE_SIZE = 12;

const Pokedex = ({ time, onAddTime, onRemoveTime }) => {
  const [pokemons, setPokemons] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [selectedPokemon, setSelectedPokemon] = useState(null);

  const observer = useRef();

  const lastPokemonRef = useCallback((node) => {
    if (loading) return;

    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        setPage((prev) => prev + 1);
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  const fetchPokemons = async () => {
    setLoading(true);

    try {
      const r = await axios.get(
        `${API_URL}?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`
      );

      setPokemons((prev) => [...prev, ...r.data.pokemons]);

      if (r.data.pokemons.length < PAGE_SIZE) {
        setHasMore(false);
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPokemons();
  }, [page]);

  return (
    <div className="p-8">
      <h2 className="text-2xl font-extrabold mb-6">📖 Pokédex</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {pokemons.map((p, index) => {
          if (pokemons.length === index + 1) {
            return (
              <div ref={lastPokemonRef} key={p.id}>
                <PokemonCard
                  pokemon={p}
                  onClick={() => setSelectedPokemon(p)}
                />
              </div>
            );
          } else {
            return (
              <div key={p.id}>
                <PokemonCard
                  pokemon={p}
                  time={time}
                  onClick={() => setSelectedPokemon(p)}
                />
              </div>
            );
          }
        })}
      </div>

      {loading && (
        <p className="text-center mt-6 text-gray-500">Carregando...</p>
      )}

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

export default Pokedex;