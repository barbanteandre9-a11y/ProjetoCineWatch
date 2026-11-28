const BASE_URL = 'https://www.omdbapi.com/';

async function consultarOmdb(params) {
    const apiKey = process.env.OMDB_API_KEY;

    if (!apiKey) {
        throw new Error('Chave da OMDb não configurada.');
    }

    const url = new URL(BASE_URL);

    url.searchParams.set('apikey', apiKey);

    for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
    }

    const response = await fetch(url, {
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status} na OMDb`);
    }

    return response.json();
}

async function buscarFilmes(termo) {
    return consultarOmdb({
        s: termo,
        type: 'movie'
    });
}

async function buscarDetalhes(imdbId) {
    return consultarOmdb({
        i: imdbId,
        plot: 'full'
    });
}

module.exports = {
    buscarFilmes,
    buscarDetalhes
};