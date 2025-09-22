/**
 * Script de teste para demonstrar a integração com FingerprintJS
 * Execute este script para testar as APIs de fingerprint
 */

const API_BASE = 'http://localhost:3000/api/v1';

// Dados de exemplo para teste
const testFingerprintData = {
    visitorId: 'test_visitor_' + Date.now(),
    sessionId: 'test_session_' + Date.now(),
    deviceData: {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        language: 'pt-BR',
        platform: 'Win32',
        screen: {
            width: 1920,
            height: 1080,
            colorDepth: 24
        },
        timezoneOffset: -180
    },
    components: {
        canvas: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        webgl: {
            vendor: 'Google Inc. (Intel)',
            renderer: 'Intel(R) HD Graphics 620',
            version: 'WebGL 1.0'
        },
        audio: 'supported',
        fonts: ['Arial', 'Helvetica', 'Times New Roman'],
        plugins: ['Chrome PDF Plugin', 'Chrome PDF Viewer'],
        hardware: {
            cores: 4,
            memory: 8,
            connection: {
                effectiveType: '4g',
                downlink: 10,
                rtt: 50
            }
        }
    }
};

async function testFingerprintAPI() {
    console.log('🧪 Iniciando testes da integração FingerprintJS...\n');

    try {
        // Teste 1: Criar fingerprint
        console.log('1️⃣ Testando criação de fingerprint...');
        const createResponse = await fetch(`${API_BASE}/fingerprints`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testFingerprintData)
        });
        
        const createResult = await createResponse.json();
        if (createResult.success) {
            console.log('✅ Fingerprint criado com sucesso!');
            console.log(`   - Visitor ID: ${createResult.data.fingerprint.visitorId}`);
            console.log(`   - Score de Risco: ${createResult.data.riskScore}`);
            console.log(`   - Dispositivo Conhecido: ${createResult.data.isKnownDevice ? 'Sim' : 'Não'}\n`);
        } else {
            throw new Error(createResult.message);
        }

        // Teste 2: Buscar fingerprint
        console.log('2️⃣ Testando busca de fingerprint...');
        const getResponse = await fetch(`${API_BASE}/fingerprints/${testFingerprintData.visitorId}`);
        const getResult = await getResponse.json();
        
        if (getResult.success) {
            console.log('✅ Fingerprint encontrado!');
            console.log(`   - ID: ${getResult.data.id}`);
            console.log(`   - Visitas: ${getResult.data.visitCount}\n`);
        } else {
            throw new Error(getResult.message);
        }

        // Teste 3: Analisar risco
        console.log('3️⃣ Testando análise de risco...');
        const analyzeResponse = await fetch(`${API_BASE}/fingerprints/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fingerprintData: testFingerprintData.deviceData })
        });
        
        const analyzeResult = await analyzeResponse.json();
        if (analyzeResult.success) {
            console.log('✅ Análise de risco concluída!');
            console.log(`   - Score: ${analyzeResult.data.riskScore}`);
            console.log(`   - Nível: ${analyzeResult.data.riskLevel}`);
            console.log(`   - Recomendações:`);
            analyzeResult.data.recommendations.forEach(rec => {
                console.log(`     • ${rec}`);
            });
            console.log('');
        } else {
            throw new Error(analyzeResult.message);
        }

        // Teste 4: Listar todos os fingerprints
        console.log('4️⃣ Testando listagem de fingerprints...');
        const listResponse = await fetch(`${API_BASE}/fingerprints`);
        const listResult = await listResponse.json();
        
        if (listResult.success) {
            console.log(`✅ ${listResult.data.count} fingerprints encontrados!\n`);
        } else {
            throw new Error(listResult.message);
        }

        // Teste 5: Estatísticas
        console.log('5️⃣ Testando estatísticas...');
        const statsResponse = await fetch(`${API_BASE}/fingerprints/stats/overview`);
        const statsResult = await statsResponse.json();
        
        if (statsResult.success) {
            console.log('✅ Estatísticas obtidas!');
            console.log(`   - Total de Fingerprints: ${statsResult.data.totalFingerprints}`);
            console.log(`   - Dispositivos Conhecidos: ${statsResult.data.knownDevices}`);
            console.log(`   - Novos Dispositivos: ${statsResult.data.newDevices}`);
            console.log(`   - Score Médio de Risco: ${statsResult.data.averageRiskScore}\n`);
        } else {
            throw new Error(statsResult.message);
        }

        console.log('🎉 Todos os testes passaram com sucesso!');
        console.log('\n📋 Resumo da Integração:');
        console.log('   • FingerprintJS integrado com sucesso');
        console.log('   • APIs de fingerprint funcionando');
        console.log('   • Análise de risco implementada');
        console.log('   • Sistema de monitoramento ativo');
        console.log('\n🌐 Acesse http://localhost:8080/fingerprint-admin.html para ver a interface de administração');

    } catch (error) {
        console.error('❌ Erro durante os testes:', error.message);
        console.log('\n🔧 Verifique se:');
        console.log('   • O servidor backend está rodando (npm start)');
        console.log('   • As dependências estão instaladas (npm install)');
        console.log('   • A porta 3000 está disponível');
    }
}

// Executa os testes se o script for chamado diretamente
if (typeof window === 'undefined') {
    // Node.js environment
    const fetch = require('node-fetch');
    testFingerprintAPI();
} else {
    // Browser environment
    testFingerprintAPI();
}
