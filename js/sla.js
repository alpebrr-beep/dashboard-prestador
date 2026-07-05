// ============================================
// sla.js - Módulo de SLA e Qualidade
// ============================================

const SLAModule = {
    chartInstances: {},
    isInitialized: false,
    
    // ===== INICIALIZAR =====
    init() {
        // Evitar múltiplas inicializações
        if (this.isInitialized) {
            console.log('⚠️ SLAModule já inicializado');
            return;
        }
        
        console.log('📂 Inicializando SLAModule...');
        this.isInitialized = true;
        this.render();
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) {
            console.warn('⚠️ container #moduleContent não encontrado!');
            return;
        }
        
        console.log('🎯 Renderizando SLA Module...');
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderSLAList();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>🎯 SLA & Qualidade</h2>
                    <p>Monitoramento de prazos, retrabalho e satisfação — Julho 2025</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-ghost" onclick="SLAModule.refresh()">
                        🔄 Atualizar
                    </button>
                    <button class="btn btn-primary" onclick="SLAModule.exportReport()">
                        📊 Exportar Relatório
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="slaStats" style="margin-top: 20px;"></div>
            
            <div class="card" style="margin-top: 20px;">
                <h3 style="margin-bottom: var(--spacing-4); font-size: 1.1rem; font-weight: 700;">📋 SLA por Prestador</h3>
                <div id="slaListContainer"></div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('slaStats');
        if (!container) return;
        
        const stats = [
            {
                label: 'SLA Geral',
                value: '94,6%',
                change: 'Meta: 92%',
                changeType: 'positive',
                icon: '🎯',
                iconColor: 'success',
                bgColor: '#16a34a',
                textColor: '#ffffff'
            },
            {
                label: 'NPS Médio',
                value: '78',
                change: 'Zona promotora',
                changeType: 'positive',
                icon: '⭐',
                iconColor: 'info',
                bgColor: 'var(--bg-solid)',
                textColor: 'var(--text)'
            },
            {
                label: 'Retrabalho',
                value: '2,8%',
                change: 'Meta: ≤ 3%',
                changeType: 'positive',
                icon: '🔄',
                iconColor: 'warning',
                bgColor: 'var(--bg-solid)',
                textColor: 'var(--text)'
            },
            {
                label: 'Tempo Médio',
                value: '2h 18m',
                change: '↓ 18 min este mês',
                changeType: 'positive',
                icon: '⏱️',
                iconColor: 'primary',
                bgColor: 'var(--bg-solid)',
                textColor: 'var(--text)'
            }
        ];
        
        container.innerHTML = stats.map(stat => `
            <div class="card" style="
                background: ${stat.bgColor};
                color: ${stat.textColor};
                border: 2px solid ${stat.iconColor === 'success' ? '#16a34a' : 'var(--line)'};
                border-radius: 16px;
                padding: 20px;
                box-shadow: ${stat.iconColor === 'success' ? '0 4px 16px rgba(22, 163, 74, 0.25)' : 'var(--shadow-soft)'};
                transition: all var(--transition);
                min-height: 140px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
            ">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                    <span class="card-title" style="
                        font-size: 0.78rem;
                        font-weight: 700;
                        color: ${stat.iconColor === 'success' ? 'rgba(255,255,255,0.9)' : 'var(--text-soft)'};
                        text-transform: uppercase;
                        letter-spacing: 0.06em;
                    ">${stat.label}</span>
                    <span class="card-icon" style="
                        width: 36px;
                        height: 36px;
                        border-radius: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 1.1rem;
                        background: ${stat.iconColor === 'success' ? 'rgba(255,255,255,0.2)' : 'var(--bg-hover)'};
                    ">${stat.icon}</span>
                </div>
                <div class="card-value" style="
                    font-size: 2rem;
                    font-weight: 800;
                    color: ${stat.textColor};
                    line-height: 1.2;
                    margin-top: 4px;
                ">${stat.value}</div>
                <span class="card-change" style="
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 0.78rem;
                    font-weight: 600;
                    margin-top: 8px;
                    padding: 4px 12px;
                    border-radius: 20px;
                    background: ${stat.iconColor === 'success' ? 'rgba(255,255,255,0.15)' : 'rgba(120, 190, 32, 0.10)'};
                    color: ${stat.iconColor === 'success' ? 'rgba(255,255,255,0.9)' : '#3E6B12'};
                    width: fit-content;
                ">
                    ${stat.change}
                </span>
            </div>
        `).join('');
    },
    
    renderSLAList() {
        const container = document.getElementById('slaListContainer');
        if (!container) return;
        
        const slaData = [
            {
                nome: 'Prática Obras',
                status: 'Excelente',
                statusClass: 'good',
                sla: 96.1,
                cor: '#16a34a'
            },
            {
                nome: 'Alpha Instalações',
                status: 'Excelente',
                statusClass: 'good',
                sla: 94.8,
                cor: '#16a34a'
            },
            {
                nome: 'InstalaLar',
                status: 'Dentro do prazo',
                statusClass: 'good',
                sla: 93.0,
                cor: '#16a34a'
            },
            {
                nome: 'Construtec Pro',
                status: 'Atenção',
                statusClass: 'warn',
                sla: 91.5,
                cor: '#f59e0b'
            },
            {
                nome: 'Nova Casa Serviços',
                status: 'Atenção',
                statusClass: 'warn',
                sla: 89.2,
                cor: '#f59e0b'
            },
            {
                nome: 'Reforma+ Express',
                status: 'Suspenso',
                statusClass: 'bad',
                sla: 74.3,
                cor: '#dc2626'
            }
        ];
        
        container.innerHTML = `
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: separate; border-spacing: 0 10px;">
                    <thead>
                        <tr>
                            <th style="text-align: left; padding: 12px 16px; color: var(--text-soft); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 700;">Prestador</th>
                            <th style="text-align: left; padding: 12px 16px; color: var(--text-soft); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 700;">Status</th>
                            <th style="text-align: left; padding: 12px 16px; color: var(--text-soft); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 700;">SLA</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${slaData.map(p => `
                            <tr style="background: var(--bg-solid, #ffffff); box-shadow: 0 2px 8px rgba(0,0,0,0.04); border-radius: 12px; transition: all 0.3s;">
                                <td style="padding: 14px 16px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); border-left: 1px solid var(--line); border-radius: 12px 0 0 12px;">
                                    <div style="display: flex; align-items: center; gap: 12px;">
                                        <div style="width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; color: white; background: ${p.cor}; flex-shrink: 0;">
                                            ${p.nome.charAt(0)}
                                        </div>
                                        <div>
                                            <strong style="color: var(--text); font-size: 0.95rem;">${p.nome}</strong>
                                        </div>
                                    </div>
                                </td>
                                <td style="padding: 14px 16px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);">
                                    <span class="status ${p.statusClass}" style="
                                        display: inline-flex;
                                        align-items: center;
                                        gap: 6px;
                                        padding: 4px 14px;
                                        border-radius: 999px;
                                        font-weight: 600;
                                        font-size: 0.78rem;
                                        background: ${p.statusClass === 'good' ? 'rgba(22, 163, 74, 0.10)' : p.statusClass === 'warn' ? 'rgba(245, 158, 11, 0.10)' : 'rgba(220, 38, 38, 0.10)'};
                                        color: ${p.cor};
                                    ">
                                        ${p.status}
                                    </span>
                                </td>
                                <td style="padding: 14px 16px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); border-right: 1px solid var(--line); border-radius: 0 12px 12px 0;">
                                    <div style="display: flex; align-items: center; gap: 14px;">
                                        <div style="flex: 1; max-width: 140px; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden;">
                                            <div style="width: ${p.sla}%; height: 100%; background: ${p.cor}; border-radius: 999px; transition: width 0.6s ease;"></div>
                                        </div>
                                        <span style="font-weight: 700; font-size: 0.95rem; min-width: 48px; color: var(--text);">${p.sla}%</span>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },
    
    // ===== EXPORTAR =====
    exportReport() {
        UI.showLoader('Gerando relatório...');
        
        setTimeout(() => {
            const slaData = [
                { nome: 'Prática Obras', sla: '96,1%', status: 'Excelente' },
                { nome: 'Alpha Instalações', sla: '94,8%', status: 'Excelente' },
                { nome: 'InstalaLar', sla: '93,0%', status: 'Dentro do prazo' },
                { nome: 'Construtec Pro', sla: '91,5%', status: 'Atenção' },
                { nome: 'Nova Casa Serviços', sla: '89,2%', status: 'Atenção' },
                { nome: 'Reforma+ Express', sla: '74,3%', status: 'Suspenso' }
            ];
            
            let report = '🎯 RELATÓRIO DE SLA E QUALIDADE\n';
            report += '='.repeat(50) + '\n\n';
            report += `📅 Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;
            
            report += '📊 RESUMO GERAL\n';
            report += '-'.repeat(40) + '\n';
            report += `SLA Geral: 94,6%\n`;
            report += `NPS Médio: 78 (Zona promotora)\n`;
            report += `Retrabalho: 2,8% (Meta: ≤ 3%)\n`;
            report += `Tempo Médio: 2h 18m\n\n`;
            
            report += '📋 SLA POR PRESTADOR\n';
            report += '-'.repeat(40) + '\n\n';
            
            slaData.forEach(p => {
                report += `${p.nome}: ${p.sla} - ${p.status}\n`;
            });
            
            const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `sla_${new Date().toISOString().slice(0,10)}.txt`;
            link.click();
            
            UI.hideLoader();
            UI.success('Relatório exportado com sucesso!');
        }, 500);
    },
    
    // ===== REFRESH =====
    refresh() {
        UI.showLoader('Atualizando...');
        setTimeout(() => {
            this.isInitialized = false;
            this.init();
            UI.hideLoader();
            UI.success('Dados atualizados!');
        }, 300);
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        // Nada adicional necessário
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderSLA() {
    console.log('🔄 renderSLA() chamado!');
    SLAModule.isInitialized = false;
    SLAModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.SLAModule = SLAModule;
window.renderSLA = renderSLA;

console.log('✅ SLA Module carregado!');