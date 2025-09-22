/**
 * Modelo para armazenar dados de fingerprint do dispositivo
 */
class Fingerprint {
    constructor(data = {}) {
        this.id = data.id || null;
        this.visitorId = data.visitorId || null;
        this.sessionId = data.sessionId || null;
        this.userAgent = data.userAgent || null;
        this.language = data.language || null;
        this.platform = data.platform || null;
        this.screen = data.screen || {};
        this.timezoneOffset = data.timezoneOffset || null;
        this.components = data.components || {};
        this.riskScore = data.riskScore || 0;
        this.isKnownDevice = data.isKnownDevice || false;
        this.firstSeen = data.firstSeen || new Date().toISOString();
        this.lastSeen = data.lastSeen || new Date().toISOString();
        this.visitCount = data.visitCount || 1;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Calcula um hash simples para identificar dispositivos únicos
     */
    generateDeviceHash() {
        const components = [
            this.userAgent,
            this.platform,
            this.language,
            this.screen.width,
            this.screen.height,
            this.screen.colorDepth,
            this.timezoneOffset
        ].join('|');
        
        // Hash simples (em produção, use crypto.createHash)
        let hash = 0;
        for (let i = 0; i < components.length; i++) {
            const char = components.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(16);
    }

    /**
     * Valida se os dados do fingerprint são válidos
     */
    isValid() {
        return !!(this.visitorId && this.userAgent && this.platform);
    }

    /**
     * Atualiza dados do fingerprint
     */
    update(newData) {
        Object.keys(newData).forEach(key => {
            if (this.hasOwnProperty(key) && newData[key] !== undefined) {
                this[key] = newData[key];
            }
        });
        this.updatedAt = new Date().toISOString();
        this.lastSeen = new Date().toISOString();
        this.visitCount = (this.visitCount || 0) + 1;
    }

    /**
     * Converte para objeto JSON
     */
    toJSON() {
        return {
            id: this.id,
            visitorId: this.visitorId,
            sessionId: this.sessionId,
            userAgent: this.userAgent,
            language: this.language,
            platform: this.platform,
            screen: this.screen,
            timezoneOffset: this.timezoneOffset,
            components: this.components,
            riskScore: this.riskScore,
            isKnownDevice: this.isKnownDevice,
            firstSeen: this.firstSeen,
            lastSeen: this.lastSeen,
            visitCount: this.visitCount,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

module.exports = Fingerprint;
