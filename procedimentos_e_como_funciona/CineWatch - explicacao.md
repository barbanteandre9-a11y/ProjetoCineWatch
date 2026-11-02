# CineWatch - Backend API

Backend da plataforma social de rastreamento e avaliação de filmes CineWatch. Construída com Java e Spring Boot, esta API RESTful fornece a persistência de dados e as regras de negócio que serão consumidas posteriormente pelo BFF (Backend-for-Frontend) em Node.js.

## Tecnologias Utilizadas
* **Linguagem:** Java 21
* **Framework:** Spring Boot (Spring Web, Spring Data JPA)
* **Banco de Dados:** PostgreSQL
* **Gerenciamento de Dependências:** Maven
* **Otimização de Código:** Lombok

## Estrutura do Projeto
O código-fonte da aplicação Java está contido na pasta `api/`, isolando o backend para a futura adição das camadas de frontend e BFF no mesmo repositório estrutural.

* `controllers/`: Classes que interceptam as requisições HTTP REST, definem as rotas (`/api/...`) e conectam as chamadas aos repositórios correspondentes.
* `model/`: Entidades estruturais anotadas com JPA (`@Entity`) e Lombok (`@Data`) que representam e mapeiam exatamente as tabelas do banco de dados relacional.
* `repositories/`: Interfaces baseadas no Spring Data JPA que abstraem e executam automaticamente os comandos SQL de CRUD (Create, Read, Update, Delete) no PostgreSQL.

## Arquitetura de Dados (Integração OMDb)
O banco de dados não possui uma tabela centralizadora para armazenar metadados de filmes. Todo o ecossistema utiliza o `imdb_id` (identificador externo da API do OMDb) como chave de referência universal. Tabelas como Watchlist, Comentários, Opções de Votação e associações de Categorias utilizam o `imdb_id` para vincular as interações dos usuários às obras, delegando a responsabilidade de busca de capas, sinopses e títulos para a camada BFF.

## Configuração do Banco de Dados (PostgreSQL)

Para que a API funcione localmente, é obrigatório configurar o ambiente do banco de dados relacional que receberá as conexões do Hibernate/JPA.

1. **Instalação:** Faça o download e instale o [PostgreSQL](https://www.postgresql.org/download/) compatível com o seu sistema operacional.
2. **Credenciais do Servidor:** Durante a instalação (ou configurando um novo servidor via pgAdmin), defina as credenciais de acesso padrão exigidas pelo `application.properties` da API:
   * **Usuário:** `postgres`
   * **Senha:** `postgres`
3. **Criação do Banco de Dados:** Abra o seu gerenciador de banco de dados (pgAdmin, DBeaver ou psql) e crie um banco de dados vazio com o nome exato: `cinewatch`.
4. **Execução do Script SQL:** Localize o script SQL fornecido com a estrutura das tabelas (CREATE TABLE e chaves estrangeiras) e execute-o dentro do banco `cinewatch` para criar a modelagem inicial. O JPA está configurado como `update`, garantindo que os dados não sejam apagados ao reiniciar o servidor.

## Como Executar a API

1. Abra a pasta `api/` do projeto na sua IDE (recomendado: IntelliJ IDEA).
2. Sincronize o projeto para que o Maven baixe todas as dependências listadas no `pom.xml` (Spring Boot Starter, PostgreSQL Driver, Lombok).
3. Localize e execute o método `main` no arquivo raiz `CinewatchApplication.java`.
4. Acompanhe o log no console. A API estará pronta para receber requisições quando exibir a mensagem indicando que o Tomcat iniciou na porta `8080`.

## Visão Geral dos Endpoints Principais

A API opera localmente na URL base `http://localhost:8080` e aceita interações no formato JSON.

* **`/api/usuarios` (POST, GET):** Cadastro de novos perfis e consulta de informações.
* **`/api/watchlist` (POST, GET, PATCH, DELETE):** Gerenciamento da lista de filmes de cada usuário, permitindo adicionar obras através do `imdbId` e alternar o status entre `pendente` e `visto`.
* **`/api/comentarios` (POST, GET):** Inserção e consulta de opiniões e avaliações textuais vinculadas diretamente ao `imdbId`.
* **`/api/grupos` (POST, GET):** Criação de grupos sociais de cinema. O criador é automaticamente inserido na relação de membros.
* **`/api/votacoes` (POST, GET):** Ecossistema social que permite iniciar enquetes dentro de um grupo, adicionar filmes como opções de escolha e registrar os votos individuais, garantindo a relação única entre usuário, opção e votação.
* **`/api/categorias` (POST, GET):** Criação de tags temáticas e vinculação destas aos filmes (`imdbId`) utilizando persistência nativa SQL (Native Queries).