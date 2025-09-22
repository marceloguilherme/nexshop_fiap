const express = require('express');
const {
  analyzeTransaction,
  listAnalyses,
  clearAnalyses,
} = require('../controllers/analysis.controller');

const router = express.Router();

// Rota pública para submeter uma nova análise (usada pelo SDK)
router.post('/', analyzeTransaction);

// Rota para listar todas as análises (para o painel admin)
router.get('/', listAnalyses);

// Rota para limpar o banco de dados (para fins de teste no painel admin)
router.delete('/clear', clearAnalyses);

module.exports = router;