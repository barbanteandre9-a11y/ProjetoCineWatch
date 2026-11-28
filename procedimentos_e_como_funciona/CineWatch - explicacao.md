# CineWatch — Procedimentos, arquitetura e funcionamento

O CineWatch é uma plataforma social de organização e acompanhamento de filmes. A aplicação permite que usuários criem uma conta, mantenham uma lista pessoal de filmes, consultem informações da OMDb, marquem filmes como vistos ou pendentes, classifiquem obras em categorias, publiquem comentários e organizem grupos de amigos com votações para escolher o próximo filme a assistir.

O projeto utiliza uma arquitetura em camadas: frontend em React, Backend-for-Frontend (BFF) em Node.js, API REST em Java com Spring Boot e banco de dados PostgreSQL. Os metadados dos filmes são obtidos da OMDb, enquanto as interações dos usuários são persistidas no banco relacional.

> **Escopo desta documentação:** considera o último código completo disponibilizado (`cinewatch (3).zip`), o complemento de funcionalidades sociais e as alterações posteriores de persistência do login, migração da OMDb e filtro de categorias. As alterações posteriores precisam estar aplicadas na cópia local para que todos os procedimentos e endpoints descritos funcionem. A documentação não certifica a execução ou a segurança da aplicação em produção.

## Sumário

1. [Funcionalidades](#1-funcionalidades)
2. [Tecnologias utilizadas](#2-tecnologias-utilizadas)
3. [Arquitetura da aplicação](#3-arquitetura-da-aplicação)
4. [Estrutura do projeto](#4-estrutura-do-projeto)
5. [Pré-requisitos](#5-pré-requisitos)
6. [Configuração do PostgreSQL](#6-configuração-do-postgresql)
7. [Configuração da API Java](#7-configuração-da-api-java)
8. [Configuração do BFF](#8-configuração-do-bff)
9. [Configuração do frontend React](#9-configuração-do-frontend-react)
10. [Como executar o projeto](#10-como-executar-o-projeto)
11. [Funcionamento das funcionalidades](#11-funcionamento-das-funcionalidades)
12. [Modelagem do banco de dados](#12-modelagem-do-banco-de-dados)
13. [Referência dos endpoints](#13-referência-dos-endpoints)
14. [Exemplos de requisições](#14-exemplos-de-requisições)
15. [Monitoramento e tratamento de erros](#15-monitoramento-e-tratamento-de-erros)
16. [Procedimentos de validação](#16-procedimentos-de-validação)
17. [Solução de problemas](#17-solução-de-problemas)
18. [Segurança e limitações](#18-segurança-e-limitações)
19. [Manutenção e evolução](#19-manutenção-e-evolução)

## 1. Funcionalidades

| Módulo | Funcionalidades previstas na versão consolidada |
| --- | --- |
| Conta de usuário | Cadastro, login, logout, validação dos formulários e recuperação do estado da interface após F5. |
| Watchlist | Busca e inclusão de filmes, visualização de detalhes, alteração de situação e remoção da lista. |
| Filtros | Lista completa, vistos, pendentes, pesquisa pelo título, botão de limpar pesquisa e filtro por categoria. |
| OMDb | Pesquisa pelo título e consulta de detalhes pelo IMDb ID, incluindo capa, ano, duração, nota IMDb, diretor, elenco e sinopse. |
| Comentários | Publicação e consulta de comentários compartilhados por filme. |
| Categorias | Criação de categorias personalizadas, associação de filmes, consulta das categorias vinculadas e filtragem da watchlist. |
| Grupos de amigos | Criação de grupos, inclusão automática do criador como membro, listagem de grupos e inclusão de amigos pelo ID. |
| Votações | Criação de enquetes em grupos, inclusão de filmes como opções, registro de um voto por usuário e consulta da contagem de votos. |
| Integração | Comunicação React → BFF → Java; acesso à OMDb pelo BFF após a migração; rastreamento de requisições e healthcheck. |

A nota de avaliação exibida nos detalhes é fornecida pela IMDb/OMDb. O projeto não possui, nessa versão, um sistema próprio de notas numéricas atribuídas pelos usuários.

## 2. Tecnologias utilizadas

| Camada | Tecnologia | Finalidade |
| --- | --- | --- |
| Frontend | React 18, JavaScript, JSX, CSS | Interface, componentes, estados e interação. |
| Desenvolvimento frontend | Vite 5, npm | Servidor de desenvolvimento e build. |
| BFF | Node.js, Express, CORS, `fetch`, `crypto` | Intermediação HTTP, integração externa e rastreamento. |
| Configuração BFF | dotenv (após a migração proposta) | Leitura de variáveis de ambiente no servidor. |
| Backend | Java, Spring Boot, Spring Web MVC | API REST e processamento das operações. |
| Persistência | Spring Data JPA, Hibernate, JDBC | Mapeamento das entidades e consultas ao banco. |
| Banco de dados | PostgreSQL | Persistência relacional dos dados. |
| Build Java | Maven / Maven Wrapper | Dependências, compilação e execução. |
| Apoio Java | Lombok | Geração de getters, setters e outros métodos. |
| API externa | OMDb API | Metadados de filmes. |

**Versões de referência:** o `api/pom.xml` do último ZIP declara Spring Boot `4.1.2` e `<java.version>17</java.version>`. O README anterior indicava Java 21. Recomenda-se instalar JDK 21 para desenvolvimento, mas manter o alvo de compilação definido no `pom.xml` ou alinhar explicitamente a versão com a equipe. O `package.json` do React declara `react` e `react-dom` `^18.3.1`, Vite `^5.4.11` e plugin React `^4.3.4`. O pacote raiz do ZIP declara Express `^5.3.0` e CORS `^2.8.6`. Consulte os arquivos atuais e seus lockfiles para as versões efetivamente utilizadas; a disponibilidade das dependências não foi validada neste ambiente.

## 3. Arquitetura da aplicação

### 3.1. Visão geral

```mermaid
flowchart TD
    A[Frontend React - porta 5173] <-->|HTTP / JSON| B[BFF Node.js / Express - porta 3000]
    B <-->|HTTP / JSON| C[API Java Spring Boot - porta 8080]
    C <-->|JPA / Hibernate / JDBC| D[(PostgreSQL - porta 5432)]
    B <-->|HTTPS / JSON| E[OMDb API]
```

O diagrama representa a arquitetura após a migração da OMDb para o BFF. No último ZIP completo, o React já chama o BFF para a API Java, porém `services/omdb.js` ainda consulta diretamente a OMDb. A migração descrita nas seções 8 e 9 elimina essa chamada direta aos endpoints de dados externos. Imagens de capas podem continuar sendo carregadas pelo navegador a partir das URLs fornecidas pela OMDb.

| Serviço | Endereço local padrão |
| --- | --- |
| React | `http://localhost:5173` |
| BFF | `http://localhost:3000` |
| Healthcheck BFF | `http://localhost:3000/health` |
| API Java | `http://localhost:8080/api` |
| PostgreSQL | `localhost:5432` |
| OMDb | `https://www.omdbapi.com/` |

### 3.2. Responsabilidades das camadas

- **React:** apresenta telas, recebe dados dos formulários, controla estados, aplica filtros e utiliza os arquivos de serviços para realizar requisições. Não acessa o PostgreSQL diretamente.
- **BFF:** servidor intermediário que encaminha as requisições da API Java, preserva os códigos HTTP, fornece rastreabilidade e, após a migração, centraliza a chave e as consultas à OMDb. O proxy atual é genérico; não constitui uma barreira de autenticação.
- **Java:** disponibiliza controllers REST, manipula entidades, aplica as validações de negócio que estiverem implementadas e utiliza repositories para acessar o banco.
- **PostgreSQL:** armazena usuários, watchlists, categorias, comentários, grupos, opções de votação e votos.
- **OMDb:** fornece informações externas sobre os filmes; não armazena as interações do CineWatch.

### 3.3. Fluxo de uma requisição

1. O usuário interage com uma tela React.
2. O componente invoca uma função de `services/api.js` ou `services/omdb.js`.
3. A função envia uma requisição HTTP ao BFF.
4. O BFF gera um `X-Request-Id` e encaminha a requisição à API Java ou consulta a OMDb, conforme a rota.
5. Quando necessário, o Java utiliza o repository para consultar ou modificar o PostgreSQL.
6. O resultado retorna ao BFF, que preserva o status HTTP, e finalmente ao React, que atualiza a interface.

O BFF não precisa de um segundo banco nem de duplicar os controllers CRUD do Java. A composição dos dados da watchlist (hidratação dos filmes por IMDb ID) permanece no serviço React na implementação proposta; transferi-la integralmente ao BFF é uma evolução possível.

## 4. Estrutura do projeto

Estrutura de referência após a aplicação das alterações discutidas. Os arquivos novos do BFF e das funcionalidades sociais podem não existir no ZIP original.

```text
cinewatch/
├── api/
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
│       ├── main/
│       │   ├── java/com/cinewatch/
│       │   │   ├── CinewatchApplication.java
│       │   │   ├── controllers/
│       │   │   ├── model/
│       │   │   └── repositories/
│       │   └── resources/application.properties
│       └── test/
├── bff/
│   ├── server.js
│   ├── routes/movieRoutes.js
│   ├── services/omdbService.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   ├── .env                 # local, não versionar
│   └── .gitignore
├── cinewatch-react/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env                 # local, somente configuração pública
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── styles.css
│       ├── components/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── PasswordInput.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Navbar.jsx
│       │   ├── MovieCard.jsx
│       │   ├── AddModal.jsx
│       │   ├── DetailModal.jsx
│       │   ├── ComentariosFilme.jsx
│       │   ├── CategoriasFilme.jsx
│       │   ├── GruposModal.jsx
│       │   ├── VotacaoPainel.jsx
│       │   ├── useRecurso.js
│       │   └── social.css
│       ├── services/
│       │   ├── api.js
│       │   └── omdb.js
│       └── data/movies.js
├── sql/script_criacao_banco.sql
├── procedimentos_e_como_funciona/
│   └── CineWatch - explicacao.md
└── frontend/                # protótipo anterior; não é o frontend atual
```

### API Java

- `controllers/`: `UsuarioController`, `WatchlistController`, `ComentarioController`, `CategoriaController`, `GrupoController` e `VotacaoController` definem os endpoints REST.
- `model/`: oito entidades JPA (`Usuario`, `Watchlist`, `Comentario`, `Categoria`, `Grupo`, `Votacao`, `OpcaoVotacao`, `Voto`). As tabelas intermediárias são tratadas por relacionamento JPA ou SQL nativo.
- `repositories/`: interfaces Spring Data JPA, métodos derivados do nome e consultas nativas para associações de categorias.

### Frontend e BFF

- `App.jsx`: controla entrada, cadastro, estado do usuário e saída.
- `Dashboard.jsx`: lista, filtros, carregamento e operações da watchlist.
- `Navbar.jsx`, `MovieCard.jsx`, `AddModal.jsx`, `DetailModal.jsx`: navegação, cards, pesquisa de filmes e detalhes.
- `ComentariosFilme.jsx`, `CategoriasFilme.jsx`, `GruposModal.jsx`, `VotacaoPainel.jsx`: funcionalidades sociais independentes.
- `useRecurso.js`: hook para carregamento, erros e recarregamento de recursos sociais.
- `services/api.js`: cliente HTTP centralizado para o BFF.
- `services/omdb.js`: adaptação das respostas externas e hidratação dos registros da watchlist.
- `server.js`: inicialização do Express, middlewares, healthcheck, rotas específicas e proxy.
- `omdbService.js` / `movieRoutes.js` no BFF: consulta à OMDb com chave privada e endpoints de pesquisa/detalhes.

## 5. Pré-requisitos

Instale ou disponibilize:

- JDK 21 (recomendado, observando o alvo Java no `pom.xml`): `java -version`.
- Maven, caso não utilize o Maven Wrapper: `mvn -version`.
- Node.js com suporte a `fetch` nativo e `AbortSignal.timeout()` (recomendação: Node.js 22 LTS ou versão compatível mais recente): `node -v`.
- npm: `npm -v`.
- PostgreSQL em execução e uma ferramenta de administração, como pgAdmin, DBeaver ou `psql`.
- Chave de API da OMDb, obtida em [OMDb API Key](https://www.omdbapi.com/apikey.aspx).
- IDE ou editor, como IntelliJ IDEA e Visual Studio Code; navegador com ferramentas de desenvolvedor.

Downloads: [PostgreSQL](https://www.postgresql.org/download/), [Node.js](https://nodejs.org/), [Maven](https://maven.apache.org/download.cgi).

Certifique-se de que as portas 5432, 8080, 3000 e 5173 estejam disponíveis ou ajuste as URLs correspondentes. Os comandos abaixo pressupõem execução local, sem Docker, a partir da pasta raiz do projeto, salvo indicação diferente.

## 6. Configuração do PostgreSQL

### 6.1. Criar o banco

1. Instale o PostgreSQL e inicie seu serviço.
2. Conecte-se à instância local via pgAdmin, DBeaver ou `psql` usando suas credenciais de desenvolvimento.
3. Crie um banco chamado `cinewatch` (minúsculo recomendado):

```sql
CREATE DATABASE cinewatch;
```

4. Abra uma conexão especificamente com o banco `cinewatch`.
5. Execute todo o arquivo `sql/script_criacao_banco.sql` em um banco vazio, antes da primeira inicialização Java.
6. Confira a existência das dez tabelas da seção 12.

Via terminal, uma alternativa ao editor SQL (a partir da raiz) é:

```bash
psql -h localhost -p 5432 -U postgres -d cinewatch -f sql/script_criacao_banco.sql
```

O script original utiliza `CREATE TABLE` sem `IF NOT EXISTS`; não o execute repetidamente sobre um banco já criado. Não apague tabelas para atualizar o projeto. Faça backup antes de mudanças estruturais.

### 6.2. Conferir o nome e as credenciais

No ZIP, o `application.properties` usa `jdbc:postgresql://localhost:5432/CineWatch`, enquanto a documentação anterior indicava `cinewatch`. O PostgreSQL diferencia nomes de banco com maiúsculas quando criados entre aspas. Ajuste a URL para corresponder exatamente ao banco existente. Para um banco novo, utilize `cinewatch` em minúsculas.

As credenciais `postgres` / `postgres` presentes no arquivo original são apenas uma configuração local de desenvolvimento. Use a senha configurada na sua instalação; não publique credenciais reais.

### 6.3. Verificar as tabelas

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

A configuração `spring.jpa.hibernate.ddl-auto=update` permite ao Hibernate ajustar parte da estrutura sem recriar todas as tabelas a cada inicialização. Ela não substitui o script SQL nem garante a criação de todas as restrições nativas; em especial, `filme_categoria` é manipulada por consultas nativas. Para ambientes controlados, utilize migrations e `validate` após alinhar a modelagem.

## 7. Configuração da API Java

Arquivo: `api/src/main/resources/application.properties`.

Exemplo recomendado para manter as configurações ajustáveis por ambiente:

```properties
spring.application.name=cinewatch
server.port=8080
spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/cinewatch}
spring.datasource.username=${DB_USER:postgres}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Se adotar o exemplo, defina `DB_PASSWORD` no ambiente ou na configuração de execução da IDE. Alternativamente, as variáveis padrão do Spring `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` e `SPRING_DATASOURCE_PASSWORD` podem sobrescrever as propriedades originais sem editar o arquivo. Evite comitar senhas. Desative a impressão de SQL em produção.

### 7.1. Executar pelo terminal

Windows (PowerShell), na raiz do projeto:

```powershell
$env:DB_PASSWORD = "SUA_SENHA_LOCAL"
cd api
.\mvnw.cmd spring-boot:run
```

Linux/macOS:

```bash
export DB_PASSWORD='SUA_SENHA_LOCAL'
cd api
chmod +x mvnw
./mvnw spring-boot:run
```

Se o Maven Wrapper estiver incompleto (por exemplo, faltar `.mvn/wrapper/maven-wrapper.properties`), utilize o Maven instalado:

```bash
mvn spring-boot:run
```

### 7.2. Executar pela IDE

Abra a pasta `api`, importe o `pom.xml`, selecione o JDK, sincronize as dependências Maven, configure as variáveis de ambiente e execute o método `main` em `CinewatchApplication.java`. Aguarde o log de inicialização do Tomcat na porta 8080.

### 7.3. Compilar e testar

```bash
mvn clean test
mvn clean package
```

Os testes que carregam o contexto Spring podem depender do PostgreSQL. O projeto original possui um teste de inicialização; isso não equivale a cobertura completa dos fluxos funcionais.

## 8. Configuração do BFF

### 8.1. Instalação das dependências

Na arquitetura consolidada, o BFF é um projeto npm independente. Na versão original as dependências estão na raiz; se `bff/package.json` ainda não existir, inicialize-o:

```bash
cd bff
npm init -y
npm install express cors dotenv
npm pkg set scripts.start="node server.js"
```

Se o `package.json` já estiver presente, não execute `npm init` novamente; instale com `npm ci` quando houver um lockfile consistente, ou `npm install` caso contrário. O módulo `crypto` é nativo do Node.js e não requer instalação.

### 8.2. Variáveis de ambiente

Crie `bff/.env` (não enviar ao Git):

```dotenv
PORT=3000
JAVA_API_URL=http://localhost:8080/api
FRONTEND_URL=http://localhost:5173
OMDB_API_KEY=SUA_CHAVE_OMDB
```

Crie `bff/.env.example` com os mesmos nomes e valores de exemplo, sem a chave verdadeira. O `server.js` deve iniciar com `require('dotenv').config()` para ler o arquivo ao executar na pasta `bff`. Caso permaneça na versão anterior, configure as variáveis pelo sistema operacional.

Adicione ao `.gitignore`:

```gitignore
node_modules/
.env
.env.*
!.env.example
chave.env
```

### 8.3. Proxy e rastreamento

O BFF recebe as chamadas com prefixo `/api`, preserva a rota e a query string, encaminha método e corpo JSON à API Java e devolve o resultado. Exemplo:

```text
POST http://localhost:3000/api/usuarios/login
    -> POST http://localhost:8080/api/usuarios/login
```

O middleware gera um UUID em `X-Request-Id`, disponibiliza o cabeçalho ao frontend por CORS, envia o identificador ao Java e registra método, caminho, status e duração no console. O Java precisa de instrumentação adicional para registrar o mesmo cabeçalho em seus próprios logs. Não registre o payload de login ou cadastro.

O proxy utiliza tempo limite de 10 segundos, responde 502 em falhas de comunicação e 504 quando a consulta excede o limite. Respostas vazias, inclusive 401 e 201, não devem ser convertidas obrigatoriamente em JSON.

### 8.4. Integração com a OMDb

Após aplicar a migração, `bff/services/omdbService.js` monta as URLs usando `OMDB_API_KEY` e `URLSearchParams`, consulta a OMDb e retorna os dados a `bff/routes/movieRoutes.js`. São fornecidos dois endpoints: `GET /api/movies/search?q=...` e `GET /api/movies/:imdbId`.

A ordem de registro é importante: o `app.use('/api/movies', movieRoutes)` deve estar **antes** de `app.use('/api', ...)`, caso contrário a busca de filmes será encaminhada para o Java e poderá retornar 404.

O BFF diferencia resultados vazios, filme inexistente e falha externa; a OMDb pode retornar HTTP 200 com `Response: "False"`, portanto também é necessário analisar o conteúdo da resposta. A busca usa `type=movie`; a consulta de detalhes usa o IMDb ID e `plot=full`.

### 8.5. Executar e verificar

```bash
cd bff
npm start
```

Se ainda estiver usando o BFF original sem script `start`, execute `node server.js` dentro de `bff` (com as dependências instaladas na pasta raiz ou na própria pasta).

Abra `http://localhost:3000/health`. Retorno esperado:

```json
{"status":"UP","service":"cinewatch-bff"}
```

Este healthcheck comprova somente que o Express está respondendo; não comprova disponibilidade do Java, banco ou OMDb. O CORS permite por padrão a origem `http://localhost:5173`. Altere `FRONTEND_URL` se a porta ou o host mudar.

## 9. Configuração do frontend React

### 9.1. Instalar dependências

```bash
cd cinewatch-react
npm install
```

Use `npm ci` em vez de `npm install` se houver lockfile válido e a intenção for reproduzir exatamente as dependências.

### 9.2. Configurar o endereço do BFF

Crie `cinewatch-react/.env`:

```dotenv
VITE_BFF_URL=http://localhost:3000/api
```

O arquivo `src/services/api.js` deve utilizar:

```javascript
const BASE_URL = import.meta.env.VITE_BFF_URL || 'http://localhost:3000/api'
```

A função `request()` deve preservar o status da resposta, aceitar corpo vazio (incluindo 201, 204 e 401) e disponibilizar `error.status` e `error.requestId` em falhas. Não utilize mais a URL Java diretamente nos componentes.

Após migrar a OMDb para o BFF, `src/services/omdb.js` deve utilizar `request('/movies/...')` em vez de consultar o serviço externo com uma chave `VITE_OMDB_API_KEY`. Variáveis `VITE_` são públicas no bundle do navegador: nunca armazene chaves privadas nelas. Se ainda houver um `chave.env`, transfira somente a chave necessária para `bff/.env` e retire o arquivo antigo do versionamento. Se a chave foi publicada, substitua-a.

### 9.3. Executar e gerar build

```bash
npm run dev
```

Acesse `http://localhost:5173`. Reinicie o Vite depois de alterar o `.env`.

```bash
npm run build
npm run preview
```

O build gera a pasta `dist/`. O preview é um servidor de conferência, normalmente em outra porta (por padrão 4173); para utilizá-lo com o BFF, configure a origem correspondente. Ele não é uma configuração completa de produção.

## 10. Como executar o projeto

Mantenha o PostgreSQL em execução e abra três terminais independentes, todos inicialmente na raiz do repositório.

| Ordem | Serviço | Comando (Windows/PowerShell) | Porta |
| --- | --- | --- | --- |
| 1 | PostgreSQL | Iniciar serviço e confirmar conexão com o banco | 5432 |
| 2 | API Java | `cd api; .\mvnw.cmd spring-boot:run` | 8080 |
| 3 | BFF | `cd bff; npm start` | 3000 |
| 4 | Frontend | `cd cinewatch-react; npm run dev` | 5173 |

Configure antes as variáveis da seção 7 se estiver usando as propriedades recomendadas. Em Linux/macOS, substitua o comando Java por `./mvnw spring-boot:run` ou use `mvn spring-boot:run`.

Verificações iniciais:

| URL | Resultado esperado |
| --- | --- |
| `http://localhost:8080/api/categorias` | HTTP 200 e lista JSON (pode ser `[]`). |
| `http://localhost:3000/health` | HTTP 200 e `status: UP`. |
| `http://localhost:3000/api/categorias` | A mesma lista da API Java. |
| `http://localhost:3000/api/movies/search?q=Batman` | Resultado OMDb, se a migração estiver aplicada e a chave for válida. |
| `http://localhost:5173` | Interface React. |

Para encerrar, pressione `Ctrl+C` em cada terminal. Os dados já persistidos no PostgreSQL não dependem dos processos React ou BFF para permanecer armazenados.

## 11. Funcionamento das funcionalidades

### 11.1. Cadastro, login e logout

O `Register.jsx` coleta nome, e-mail, senha e confirmação. Na versão corrigida, valida os campos, aguarda o retorno da API (`POST /api/usuarios`) e só então chama `onRegister` com o objeto criado, incluindo seu ID. O campo de confirmação não é enviado ao Java. A validação de senha mínima de oito caracteres e retorno 409 para e-mail duplicado dependem dos ajustes propostos no frontend e no controller.

O `Login.jsx` envia e-mail e senha para `POST /api/usuarios/login`. No Java original, o `UsuarioRepository.findByEmailAndSenha` consulta o banco por ambos os campos; credenciais aceitas retornam 200 e inválidas retornam 401. Isso é uma verificação de credenciais, não autenticação contínua das demais rotas.

O `App.jsx` armazena o objeto `{ id, nome }`, passa `user.id` para o `Dashboard` e, após a correção de persistência, guarda somente esses dados no `sessionStorage` usando a chave `cinewatch-user`. Ao atualizar a página, recupera os dados e reabre a lista. O logout remove a chave e volta ao login. Fechar a aba normalmente encerra esse armazenamento. Não há token ou cookie de sessão autenticada nesta solução; o ID local pode ser adulterado.

### 11.2. Watchlist e detalhes de filmes

1. Clique em **Adicionar** e pesquise pelo título.
2. Selecione o filme encontrado na OMDb e confirme a inclusão.
3. O React envia o IMDb ID e o ID do usuário para `POST /api/watchlist`. O registro é salvo com situação inicial `pendente`.
4. Ao carregar a lista, `GET /api/watchlist/usuario/{usuarioId}` retorna os registros persistidos.
5. `hidratarWatchlist()` utiliza os IMDb IDs para consultar os detalhes na OMDb e montar os cards; após a correção proposta, conserva registros mesmo se os detalhes externos falharem.
6. Abra o card para consultar sinopse, elenco, diretor, duração, ano, nota IMDb e demais informações disponíveis.
7. Marque como visto ou volte para pendente (`PATCH /api/watchlist/{id}/status`). Para remover, use a ação de exclusão (`DELETE /api/watchlist/{id}`). A interface deve atualizar somente após confirmação da API.

**Identificadores diferentes:** o `id` do objeto visual (`movie.id`) corresponde ao IMDb ID, como `tt0816692`. O `watchlistId` corresponde ao identificador numérico do registro no PostgreSQL. Alterar situação e remover usam `watchlistId`; buscar detalhes, comentários e categorias usa IMDb ID. A chave única `(usuario_id, imdb_id)` impede repetição do mesmo filme na lista do mesmo usuário quando a estrutura SQL foi aplicada.

### 11.3. Pesquisa e filtros

A Navbar permite alternar entre todos os filmes, vistos e pendentes. A caixa de pesquisa filtra o título localmente, sem distinção entre maiúsculas e minúsculas. O botão `×` limpa apenas a pesquisa textual (`setQuery('')`), mantendo os demais filtros.

O filtro de categorias usa `GET /api/categorias` para preencher o seletor e `GET /api/categorias/{categoriaId}/filmes` para buscar os IMDb IDs associados à categoria escolhida. O Dashboard cruza esses IDs com os filmes da watchlist e aplica os três critérios em conjunto (situação, título e categoria). A opção **Todas as categorias** desativa somente o filtro de categoria. Uma categoria vazia retorna lista vazia; uma categoria inexistente retorna 404 no endpoint novo.

As alterações feitas em `CategoriasFilme.jsx` notificam `DetailModal.jsx` e `Dashboard.jsx` por `onCategoriasChange`, atualizando o catálogo e o resultado selecionado sem precisar pressionar F5. A filtragem não altera registros no banco.

### 11.4. Comentários por filme

Abra os detalhes de um filme, digite um comentário e clique em **Publicar**. `ComentariosFilme.jsx` consulta `GET /api/comentarios/filme/{imdbId}` e publica em `POST /api/comentarios` com `imdbId`, `usuario.id` e `texto`. Após salvar, a lista é recarregada e exibe nome, texto e data, quando disponíveis.

Os comentários são globais por IMDb ID: duas pessoas que consultam o mesmo filme podem visualizar os mesmos comentários. Não são exclusivos da watchlist nem do grupo. O componente fornecido limita o texto a 1000 caracteres na interface; o backend original utiliza `TEXT` e não possui a mesma validação. Não há edição, exclusão ou moderação implementada nesse complemento.

### 11.5. Categorias de filmes

Abra os detalhes de um filme. Na seção **Categorias**, crie uma categoria personalizada (por exemplo, Terror, Ação ou Favoritos), selecione-a na lista e clique em **Vincular**. Criar a categoria e associá-la ao filme são operações distintas.

`CategoriaController` usa o `CategoriaRepository` para persistir categorias e consultar a tabela intermediária `filme_categoria`. Com o ajuste `ON CONFLICT (imdb_id, categoria_id) DO NOTHING`, o vínculo repetido não gera outra linha. Uma obra pode pertencer a várias categorias, e uma categoria pode conter várias obras.

As categorias são compartilhadas por todos os usuários, pois a estrutura atual não contém `usuario_id` nessa associação. Não há exclusão, edição de nomes nem desvinculação de categoria no complemento atual. Nomes têm limite de 50 caracteres e unicidade no SQL.

### 11.6. Grupos de amigos

1. Abra **Grupos** na Navbar.
2. Informe um nome e clique em **Criar grupo**; o Java inclui o criador como membro automaticamente.
3. Selecione o grupo. O modal mostra os nomes dos membros e as votações.
4. O criador pode informar o ID de outro usuário e clicar em **Adicionar amigo**. Cada usuário encontra seu ID no modal de grupos.
5. O segundo usuário pode acessar o grupo em sua própria conta.

A interface fornecida mostra a inclusão de amigos somente ao criador. O controller complementar impede membros duplicados e trata grupo/usuário inexistente; não verifica a identidade autenticada do solicitante. Não existe um sistema de convites, aceite, remoção de membros ou exclusão de grupos nessa versão.

### 11.7. Votações

1. Selecione um grupo e crie uma votação com um título, como “Qual filme vamos assistir?”. Ela inicia com status `aberta`.
2. Pesquise filmes e adicione duas ou mais opções; não é necessário que todos estejam na watchlist pessoal.
3. Cada membro pode escolher uma opção e votar uma vez.
4. Clique em **Atualizar resultados** para consultar os votos mais recentes. A interface consulta as opções e votos, utiliza a OMDb para exibir os títulos e calcula a contagem de votos por opção.

Os endpoints de consulta de opções e votos foram adicionados no complemento social. Ele também verifica se a opção pertence à votação, se o usuário informado pertence ao grupo, se a votação está aberta e se o usuário já votou. A chave única `(votacao_id, usuario_id)` reforça a regra de um voto por usuário. O status `encerrada` existe no modelo e no SQL, mas o complemento não disponibiliza ação de encerramento. Não há atualização em tempo real, troca de voto ou autenticação efetiva do votante.

## 12. Modelagem do banco de dados

O banco não possui tabela central de filmes. O `imdb_id` é a referência externa que associa as interações às obras. Título, capa, sinopse e demais metadados são consultados na OMDb. A estrutura possui oito entidades Java e dez tabelas SQL, incluindo duas tabelas de associação.

| Tabela | Campos principais | Finalidade |
| --- | --- | --- |
| `usuarios` | `id`, `nome`, `email`, `senha`, `criado_em` | Cadastro; e-mail único. |
| `watchlist` | `id`, `usuario_id`, `imdb_id`, `status`, `adicionado_em` | Lista pessoal; par usuário/filme único. |
| `categorias` | `id`, `nome` | Categorias globais; nome único. |
| `filme_categoria` | `imdb_id`, `categoria_id` | Associação muitos-para-muitos; chave primária composta. |
| `comentarios` | `id`, `imdb_id`, `usuario_id`, `texto`, `criado_em` | Opiniões por filme e autor. |
| `grupos` | `id`, `nome`, `criado_por`, `criado_em` | Grupos sociais. |
| `grupo_membros` | `grupo_id`, `usuario_id`, `adicionado_em` | Associação grupo/usuário; chave primária composta. |
| `votacoes` | `id`, `grupo_id`, `titulo`, `status`, `criado_em` | Enquetes de um grupo. |
| `opcoes_votacao` | `id`, `votacao_id`, `imdb_id`, `sugerido_por` | Filmes candidatos; par votação/filme único. |
| `votos` | `id`, `votacao_id`, `opcao_id`, `usuario_id` | Votos; par votação/usuário único. |

```mermaid
erDiagram
    USUARIOS ||--o{ WATCHLIST : possui
    USUARIOS ||--o{ COMENTARIOS : publica
    USUARIOS o|--o{ GRUPOS : cria
    USUARIOS ||--o{ GRUPO_MEMBROS : participa
    GRUPOS ||--o{ GRUPO_MEMBROS : contem
    GRUPOS ||--o{ VOTACOES : organiza
    VOTACOES ||--o{ OPCOES_VOTACAO : oferece
    VOTACOES ||--o{ VOTOS : recebe
    OPCOES_VOTACAO ||--o{ VOTOS : recebe
    USUARIOS ||--o{ VOTOS : registra
    USUARIOS o|--o{ OPCOES_VOTACAO : sugere
    CATEGORIAS ||--o{ FILME_CATEGORIA : classifica
```

O diagrama apresenta os relacionamentos lógicos; algumas colunas de FK são anuláveis no SQL original, apesar de entidades JPA declararem obrigatoriedade. `imdb_id` não é uma FK para uma tabela de filmes. O script estabelece `CHECK` para os estados `pendente`/`visto` e `aberta`/`encerrada`, além de chaves estrangeiras com `ON DELETE CASCADE` ou `SET NULL`, conforme o relacionamento.

## 13. Referência dos endpoints

A API Java utiliza a base `http://localhost:8080/api`. O frontend deve consumir os mesmos caminhos por `http://localhost:3000/api` via BFF. As rotas `/health` e `/api/movies/...` são exclusivas do BFF. Os parâmetros entre chaves devem ser substituídos pelos IDs reais.

### 13.1. Usuários

| Método | Caminho | Corpo / finalidade | Sucesso |
| --- | --- | --- | --- |
| POST | `/api/usuarios` | `{nome, email, senha}` | 201 |
| POST | `/api/usuarios/login` | `{email, senha}` | 200 |
| GET | `/api/usuarios/{id}` | Consultar usuário pelo ID | 200 |

Login inválido retorna 401 sem corpo no Java original; consulta de usuário inexistente retorna 404. Cadastro inválido (400) e duplicado (409) dependem das validações adicionais propostas. Não há `GET /api/usuarios` para listar todos nem endpoint de logout no Java atual.

### 13.2. Watchlist

| Método | Caminho | Corpo / finalidade | Sucesso |
| --- | --- | --- | --- |
| POST | `/api/watchlist` | `{usuario: {id}, imdbId}` | 201 |
| GET | `/api/watchlist/usuario/{usuarioId}` | Listar filmes do usuário | 200 |
| PATCH | `/api/watchlist/{id}/status` | `{status: "visto"}` ou `"pendente"` | 200 |
| DELETE | `/api/watchlist/{id}` | Remover registro pelo ID interno | 204 |

Alteração e exclusão de registro inexistente retornam 404; status inválido deve retornar 400 após o ajuste no controller. A chave única do banco impede duplicidade, mas o mapeamento de todas as violações para 409 não está implementado no controller original.

### 13.3. Comentários

| Método | Caminho | Corpo / finalidade | Sucesso |
| --- | --- | --- | --- |
| POST | `/api/comentarios` | `{imdbId, usuario: {id}, texto}` | 201 |
| GET | `/api/comentarios/filme/{imdbId}` | Listar comentários da obra | 200 |

### 13.4. Categorias

| Método | Caminho | Corpo / finalidade | Sucesso |
| --- | --- | --- | --- |
| POST | `/api/categorias` | `{nome}` | 201 |
| GET | `/api/categorias` | Listar categorias | 200 |
| POST | `/api/categorias/{categoriaId}/filmes/{imdbId}` | Vincular filme, sem corpo | 201 sem corpo |
| GET | `/api/categorias/filme/{imdbId}` | Listar categorias da obra | 200 |
| GET | `/api/categorias/{categoriaId}/filmes` | Listar IMDb IDs da categoria | 200 |

A última rota é a extensão do filtro de categorias, posterior ao complemento social. Requer `findFilmesByCategoriaId` no repository. O vínculo e a consulta de filmes de categoria inexistente retornam 404. Com `ON CONFLICT DO NOTHING`, repetir um vínculo existente continua retornando 201 sem criar nova linha.

### 13.5. Grupos

| Método | Caminho | Corpo / finalidade | Sucesso |
| --- | --- | --- | --- |
| POST | `/api/grupos` | `{nome, criadoPor: {id}}` | 201 |
| GET | `/api/grupos/usuario/{usuarioId}` | Listar grupos do usuário | 200 |
| POST | `/api/grupos/{grupoId}/membros/{usuarioId}` | Adicionar membro, sem corpo | 200 |

No controller complementar, grupo ou membro inexistente retorna 404; membro repetido, 409; nome ou criador inválido no cadastro do grupo, 400.

### 13.6. Votações

| Método | Caminho | Corpo / finalidade | Sucesso |
| --- | --- | --- | --- |
| POST | `/api/votacoes` | `{grupo: {id}, titulo}` | 201 |
| GET | `/api/votacoes/grupo/{grupoId}` | Listar enquetes | 200 |
| POST | `/api/votacoes/{votacaoId}/opcoes/{imdbId}` | Incluir filme, sem corpo | 201 |
| POST | `/api/votacoes/{votacaoId}/votar/{opcaoId}/usuario/{usuarioId}` | Registrar voto, sem corpo | 201 |
| GET | `/api/votacoes/{votacaoId}/opcoes` | Listar opções com `id` e `imdbId` | 200 |
| GET | `/api/votacoes/{votacaoId}/votos` | Listar votos com `opcaoId` e `usuarioId` | 200 |

As duas últimas rotas e as validações detalhadas pertencem ao complemento social. Ele retorna 400 para opção de outra votação, 403 para usuário informado que não pertence ao grupo, 404 para entidades ausentes, 409 para voto/opção repetida ou votação encerrada, conforme a operação. Não há endpoint de encerramento nessa implementação.

### 13.7. BFF e OMDb

| Método | Caminho | Finalidade | Sucesso |
| --- | --- | --- | --- |
| GET | `/health` | Verificar se o BFF responde | 200 |
| GET | `/api/movies/search?q={termo}` | Buscar filmes por nome | 200 |
| GET | `/api/movies/{imdbId}` | Consultar detalhes da obra | 200 |

As duas rotas de filmes dependem da migração da OMDb. Termo vazio ou IMDb ID inválido retornam 400; busca sem resultados retorna `{"Search":[]}` quando a OMDb informa filme não encontrado; detalhes inexistentes retornam 404 quando identificado pelo serviço. Falhas externas podem retornar 502 ou 504.

## 14. Exemplos de requisições

Utilize Postman, Insomnia ou `curl`. Os exemplos abaixo usam o BFF para reproduzir o caminho do frontend. Substitua os IDs fictícios pelos retornados no seu ambiente. Os exemplos usam `curl` em shell Bash; no Windows, use `curl.exe` com a sintaxe de aspas do terminal ou importe os corpos JSON no Postman. Use apenas dados fictícios; não publique senhas ou respostas contendo credenciais.

### 14.1. Cadastro e login

```bash
curl -i -X POST http://localhost:3000/api/usuarios \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Usuario Teste","email":"teste@example.com","senha":"SenhaTeste123"}'

curl -i -X POST http://localhost:3000/api/usuarios/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"teste@example.com","senha":"SenhaTeste123"}'
```

Exemplo de resposta esperada após remover a senha da serialização:

```json
{"id":1,"nome":"Usuario Teste","email":"teste@example.com"}
```

Outros campos, como `criadoEm`, podem ser devolvidos pelas entidades. Não devem ser devolvidas senhas nem hashes.

### 14.2. Watchlist e OMDb

```bash
curl -i 'http://localhost:3000/api/movies/search?q=Interstellar'
curl -i http://localhost:3000/api/movies/tt0816692
curl -i -X POST http://localhost:3000/api/watchlist \
  -H 'Content-Type: application/json' \
  -d '{"usuario":{"id":1},"imdbId":"tt0816692"}'
curl -i http://localhost:3000/api/watchlist/usuario/1
curl -i -X PATCH http://localhost:3000/api/watchlist/15/status \
  -H 'Content-Type: application/json' -d '{"status":"visto"}'
curl -i -X DELETE http://localhost:3000/api/watchlist/15
```

O ID interno `15` é ilustrativo. Use o ID do registro retornado no POST, não o IMDb ID.

### 14.3. Comentários e categorias

```bash
curl -i -X POST http://localhost:3000/api/comentarios \
  -H 'Content-Type: application/json' \
  -d '{"imdbId":"tt0816692","usuario":{"id":1},"texto":"Excelente filme!"}'
curl -i http://localhost:3000/api/comentarios/filme/tt0816692
curl -i -X POST http://localhost:3000/api/categorias \
  -H 'Content-Type: application/json' -d '{"nome":"Ficção científica"}'
curl -i http://localhost:3000/api/categorias
curl -i -X POST http://localhost:3000/api/categorias/1/filmes/tt0816692
curl -i http://localhost:3000/api/categorias/filme/tt0816692
curl -i http://localhost:3000/api/categorias/1/filmes
```

Exemplo de retorno da última consulta: `["tt0816692"]`.

### 14.4. Grupos e votações

Considere dois usuários previamente cadastrados, com IDs 1 e 2. Após criar um grupo e uma votação, confira seus identificadores antes de executar os próximos comandos.

```bash
curl -i -X POST http://localhost:3000/api/grupos \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Cinema de sexta","criadoPor":{"id":1}}'
curl -i -X POST http://localhost:3000/api/grupos/1/membros/2
curl -i http://localhost:3000/api/grupos/usuario/2
curl -i -X POST http://localhost:3000/api/votacoes \
  -H 'Content-Type: application/json' \
  -d '{"grupo":{"id":1},"titulo":"Qual filme vamos assistir?"}'
curl -i -X POST http://localhost:3000/api/votacoes/1/opcoes/tt0816692
curl -i -X POST http://localhost:3000/api/votacoes/1/opcoes/tt1877830
curl -i http://localhost:3000/api/votacoes/1/opcoes
curl -i -X POST http://localhost:3000/api/votacoes/1/votar/1/usuario/1
curl -i -X POST http://localhost:3000/api/votacoes/1/votar/2/usuario/2
curl -i http://localhost:3000/api/votacoes/1/votos
```

Exemplo de retorno da consulta de votos:

```json
[{"opcaoId":1,"usuarioId":1},{"opcaoId":2,"usuarioId":2}]
```

## 15. Monitoramento e tratamento de erros

| Código HTTP | Interpretação |
| --- | --- |
| 200 | Consulta ou alteração concluída. |
| 201 | Registro criado ou vínculo processado; o corpo pode ser vazio. |
| 204 | Operação concluída sem corpo, como remoção. |
| 400 | Dados inválidos nas rotas com validação implementada. |
| 401 | Credenciais rejeitadas no login. |
| 403 | Operação proibida, como voto de usuário informado fora do grupo no complemento. |
| 404 | Recurso ou rota inexistente. |
| 409 | Conflito, duplicidade ou votação encerrada nas rotas ajustadas. |
| 500 | Erro interno; verificar logs do serviço responsável. |
| 502 | BFF não conseguiu comunicar-se com o serviço de destino ou processar uma falha externa prevista. |
| 504 | Tempo limite de comunicação excedido. |

Nem todos os controllers originais tratam os códigos 400 e 409 de forma explícita. Uma violação SQL não tratada pode resultar em 500; não confunda o comportamento previsto após os ajustes com o da versão original.

### Rastreabilidade

1. Abra o navegador e pressione `F12`.
2. Na aba **Network/Rede**, selecione a requisição e confira URL, método, status, resposta e `X-Request-Id`.
3. Procure o mesmo ID no terminal do BFF.
4. Analise o console Java se a falha veio do backend. O rastreio automático no Java depende de implementação específica para ler e registrar o cabeçalho.
5. Confira o PostgreSQL quando houver suspeita de falha de persistência.

Exemplo ilustrativo de log:

```text
[BFF - 10:00:00]
   ID Rastreio: <uuid>
   Requisição: [POST] /api/usuarios/login
   [<uuid>] Repassando: [POST]
   [<uuid>] Resposta Java: 200
   [<uuid>] Finalizada: 200 em 45ms
```

## 16. Procedimentos de validação

Execute em ambiente local com dados de teste. Para funcionalidades sociais, use duas contas diferentes em navegadores separados ou uma janela normal e uma anônima. Os resultados abaixo são critérios esperados, não evidências de testes executados.

| Módulo | Cenário | Resultado esperado |
| --- | --- | --- |
| Infraestrutura | Iniciar PostgreSQL, Java, BFF e React | Serviços disponíveis nas portas configuradas. |
| Cadastro | Dados válidos | Usuário criado e Dashboard aberto após confirmação. |
| Cadastro | Campos vazios / senhas diferentes / senha curta | Formulário impede envio ou servidor rejeita, conforme validações aplicadas. |
| Cadastro | E-mail repetido | Não criar outro usuário; 409 após ajuste do controller. |
| Login | Senha correta / incorreta | Entrar com dados válidos; 401 com dados inválidos. |
| Persistência visual | F5 após login | Dashboard permanece aberto com `sessionStorage`. |
| Logout | Sair e pressionar F5 | Tela de login; armazenamento local removido. |
| BFF | Conferir URL no Network | Requisições de dados na porta 3000, ID de rastreio presente. |
| BFF | Desligar Java temporariamente | Requisição Java falha com 502; healthcheck do BFF ainda pode retornar 200. |
| OMDb | Buscar e consultar filme | Resultados e detalhes corretos; chave não aparece nas chamadas React ao BFF. |
| Watchlist | Adicionar filme, marcar visto, voltar a pendente | Dados persistidos e exibidos corretamente. |
| Watchlist | Atualizar página e consultar novamente | Filmes e situação preservados no banco. |
| Watchlist | Remover filme | HTTP 204; registro não retorna ao recarregar. |
| Pesquisa | Digitar título e clicar no X | Lista filtrada e depois restaurada, respeitando os demais filtros. |
| Comentários | Publicar e recarregar | Comentário persistido. |
| Comentários | Segundo usuário consulta a mesma obra | Comentário compartilhado aparece. |
| Categorias | Criar categoria, vincular e repetir vínculo | Categoria disponível; não há linha duplicada. |
| Categorias | Filtrar por categoria, título e situação | Somente a interseção dos critérios é exibida. |
| Categorias | Criar/vincular com modal aberto | Seletor e resultados atualizados sem F5. |
| Categorias | Categoria sem filmes | Mensagem de nenhum resultado. |
| Grupos | Criar grupo, adicionar amigo e consultar pela outra conta | Criador e amigo aparecem como membros. |
| Grupos | Adicionar amigo repetido ou inexistente | 409 ou 404 no controller complementar. |
| Votações | Criar votação, incluir opções e votar com duas contas | Cada voto persistido; total correto ao atualizar. |
| Votações | Voto repetido, opção de outra votação ou não membro | 409, 400 ou 403 respectivamente, no complemento. |

### Conferência no banco de dados

As consultas abaixo são somente leitura. Use os IDs de teste, não consulte ou exporte senhas.

```sql
SELECT id, nome, email, criado_em FROM usuarios ORDER BY id;
SELECT id, usuario_id, imdb_id, status FROM watchlist WHERE usuario_id = 1;
SELECT c.nome, fc.imdb_id FROM categorias c
JOIN filme_categoria fc ON fc.categoria_id = c.id;
SELECT id, imdb_id, usuario_id, texto, criado_em FROM comentarios
WHERE imdb_id = 'tt0816692';
SELECT g.nome, gm.usuario_id FROM grupos g
JOIN grupo_membros gm ON gm.grupo_id = g.id;
SELECT id, grupo_id, titulo, status FROM votacoes;
SELECT o.id, o.imdb_id, COUNT(v.id) AS total_votos
FROM opcoes_votacao o LEFT JOIN votos v
ON v.opcao_id = o.id AND v.votacao_id = o.votacao_id
WHERE o.votacao_id = 1
GROUP BY o.id, o.imdb_id ORDER BY o.id;
```

## 17. Solução de problemas

| Sintoma | Causa provável / procedimento |
| --- | --- |
| `database "CineWatch" does not exist` | Ajuste nome exato na URL JDBC ou crie o banco correto. |
| `password authentication failed` | Confira usuário e senha do PostgreSQL e variáveis do Java. |
| `Connection refused` na API Java | PostgreSQL desligado, host ou porta incorretos. |
| `relation "filme_categoria" does not exist` | O script SQL não foi executado no banco correto. |
| Erro de Maven / Java | Confira JDK, `pom.xml`, Maven e existência dos arquivos do wrapper; sincronize as dependências. |
| `Cannot find module 'express'` ou `dotenv` | Instale as dependências no BFF e execute na pasta correta. |
| `fetch is not defined` | Utilize Node.js compatível com `fetch` nativo. |
| `EADDRINUSE` ou porta ocupada | Encerre o processo que usa a porta ou altere as configurações de todos os serviços envolvidos. |
| Erro de CORS / `Failed to fetch` | Compare a origem real do Vite com `FRONTEND_URL`; verifique se o BFF está iniciado. |
| Login/cadastro abre tela cinza | Verifique o Console. No ZIP original, `App.jsx` usa `userId={userId}` sem variável declarada; altere para `userId={user.id}`. |
| Cadastro entra no Dashboard apesar de falhar | Use `await criarUsuario(...)` e repasse o usuário retornado, não apenas os campos digitados. |
| F5 retorna ao login | Confira a recuperação e gravação de `cinewatch-user` no `sessionStorage` e a origem acessada. |
| `Unexpected end of JSON input` | O Java pode retornar 201, 204, 401 ou 404 sem corpo. Leia texto antes de interpretar JSON no BFF/cliente. |
| Requisição retorna 502/504 | Confira Java/OMDb, URL do destino e logs do BFF. |
| Busca de filmes retorna 404 | Verifique se `movieRoutes` está registrada antes do proxy genérico e se a migração foi aplicada. |
| OMDb retorna erro de chave / `Response: False` | Confira chave no `.env` do BFF, ativação e eventual limite do serviço; reinicie o BFF. |
| Filmes desaparecem após recarregar | Confira o ID do usuário, resposta da watchlist e hidratação da OMDb. Utilize fallback para manter registros sem detalhes externos. |
| Não consegue alterar ou remover filme | Use o ID numérico da watchlist, não o IMDb ID. |
| Filtro de categoria retorna 404 | Confirme o endpoint novo no `CategoriaController`, o método do repository, ID válido e reinicialização do Java. |
| Nova categoria não aparece no seletor | Confira o callback `onCategoriasChange` e a atualização de `versaoCategorias`. |
| Votação não mostra opções ou votos | Aplique os endpoints GET e repositories do complemento social e reinicie a API. |
| Violação de chave única | Confira se o filme, categoria, membro, opção ou voto já existe. O tratamento explícito de conflito depende do endpoint. |

## 18. Segurança e limitações

Esta versão é adequada para desenvolvimento e demonstração acadêmica com dados fictícios. Não deve ser exposta publicamente antes de corrigir os mecanismos de segurança.

| Ponto | Situação e melhoria necessária |
| --- | --- |
| Senhas | O código original persiste e compara senhas em texto puro. Implementar BCrypt ou outro algoritmo apropriado de hash de senha e migrar/recriar as contas de teste. |
| Respostas JSON | O original serializa a entidade `Usuario` diretamente, inclusive dentro de outros objetos. Aplicar exclusão de `senha` da resposta (`@JsonProperty(access = WRITE_ONLY)` ou, preferencialmente, DTOs). Isso não protege a senha armazenada. |
| Persistência do login | `sessionStorage` preserva apenas o estado visual. Implementar sessão de servidor ou autenticação por token validado, preferindo cookie HttpOnly, Secure em HTTPS e política SameSite/CSRF adequada quando aplicável. |
| Autorização | IDs informados pelo cliente são manipuláveis. Proteger as rotas do Java, derivar a identidade da sessão autenticada e verificar propriedade da watchlist, autoria, membros e permissões de grupo. |
| BFF | O proxy genérico encaminha requisições sem autenticação e não repassa automaticamente todos os cabeçalhos de autenticação ou cookies. Restringir rotas e implementar controle de acesso antes de publicar. |
| CORS | Restringir origens autorizadas; o Java original utiliza `@CrossOrigin(origins = "*")`. CORS não é autenticação. |
| Chaves e senhas | Usar variáveis de ambiente e não comitar `.env`, chaves OMDb ou credenciais de banco. Rotacionar valores já expostos. |
| Logs | Não registrar senhas, tokens ou payloads sensíveis. |
| Validações | Replicar no servidor as regras de tamanho, formato, obrigatoriedade e unicidade; validar as referências e tratar erros sem divulgar detalhes internos. |
| Dados sociais | Comentários e categorias são globais; consultas de grupos e votos não são protegidas de forma suficiente. Definir regras de privacidade e moderação. |
| Infraestrutura | Utilizar HTTPS, rede privada para o Java/PostgreSQL, usuário de banco com privilégios mínimos, backups e migrations em ambientes reais. |

Limitações funcionais: não há fluxo de recuperação de senha, convites de grupo com aceite, exclusão de comentários ou categorias, desvinculação de categorias, encerramento de votações, troca de voto, votação em tempo real ou avaliação numérica própria. A hidratação depende da disponibilidade e dos limites da OMDb; o BFF ainda não implementa cache nem composição completa da watchlist.

## 19. Manutenção e evolução

Ao adicionar funcionalidades, mantenha as responsabilidades separadas: crie funções HTTP em `services/api.js`, componentes ou hooks específicos para as telas, controllers/repositories adequados no Java e rotas do BFF quando houver necessidade de integração ou adaptação. Evite consultas SQL diretamente no frontend e não duplique a regra de negócio Java no Node.js.

Antes de compartilhar código, confira `git status`, não inclua `node_modules/`, `target/`, `dist/`, arquivos `.env` e chaves locais. Mantenha os lockfiles npm e os arquivos necessários ao Maven Wrapper no repositório. Sempre que alterar controllers ou repositories, reinicie/recompile a API; ao alterar variáveis de ambiente, reinicie o serviço correspondente.

Prioridades de evolução: autenticação e autorização reais, proteção de senhas e DTOs, cobertura automatizada de testes, alinhamento da modelagem via migrations, cache/composição da OMDb no BFF e funções de administração das interações sociais. As futuras regras de negócio e os endpoints devem ser refletidos nesta documentação.

---

**CineWatch** — documentação técnica e guia de execução local. As rotas e configurações descritas devem ser conferidas com a versão efetivamente instalada; as funcionalidades acrescentadas após o último ZIP completo não foram verificadas em execução integrada.
