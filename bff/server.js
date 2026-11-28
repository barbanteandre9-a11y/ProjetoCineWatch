require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const movieRoutes = require('./routes/movieRoutes')

const app = express();

const PORT = process.env.PORT || 3000;

const JAVA_API_URL =
    process.env.JAVA_API_URL || 'http://localhost:8080/api';

const FRONTEND_URL =
    process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware de rastreamento e logs
app.use((req, res, next) => {
    req.requestId = crypto.randomUUID();

    res.setHeader('X-Request-Id', req.requestId);

    const inicio = Date.now();

    console.log(`\n[BFF - ${new Date().toLocaleTimeString()}]`);
    console.log(`   ID Rastreio: ${req.requestId}`);
    console.log(`   Requisição: [${req.method}] ${req.path}`);

    res.on('finish', () => {
        const duracao = Date.now() - inicio;

        console.log(
            `   [${req.requestId}] Finalizada: ` +
            `${res.statusCode} em ${duracao}ms`
        );
    });

    next();
});


app.use(cors({
    origin: FRONTEND_URL,
    exposedHeaders: ['X-Request-Id']
}));


app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        service: 'cinewatch-bff'
    });
});

app.use('/api/movies', movieRoutes);
app.use('/api', async (req, res) => {

    const rotaJava = req.url === '/' ? '' : req.url;
    const destinoFinal = `${JAVA_API_URL}${rotaJava}`;

    console.log(
        `   [${req.requestId}] Repassando: [${req.method}]`
    );

    const opcoes = {
        method: req.method,
        headers: {
            'Content-Type': 'application/json',
            'X-Request-Id': req.requestId
        },
        signal: AbortSignal.timeout(10000)
    };

    if (
        ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
        && req.body !== undefined
    ) {
        opcoes.body = JSON.stringify(req.body);
    }

    try {
        const javaResponse = await fetch(destinoFinal, opcoes);

        console.log(
            `   [${req.requestId}] Resposta Java: ` +
            `${javaResponse.status}`
        );

        if (
            javaResponse.status === 204 ||
            javaResponse.status === 304 ||
            req.method === 'HEAD'
        ) {
            return res.status(javaResponse.status).end();
        }

        const contentType =
            javaResponse.headers.get('content-type');

        if (contentType) {
            res.setHeader('Content-Type', contentType);
        }

        const data = await javaResponse.text();

        return res.status(javaResponse.status).send(data);

    } catch (error) {

        console.error(
            `   [${req.requestId}] ERRO BFF -> Java:`,
            error.message
        );

        if (error.name === 'TimeoutError') {
            return res.status(504).json({
                error: 'Tempo limite de resposta excedido',
                requestId: req.requestId
            });
        }

        return res.status(502).json({
            error: 'Falha de comunicação com a API Java',
            requestId: req.requestId
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        error: 'Rota não encontrada',
        requestId: req.requestId
    });
});

app.listen(PORT, () => {
    console.log(`Servidor BFF operando na porta ${PORT}`);
    console.log(`API Java: ${JAVA_API_URL}`);
    console.log(`Frontend autorizado: ${FRONTEND_URL}`);
});