# CineWatch — Frontend (React + Vite)

Conversão do protótipo HTML/CSS/JS para React. Mesmo visual e mesmas telas
(Login, Cadastro, Dashboard, modal Adicionar, modal Detalhes).

## Rodar

```bash
npm install
npm run dev
```
Abre em http://localhost:5173

## Estrutura

```
src/
  App.jsx                  controla a tela atual (login / register / dash)
  styles.css               CSS original, sem alterações
  components/
    Login.jsx, Register.jsx, PasswordInput.jsx
    Dashboard.jsx          estado dos filmes, filtro, busca
    Navbar.jsx, MovieCard.jsx
    AddModal.jsx, DetailModal.jsx
  data/movies.js           dados simulados do protótipo
  services/api.js          funções prontas p/ chamar a API (Spring Boot, :8080)
```

## Para o André conectar com a API

- `services/api.js` já tem as chamadas de usuários e watchlist (`http://localhost:8080/api`).
  Os controllers têm `@CrossOrigin("*")`, então o CORS não deve atrapalhar.
- Pontos marcados com `TODO (André)`: login, cadastro, adicionar filme.
- Hoje o front usa dados locais (`data/movies.js`). A API guarda só `imdbId` + `status`
  (`pendente` / `visto`), então título, pôster e sinopse virão da OMDb (BFF) e precisam
  ser mesclados com a watchlist. O front usa `v: 0/1` para visto; mapear de/para `status`.
- Não existe endpoint de login na API ainda.
