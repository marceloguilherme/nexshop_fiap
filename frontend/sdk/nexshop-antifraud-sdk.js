/**
 * NexShop Anti-Fraud SDK v1.0.0
 *
 * Este SDK coleta dados contextuais e comportamentais para análise de risco.
 * Ele é projetado para ser integrado em páginas de e-commerce de forma passiva.
 */

(function() {
    'use strict';

    const API_ENDPOINT = 'http://localhost:3000/api/v1/analysis';

    // Armazena os dados coletados
    const collectedData = {
        device: {},
        behavioral: {
            formFillStartTime: null,
            formFillTime: null,
            typingDynamics: [],
            pasteEvents: [],
        },
        transaction: {},
    };

    /**
     * Gera um ID de sessão único
     */
    function generateSessionId() {
        return 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Exibe o resultado da análise de forma visual
     */
    function displayAnalysisResult(result) {
        const resultContainer = document.getElementById('analysis-result');
        const resultContent = document.getElementById('result-content');
        
        if (!resultContainer || !resultContent) {
            console.error('Elementos de resultado não encontrados');
            return;
        }

        // Determina a cor e ícone baseado na decisão
        let decisionClass = '';
        let decisionIcon = '';
        let decisionText = '';
        
        switch (result.decision) {
            case 'ACCEPT':
                decisionClass = 'success';
                decisionIcon = '✅';
                decisionText = 'Aprovado';
                break;
            case 'REVIEW':
                decisionClass = 'warning';
                decisionIcon = '⚠️';
                decisionText = 'Revisão Necessária';
                break;
            case 'BLOCK':
                decisionClass = 'danger';
                decisionIcon = '❌';
                decisionText = 'Bloqueado';
                break;
            default:
                decisionClass = 'info';
                decisionIcon = 'ℹ️';
                decisionText = 'Análise Concluída';
        }

        // Cria o HTML do resultado
        const reasonsList = result.reasons.length > 0 
            ? result.reasons.map(reason => `<li>${reason}</li>`).join('')
            : '<li>Nenhum risco detectado</li>';

        resultContent.innerHTML = `
            <div class="result-header" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <span style="font-size: 2rem;">${decisionIcon}</span>
                <div>
                    <h4 style="margin: 0; color: var(--${decisionClass === 'success' ? 'primary' : decisionClass === 'warning' ? 'secondary' : 'danger'});">
                        ${decisionText}
                    </h4>
                    <p style="margin: 0.25rem 0 0 0; opacity: 0.8;">Score de Risco: <strong>${result.score}/100</strong></p>
                </div>
            </div>
            
            <div class="result-details">
                <h5>Detalhes da Análise:</h5>
                <ul style="margin: 0.5rem 0; padding-left: 1.5rem;">
                    ${reasonsList}
                </ul>
            </div>
            
            <div class="result-actions" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--card-border-color);">
                <button onclick="this.parentElement.parentElement.parentElement.style.display='none'" 
                        style="background: var(--secondary); color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer;">
                    Fechar
                </button>
                <button onclick="location.reload()" 
                        style="background: var(--primary); color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; margin-left: 0.5rem;">
                    Nova Análise
                </button>
            </div>
        `;

        // Aplica estilos baseados na decisão
        resultContainer.className = `analysis-result ${decisionClass}`;
        resultContainer.style.borderColor = decisionClass === 'success' ? 'var(--primary)' : 
                                          decisionClass === 'warning' ? 'var(--secondary)' : 'var(--danger)';
        resultContainer.style.backgroundColor = decisionClass === 'success' ? 'rgba(76, 175, 80, 0.1)' : 
                                              decisionClass === 'warning' ? 'rgba(255, 152, 0, 0.1)' : 'rgba(244, 67, 54, 0.1)';

        // Mostra o resultado
        resultContainer.style.display = 'block';
        
        // Scroll suave para o resultado
        resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /**
     * Mostra indicador de carregamento
     */
    function showLoadingState() {
        const submitBtn = document.getElementById('submit-btn');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '🔄 Analisando Segurança...';
        }
    }

    /**
     * Remove indicador de carregamento
     */
    function hideLoadingState() {
        const submitBtn = document.getElementById('submit-btn');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Finalizar Compra';
        }
    }

    /**
     * Exibe mensagem de erro
     */
    function displayError(message) {
        const resultContainer = document.getElementById('analysis-result');
        const resultContent = document.getElementById('result-content');
        
        if (!resultContainer || !resultContent) {
            console.error('Elementos de resultado não encontrados');
            return;
        }

        resultContent.innerHTML = `
            <div class="result-header" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <span style="font-size: 2rem;">❌</span>
                <div>
                    <h4 style="margin: 0; color: var(--danger);">Erro na Análise</h4>
                    <p style="margin: 0.25rem 0 0 0; opacity: 0.8;">${message}</p>
                </div>
            </div>
            
            <div class="result-actions" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--card-border-color);">
                <button onclick="this.parentElement.parentElement.parentElement.style.display='none'" 
                        style="background: var(--secondary); color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer;">
                    Fechar
                </button>
                <button onclick="location.reload()" 
                        style="background: var(--primary); color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; margin-left: 0.5rem;">
                    Tentar Novamente
                </button>
            </div>
        `;

        resultContainer.className = 'analysis-result error';
        resultContainer.style.borderColor = 'var(--danger)';
        resultContainer.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
        resultContainer.style.display = 'block';
        
        resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /**
     * Coleta dados do dispositivo (device fingerprinting básico).
     */
    function collectDeviceData() {
        let fpData = {};
        let fingerprintError = null;
        
        // Adiciona os dados do FingerprintJS, se disponíveis na janela global
        if (window.fpResult && window.fpResult.visitorId) {
            fpData = {
                visitorId: window.fpResult.visitorId,
                components: window.fpResult.components || {},
            };
            console.log('SDK: FingerprintJS carregado com sucesso');
        } else {
            // Gera um visitorId fallback se o FingerprintJS não estiver disponível
            fpData = {
                visitorId: 'fallback_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                components: {},
            };
            fingerprintError = 'FingerprintJS não disponível, usando ID fallback';
            console.warn('SDK: FingerprintJS não disponível, usando fallback');
        }

        try {
            collectedData.device = {
                ...fpData, // Adiciona os dados do FingerprintJS primeiro
                userAgent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                screen: {
                    width: window.screen.width,
                    height: window.screen.height,
                    colorDepth: window.screen.colorDepth,
                },
                timezoneOffset: new Date().getTimezoneOffset(),
                // Dados adicionais para melhor fingerprinting
                canvas: getCanvasFingerprint(),
                webgl: getWebGLFingerprint(),
                audio: getAudioFingerprint(),
                fonts: getFontFingerprint(),
                plugins: getPluginFingerprint(),
                hardware: getHardwareFingerprint(),
                fingerprintError: fingerprintError, // Adiciona informação sobre erros
            };
            
            console.log('SDK: Dados do dispositivo coletados com sucesso');
            if (fingerprintError) {
                console.warn('SDK: Aviso -', fingerprintError);
            }
        } catch (error) {
            console.error('SDK: Erro ao coletar dados do dispositivo:', error);
            // Coleta dados básicos mesmo em caso de erro
            collectedData.device = {
                ...fpData,
                userAgent: navigator.userAgent || 'unknown',
                language: navigator.language || 'unknown',
                platform: navigator.platform || 'unknown',
                screen: {
                    width: window.screen?.width || 0,
                    height: window.screen?.height || 0,
                    colorDepth: window.screen?.colorDepth || 0,
                },
                timezoneOffset: new Date().getTimezoneOffset(),
                fingerprintError: 'Erro na coleta de dados: ' + error.message,
            };
        }
    }

    /**
     * Gera fingerprint do canvas
     */
    function getCanvasFingerprint() {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return 'not_supported';
            }
            ctx.textBaseline = 'top';
            ctx.font = '14px Arial';
            ctx.fillText('Canvas fingerprint', 2, 2);
            return canvas.toDataURL();
        } catch (e) {
            console.warn('SDK: Canvas fingerprint bloqueado:', e.message);
            return 'blocked';
        }
    }

    /**
     * Gera fingerprint do WebGL
     */
    function getWebGLFingerprint() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) return 'not_supported';
            
            return {
                vendor: gl.getParameter(gl.VENDOR),
                renderer: gl.getParameter(gl.RENDERER),
                version: gl.getParameter(gl.VERSION)
            };
        } catch (e) {
            return 'blocked';
        }
    }

    /**
     * Gera fingerprint do áudio
     */
    function getAudioFingerprint() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const analyser = audioContext.createAnalyser();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(analyser);
            analyser.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            return 'supported';
        } catch (e) {
            return 'blocked';
        }
    }

    /**
     * Detecta fontes instaladas
     */
    function getFontFingerprint() {
        const testFonts = [
            'Arial', 'Helvetica', 'Times New Roman', 'Courier New',
            'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Comic Sans MS',
            'Trebuchet MS', 'Arial Black', 'Impact'
        ];
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const baseFont = '72px monospace';
        const testString = 'mmmmmmmmmmlli';
        
        ctx.font = baseFont;
        const baseWidth = ctx.measureText(testString).width;
        
        const detectedFonts = [];
        testFonts.forEach(font => {
            ctx.font = `72px ${font}, monospace`;
            if (ctx.measureText(testString).width !== baseWidth) {
                detectedFonts.push(font);
            }
        });
        
        return detectedFonts;
    }

    /**
     * Detecta plugins instalados
     */
    function getPluginFingerprint() {
        const plugins = [];
        for (let i = 0; i < navigator.plugins.length; i++) {
            plugins.push(navigator.plugins[i].name);
        }
        return plugins;
    }

    /**
     * Detecta informações de hardware
     */
    function getHardwareFingerprint() {
        return {
            cores: navigator.hardwareConcurrency || 'unknown',
            memory: navigator.deviceMemory || 'unknown',
            connection: navigator.connection ? {
                effectiveType: navigator.connection.effectiveType,
                downlink: navigator.connection.downlink,
                rtt: navigator.connection.rtt
            } : 'unknown'
        };
    }

    /**
     * Inicia a coleta de dados comportamentais.
     */
    function startBehavioralCollection() {
        const form = document.getElementById('checkout-form');
        if (!form) return;

        let lastKeyupTime = null;
        const keyPressTimestamps = {}; // Armazena o timestamp de início de cada tecla pressionada

        // Marca o início da interação com o formulário
        form.addEventListener('focusin', () => {
            if (!collectedData.behavioral.formFillStartTime) {
                collectedData.behavioral.formFillStartTime = Date.now();
            }
        }, true);

        // Captura o início do pressionamento da tecla
        form.addEventListener('keydown', (e) => {
            if (e.target.tagName !== 'INPUT' || keyPressTimestamps[e.key]) return;
            
            const now = Date.now();
            keyPressTimestamps[e.key] = {
                startTime: now,
                flightTime: lastKeyupTime ? now - lastKeyupTime : 0,
            };
        }, true);

        // Captura o fim do pressionamento, calcula a duração e armazena
        form.addEventListener('keyup', (e) => {
            if (e.target.tagName !== 'INPUT' || !keyPressTimestamps[e.key]) return;

            const now = Date.now();
            lastKeyupTime = now;

            const pressData = keyPressTimestamps[e.key];
            const dwellTime = now - pressData.startTime;

            collectedData.behavioral.typingDynamics.push({
                key: e.key,
                target: e.target.id,
                dwellTime,
                flightTime: pressData.flightTime,
            });

            delete keyPressTimestamps[e.key]; // Limpa para a próxima vez que a tecla for pressionada
        }, true);

        // Detecta eventos de "colar"
        form.addEventListener('paste', (e) => {
            if (e.target.tagName !== 'INPUT') return;

            collectedData.behavioral.pasteEvents.push({
                target: e.target.id,
                timestamp: Date.now(),
            });
            console.log(`SDK: Evento de 'colar' detectado no campo #${e.target.id}`);
        }, true);

        console.log('SDK: Coleta de dados comportamentais (biometria de digitação) iniciada.');
    }

    /**
     * Intercepta o envio do formulário para enviar os dados para análise.
     */
    function setupFormInterceptor() {
        const form = document.getElementById('checkout-form');
        if (!form) {
            console.error('SDK Error: Formulário com ID "checkout-form" não encontrado.');
            return;
        }

        form.addEventListener('submit', async (event) => {
            event.preventDefault(); // Impede o envio padrão do formulário

            // Mostra indicador de carregamento
            showLoadingState();

            try {
                // Finaliza a coleta de tempo
                if (collectedData.behavioral.formFillStartTime) {
                    collectedData.behavioral.formFillTime = Date.now() - collectedData.behavioral.formFillStartTime;
                }

                // Coleta dados da transação do formulário
                const formData = new FormData(form);
                collectedData.transaction = {
                    amount: parseFloat(formData.get('amount')),
                };

                console.log('SDK: Enviando dados para análise...', collectedData);

            // Primeiro, envia dados do fingerprint para a API de fingerprints
            if (collectedData.device.visitorId) {
                try {
                    const fingerprintResponse = await fetch('http://localhost:3000/api/v1/fingerprints', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            visitorId: collectedData.device.visitorId,
                            sessionId: generateSessionId(),
                            deviceData: collectedData.device,
                            components: collectedData.device.components
                        }),
                    });
                    
                    if (fingerprintResponse.ok) {
                        const fingerprintResult = await fingerprintResponse.json();
                        console.log('SDK: Fingerprint registrado com sucesso', fingerprintResult);
                    }
                } catch (error) {
                    console.warn('SDK: Erro ao registrar fingerprint:', error);
                }
            }

            // Depois, envia dados para análise de risco
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(collectedData),
            });

            const result = await response.json();

                // Exibe o resultado na interface visual
                displayAnalysisResult(result);

                // Aqui, em um cenário real, você decidiria se submete o formulário ou não
                // Ex: if (result.decision === 'ACCEPT') { form.submit(); }
            } catch (error) {
                console.error('SDK: Erro durante a análise:', error);
                displayError('Erro durante a análise de segurança. Tente novamente.');
            } finally {
                // Remove o indicador de carregamento
                hideLoadingState();
            }
        });
    }

    // Inicia a execução do SDK
    function init() {
        console.log('SDK Antifraude NexShop inicializado.');
        collectDeviceData();
        startBehavioralCollection();
        setupFormInterceptor();
    }

    // Garante que o DOM está carregado antes de executar
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();