import { useState } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import DailyPokemon from "./pages/DailyPokemon";
import Arena from "./pages/Arena";

function App() {
  const [pagina, setPagina] = useState("home");

  return (
    <div className="min-h-screen bg-gray-100">

      <Header paginaAtual={pagina} setPagina={setPagina} />

      <main className="w-full px-6 md:px-10 lg:px-16 py-6">

        {pagina === "home" && <Home />}

        {pagina === "dailypokemon" && <DailyPokemon />}

        {pagina === "arena" && <Arena />}

      </main>
    </div>
  );
}

export default App;