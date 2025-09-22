const ipAnalysisService = require('../services/ipAnalysis.service');

/**
 * Controller para análise de IP e geolocalização
 */
class IPAnalysisController {
    /**
     * Analisa um IP
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async analyzeIP(req, res) {
        try {
            const { ip } = req.params;

            if (!ip) {
                return res.status(400).json({
                    success: false,
                    message: 'IP é obrigatório'
                });
            }

            const analysis = await ipAnalysisService.analyzeIP(ip);

            res.status(200).json({
                success: true,
                data: {
                    analysis: analysis.toJSON(),
                    recommendations: this.getRecommendations(analysis)
                }
            });

        } catch (error) {
            console.error('Erro ao analisar IP:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Lista todos os IPs analisados
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async getAllIPs(req, res) {
        try {
            const { page = 1, limit = 50, riskLevel, country } = req.query;
            
            // Em produção, isso seria uma consulta ao banco de dados
            const allAnalyses = Array.from(ipAnalysisService.ipDatabase.values())
                .map(analysis => analysis.toJSON());

            // Filtros
            let filteredAnalyses = allAnalyses;

            if (riskLevel) {
                filteredAnalyses = filteredAnalyses.filter(a => a.threatLevel === riskLevel.toUpperCase());
            }

            if (country) {
                filteredAnalyses = filteredAnalyses.filter(a => 
                    a.countryCode === country.toUpperCase() || 
                    a.country?.toLowerCase().includes(country.toLowerCase())
                );
            }

            // Paginação
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + parseInt(limit);
            const paginatedAnalyses = filteredAnalyses.slice(startIndex, endIndex);

            res.status(200).json({
                success: true,
                data: {
                    analyses: paginatedAnalyses,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total: filteredAnalyses.length,
                        pages: Math.ceil(filteredAnalyses.length / limit)
                    }
                }
            });

        } catch (error) {
            console.error('Erro ao listar IPs:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Obtém estatísticas de IPs
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async getIPStats(req, res) {
        try {
            const stats = ipAnalysisService.getIPStats();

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
     * Adiciona IP à blacklist
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async blacklistIP(req, res) {
        try {
            const { ip } = req.params;
            const { reason } = req.body;

            if (!ip) {
                return res.status(400).json({
                    success: false,
                    message: 'IP é obrigatório'
                });
            }

            ipAnalysisService.blacklistIP(ip, reason || 'Manual blacklist');

            res.status(200).json({
                success: true,
                message: `IP ${ip} adicionado à blacklist`,
                data: { ip, reason: reason || 'Manual blacklist' }
            });

        } catch (error) {
            console.error('Erro ao adicionar IP à blacklist:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Remove IP da blacklist
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async whitelistIP(req, res) {
        try {
            const { ip } = req.params;

            if (!ip) {
                return res.status(400).json({
                    success: false,
                    message: 'IP é obrigatório'
                });
            }

            ipAnalysisService.whitelistIP(ip);

            res.status(200).json({
                success: true,
                message: `IP ${ip} removido da blacklist`,
                data: { ip }
            });

        } catch (error) {
            console.error('Erro ao remover IP da blacklist:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Registra tentativa de fraude
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async recordFraudAttempt(req, res) {
        try {
            const { ip } = req.params;
            const { reason, details } = req.body;

            if (!ip) {
                return res.status(400).json({
                    success: false,
                    message: 'IP é obrigatório'
                });
            }

            ipAnalysisService.recordFraudAttempt(ip, reason || 'Fraud attempt detected');

            // Log da tentativa de fraude
            console.warn(`Tentativa de fraude registrada:`, {
                ip,
                reason: reason || 'Fraud attempt detected',
                details,
                timestamp: new Date().toISOString()
            });

            res.status(200).json({
                success: true,
                message: 'Tentativa de fraude registrada',
                data: { ip, reason: reason || 'Fraud attempt detected' }
            });

        } catch (error) {
            console.error('Erro ao registrar tentativa de fraude:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    /**
     * Obtém recomendações baseadas na análise do IP
     * @param {Object} analysis - Análise do IP
     * @returns {Array} - Lista de recomendações
     */
    getRecommendations(analysis) {
        const recommendations = [];

        if (analysis.isBlacklisted) {
            recommendations.push('IP está na blacklist - bloquear imediatamente');
        }

        if (analysis.isProxy || analysis.isVpn) {
            recommendations.push('Conexão através de proxy/VPN - solicitar verificação adicional');
        }

        if (analysis.isTor) {
            recommendations.push('Conexão através da rede Tor - alto risco de anonimato');
        }

        if (analysis.isHosting || analysis.isDatacenter) {
            recommendations.push('IP de datacenter - verificar se é um usuário legítimo');
        }

        if (analysis.fraudAttempts > 0) {
            recommendations.push(`Histórico de ${analysis.fraudAttempts} tentativas de fraude`);
        }

        if (analysis.riskScore > 80) {
            recommendations.push('Alto risco - considerar bloqueio preventivo');
        } else if (analysis.riskScore > 60) {
            recommendations.push('Risco elevado - monitorar de perto');
        } else if (analysis.riskScore > 40) {
            recommendations.push('Risco médio - verificação adicional recomendada');
        } else {
            recommendations.push('Baixo risco - proceder normalmente');
        }

        // Recomendações baseadas no país
        const highRiskCountries = ['RU', 'CN', 'IR', 'KP', 'SY'];
        if (highRiskCountries.includes(analysis.countryCode)) {
            recommendations.push('País de alto risco - verificação adicional necessária');
        }

        return recommendations;
    }

    /**
     * Análise em lote de múltiplos IPs
     * @param {Object} req - Request object
     * @param {Object} res - Response object
     */
    async analyzeBatchIPs(req, res) {
        try {
            const { ips } = req.body;

            if (!ips || !Array.isArray(ips)) {
                return res.status(400).json({
                    success: false,
                    message: 'Lista de IPs é obrigatória'
                });
            }

            if (ips.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: 'Máximo de 100 IPs por análise em lote'
                });
            }

            const results = await Promise.allSettled(
                ips.map(ip => ipAnalysisService.analyzeIP(ip))
            );

            const analyses = results.map((result, index) => ({
                ip: ips[index],
                success: result.status === 'fulfilled',
                analysis: result.status === 'fulfilled' ? result.value.toJSON() : null,
                error: result.status === 'rejected' ? result.reason.message : null
            }));

            res.status(200).json({
                success: true,
                data: {
                    analyses,
                    summary: {
                        total: ips.length,
                        successful: analyses.filter(a => a.success).length,
                        failed: analyses.filter(a => !a.success).length
                    }
                }
            });

        } catch (error) {
            console.error('Erro na análise em lote:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }
}

module.exports = new IPAnalysisController();


