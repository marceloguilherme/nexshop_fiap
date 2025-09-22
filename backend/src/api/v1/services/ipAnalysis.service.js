const IPAnalysis = require('../../../app/models/IPAnalysis');

/**
 * Serviço para análise de IP e geolocalização
 */
class IPAnalysisService {
    constructor() {
        // Em produção, isso seria uma conexão com banco de dados
        this.ipDatabase = new Map();
        this.blacklistedIPs = new Set();
        this.suspiciousIPs = new Set();
        
        // Carrega IPs suspeitos conhecidos
        this.loadKnownSuspiciousIPs();
    }

    /**
     * Carrega IPs suspeitos conhecidos
     */
    loadKnownSuspiciousIPs() {
        // Lista de IPs conhecidos por serem suspeitos
        const knownSuspicious = [
            '127.0.0.1', // Localhost para teste
            '192.168.1.1', // Gateway local
            '10.0.0.1' // Rede privada
        ];

        knownSuspicious.forEach(ip => {
            this.suspiciousIPs.add(ip);
        });
    }

    /**
     * Analisa um IP usando múltiplas APIs
     */
    async analyzeIP(ipAddress) {
        try {
            // Verifica se já existe no cache
            const cached = this.ipDatabase.get(ipAddress);
            if (cached && this.isCacheValid(cached)) {
                console.log(`IP ${ipAddress} encontrado no cache`);
                return cached;
            }

            console.log(`Analisando IP: ${ipAddress}`);

            // Remove prefixo IPv6 para IPs locais
            const cleanIP = this.cleanIPAddress(ipAddress);

            // Ignora IPs privados/locais para análise externa
            if (this.isPrivateIP(cleanIP)) {
                return this.analyzePrivateIP(cleanIP);
            }

            // Análise usando múltiplas APIs
            const analysisResults = await Promise.allSettled([
                this.analyzeWithIPAPI(cleanIP),
                this.analyzeWithIPGeolocation(cleanIP),
                this.analyzeWithAbuseIPDB(cleanIP),
                this.analyzeWithVirusTotal(cleanIP)
            ]);

            // Combina resultados de todas as APIs
            const combinedResult = this.combineAnalysisResults(analysisResults, cleanIP);
            
            // Cria objeto de análise
            const ipAnalysis = new IPAnalysis(combinedResult);
            ipAnalysis.calculateRiskScore();

            // Armazena no cache
            this.ipDatabase.set(ipAddress, ipAnalysis);

            console.log(`Análise do IP ${ipAddress} concluída. Score: ${ipAnalysis.riskScore}`);
            return ipAnalysis;

        } catch (error) {
            console.error(`Erro ao analisar IP ${ipAddress}:`, error);
            return this.createFallbackAnalysis(ipAddress);
        }
    }

    /**
     * Análise usando IP-API (gratuita)
     */
    async analyzeWithIPAPI(ip) {
        try {
            const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,lat,lon,timezone,isp,org,as,query,proxy,hosting,mobile`);
            const data = await response.json();

            if (data.status === 'success') {
                return {
                    country: data.country,
                    countryCode: data.countryCode,
                    region: data.regionName,
                    city: data.city,
                    latitude: data.lat,
                    longitude: data.lon,
                    timezone: data.timezone,
                    isp: data.isp,
                    organization: data.org,
                    asn: data.as,
                    isProxy: data.proxy || false,
                    isHosting: data.hosting || false,
                    isMobile: data.mobile || false
                };
            }
            throw new Error(data.message || 'API error');
        } catch (error) {
            console.warn(`Erro na IP-API para ${ip}:`, error.message);
            return null;
        }
    }

    /**
     * Análise usando IPGeolocation (alternativa)
     */
    async analyzeWithIPGeolocation(ip) {
        try {
            const response = await fetch(`https://api.ipgeolocation.io/ipgeo?apiKey=free&ip=${ip}`);
            const data = await response.json();

            if (data.ip) {
                return {
                    country: data.country_name,
                    countryCode: data.country_code2,
                    region: data.state_prov,
                    city: data.city,
                    latitude: parseFloat(data.latitude),
                    longitude: parseFloat(data.longitude),
                    timezone: data.time_zone?.name,
                    isp: data.isp,
                    organization: data.organization,
                    isMobile: data.mobile || false
                };
            }
            throw new Error('API error');
        } catch (error) {
            console.warn(`Erro na IPGeolocation para ${ip}:`, error.message);
            return null;
        }
    }

    /**
     * Análise usando AbuseIPDB (para detecção de abuso)
     */
    async analyzeWithAbuseIPDB(ip) {
        try {
            // Simulação - em produção, usar API real com chave
            const response = await fetch(`https://api.abuseipdb.com/api/v2/check?ipAddress=${ip}&maxAgeInDays=90&verbose`, {
                headers: {
                    'Key': 'YOUR_API_KEY', // Substituir por chave real
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                return {
                    threatLevel: this.mapAbuseScoreToThreatLevel(data.data?.abuseConfidencePercentage || 0),
                    isBlacklisted: (data.data?.abuseConfidencePercentage || 0) > 75
                };
            }
            return null;
        } catch (error) {
            console.warn(`Erro na AbuseIPDB para ${ip}:`, error.message);
            return null;
        }
    }

    /**
     * Análise usando VirusTotal (para detecção de malware)
     */
    async analyzeWithVirusTotal(ip) {
        try {
            // Simulação - em produção, usar API real
            const response = await fetch(`https://www.virustotal.com/api/v3/ip_addresses/${ip}`, {
                headers: {
                    'x-apikey': 'YOUR_API_KEY' // Substituir por chave real
                }
            });

            if (response.ok) {
                const data = await response.json();
                const malicious = data.data?.attributes?.last_analysis_stats?.malicious || 0;
                return {
                    threatLevel: malicious > 5 ? 'HIGH' : malicious > 0 ? 'MEDIUM' : 'LOW',
                    isBlacklisted: malicious > 10
                };
            }
            return null;
        } catch (error) {
            console.warn(`Erro na VirusTotal para ${ip}:`, error.message);
            return null;
        }
    }

    /**
     * Combina resultados de múltiplas APIs
     */
    combineAnalysisResults(results, ip) {
        const combined = {
            ipAddress: ip,
            threatLevel: 'LOW',
            isBlacklisted: false
        };

        // Combina dados de geolocalização
        results.forEach(result => {
            if (result.status === 'fulfilled' && result.value) {
                Object.assign(combined, result.value);
            }
        });

        // Determina o nível de ameaça mais alto
        const threatLevels = results
            .filter(r => r.status === 'fulfilled' && r.value?.threatLevel)
            .map(r => r.value.threatLevel);

        if (threatLevels.includes('CRITICAL')) combined.threatLevel = 'CRITICAL';
        else if (threatLevels.includes('HIGH')) combined.threatLevel = 'HIGH';
        else if (threatLevels.includes('MEDIUM')) combined.threatLevel = 'MEDIUM';

        // Verifica se está na blacklist
        combined.isBlacklisted = results.some(r => 
            r.status === 'fulfilled' && r.value?.isBlacklisted
        );

        return combined;
    }

    /**
     * Analisa IP privado/local
     */
    analyzePrivateIP(ip) {
        const analysis = new IPAnalysis({
            ipAddress: ip,
            country: 'Local',
            countryCode: 'LOCAL',
            region: 'Local Network',
            city: 'Local',
            isp: 'Local Network',
            organization: 'Private Network',
            threatLevel: 'LOW',
            isProxy: false,
            isVpn: false,
            isTor: false,
            isHosting: false,
            isDatacenter: false,
            isMobile: false
        });

        // IPs locais têm score baixo, exceto se estiverem na lista suspeita
        if (this.suspiciousIPs.has(ip)) {
            analysis.threatLevel = 'MEDIUM';
            analysis.riskScore = 30;
        } else {
            analysis.riskScore = 5;
        }

        this.ipDatabase.set(ip, analysis);
        return analysis;
    }

    /**
     * Cria análise de fallback em caso de erro
     */
    createFallbackAnalysis(ip) {
        const analysis = new IPAnalysis({
            ipAddress: ip,
            country: 'Unknown',
            countryCode: 'UNKNOWN',
            region: 'Unknown',
            city: 'Unknown',
            threatLevel: 'MEDIUM', // Desconhecido = médio risco
            isProxy: false,
            isVpn: false,
            isTor: false,
            isHosting: false,
            isDatacenter: false,
            isMobile: false
        });

        analysis.riskScore = 25; // Score médio para IPs desconhecidos
        this.ipDatabase.set(ip, analysis);
        return analysis;
    }

    /**
     * Verifica se o IP está na blacklist
     */
    isIPBlacklisted(ip) {
        return this.blacklistedIPs.has(ip) || 
               this.ipDatabase.get(ip)?.isBlacklisted || 
               false;
    }

    /**
     * Adiciona IP à blacklist
     */
    blacklistIP(ip, reason = 'Manual blacklist') {
        this.blacklistedIPs.add(ip);
        const analysis = this.ipDatabase.get(ip);
        if (analysis) {
            analysis.isBlacklisted = true;
            analysis.blacklistReasons.push({
                reason,
                timestamp: new Date().toISOString()
            });
        }
    }

    /**
     * Remove IP da blacklist
     */
    whitelistIP(ip) {
        this.blacklistedIPs.delete(ip);
        const analysis = this.ipDatabase.get(ip);
        if (analysis) {
            analysis.isBlacklisted = false;
        }
    }

    /**
     * Registra tentativa de fraude
     */
    recordFraudAttempt(ip, reason = 'Fraud attempt detected') {
        const analysis = this.ipDatabase.get(ip);
        if (analysis) {
            analysis.recordFraudAttempt(reason);
        } else {
            // Cria nova análise se não existir
            const newAnalysis = new IPAnalysis({ ipAddress: ip });
            newAnalysis.recordFraudAttempt(reason);
            this.ipDatabase.set(ip, newAnalysis);
        }
    }

    /**
     * Obtém estatísticas de IPs
     */
    getIPStats() {
        const analyses = Array.from(this.ipDatabase.values());
        
        return {
            totalIPs: analyses.length,
            blacklistedIPs: analyses.filter(a => a.isBlacklisted).length,
            suspiciousIPs: analyses.filter(a => a.isSuspicious()).length,
            highRiskIPs: analyses.filter(a => a.riskScore > 70).length,
            averageRiskScore: analyses.length > 0 ? 
                Math.round(analyses.reduce((sum, a) => sum + a.riskScore, 0) / analyses.length) : 0,
            topCountries: this.getTopCountries(analyses),
            topISPs: this.getTopISPs(analyses)
        };
    }

    /**
     * Obtém países mais comuns
     */
    getTopCountries(analyses) {
        const countryCount = {};
        analyses.forEach(a => {
            if (a.countryCode && a.countryCode !== 'LOCAL' && a.countryCode !== 'UNKNOWN') {
                countryCount[a.countryCode] = (countryCount[a.countryCode] || 0) + 1;
            }
        });

        return Object.entries(countryCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10)
            .map(([country, count]) => ({ country, count }));
    }

    /**
     * Obtém ISPs mais comuns
     */
    getTopISPs(analyses) {
        const ispCount = {};
        analyses.forEach(a => {
            if (a.isp && a.isp !== 'Local Network') {
                ispCount[a.isp] = (ispCount[a.isp] || 0) + 1;
            }
        });

        return Object.entries(ispCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10)
            .map(([isp, count]) => ({ isp, count }));
    }

    /**
     * Utilitários
     */
    cleanIPAddress(ip) {
        return ip.includes('::') ? ip.split(':').pop() : ip;
    }

    isPrivateIP(ip) {
        const privateRanges = [
            /^127\./, // 127.0.0.0/8
            /^10\./, // 10.0.0.0/8
            /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0/12
            /^192\.168\./, // 192.168.0.0/16
            /^::1$/, // IPv6 localhost
            /^fe80:/, // IPv6 link-local
            /^fc00:/, // IPv6 unique local
            /^fd00:/ // IPv6 unique local
        ];

        return privateRanges.some(range => range.test(ip));
    }

    isCacheValid(analysis) {
        const cacheAge = Date.now() - new Date(analysis.updatedAt).getTime();
        return cacheAge < 24 * 60 * 60 * 1000; // 24 horas
    }

    mapAbuseScoreToThreatLevel(score) {
        if (score >= 90) return 'CRITICAL';
        if (score >= 75) return 'HIGH';
        if (score >= 50) return 'MEDIUM';
        return 'LOW';
    }
}

module.exports = new IPAnalysisService();


