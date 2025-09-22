document.addEventListener('DOMContentLoaded', () => {
    let decisionsChart = null;
    const API_URL = 'http://localhost:3000/api/v1/analysis';

    const tableBody = document.querySelector('#analyses-table tbody');
    const refreshBtn = document.getElementById('refresh-btn');
    const clearBtn = document.getElementById('clear-btn');

    const simGoodBtn = document.getElementById('sim-good');
    const simReviewBtn = document.getElementById('sim-review');
    const simBlockBtn = document.getElementById('sim-block');

    const modal = document.getElementById('details-modal');
    const modalContent = document.getElementById('modal-content');
    const modalAnalysisId = document.getElementById('modal-analysis-id');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalCloseFooterBtn = document.getElementById('modal-close-footer-btn');

    const showForensicsBtn = document.getElementById('show-forensics-btn');
    const forensicsModal = document.getElementById('forensics-modal');
    const forensicsModalCloseBtn = document.getElementById('forensics-modal-close-btn');
    const forensicsModalCloseFooterBtn = document.getElementById('forensics-modal-close-footer-btn');

    const getDecisionBadge = (decision) => {
        const decisionClass = decision.toLowerCase();
        return `<span class="badge ${decisionClass}">${decision}</span>`;
    };

    const fetchAnalyses = async () => {
        refreshBtn.setAttribute('aria-busy', 'true');
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Carregando dados...</td></tr>';

        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Falha ao buscar dados da API.');
            
            const analyses = await response.json();

            updateChart(analyses);
            updateKPIs(analyses);

            if (analyses.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Nenhuma análise encontrada.</td></tr>';
                return;
            }

            tableBody.innerHTML = '';
            analyses.forEach(analysis => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${analysis.id}</td>
                    <td>${getDecisionBadge(analysis.decision)}</td>
                    <td>${analysis.score}</td>
                    <td>${analysis.ipAddress}</td>
                    <td>${analysis.ipGeo?.countryCode || '-'}</td>
                    <td title="${analysis.ipGeo?.organization || ''}">${(analysis.ipGeo?.isp || '-').slice(0,20)}</td>
                    <td>${new Date(analysis.createdAt).toLocaleString('pt-BR')}</td>
                    <td>
                        <button class="outline action-btn" data-id="${analysis.id}">
                            <svg class="icon-small"><use href="#icon-eye"></use></svg>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            });

        } catch (error) {
            console.error('Erro:', error);
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--pico-color-red-500);">${error.message}</td></tr>`;
        } finally {
            refreshBtn.setAttribute('aria-busy', 'false');
        }
    };

    const updateKPIs = (analyses) => {
        const total = analyses.length;
        const accept = analyses.filter(a => a.decision === 'ACCEPT').length;
        const review = analyses.filter(a => a.decision === 'REVIEW').length;
        const block = analyses.filter(a => a.decision === 'BLOCK').length;
        const avgScore = total ? Math.round(analyses.reduce((s,a)=> s + (a.score || 0), 0) / total) : 0;
        const highRisk = analyses.filter(a => (a.score || 0) > 70).length;

        const pct = (n) => total ? ((n/total)*100).toFixed(1) + '%' : '-';

        document.getElementById('kpi-total').textContent = total;
        document.getElementById('kpi-accept').textContent = accept;
        document.getElementById('kpi-review').textContent = review;
        document.getElementById('kpi-block').textContent = block;
        document.getElementById('kpi-avg-score').textContent = avgScore;

        document.getElementById('kpi-total-trend').textContent = `${pct(total)} do total analisado`;
        document.getElementById('kpi-accept-rate').textContent = `${pct(accept)} aprovadas`;
        document.getElementById('kpi-review-rate').textContent = `${pct(review)} em revisão`;
        document.getElementById('kpi-block-rate').textContent = `${pct(block)} bloqueadas`;
        document.getElementById('kpi-highrisk').textContent = `${pct(highRisk)} alto risco`;
    };

    const updateChart = (analyses) => {
        const ctx = document.getElementById('decisions-chart').getContext('2d');
        const decisionCounts = analyses.reduce((acc, curr) => {
            acc[curr.decision] = (acc[curr.decision] || 0) + 1;
            return acc;
        }, {});
    
        const data = {
            labels: ['Aprovado (ACCEPT)', 'Revisão (REVIEW)', 'Bloqueado (BLOCK)'],
            datasets: [{
                label: 'Distribuição de Decisões',
                data: [
                    decisionCounts['ACCEPT'] || 0,
                    decisionCounts['REVIEW'] || 0,
                    decisionCounts['BLOCK'] || 0,
                ],
                backgroundColor: [
                    'rgba(40, 167, 69, 0.7)',  // Green
                    'rgba(255, 193, 7, 0.7)',   // Yellow
                    'rgba(220, 53, 69, 0.7)',   // Red
                ],
                borderColor: [
                    'rgba(40, 167, 69, 1)',
                    'rgba(255, 193, 7, 1)',
                    'rgba(220, 53, 69, 1)',
                ],
                borderWidth: 1
            }]
        };
    
        if (decisionsChart) {
            decisionsChart.destroy();
        }
    
        decisionsChart = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
            },
        });
    };

    const showDetails = (analysis) => {
        modalAnalysisId.textContent = analysis.id;
        
        const ip = analysis.ipGeo || {};
        const device = analysis.device || {};
        const behavioral = analysis.behavioral || {};
        const detailsHtml = `
            <div class="grid-two">
                <div>
                    <h6>Resumo</h6>
            <p><strong>Decisão:</strong> ${getDecisionBadge(analysis.decision)}</p>
            <p><strong>Score de Risco:</strong> ${analysis.score}</p>
            <p><strong>Data:</strong> ${new Date(analysis.createdAt).toLocaleString('pt-BR')}</p>
                    <p><strong>Visitor ID:</strong> ${analysis.visitorId || device.visitorId || '-'}</p>
                </div>
                <div>
                    <h6>IP e Geolocalização</h6>
                    <p><strong>IP:</strong> ${analysis.ipAddress}</p>
                    <p><strong>País:</strong> ${ip.country || '-'} (${ip.countryCode || '-'})</p>
                    <p><strong>Cidade/Região:</strong> ${ip.city || '-'} / ${ip.region || '-'}</p>
                    <p><strong>ISP:</strong> ${ip.isp || '-'}</p>
                </div>
                <div>
                    <h6>Dispositivo</h6>
                    <p><strong>User-Agent:</strong></p>
                    <pre>${(device.userAgent || '-')}</pre>
                </div>
                <div>
                    <h6>Comportamento</h6>
                    <p><strong>Tempo de preenchimento:</strong> ${behavioral.formFillTime || '-'} ms</p>
                    <p><strong>Eventos de colar:</strong> ${(behavioral.pasteEvents || []).length}</p>
                    <p><strong>Amostras de digitação:</strong> ${(behavioral.typingDynamics || []).length}</p>
                </div>
            </div>
            <hr>
            <h6>Motivos da Pontuação</h6>
            ${analysis.reasons.length > 0 
                ? `<ul>${analysis.reasons.map(r => `<li>${r}</li>`).join('')}</ul>` 
                : '<p>Nenhum risco específico detectado.</p>'
            }
        `;
        modalContent.innerHTML = detailsHtml;
        modal.showModal();
    };

    const simulateTransaction = async (type) => {
        let data;
        switch (type) {
            case 'good':
                data = { behavioral: { formFillTime: 15000 }, device: { visitorId: `good-user-${Date.now()}` }, transaction: { amount: 250.50 } };
                break;
            case 'review':
                data = { behavioral: { formFillTime: 1000 }, device: { components: { incognito: { value: true } }, visitorId: `review-user-${Date.now()}` }, transaction: { amount: 15.75 } };
                break;
            case 'block':
                data = { behavioral: { pasteEvents: [{ target: 'card-number' }] }, device: { components: { incognito: { value: true } }, userAgent: 'Googlebot/2.1', visitorId: `block-user-${Date.now()}` }, transaction: { amount: 1.99 } };
                break;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Falha ao simular transação.');
            
            // Atualiza a lista após a simulação
            await fetchAnalyses();

        } catch (error) {
            console.error('Erro na simulação:', error);
            alert(error.message);
        }
    };

    const clearDatabase = async () => {
        if (!confirm('Tem certeza que deseja apagar TODAS as análises? Esta ação não pode ser desfeita.')) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/clear`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Falha ao limpar o banco de dados.');
            
            await fetchAnalyses(); // Atualiza a tabela, que agora estará vazia

        } catch (error) {
            console.error('Erro ao limpar:', error);
            alert(error.message);
        }
    };

    // Event Listeners
    refreshBtn.addEventListener('click', fetchAnalyses);
    clearBtn.addEventListener('click', clearDatabase);

    simGoodBtn.addEventListener('click', () => simulateTransaction('good'));
    simReviewBtn.addEventListener('click', () => simulateTransaction('review'));
    simBlockBtn.addEventListener('click', () => simulateTransaction('block'));

    tableBody.addEventListener('click', async (e) => {
        const button = e.target.closest('button[data-id]');
        if (button) {
            const analysisId = button.dataset.id;
            
            // Busca a análise completa para exibir no modal
            try {
                const response = await fetch(API_URL);
                const analyses = await response.json();
                const analysis = analyses.find(a => a.id == analysisId);
                if (analysis) {
                    showDetails(analysis);
                }
            } catch (error) {
                console.error('Erro ao buscar detalhes da análise:', error);
            }
        }
    });

    modalCloseBtn.addEventListener('click', () => modal.close());
    modalCloseFooterBtn.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.close();
        }
    });

    showForensicsBtn.addEventListener('click', () => forensicsModal.showModal());
    forensicsModalCloseBtn.addEventListener('click', () => forensicsModal.close());
    forensicsModalCloseFooterBtn.addEventListener('click', () => forensicsModal.close());
    forensicsModal.addEventListener('click', (e) => {
        if (e.target === forensicsModal) {
            forensicsModal.close();
        }
    });

    // Carrega os dados iniciais
    fetchAnalyses();
});