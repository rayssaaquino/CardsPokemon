const Header = ({ paginaAtual, setPagina }) => {
  const linkClass = (page) =>
    `cursor-pointer font-semibold transition pb-1 ${
      paginaAtual === page
        ? "text-white border-b-2 border-white"
        : "text-red-100 hover:text-white"
    }`;

  return (
    <header className="bg-red-600 shadow-lg sticky top-0 z-50">
      
      <div className="w-full px-6 md:px-10 lg:px-16 py-6 flex items-center justify-between">
        
        {/* Logo */}
        <h1 className="text-3xl font-extrabold text-white tracking-wide">
          Centro de Pesquisa Pokémon
        </h1>

        {/* Menu */}
        <nav className="flex gap-8 text-lg">
          <span onClick={() => setPagina("home")} className={linkClass("home")}>
            Home
          </span>

          <span onClick={() => setPagina("arena")} className={linkClass("arena")}>
            Arena Pokémon
          </span>

          <span onClick={() => setPagina("dailypokemon")} className={linkClass("dailypokemon")}>
            Pokémon do Dia
          </span>

        </nav>
      </div>
    </header>
  );
};

export default Header;