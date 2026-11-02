-- 1. Cadastro de Usuários
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Watchlist do usuário
CREATE TABLE watchlist (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    imdb_id VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('pendente', 'visto')),
    adicionado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(usuario_id, imdb_id) 
);

-- 3. Categorias de Filmes 
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE
);

-- 4. Associação de Filmes às Categorias
CREATE TABLE filme_categoria (
    imdb_id VARCHAR(20) NOT NULL,
    categoria_id INT REFERENCES categorias(id) ON DELETE CASCADE,
    PRIMARY KEY (imdb_id, categoria_id)
);

-- 5. Comentários por Filme
CREATE TABLE comentarios (
    id SERIAL PRIMARY KEY,
    imdb_id VARCHAR(20) NOT NULL,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    texto TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Grupos de Amigos
CREATE TABLE grupos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    criado_por INT REFERENCES usuarios(id) ON DELETE SET NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Membros do Grupo
CREATE TABLE grupo_membros (
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    adicionado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (grupo_id, usuario_id)
);

-- 8. Votações dentro do Grupo
CREATE TABLE votacoes (
    id SERIAL PRIMARY KEY,
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    titulo VARCHAR(150) NOT NULL,
    status VARCHAR(20) DEFAULT 'aberta' CHECK (status IN ('aberta', 'encerrada')),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Opções de Filmes na Votação
CREATE TABLE opcoes_votacao (
    id SERIAL PRIMARY KEY,
    votacao_id INT REFERENCES votacoes(id) ON DELETE CASCADE,
    imdb_id VARCHAR(20) NOT NULL,
    sugerido_por INT REFERENCES usuarios(id) ON DELETE SET NULL,
    UNIQUE(votacao_id, imdb_id) 
);

-- 10. Votos dos Usuários
CREATE TABLE votos (
    id SERIAL PRIMARY KEY,
    votacao_id INT REFERENCES votacoes(id) ON DELETE CASCADE,
    opcao_id INT REFERENCES opcoes_votacao(id) ON DELETE CASCADE,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE(votacao_id, usuario_id)
);