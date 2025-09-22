const { calculateRisk, riskConfig } = require('../services/riskAlgorithm.service');

// Mock de dados para os testes
const baseData = {
    behavioral: {
        formFillTime: 10000, // 10 segundos (normal)
        pasteEvents: [],
        typingDynamics: [
            { key: 'N', target: 'card-name', dwellTime: 80, flightTime: 120 },
            { key: 'a', target: 'card-name', dwellTime: 95, flightTime: 110 },
            { key: 'm', target: 'card-name', dwellTime: 75, flightTime: 130 },
            { key: 'e', target: 'card-name', dwellTime: 100, flightTime: 105 },
        ]
    },
    device: {
        visitorId: 'some-unique-visitor-id',
        components: {
            incognito: { value: false },
            userAgent: { value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36' }
        }
    }
};

describe('Risk Algorithm Service', () => {

    beforeEach(() => {
        // Mock da função fetch global antes de cada teste
        global.fetch = jest.fn(() =>
            Promise.resolve({
                json: () => Promise.resolve({
                    status: 'success',
                    countryCode: 'US',
                    proxy: false,
                    hosting: false,
                }),
            })
        );
    });

    it('should return a low risk score for a legitimate user', async () => {
        const data = JSON.parse(JSON.stringify(baseData));
        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(0);
        expect(result.decision).toBe('ACCEPT');
        expect(result.reasons).toHaveLength(0);
    });

    it('should increase score for suspiciously fast form filling', async () => {
        const data = JSON.parse(JSON.stringify(baseData)); // Deep copy
        data.behavioral.formFillTime = 1500; // 1.5 segundos

        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(riskConfig.scores.FAST_FORM_FILL);
        expect(result.decision).toBe('ACCEPT'); // Ainda abaixo do threshold de REVIEW
        expect(result.reasons).toContain('Preenchimento de formulário suspeitosamente rápido.');
    });

    it('should increase score for missing visitorId', async () => {
        const data = JSON.parse(JSON.stringify(baseData));
        delete data.device.visitorId;

        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(riskConfig.scores.MISSING_FINGERPRINT);
        expect(result.decision).toBe('ACCEPT');
        expect(result.reasons).toContain('Não foi possível gerar um fingerprint completo do dispositivo.');
    });

    it('should increase score for incognito mode', async () => {
        const data = JSON.parse(JSON.stringify(baseData));
        data.device.components.incognito.value = true;

        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(riskConfig.scores.INCOGNITO_MODE);
        expect(result.decision).toBe('REVIEW');
        expect(result.reasons).toContain('Navegação em modo anônimo/privado detectada.');
    });

    it('should increase score for a bot user agent', async () => {
        const data = JSON.parse(JSON.stringify(baseData));
        data.device.components.userAgent.value = 'Googlebot/2.1';

        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(riskConfig.scores.BOT_USER_AGENT);
        expect(result.decision).toBe('REVIEW');
        expect(result.reasons).toContain('User-agent identificado como um robô.');
    });

    it('should add a high score for pasting into a sensitive field', async () => {
        const data = JSON.parse(JSON.stringify(baseData));
        data.behavioral.pasteEvents.push({ target: 'card-number', timestamp: Date.now() });

        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(riskConfig.scores.PASTE_SENSITIVE_FIELD);
        expect(result.decision).toBe('REVIEW');
        expect(result.reasons).toContain('Dados sensíveis (cartão/CVV) foram colados, indicando possível uso de dados roubados.');
    });

    it('should increase score for robotic typing patterns (low dwell time)', async () => {
        const data = JSON.parse(JSON.stringify(baseData));
        data.behavioral.typingDynamics = [
            { key: '4', dwellTime: 10, flightTime: 5 },
            { key: '1', dwellTime: 12, flightTime: 5 },
            { key: '1', dwellTime: 11, flightTime: 5 },
            { key: '1', dwellTime: 15, flightTime: 5 },
            { key: '2', dwellTime: 10, flightTime: 5 },
            { key: '2', dwellTime: 12, flightTime: 5 },
        ];

        const result = await calculateRisk(data, '8.8.8.8');

        expect(result.score).toBe(riskConfig.scores.ROBOTIC_TYPING);
        expect(result.decision).toBe('ACCEPT'); // Score ainda é baixo por si só
        expect(result.reasons).toContain('Ritmo de digitação roboticamente rápido (dwell time baixo).');
    });

    // --- Novos Testes para Reputação de IP ---

    it('should increase score for a proxy/VPN IP', async () => {
        global.fetch.mockImplementationOnce(() => Promise.resolve({
            json: () => Promise.resolve({ status: 'success', proxy: true, hosting: false, countryCode: 'US' }),
        }));
        const data = JSON.parse(JSON.stringify(baseData));
        const result = await calculateRisk(data, '1.2.3.4');
        expect(result.score).toBe(riskConfig.scores.IP_PROXY);
        expect(result.decision).toBe('REVIEW');
        expect(result.reasons).toContain('Conexão detectada através de um proxy/VPN.');
    });

    it('should increase score for a high-risk country', async () => {
        global.fetch.mockImplementationOnce(() => Promise.resolve({
            json: () => Promise.resolve({ status: 'success', proxy: false, hosting: false, countryCode: 'RU' }),
        }));
        const data = JSON.parse(JSON.stringify(baseData));
        const result = await calculateRisk(data, '5.6.7.8');
        expect(result.score).toBe(riskConfig.scores.IP_HIGH_RISK_COUNTRY);
        expect(result.decision).toBe('ACCEPT');
        expect(result.reasons).toContain('Origem da conexão de um país de alto risco (RU).');
    });

    it('should combine IP risk with other factors and block transaction', async () => {
        global.fetch.mockImplementationOnce(() => Promise.resolve({
            json: () => Promise.resolve({ status: 'success', proxy: true, hosting: true, countryCode: 'US' }), // Score: 50 (proxy) + 40 (hosting) = 90
        }));

        const data = {
            behavioral: {
                formFillTime: 1000, // Flag 1: +30
            },
            device: {
                visitorId: 'some-unique-visitor-id',
                components: {
                    incognito: { value: true }, // Flag 2: +40
                    userAgent: { value: 'A fraudulent bot' } // Flag 3: +50
                }
            }
        };

        const result = await calculateRisk(data, '9.10.11.12');

        const expectedScore =
            riskConfig.scores.IP_PROXY +
            riskConfig.scores.IP_HOSTING +
            riskConfig.scores.FAST_FORM_FILL +
            riskConfig.scores.INCOGNITO_MODE +
            riskConfig.scores.BOT_USER_AGENT;

        // O score é a soma dos riscos, limitado ao máximo definido no config.
        expect(result.score).toBe(Math.min(expectedScore, riskConfig.limits.MAX_SCORE));
        expect(result.decision).toBe('BLOCK');
        expect(result.reasons).toHaveLength(5);
        expect(result.reasons).toContain('Preenchimento de formulário suspeitosamente rápido.');
        expect(result.reasons).toContain('Navegação em modo anônimo/privado detectada.');
        expect(result.reasons).toContain('User-agent identificado como um robô.');
    });

});