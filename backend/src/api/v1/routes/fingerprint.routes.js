const express = require('express');
const router = express.Router();
const fingerprintController = require('../controllers/fingerprint.controller');

/**
 * Rotas para gerenciamento de fingerprints
 */

// POST /api/v1/fingerprints - Cria ou atualiza um fingerprint
router.post('/', async (req, res) => {
    await fingerprintController.createOrUpdateFingerprint(req, res);
});

// GET /api/v1/fingerprints/:visitorId - Busca fingerprint por visitorId
router.get('/:visitorId', async (req, res) => {
    await fingerprintController.getFingerprintByVisitorId(req, res);
});

// GET /api/v1/fingerprints - Lista todos os fingerprints
router.get('/', async (req, res) => {
    await fingerprintController.getAllFingerprints(req, res);
});

// GET /api/v1/fingerprints/stats/overview - Obtém estatísticas
router.get('/stats/overview', async (req, res) => {
    await fingerprintController.getFingerprintStats(req, res);
});

// POST /api/v1/fingerprints/analyze - Analisa risco de um fingerprint
router.post('/analyze', async (req, res) => {
    await fingerprintController.analyzeFingerprintRisk(req, res);
});

module.exports = router;
