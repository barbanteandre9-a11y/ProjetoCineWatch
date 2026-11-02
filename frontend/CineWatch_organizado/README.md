# CineWatch — projeto organizado

## Estrutura

- `index.html`: estrutura das telas.
- `css/style.css`: estilos visuais.
- `js/app.js`: interações do protótipo (navegação, filtros, modais e busca simulada).
- `java/`: backend inicial em Java com Spring Boot.
  - `Movie.java`: modelo dos filmes.
  - `MovieController.java`: endpoints REST.
  - `CineWatchApplication.java`: inicialização da API.

## Executar o protótipo (frontend)

Abra `index.html` no navegador. O protótipo original continua usando dados locais simulados no JavaScript.

## Executar o backend Java

Requisitos: JDK 17+ e Maven (ou abrir a pasta `java` no IntelliJ como projeto Maven).

Na pasta `java`, execute:

```bash
mvn spring-boot:run
```

A API ficará em `http://localhost:8080/api/movies`.

Endpoints:
- `GET /api/movies` — lista filmes.
- `POST /api/movies` — adiciona/atualiza um filme.
- `PATCH /api/movies/{id}/seen?seen=true` — altera o estado visto/pendente.
- `DELETE /api/movies/{id}` — remove filme.

## Observação importante

O Java foi incluído como um backend inicial separado. O HTML/JS original ainda não consome automaticamente essa API; a busca de adição permanece simulada, como no arquivo enviado. Para integrar frontend e backend, será necessário trocar a lógica local em `js/app.js` por chamadas `fetch()` à API.
