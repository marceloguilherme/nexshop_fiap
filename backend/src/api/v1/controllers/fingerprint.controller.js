const fingerprintService = require('../services/fingerprint.service');

/**
 * Controller para gerenciar fingerprints de dispositivos
 */
class FingerprintController {
    /**
     * Cria ou atualiza um fingerprint
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async createOrUpdateFingerprint(req, res) {
        try {
            const { visitorId, sessionId, deviceData, components } = req.body;

            if (!visitorId) {
                return res.status(400).json({
                    success: false,
                    message: 'visitorId é obrigatório'
                });
            }

            // Prepara dados do fingerprint
            const fingerprintData = {
                visitorId,
                sessionId,
                userAgent: deviceData?.userAgent,
                language: deviceData?.language,
                platform: deviceData?.platform,
                screen: deviceData?.screen,
                timezoneOffset: deviceData?.timezoneOffset,
                components: components || {}
            };

            // Cria ou atualiza o fingerprint
            const fingerprint = await fingerprintService.createOrUpdateFingerprint(fingerprintData);

            // Calcula score de risco
            const riskScore = fingerprintService.calculateRiskScore(fingerprintData);
            fingerprint.riskScore = riskScore;

            // Registra a sessão
            if (sessionId) {
                fingerprintService.registerSession(visitorId, sessionId);
            }

            // Atualiza o fingerprint com o score de risco
            const existingFingerprint = fingerprintService.findByVisitorId(visitorId);
            if (existingFingerprint) {
                existingFingerprint.riskScore = riskScore;
            }

            res.status(200).json({
                success: true,
                data: {
                    fingerprint,
                    riskScore,
                    isKnownDevice: existingFingerprint ? existingFingerprint.visitCount > 1 : false
                }
            });

        } catch (error) {
            console.error('Erro ao criar/atualizar fingerprint:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Busca fingerprint por visitorId
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async getFingerprintByVisitorId(req, res) {
        try {
            const { visitorId } = req.params;

            if (!visitorId) {
                return res.status(400).json({
                    success: false,
                    message: 'visitorId é obrigatório'
                });
            }

            const fingerprint = fingerprintService.findByVisitorId(visitorId);

            if (!fingerprint) {
                return res.status(404).json({
                    success: false,
                    message: 'Fingerprint não encontrado'
                });
            }

            res.status(200).json({
                success: true,
                data: fingerprint.toJSON()
            });

        } catch (error) {
            console.error('Erro ao buscar fingerprint:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Lista todos os fingerprints
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async getAllFingerprints(req, res) {
        try {
            const fingerprints = fingerprintService.getAllFingerprints();

            res.status(200).json({
                success: true,
                data: {
                    fingerprints,
                    count: fingerprints.length
                }
            });

        } catch (error) {
            console.error('Erro ao listar fingerprints:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Obtém estatísticas de fingerprints
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async getFingerprintStats(req, res) {
        try {
            const stats = fingerprintService.getStats();

            res.status(200).json({
                success: true,
                data: stats
            });

        } catch (error) {
            console.error('Erro ao obter estatísticas:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Analisa risco de um fingerprint
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async analyzeFingerprintRisk(req, res) {
        try {
            const { fingerprintData } = req.body;

            if (!fingerprintData) {
                return res.status(400).json({
                    success: false,
                    message: 'Dados do fingerprint são obrigatórios'
                });
            }

            const riskScore = fingerprintService.calculateRiskScore(fingerprintData);
            const existingFingerprint = fingerprintService.findByVisitorId(fingerprintData.visitorId);
            const isKnownDevice = existingFingerprint ? existingFingerprint.visitCount > 1 : false;

            // Determina nível de risco
            let riskLevel = 'LOW';
            if (riskScore > 70) riskLevel = 'HIGH';
            else if (riskScore > 40) riskLevel = 'MEDIUM';

            res.status(200).json({
                success: true,
                data: {
                    riskScore,
                    riskLevel,
                    isKnownDevice,
                    recommendations: this.getRiskRecommendations(riskScore, isKnownDevice)
                }
            });

        } catch (error) {
            console.error('Erro ao analisar risco:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Gera recomendações baseadas no score de risco
     * @param {number} riskScore - Score de risco
     * @param {boolean} isKnownDevice - Se é um dispositivo conhecido
     * @returns {Array} - Lista de recomendações
     */
    getRiskRecommendations(riskScore, isKnownDevice) {
        const recommendations = [];

        if (riskScore > 70) {
            recommendations.push('Alto risco detectado - considere verificação adicional');
            recommendations.push('Solicite autenticação de dois fatores');
        } else if (riskScore > 40) {
            recommendations.push('Risco médio - monitore a transação');
            recommendations.push('Considere verificação por SMS');
        } else {
            recommendations.push('Baixo risco - transação pode prosseguir normalmente');
        }

        if (!isKnownDevice) {
            recommendations.push('Dispositivo não reconhecido - primeira visita');
        }

        return recommendations;
    }
}

module.exports = new FingerprintController();
