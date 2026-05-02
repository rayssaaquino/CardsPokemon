import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import PokemonCard from "../components/PokemonCard";

const API_URL = "http://localhost:5001/api/pokemons";
const PAGE_SIZE = 12;

const Pokedex = ({ time, onAddTime, onRemoveTime }) => {
  const [pokemons, setPokemons] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(null);

  const fetchPokemons = useCallback(async (pagina) => {
    setLoading(true);
    setErro(null);
    try {
      const r = await axios.get(`${API_URL}?limit=${PAGE_SIZE}&offset=${pagina * PAGE_SIZE}`);
      setPokemons(r.data.pokemons);
      setTotal(r.data.total);
    } catch {
      setErro("Erro ao carregar a Pokédex.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPokemons(page);
  }, [page, fetchPokemons]);

  const totalPages = Math.ceil(Math.min(total, 1010) / PAGE_SIZE);

  return (
    <div className="p-8">
      <h2 className="text-2xl font-extrabold text-gray-800 mb-1">📖 Pokédex Completa</h2>
      <p className="text-gray-500 text-sm mb-8">
        Explore todos os Pokémon. Adicione ao seu time direto daqui!
      </p>


      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-semibold">Carregando Pokémons...</p>
        </div>
      )}

      {/* Erro */}
      {erro && !loading && (
        <div className="text-center py-16 text-red-500 font-semibold">⚠️ {erro}</div>
      )}

      {/* Grid de cards */}
      {!loading && !erro && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {pokemons.map((p) => (
            <PokemonCard
              key={p.id}
              pokemon={p}
              time={time}
              onAddTime={onAddTime}
              onRemoveTime={onRemoveTime}
            />
          ))}
        </div>
      )}

      {/* Paginação rodapé */}
      {!loading && (
        <div className="flex justify-center gap-3 mt-10">
          <button
            onClick={() => { setPage((p) => Math.max(0, p - 1)); window.scrollTo(0,0); }}
            disabled={page === 0}
            className="bg-red-600 text-white px-6 py-2 rounded-xl hover:bg-red-700 transition font-bold disabled:opacity-40"
          >
             Anterior
          </button>
          <button
            onClick={() => { setPage((p) => Math.min(totalPages - 1, p + 1)); window.scrollTo(0,0); }}
            disabled={page >= totalPages - 1}
            className="bg-red-600 text-white px-6 py-2 rounded-xl hover:bg-red-700 transition font-bold disabled:opacity-40"
          >
            Próximo 
          </button>
        </div>
      )}
    </div>
  );
};

export default Pokedex;