const express =require("express");
const axios =require("axios");
const cors = require("cors");

//instancia
const app=express();
//porta
const port=5001;
//url pokemon
const API_URL="https://pokeapi.co/api/v2";
//middleware
app.use(cors());
app.use(express.json());
//rota para buscar o pokemon pelo nome ou id
app.get("/api/pokemon/:nameOrId", async(req,res)=>{
    const{nameOrId}= req.params;
    const identificarPokemon=nameOrId.toLowerCase();
    try{
        const response =await axios.get(`${API_URL}/pokemon/${identificarPokemon}`);
        const pokemonData = response.data;
        const especiePokemon = await axios.get(pokemonData.species.url);
        const especieData = especiePokemon.data;
        const cardData ={
            id: pokemonData.id,
            name: pokemonData.name,
            image: pokemonData.sprites.other['official-artwork'].front_default,
            type: pokemonData.types.map(t => t.type.name),
            abilities: pokemonData.abilities.map(a => a.ability.name),
            height: pokemonData.height / 10, // Converter de decímetros para metros
            weight: pokemonData.weight / 10, // Converter de hectogramas para quilogramas
            description: especieData.flavor_text_entries.find(
                (entry) => entry.language.name === 'en'
            )?.flavor_text.replace(/[\n\f]/g, ' ') || 'descricação não avaliada.', // flavor_text É a descrição de um Pokémon extraída da PokeAPI. Muitas vezes, essas strings contêm quebras de linha (\n) ou quebras de página
        };
        res.json(cardData);
    }
    catch(error){
        return res.status(500).json({message:"Erro ao conectar ao servidor"})
    }
})
app.listen(port,()=>{
    console.log(`Servidor rodando em hhtp://localhost:${port}`)
})