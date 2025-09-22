/**
 * Modelo para análise de IP e geolocalização
 */
class IPAnalysis {
    constructor(data = {}) {
        this.id = data.id || null;
        this.ipAddress = data.ipAddress || null;
        this.country = data.country || null;
        this.countryCode = data.countryCode || null;
        this.region = data.region || null;
        this.city = data.city || null;
        this.latitude = data.latitude || null;
        this.longitude = data.longitude || null;
        this.timezone = data.timezone || null;
        this.isp = data.isp || null;
        this.organization = data.organization || null;
        this.asn = data.asn || null;
        this.isProxy = data.isProxy || false;
        this.isVpn = data.isVpn || false;
        this.isTor = data.isTor || false;
        this.isHosting = data.isHosting || false;
        this.isDatacenter = data.isDatacenter || false;
        this.isMobile = data.isMobile || false;
        this.threatLevel = data.threatLevel || 'LOW'; // LOW, MEDIUM, HIGH, CRITICAL
        this.riskScore = data.riskScore || 0;
        this.isBlacklisted = data.isBlacklisted || false;
        this.blacklistReasons = data.blacklistReasons || [];
        this.firstSeen = data.firstSeen || new Date().toISOString();
        this.lastSeen = data.lastSeen || new Date().toISOString();
        this.visitCount = data.visitCount || 1;
        this.fraudAttempts = data.fraudAttempts || 0;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Calcula o score de risco baseado nos dados do IP
     */
    calculateRiskScore() {
        let score = 0;

        // Score baseado no tipo de conexão
        if (this.isProxy) score += 40;
        if (this.isVpn) score += 35;
        if (this.isTor) score += 60;
        if (this.isHosting) score += 30;
        if (this.isDatacenter) score += 25;
        if (this.isMobile) score -= 10; // Mobile é menos suspeito

        // Score baseado no país
        score += this.getCountryRiskScore();

        // Score baseado na ISP/Organização
        score += this.getISPRiskScore();

        // Score baseado em tentativas de fraude
        if (this.fraudAttempts > 0) {
            score += Math.min(this.fraudAttempts * 10, 50);
        }

        // Score baseado em blacklist
        if (this.isBlacklisted) {
            score += 70;
        }

        // Score baseado no nível de ameaça
        switch (this.threatLevel) {
            case 'CRITICAL': score += 50; break;
            case 'HIGH': score += 30; break;
            case 'MEDIUM': score += 15; break;
            case 'LOW': score += 0; break;
        }

        // Normaliza entre 0 e 100
        this.riskScore = Math.max(0, Math.min(100, score));
        return this.riskScore;
    }

    /**
     * Calcula score de risco baseado no país
     */
    getCountryRiskScore() {
        const highRiskCountries = {
            'RU': 25, 'CN': 20, 'IR': 30, 'KP': 35, 'SY': 25,
            'AF': 20, 'IQ': 15, 'LY': 15, 'SO': 20, 'YE': 15
        };

        const mediumRiskCountries = {
            'BR': 5, 'MX': 8, 'IN': 10, 'NG': 12, 'PK': 15,
            'BD': 8, 'ID': 6, 'PH': 7, 'TH': 5, 'VN': 6
        };

        if (highRiskCountries[this.countryCode]) {
            return highRiskCountries[this.countryCode];
        } else if (mediumRiskCountries[this.countryCode]) {
            return mediumRiskCountries[this.countryCode];
        }

        return 0;
    }

    /**
     * Calcula score de risco baseado na ISP
     */
    getISPRiskScore() {
        const suspiciousISPs = [
            'amazon', 'google', 'microsoft', 'digitalocean', 'linode',
            'vultr', 'ovh', 'hetzner', 'scaleway', 'aws', 'azure'
        ];

        const ispLower = (this.isp || '').toLowerCase();
        const orgLower = (this.organization || '').toLowerCase();

        for (const suspicious of suspiciousISPs) {
            if (ispLower.includes(suspicious) || orgLower.includes(suspicious)) {
                return 20;
            }
        }

        return 0;
    }

    /**
     * Verifica se o IP é suspeito
     */
    isSuspicious() {
        return this.riskScore > 50 || this.isBlacklisted || this.fraudAttempts > 2;
    }

    /**
     * Atualiza dados do IP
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
        
        // Recalcula o score de risco
        this.calculateRiskScore();
    }

    /**
     * Registra tentativa de fraude
     */
    recordFraudAttempt(reason = 'Unknown') {
        this.fraudAttempts = (this.fraudAttempts || 0) + 1;
        this.blacklistReasons.push({
            reason,
            timestamp: new Date().toISOString()
        });
        this.updatedAt = new Date().toISOString();
        
        // Se muitas tentativas, adiciona à blacklist
        if (this.fraudAttempts >= 3) {
            this.isBlacklisted = true;
        }
    }

    /**
     * Converte para objeto JSON
     */
    toJSON() {
        return {
            id: this.id,
            ipAddress: this.ipAddress,
            country: this.country,
            countryCode: this.countryCode,
            region: this.region,
            city: this.city,
            latitude: this.latitude,
            longitude: this.longitude,
            timezone: this.timezone,
            isp: this.isp,
            organization: this.organization,
            asn: this.asn,
            isProxy: this.isProxy,
            isVpn: this.isVpn,
            isTor: this.isTor,
            isHosting: this.isHosting,
            isDatacenter: this.isDatacenter,
            isMobile: this.isMobile,
            threatLevel: this.threatLevel,
            riskScore: this.riskScore,
            isBlacklisted: this.isBlacklisted,
            blacklistReasons: this.blacklistReasons,
            firstSeen: this.firstSeen,
            lastSeen: this.lastSeen,
            visitCount: this.visitCount,
            fraudAttempts: this.fraudAttempts,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

module.exports = IPAnalysis;


