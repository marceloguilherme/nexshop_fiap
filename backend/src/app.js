require('dotenv').config();

const express = require('express');
const cors = require('cors');
const analysisRoutes = require('./api/v1/routes/analysis.routes');
const fingerprintRoutes = require('./api/v1/routes/fingerprint.routes');
const ipAnalysisRoutes = require('./api/v1/routes/ipAnalysis.routes');

const app = express();

// Middlewares
app.use(cors()); // Permite requisições de origens diferentes (para o frontend)
app.use(express.json()); // Habilita o parsing de JSON no corpo das requisições

// Log de requisições (simples)
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rotas da aplicação
app.use('/api/v1/analysis', analysisRoutes);
app.use('/api/v1/fingerprints', fingerprintRoutes);
app.use('/api/v1/ip-analysis', ipAnalysisRoutes);

module.exports = app;