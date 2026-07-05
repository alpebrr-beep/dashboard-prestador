// ============================================
// regioes.js - Módulo de Controle por Região
// ============================================

const RegioesModule = {
    chartInstances: {},
    mapaData: {},
    
    // ===== INICIALIZAR =====
    init() {
        this.loadData();
        this.render();
    },
    
    loadData() {
        this.mapaData = {
            'São Paulo': {
                prestadores: 12,
                ordens: 1284,
                sla: 94.8,
                avaliacao: 4.7,
                cor: '#0055a4'
            },
            'Rio de Janeiro': {
                prestadores: 8,
                ordens: 864,
                sla: 89.2,
                avaliacao: 4.5,
                cor: '#16a34a'
            },
            'Belo Horizonte': {
                prestadores: 6,
                ordens: 617,
                sla: 96.1,
                avaliacao: 4.8,
                cor: '#f59e0b'
            },
            'Curitiba': {
                prestadores: 4,
                ordens: 412,
                sla: 91.5,
                avaliacao: 4.6,
                cor: '#8b5cf6'
            },
            'Porto Alegre': {
                prestadores: 3,
                ordens: 305,
                sla: 93.0,
                avaliacao: 4.4,
                cor: '#ec4899'
            },
            'Salvador': {
                prestadores: 3,
                ordens: 256,
                sla: 87.5,
                avaliacao: 4.2,
                cor: '#dc2626'
            }
        };
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderMapa();
        this.renderCharts();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>🌎 Controle por Região</h2>
                    <p>Análise comparativa de desempenho por região</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-ghost" onclick="RegioesModule.refresh()">
                        🔄 Atualizar
                    </button>
                    <button class="btn btn-primary" onclick="RegioesModule.exportReport()">
                        📊 Exportar Relatório
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="regioesStats" style="margin-top: 20px;"></div>
            
            <div class="grid-2" style="margin-top: 20px;">
                <div class="card">
                    <h3 style="margin-bottom: var(--spacing-4);">🗺️ Mapa de Desempenho</h3>
                    <div id="mapaContainer" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: var(--spacing-4);">
                    </div>
                </div>
                
                <div class="chart-container">
                    <div class="chart-header">
                        <div class="chart-title">📊 Comparativo por Região</div>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chartRegioes"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="card" style="margin-top: 20px;">
                <h3 style="margin-bottom: var(--spacing-4);">📋 Detalhamento por Região</h3>
                <div id="regioesTableContainer"></div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('regioesStats');
        if (!container) return;
        
        const regioes = Object.values(this.mapaData);
        const totalRegioes = Object.keys(this.mapaData).length;
        const totalPrestadores = regioes.reduce((sum, r) => sum + r.prestadores, 0);
        const totalOrdens = regioes.reduce((sum, r) => sum + r.ordens, 0);
        const slaMedia = regioes.reduce((sum, r) => sum + r.sla, 0) / (regioes.length || 1);
        const avaliacaoMedia = regioes.reduce((sum, r) => sum + r.avaliacao, 0) / (regioes.length || 1);
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Regiões Ativas</span>
                    <span class="card-icon primary">🌎</span>
                </div>
                <div class="card-value">${totalRegioes}</div>
                <span class="card-change positive">↑ Em operação</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Prestadores</span>
                    <span class="card-icon info">👷</span>
                </div>
                <div class="card-value">${totalPrestadores}</div>
                <span class="card-change positive">↑ Distribuídos</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">SLA Médio</span>
                    <span class="card-icon success">🎯</span>
                </div>
                <div class="card-value">${slaMedia.toFixed(1)}%</div>
                <span class="card-change ${slaMedia >= 90 ? 'positive' : 'negative'}">${slaMedia >= 90 ? '✅ Acima da meta' : '⚠️ Abaixo da meta'}</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Avaliação Média</span>
                    <span class="card-icon warning">⭐</span>
                </div>
                <div class="card-value">${avaliacaoMedia.toFixed(1)}</div>
                <span class="card-change positive">${avaliacaoMedia >= 4.5 ? '🏆 Excelente' : '📈 Bom'}</span>
            </div>
        `;
    },
    
    renderMapa() {
        const container = document.getElementById('mapaContainer');
        if (!container) return;
        
        const regioes = Object.entries(this.mapaData);
        
        container.innerHTML = regioes.map(([nome, dados]) => `
            <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--spacing-4); text-align: center; transition: all var(--transition);">
                <div style="font-size: 2rem; margin-bottom: var(--spacing-2);">${this.getRegionIcon(nome)}</div>
                <div style="font-weight: 700; font-size: 1.1rem;">${nome}</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">${dados.prestadores} prestadores</div>
                <div style="margin-top: var(--spacing-2); padding: var(--spacing-2); background: ${dados.cor}20; border-radius: var(--radius-sm);">
                    <span style="font-weight: 700;">${dados.ordens}</span> OS
                </div>
                <div style="display: flex; justify-content: center; gap: var(--spacing-4); margin-top: var(--spacing-2);">
                    <span style="font-size: 0.85rem; color: var(--text-secondary);">
                        SLA: <strong style="color: ${dados.sla >= 90 ? '#16a34a' : dados.sla >= 70 ? '#f59e0b' : '#dc2626'};">${dados.sla}%</strong>
                    </span>
                    <span style="font-size: 0.85rem; color: var(--text-secondary);">
                        ⭐ <strong>${dados.avaliacao}</strong>
                    </span>
                </div>
            </div>
        `).join('');
    },
    
    renderCharts() {
        const canvas = document.getElementById('chartRegioes');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const regioes = Object.entries(this.mapaData);
        
        if (this.chartInstances.regioes) {
            this.chartInstances.regioes.destroy();
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#94a3b8' : '#475569';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        
        this.chartInstances.regioes = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: regioes.map(([nome]) => nome),
                datasets: [
                    {
                        label: 'SLA (%)',
                        data: regioes.map(([, dados]) => dados.sla),
                        backgroundColor: regioes.map(([, dados]) => dados.sla >= 90 ? '#16a34a' : dados.sla >= 70 ? '#f59e0b' : '#dc2626'),
                        borderRadius: 6,
                        barPercentage: 0.4,
                        order: 1
                    },
                    {
                        label: 'Ordens (x10)',
                        data: regioes.map(([, dados]) => dados.ordens / 10),
                        backgroundColor: 'rgba(0, 85, 164, 0.6)',
                        borderRadius: 6,
                        barPercentage: 0.4,
                        order: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: textColor
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: textColor
                        },
                        grid: {
                            color: gridColor
                        }
                    },
                    x: {
                        ticks: {
                            color: textColor
                        },
                        grid: {
                            color: gridColor
                        }
                    }
                }
            }
        });
    },
    
    // ===== HELPERS =====
    getRegionIcon(nome) {
        const icons = {
            'São Paulo': '🏙️',
            'Rio de Janeiro': '🌊',
            'Belo Horizonte': '⛰️',
            'Curitiba': '🌲',
            'Porto Alegre': '🍷',
            'Salvador': '🏖️'
        };
        return icons[nome] || '📍';
    },
    
    // ===== EXPORTAR =====
    exportReport() {
        UI.showLoader('Gerando relatório...');
        
        setTimeout(() => {
            const regioes = Object.entries(this.mapaData);
            
            let report = '🌎 RELATÓRIO POR REGIÃO\n';
            report += '='.repeat(50) + '\n\n';
            report += `📅 Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;
            
            report += '📊 COMPARATIVO POR REGIÃO\n';
            report += '-'.repeat(40) + '\n\n';
            
            regioes.forEach(([nome, dados]) => {
                report += `📍 ${nome}\n`;
                report += `   👷 Prestadores: ${dados.prestadores}\n`;
                report += `   📋 Ordens: ${dados.ordens}\n`;
                report += `   🎯 SLA: ${dados.sla}%\n`;
                report += `   ⭐ Avaliação: ${dados.avaliacao}\n\n`;
            });
            
            const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `regioes_${new Date().toISOString().slice(0,10)}.txt`;
            link.click();
            
            UI.hideLoader();
            UI.success('Relatório exportado com sucesso!');
        }, 500);
    },
    
    // ===== REFRESH =====
    refresh() {
        UI.showLoader('Atualizando...');
        setTimeout(() => {
            this.loadData();
            this.render();
            UI.hideLoader();
            UI.success('Dados atualizados!');
        }, 300);
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const observer = new MutationObserver(() => {
            setTimeout(() => {
                this.renderCharts();
            }, 100);
        });
        
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderRegioes() {
    RegioesModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.RegioesModule = RegioesModule;
window.renderRegioes = renderRegioes;