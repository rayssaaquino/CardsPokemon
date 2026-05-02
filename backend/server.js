const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
const port = 5001;
const API_URL = "https://pokeapi.co/api/v2";

app.use(cors());
app.use(express.json());

// Função auxiliar para montar os dados completos de um pokémon
async function buildCardData(nameOrId) {
  const response = await axios.get(`${API_URL}/pokemon/${nameOrId}`);
  const pokemonData = response.data;
  const especiePokemon = await axios.get(pokemonData.species.url);
  const especieData = especiePokemon.data;

  return {
    id: pokemonData.id,
    name: pokemonData.name,
    image: pokemonData.sprites.other["official-artwork"].front_default,
    type: pokemonData.types.map((t) => t.type.name),
    abilities: pokemonData.abilities.map((a) => a.ability.name),
    height: pokemonData.height / 10,
    weight: pokemonData.weight / 10,
    stats: pokemonData.stats.map((s) => ({
      name: s.stat.name,
      value: s.base_stat,
    })),
    description:
      especieData.flavor_text_entries.find(
        (entry) => entry.language.name === "pt-br" || entry.language.name === "en"
      )?.flavor_text.replace(/[\n\f]/g, " ") || "Descrição não disponível.",
  };
}

// Rota: buscar pokémon por nome ou ID
app.get("/api/pokemon/:nameOrId", async (req, res) => {
  const { nameOrId } = req.params;
  try {
    const data = await buildCardData(nameOrId.toLowerCase());
    res.json(data);
  } catch (error) {
    const status = error.response?.status === 404 ? 404 : 500;
    res.status(status).json({ message: "Pokémon não encontrado." });
  }
});

// Rota: listar todos os pokémons (com paginação)
// Ex: /api/pokemons?offset=0&limit=20
app.get("/api/pokemons", async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const offset = parseInt(req.query.offset) || 0;

  try {
    // Busca a lista de nomes/urls
    const listResponse = await axios.get(
      `${API_URL}/pokemon?limit=${limit}&offset=${offset}`
    );
    const lista = listResponse.data.results;
    const total = listResponse.data.count;

    // Busca os detalhes de cada pokémon em paralelo
    const pokemons = await Promise.all(
      lista.map((p) => buildCardData(p.name))
    );

    res.json({ total, pokemons });
  } catch (error) {
    res.status(500).json({ message: "Erro ao carregar lista de pokémons." });
  }
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});