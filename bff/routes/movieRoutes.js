const express = require('express');

const {
    buscarFilmes,
    buscarDetalhes
} = require('../services/omdbService');

const router = express.Router();

router.get('/search', async (req, res) => {
    const termo = req.query.q;

    if (typeof termo !== 'string' || !termo.trim()) {
        return res.status(400).json({
            error: 'Informe o nome do filme.'
        });
    }

    try {
        const data = await buscarFilmes(termo.trim());

        if (data.Response === 'False') {
            if (data.Error === 'Movie not found!') {
                return res.json({ Search: [] });
            }

            return res.status(502).json({
                error: 'A OMDb não conseguiu realizar a busca.'
            });
        }

        return res.json(data);

    } catch (error) {
        return res.status(
            error.name === 'TimeoutError' ? 504 : 502
        ).json({
            error: 'Falha na comunicação com a OMDb.'
        });
    }
});

router.get('/:imdbId', async (req, res) => {
    const { imdbId } = req.params;

    if (!/^tt\d+$/.test(imdbId)) {
        return res.status(400).json({
            error: 'IMDb ID inválido.'
        });
    }

    try {
        const data = await buscarDetalhes(imdbId);

        if (data.Response === 'False') {
            const status = data.Error === 'Movie not found!'
                ? 404 : 502;

            return res.status(status).json({
                error: 'Não foi possível obter o filme.'
            });
        }

        return res.json(data);

    } catch (error) {
        return res.status(
            error.name === 'TimeoutError' ? 504 : 502
        ).json({
            error: 'Falha ao consultar detalhes do filme.'
        });
    }
});

module.exports = router;