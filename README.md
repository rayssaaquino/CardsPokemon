### 🔴 Centro Pokémon

Site temático para fãs brasileiros de Pokémon — enciclopédia completa, arena de batalha e Pokémon do Dia.

<img width="1875" height="891" alt="Captura de tela 2026-05-03 163020" src="https://github.com/user-attachments/assets/519a6285-f499-4e84-9ad3-30b6ee58a813" />

## 📋 Sobre o Projeto

O **Centro Pokémon** é uma aplicação web fullstack voltada ao público brasileiro que consome a [PokéAPI](https://pokeapi.co/) para trazer informações detalhadas sobre os Pokémon. O projeto conta com três seções principais:

## Funcionalidades

### 📚 Enciclopédia Pokémon
- Scroll infinito com carregamento de 12 em 12
- Busca por nome ou número
- Filtro por 18 tipos (Fogo, Água, Planta...)
- Ordenação por número ou nome
- Modal com stats, habilidades e descrição em português

### ⚔️ Arena de Batalha
- Selecione dois Pokémon por nome ou número
- Simulação turno a turno baseada nos stats reais (ATK, DEF, SpA, SpD, SPE)
- Pokémon com maior Speed ataca primeiro
- Barras de HP animadas com destaque no atacante
- Histórico completo da batalha
- Tela de vencedor ao final

### 🌟 Pokémon do Dia
- Um Pokémon diferente para cada dia do ano
- Determinado por semente baseada na data atual
- Exibe imagem oficial, tipos, descrição, altura, peso, stats e habilidades

---

## 🖥️ Tecnologias

### Frontend
- [React 19](https://react.dev/)
- [Vite 7](https://vitejs.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Axios](https://axios-http.com/)

### Backend
- [Node.js](https://nodejs.org/)
- [Express 5](https://expressjs.com/)
- [Axios](https://axios-http.com/)
- [Nodemon](https://nodemon.io/)

---

## 📁 Estrutura do Projeto

```
CentroPokemon/
├── backend/
│   ├── server.js          # Servidor Express + rotas da API
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx           # Enciclopédia com scroll infinito
│   │   │   ├── Arena.jsx          # Arena de batalha
│   │   │   └── DailyPokemon.jsx   # Pokémon do Dia
│   │   ├── components/
│   │   │   ├── Header.jsx         # Navegação principal
│   │   │   ├── PokemonCard.jsx    # Card individual de Pokémon
│   │   │   └── PokemonModal.jsx   # Modal com detalhes do Pokémon
│   │   └── App.jsx
│   └── package.json
```

---

## 🚀 Como Rodar

### Pré-requisitos

- Node.js 18+
- npm

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/CentroPokemon.git
cd CentroPokemon
```

### 2. Inicie o Backend

```bash
cd backend
npm install
npm run backend
```

O servidor vai rodar em `http://localhost:5001`.

### 3. Inicie o Frontend

```bash
cd frontend
npm install
npm run dev
```

O app vai rodar em `http://localhost:5173`.

---

## 🔌 Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/pokemon/:nameOrId` | Busca um Pokémon por nome ou número |
| `GET` | `/api/pokemons?limit=20&offset=0` | Lista Pokémon com paginação |

### Exemplo de resposta — `/api/pokemon/pikachu`

```json
{
  "id": 25,
  "name": "pikachu",
  "image": "https://...",
  "type": ["electric"],
  "abilities": ["static", "lightning-rod"],
  "height": 0.4,
  "weight": 6.0,
  "stats": [
    { "name": "hp", "value": 35 },
    { "name": "attack", "value": 55 }
  ],
  "description": "Quando vários Pikachu se reúnem..."
}
```

---

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais. Pokémon e todos os personagens relacionados são propriedade da Nintendo / Game Freak / Creatures Inc.
