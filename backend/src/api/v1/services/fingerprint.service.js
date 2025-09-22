const Fingerprint = require('../../../app/models/Fingerprint');

/**
 * Serviço para gerenciar fingerprints de dispositivos
 */
class FingerprintService {
    constructor() {
        // Em produção, isso seria uma conexão com banco de dados
        this.fingerprints = new Map();
        this.visitorSessions = new Map();
    }

    /**
     * Cria ou atualiza um fingerprint
     * @param {Object} fingerprintData - Dados do fingerprint
     * @returns {Object} - Fingerprint criado/atualizado
     */
    async createOrUpdateFingerprint(fingerprintData) {
        try {
            const fingerprint = new Fingerprint(fingerprintData);
            
            if (!fingerprint.isValid()) {
                throw new Error('Dados de fingerprint inválidos');
            }

            // Verifica se já existe um fingerprint com o mesmo visitorId
            const existingFingerprint = this.findByVisitorId(fingerprint.visitorId);
            
            if (existingFingerprint) {
                // Atualiza fingerprint existente
                existingFingerprint.update(fingerprintData);
                console.log(`Fingerprint atualizado para visitorId: ${fingerprint.visitorId}`);
                return existingFingerprint.toJSON();
            } else {
                // Cria novo fingerprint
                fingerprint.id = this.generateId();
                fingerprint.deviceHash = fingerprint.generateDeviceHash();
                this.fingerprints.set(fingerprint.id, fingerprint);
                console.log(`Novo fingerprint criado para visitorId: ${fingerprint.visitorId}`);
                return fingerprint.toJSON();
            }
        } catch (error) {
            console.error('Erro ao criar/atualizar fingerprint:', error);
            throw error;
        }
    }

    /**
     * Busca fingerprint por visitorId
     * @param {string} visitorId - ID do visitante
     * @returns {Fingerprint|null}
     */
    findByVisitorId(visitorId) {
        for (const [id, fingerprint] of this.fingerprints) {
            if (fingerprint.visitorId === visitorId) {
                return fingerprint;
            }
        }
        return null;
    }

    /**
     * Busca fingerprint por ID
     * @param {string} id - ID do fingerprint
     * @returns {Fingerprint|null}
     */
    findById(id) {
        return this.fingerprints.get(id) || null;
    }

    /**
     * Lista todos os fingerprints
     * @returns {Array} - Lista de fingerprints
     */
    getAllFingerprints() {
        return Array.from(this.fingerprints.values()).map(fp => fp.toJSON());
    }

    /**
     * Calcula score de risco baseado no fingerprint
     * @param {Object} fingerprintData - Dados do fingerprint
     * @returns {number} - Score de risco (0-100)
     */
    calculateRiskScore(fingerprintData) {
        let riskScore = 0;
        const fingerprint = new Fingerprint(fingerprintData);

        // Verifica se é um dispositivo conhecido
        const existingFingerprint = this.findByVisitorId(fingerprint.visitorId);
        if (existingFingerprint) {
            // Dispositivo conhecido - reduz risco
            riskScore -= 20;
            
            // Se tem histórico de visitas, reduz mais o risco
            if (existingFingerprint.visitCount > 5) {
                riskScore -= 15;
            }
        } else {
            // Dispositivo novo - aumenta risco
            riskScore += 30;
        }

        // Análise de componentes do FingerprintJS
        if (fingerprint.components) {
            // Verifica se tem componentes suspeitos
            const suspiciousComponents = this.analyzeComponents(fingerprint.components);
            riskScore += suspiciousComponents * 10;
        }

        // Análise de user agent
        if (this.isSuspiciousUserAgent(fingerprint.userAgent)) {
            riskScore += 25;
        }

        // Análise de resolução de tela
        if (this.isSuspiciousScreenResolution(fingerprint.screen)) {
            riskScore += 15;
        }

        // Análise de timezone
        if (this.isSuspiciousTimezone(fingerprint.timezoneOffset)) {
            riskScore += 10;
        }

        // Normaliza score entre 0 e 100
        return Math.max(0, Math.min(100, riskScore));
    }

    /**
     * Analisa componentes do FingerprintJS em busca de sinais suspeitos
     * @param {Object} components - Componentes do FingerprintJS
     * @returns {number} - Número de componentes suspeitos
     */
    analyzeComponents(components) {
        let suspiciousCount = 0;

        // Verifica se tem canvas fingerprinting bloqueado
        if (components.canvas && components.canvas.value === 'blocked') {
            suspiciousCount++;
        }

        // Verifica se tem WebGL bloqueado
        if (components.webgl && components.webgl.value === 'blocked') {
            suspiciousCount++;
        }

        // Verifica se tem audio context bloqueado
        if (components.audio && components.audio.value === 'blocked') {
            suspiciousCount++;
        }

        // Verifica se tem font detection bloqueada
        if (components.fonts && components.fonts.value === 'blocked') {
            suspiciousCount++;
        }

        return suspiciousCount;
    }

    /**
     * Verifica se o user agent é suspeito
     * @param {string} userAgent - User agent string
     * @returns {boolean}
     */
    isSuspiciousUserAgent(userAgent) {
        if (!userAgent) return true;

        const suspiciousPatterns = [
            /bot/i,
            /crawler/i,
            /spider/i,
            /scraper/i,
            /headless/i,
            /phantom/i,
            /selenium/i,
            /puppeteer/i
        ];

        return suspiciousPatterns.some(pattern => pattern.test(userAgent));
    }

    /**
     * Verifica se a resolução de tela é suspeita
     * @param {Object} screen - Dados da tela
     * @returns {boolean}
     */
    isSuspiciousScreenResolution(screen) {
        if (!screen || !screen.width || !screen.height) return true;

        // Resoluções muito pequenas ou muito grandes podem ser suspeitas
        const area = screen.width * screen.height;
        return area < 320 * 240 || area > 3840 * 2160;
    }

    /**
     * Verifica se o timezone é suspeito
     * @param {number} timezoneOffset - Offset do timezone
     * @returns {boolean}
     */
    isSuspiciousTimezone(timezoneOffset) {
        // Timezone offset 0 pode ser suspeito (UTC)
        // Em produção, você pode ter uma lista de timezones suspeitos
        return timezoneOffset === 0;
    }

    /**
     * Gera um ID único
     * @returns {string}
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Registra uma sessão de visitante
     * @param {string} visitorId - ID do visitante
     * @param {string} sessionId - ID da sessão
     */
    registerSession(visitorId, sessionId) {
        if (!this.visitorSessions.has(visitorId)) {
            this.visitorSessions.set(visitorId, new Set());
        }
        this.visitorSessions.get(visitorId).add(sessionId);
    }

    /**
     * Obtém estatísticas de fingerprints
     * @returns {Object} - Estatísticas
     */
    getStats() {
        const totalFingerprints = this.fingerprints.size;
        const knownDevices = Array.from(this.fingerprints.values())
            .filter(fp => fp.visitCount > 1).length;
        const newDevices = totalFingerprints - knownDevices;

        return {
            totalFingerprints,
            knownDevices,
            newDevices,
            averageRiskScore: this.calculateAverageRiskScore()
        };
    }

    /**
     * Calcula score médio de risco
     * @returns {number}
     */
    calculateAverageRiskScore() {
        const fingerprints = Array.from(this.fingerprints.values());
        if (fingerprints.length === 0) return 0;

        const totalScore = fingerprints.reduce((sum, fp) => sum + (fp.riskScore || 0), 0);
        return Math.round(totalScore / fingerprints.length);
    }
}

module.exports = new FingerprintService();
