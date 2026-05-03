const Header = ({ paginaAtual, setPagina }) => {
  const linkClass = (page) =>
    `cursor-pointer font-semibold transition-all duration-300 px-3 py-1 rounded-md ${
      paginaAtual === page
        ? "text-black bg-white"
        : "text-black"
    }`;

  return (
    <header className="sticky top-0 z-50">

      {/* Parte vermelha */}
      <div className="bg-red-600 h-20 flex items-center justify-between shadow-lg">

        {/* Título alinhado à esquerda com o conteúdo das páginas */}
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide px-4 md:px-25">
          Centro Pokémon
        </h1>

        {/* Nav mantém o padding grande à direita */}
        <nav className="flex gap-4 md:gap-6 text-sm md:text-lg px-4 md:px-8 lg:px-60">
          <span onClick={() => setPagina("home")} className={linkClass("home")}>
            Home
          </span>
          <span onClick={() => setPagina("arena")} className={linkClass("arena")}>
            Arena
          </span>
          <span onClick={() => setPagina("dailypokemon")} className={linkClass("dailypokemon")}>
            Pokémon do Dia
          </span>
        </nav>
      </div>

      {/* Linha preta + botão */}
      <div className="relative flex items-center justify-center">
        <div className="w-full h-3 bg-black"></div>
        <div className="absolute w-14 h-14 bg-white border-6 border-black rounded-full flex items-center justify-center shadow-lg">
          <div className="w-5 h-5 bg-black rounded-full"></div>
        </div>
      </div>

      {/* Parte branca */}
      <div className="bg-[#F4F6F8] "></div>

    </header>
  );
};

export default Header;