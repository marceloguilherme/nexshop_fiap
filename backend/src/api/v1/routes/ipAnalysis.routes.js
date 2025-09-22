const express = require('express');
const router = express.Router();
const ipAnalysisController = require('../controllers/ipAnalysis.controller');

/**
 * Rotas para análise de IP e geolocalização
 */

// GET /api/v1/ip-analysis/:ip - Analisa um IP específico
router.get('/:ip', async (req, res) => {
    await ipAnalysisController.analyzeIP(req, res);
});

// GET /api/v1/ip-analysis - Lista todos os IPs analisados
router.get('/', async (req, res) => {
    await ipAnalysisController.getAllIPs(req, res);
});

// GET /api/v1/ip-analysis/stats/overview - Obtém estatísticas de IPs
router.get('/stats/overview', async (req, res) => {
    await ipAnalysisController.getIPStats(req, res);
});

// POST /api/v1/ip-analysis/:ip/blacklist - Adiciona IP à blacklist
router.post('/:ip/blacklist', async (req, res) => {
    await ipAnalysisController.blacklistIP(req, res);
});

// DELETE /api/v1/ip-analysis/:ip/blacklist - Remove IP da blacklist
router.delete('/:ip/blacklist', async (req, res) => {
    await ipAnalysisController.whitelistIP(req, res);
});

// POST /api/v1/ip-analysis/:ip/fraud - Registra tentativa de fraude
router.post('/:ip/fraud', async (req, res) => {
    await ipAnalysisController.recordFraudAttempt(req, res);
});

// POST /api/v1/ip-analysis/batch - Análise em lote de múltiplos IPs
router.post('/batch', async (req, res) => {
    await ipAnalysisController.analyzeBatchIPs(req, res);
});

module.exports = router;


