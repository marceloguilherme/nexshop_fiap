const fs = require('fs');
const path = require('path');
const fingerprintService = require('./fingerprint.service');
const ipAnalysisService = require('./ipAnalysis.service');
const DB_PATH = path.join(__dirname, '..', '..', '..', 'db.json');

/**
 * Módulo do Algoritmo de Risco.
 *
 * Esta é uma implementação inicial e heurística.
 * Em um sistema real, isso seria muito mais complexo, envolvendo
 * machine learning, regras dinâmicas e um banco de dados histórico.
 */

const riskConfig = {
  scores: {
    IP_PROXY: 50,
    IP_HOSTING: 40,
    IP_HIGH_RISK_COUNTRY: 30,
    IP_API_FAILURE: 5,
    IP_BLACKLISTED: 80,
    IP_VPN: 45,
    IP_TOR: 70,
    IP_DATACENTER: 35,
    IP_MOBILE: -10, // Mobile é menos suspeito
    IP_FRAUD_HISTORY: 25,
    IP_THREAT_CRITICAL: 60,
    IP_THREAT_HIGH: 40,
    IP_THREAT_MEDIUM: 20,
    PASTE_SENSITIVE_FIELD: 60,
    ROBOTIC_TYPING: 25,
    FAST_FORM_FILL: 30,
    MISSING_FINGERPRINT: 20,
    INCOGNITO_MODE: 40,
    BOT_USER_AGENT: 50,
    SUSPICIOUS_TRANSACTION_VALUE: 15,
  },
  thresholds: {
    BLOCK: 75,
    REVIEW: 30,
  },
  limits: {
    MIN_TYPING_DYNAMICS_SAMPLES: 5,
    MAX_SCORE: 100,
    MIN_DWELL_TIME_MS: 50, // Abaixo disso, é suspeito
    MAX_FORM_FILL_TIME_MS: 2000, // Abaixo disso, é suspeito
    MIN_TRANSACTION_VALUE: 5.00, // Transações abaixo disso são suspeitas
  },
  highRiskCountries: ['RU', 'CN', 'IR', 'KP', 'SY', 'AF', 'IQ', 'LY', 'SO', 'YE'], // Países de alto risco
};

const calculateRisk = async (data, ipAddress) => {
  let score = 0;
  const reasons = [];

  // --- Análise Avançada de IP com Geolocalização ---
  try {
    // Remove o prefixo IPv6 para IPs locais como '::ffff:127.0.0.1'
    const cleanIp = ipAddress.includes('::') ? ipAddress.split(':').pop() : ipAddress;

    // Análise completa do IP usando o serviço de análise
    const ipAnalysis = await ipAnalysisService.analyzeIP(cleanIp);
    
    if (ipAnalysis) {
      // Score baseado na análise de IP
      const ipRiskScore = ipAnalysis.riskScore || 0;
      score += Math.round(ipRiskScore * 0.4); // 40% do peso do score de IP

      // Análise específica de características do IP
      if (ipAnalysis.isBlacklisted) {
        score += riskConfig.scores.IP_BLACKLISTED;
        reasons.push('IP está na blacklist de segurança.');
      }

      if (ipAnalysis.isProxy) {
        score += riskConfig.scores.IP_PROXY;
        reasons.push('Conexão detectada através de um proxy.');
      }

      if (ipAnalysis.isVpn) {
        score += riskConfig.scores.IP_VPN;
        reasons.push('Conexão detectada através de VPN.');
      }

      if (ipAnalysis.isTor) {
        score += riskConfig.scores.IP_TOR;
        reasons.push('Conexão detectada através da rede Tor.');
      }

      if (ipAnalysis.isHosting || ipAnalysis.isDatacenter) {
        score += riskConfig.scores.IP_DATACENTER;
        reasons.push('IP associado a datacenter/provedor de hospedagem.');
      }

      if (ipAnalysis.isMobile) {
        score += riskConfig.scores.IP_MOBILE;
        reasons.push('Conexão móvel detectada (reduz risco).');
      }

      if (ipAnalysis.fraudAttempts > 0) {
        score += riskConfig.scores.IP_FRAUD_HISTORY;
        reasons.push(`Histórico de ${ipAnalysis.fraudAttempts} tentativas de fraude.`);
      }

      // Score baseado no nível de ameaça
      switch (ipAnalysis.threatLevel) {
        case 'CRITICAL':
          score += riskConfig.scores.IP_THREAT_CRITICAL;
          reasons.push('IP classificado como CRÍTICO por serviços de segurança.');
          break;
        case 'HIGH':
          score += riskConfig.scores.IP_THREAT_HIGH;
          reasons.push('IP classificado como ALTO RISCO por serviços de segurança.');
          break;
        case 'MEDIUM':
          score += riskConfig.scores.IP_THREAT_MEDIUM;
          reasons.push('IP classificado como MÉDIO RISCO por serviços de segurança.');
          break;
      }

      // Score baseado no país
      if (riskConfig.highRiskCountries.includes(ipAnalysis.countryCode)) {
        score += riskConfig.scores.IP_HIGH_RISK_COUNTRY;
        reasons.push(`Origem da conexão de um país de alto risco (${ipAnalysis.countryCode}).`);
      }

      // Informações adicionais para contexto
      if (ipAnalysis.country && ipAnalysis.city) {
        reasons.push(`Localização: ${ipAnalysis.city}, ${ipAnalysis.country}`);
      }

      if (ipAnalysis.isp) {
        reasons.push(`ISP: ${ipAnalysis.isp}`);
      }
    }
  } catch (error) {
    console.error('Falha ao analisar o IP:', error.message);
    // Fallback para análise básica se o serviço avançado falhar
    try {
      const cleanIp = ipAddress.includes('::') ? ipAddress.split(':').pop() : ipAddress;
      if (cleanIp !== '127.0.0.1' && cleanIp !== '1') {
        const ipApiUrl = `https://ip-api.com/json/${cleanIp}?fields=status,message,countryCode,proxy,hosting`;
        const response = await fetch(ipApiUrl);
        const ipData = await response.json();

        if (ipData.status === 'success') {
          if (ipData.proxy) {
            score += riskConfig.scores.IP_PROXY;
            reasons.push('Conexão detectada através de um proxy/VPN (análise básica).');
          }
          if (ipData.hosting) {
            score += riskConfig.scores.IP_HOSTING;
            reasons.push('IP associado a um provedor de hospedagem (análise básica).');
          }
          if (riskConfig.highRiskCountries.includes(ipData.countryCode)) {
            score += riskConfig.scores.IP_HIGH_RISK_COUNTRY;
            reasons.push(`Origem da conexão de um país de alto risco (${ipData.countryCode}) - análise básica.`);
          }
        }
      }
    } catch (fallbackError) {
      console.error('Falha na análise de fallback do IP:', fallbackError.message);
      score += riskConfig.scores.IP_API_FAILURE;
      reasons.push('Não foi possível verificar a reputação do IP.');
    }
  }

  // --- Novas Regras de Biometria Comportamental ---

  // Regra: Detecção de "copiar e colar" em campos sensíveis.
  // Este é um forte indicador de fraude (uso de dados roubados).
  if (data.behavioral?.pasteEvents?.some(e => ['card-number', 'cvv'].includes(e.target))) {
    score += riskConfig.scores.PASTE_SENSITIVE_FIELD;
    reasons.push('Dados sensíveis (cartão/CVV) foram colados, indicando possível uso de dados roubados.');
  }

  // Regra: Análise do ritmo de digitação.
  const typingDynamics = data.behavioral?.typingDynamics || [];
  if (typingDynamics.length > riskConfig.limits.MIN_TYPING_DYNAMICS_SAMPLES) { // Analisa apenas se tivermos uma amostra mínima
    const averageDwellTime = typingDynamics.reduce((acc, curr) => acc + curr.dwellTime, 0) / typingDynamics.length;

    // Duração de pressionamento de tecla muito baixa pode indicar um robô.
    if (averageDwellTime < riskConfig.limits.MIN_DWELL_TIME_MS) {
      score += riskConfig.scores.ROBOTIC_TYPING;
      reasons.push('Ritmo de digitação roboticamente rápido (dwell time baixo).');
    }
  }

  // --- Regras Anteriores ---

  // Regra 1: Análise comportamental
  // Se o tempo de preenchimento for muito rápido, pode ser um robô.
  if (data.behavioral?.formFillTime < riskConfig.limits.MAX_FORM_FILL_TIME_MS) {
    score += riskConfig.scores.FAST_FORM_FILL;
    reasons.push('Preenchimento de formulário suspeitosamente rápido.');
  }

  // Regra 2: Análise de Dispositivo (FingerprintJS)
  // Verifica se o fingerprint foi gerado e analisa componentes suspeitos
  if (!data.device?.visitorId) {
    score += riskConfig.scores.MISSING_FINGERPRINT;
    reasons.push('Não foi possível gerar um fingerprint completo do dispositivo.');
  } else {
    // Integra com o serviço de fingerprint para análise mais robusta
    try {
      const fingerprintRiskScore = fingerprintService.calculateRiskScore(data.device);
      if (fingerprintRiskScore > 50) {
        score += Math.round(fingerprintRiskScore * 0.3); // Peso de 30% do score do fingerprint
        reasons.push(`Fingerprint do dispositivo apresenta sinais suspeitos (score: ${fingerprintRiskScore})`);
      }
    } catch (error) {
      console.error('Erro ao analisar fingerprint:', error);
    }
  }

  // Regra 3: Detecção de modo anônimo/privado
  // O componente 'incognito' do FingerprintJS retorna true se o modo privado for detectado.
  if (data.device?.components?.incognito?.value === true) {
    score += riskConfig.scores.INCOGNITO_MODE;
    reasons.push('Navegação em modo anônimo/privado detectada.');
  }

  // Regra 4: User-agent de bot (ainda útil como fallback ou sinal adicional)
  const userAgent = data.device?.components?.userAgent?.value || data.device?.userAgent || '';
  if (userAgent.toLowerCase().includes('bot')) {
    score += riskConfig.scores.BOT_USER_AGENT;
    reasons.push('User-agent identificado como um robô.');
  }

  // --- Análise de Transação ---
  if (data.transaction?.amount < riskConfig.limits.MIN_TRANSACTION_VALUE) {
    score += riskConfig.scores.SUSPICIOUS_TRANSACTION_VALUE;
    reasons.push(`Valor da transação (R$ ${data.transaction?.amount.toFixed(2)}) é suspeitosamente baixo.`);
  }

  // Normaliza o score para ficar entre 0 e 100
  score = Math.min(score, riskConfig.limits.MAX_SCORE);

  // Define a decisão com base nos thresholds
  let decision = 'ACCEPT';
  if (score > riskConfig.thresholds.BLOCK) {
    decision = 'BLOCK';
  } else if (score > riskConfig.thresholds.REVIEW) {
    decision = 'REVIEW';
  }

  const result = { score, decision, reasons };

  // --- Persistência no Banco de Dados (JSON) ---
  try {
    const { visitorId } = data.device || {};
    if (visitorId) {
      // Ler o banco de dados JSON
      let db = { analyses: [], devices: {} };
      if (fs.existsSync(DB_PATH)) {
        const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
        // Garante que o arquivo não esteja vazio antes de fazer o parse
        db = fileContent ? JSON.parse(fileContent) : db;
      }

      // Adicionar a nova análise
      const analysisRecord = {
        id: (db.analyses.length || 0) + 1,
        visitorId,
        ...result,
        ipAddress,
        transactionAmount: data.transaction?.amount,
        createdAt: new Date().toISOString(),
      };
      db.analyses.push(analysisRecord);

      // Atualizar ou adicionar o dispositivo
      db.devices[visitorId] = {
        ...(db.devices[visitorId] || {}),
        lastSeen: new Date().toISOString(),
      };

      // Escrever de volta para o arquivo
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    }
  } catch (dbError) {
    console.error('Erro ao salvar a análise no banco de dados JSON:', dbError);
    // Não bloqueia a resposta ao cliente se o salvamento falhar
  }

  return result;
};

module.exports = {
  calculateRisk,
  riskConfig, // Exportado para uso nos testes
};