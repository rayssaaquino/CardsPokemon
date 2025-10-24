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
app.listen(port,()=>{
    console.log(`Servidor rodando em hhtp://localhost:${port}`)
})