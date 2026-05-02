import { useState } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import Pokedex from "./pages/Pokedex";

function App() {
  const [pagina, setPagina] = useState("home");

  const [time, setTime] = useState([]);

  const adicionarAoTime = (pokemon) => {
    if (time.length >= 6) return;
    if (time.find((p) => p.id === pokemon.id)) return;
    setTime((prev) => [...prev, pokemon]);
  };

  const removerDoTime = (id) => {
    setTime((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* 🔴 HEADER */}
      <Header paginaAtual={pagina} setPagina={setPagina} />

      {/* 🔥 CONTEÚDO FULL WIDTH */}
      <main className="w-full px-6 md:px-10 lg:px-16 py-6">
        
        {pagina === "home" && (
          <Home
            time={time}
            onAddTime={adicionarAoTime}
            onRemoveTime={removerDoTime}
          />
        )}

        {pagina === "pokedex" && (
          <Pokedex
            time={time}
            onAddTime={adicionarAoTime}
            onRemoveTime={removerDoTime}
          />
        )}

      </main>
    </div>
  );
}

export default App;