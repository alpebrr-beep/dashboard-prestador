// ============================================
// performance.js - Módulo de Performance
// ============================================

const PerformanceModule = {
    chartInstances: {},
    
    // ===== INICIALIZAR =====
    init() {
        this.render();
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderCharts();
        this.renderRanking();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>📈 Performance</h2>
                    <p>Análise de desempenho dos prestadores e equipes</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-ghost" onclick="PerformanceModule.refresh()">
                        🔄 Atualizar
                    </button>
                    <button class="btn btn-primary" onclick="PerformanceModule.exportReport()">
                        📊 Exportar Relatório
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="performanceStats" style="margin-top: 20px;"></div>
            
            <div class="grid-2" style="margin-top: 20px;">
                <div class="chart-container">
                    <div class="chart-header">
                        <div class="chart-title">📊 SLA por Prestador</div>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chartSLA"></canvas>
                    </div>
                </div>
                
                <div class="chart-container">
                    <div class="chart-header">
                        <div class="chart-title">⭐ Avaliações dos Prestadores</div>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chartAvaliacoes"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="card" style="margin-top: 20px;">
                <h3 style="margin-bottom: var(--spacing-4);">🏆 Ranking de Prestadores</h3>
                <div id="rankingContainer"></div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('performanceStats');
        if (!container) return;
        
        const prestadores = storage.get('prestadores', []);
        const ordens = storage.get('ordens', []);
        const clientes = storage.get('clientes', []);
        
        const totalPrestadores = prestadores.length;
        const prestadoresAtivos = prestadores.filter(p => p.status === 'ativo').length;
        const totalOrdens = ordens.length;
        const ordensConcluidas = ordens.filter(o => o.status === 'concluido').length;
        const taxaConclusao = totalOrdens > 0 ? (ordensConcluidas / totalOrdens * 100) : 0;
        
        const avaliacaoMedia = prestadores
            .filter(p => p.avaliacao)
            .reduce((sum, p) => sum + p.avaliacao, 0) / (prestadores.filter(p => p.avaliacao).length || 1);
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Prestadores Ativos</span>
                    <span class="card-icon primary">👷</span>
                </div>
                <div class="card-value">${prestadoresAtivos}/${totalPrestadores}</div>
                <span class="card-change positive">${totalPrestadores > 0 ? Math.round(prestadoresAtivos/totalPrestadores*100) : 0}% ativos</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Taxa de Conclusão</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${taxaConclusao.toFixed(1)}%</div>
                <span class="card-change positive">↑ ${ordensConcluidas} OS concluídas</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Avaliação Média</span>
                    <span class="card-icon warning">⭐</span>
                </div>
                <div class="card-value">${avaliacaoMedia.toFixed(1)}</div>
                <span class="card-change positive">${avaliacaoMedia >= 4.5 ? '🏆 Excelente' : '📈 Bom'}</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Clientes</span>
                    <span class="card-icon info">👥</span>
                </div>
                <div class="card-value">${clientes.length}</div>
                <span class="card-change positive">↑ Cadastrados</span>
            </div>
        `;
    },
    
    renderCharts() {
        this.renderSLAChart();
        this.renderAvaliacoesChart();
    },
    
    renderSLAChart() {
        const canvas = document.getElementById('chartSLA');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const prestadores = storage.get('prestadores', []);
        const ordens = storage.get('ordens', []);
        
        const slaData = prestadores.map(p => {
            const ordensPrestador = ordens.filter(o => o.prestadorId === p.id);
            const concluidas = ordensPrestador.filter(o => o.status === 'concluido').length;
            const total = ordensPrestador.length;
            const sla = total > 0 ? (concluidas / total * 100) : 0;
            return {
                nome: p.nome || 'Sem nome',
                sla: sla
            };
        }).sort((a, b) => b.sla - a.sla).slice(0, 8);
        
        if (this.chartInstances.sla) {
            this.chartInstances.sla.destroy();
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#94a3b8' : '#475569';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        
        this.chartInstances.sla = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: slaData.map(d => d.nome),
                datasets: [{
                    label: 'SLA (%)',
                    data: slaData.map(d => d.sla),
                    backgroundColor: slaData.map(d => d.sla >= 90 ? '#16a34a' : d.sla >= 70 ? '#f59e0b' : '#dc2626'),
                    borderRadius: 6,
                    barPercentage: 0.6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            color: textColor,
                            callback: function(value) {
                                return value + '%';
                            }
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
    
    renderAvaliacoesChart() {
        const canvas = document.getElementById('chartAvaliacoes');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const prestadores = storage.get('prestadores', []);
        
        const avaliacoes = prestadores
            .filter(p => p.avaliacao)
            .map(p => ({
                nome: p.nome || 'Sem nome',
                avaliacao: p.avaliacao
            }))
            .sort((a, b) => b.avaliacao - a.avaliacao)
            .slice(0, 8);
        
        if (this.chartInstances.avaliacoes) {
            this.chartInstances.avaliacoes.destroy();
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#94a3b8' : '#475569';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        
        this.chartInstances.avaliacoes = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: avaliacoes.map(d => d.nome),
                datasets: [{
                    label: 'Avaliação',
                    data: avaliacoes.map(d => d.avaliacao),
                    backgroundColor: avaliacoes.map(d => d.avaliacao >= 4.5 ? '#16a34a' : d.avaliacao >= 4 ? '#f59e0b' : '#dc2626'),
                    borderRadius: 6,
                    barPercentage: 0.6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5,
                        ticks: {
                            color: textColor,
                            stepSize: 0.5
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
    
    renderRanking() {
        const container = document.getElementById('rankingContainer');
        if (!container) return;
        
        const prestadores = storage.get('prestadores', []);
        const ordens = storage.get('ordens', []);
        
        const ranking = prestadores.map(p => {
            const ordensPrestador = ordens.filter(o => o.prestadorId === p.id);
            const concluidas = ordensPrestador.filter(o => o.status === 'concluido').length;
            const total = ordensPrestador.length;
            const taxa = total > 0 ? (concluidas / total * 100) : 0;
            
            const pontuacao = (taxa * 0.6) + ((p.avaliacao || 0) / 5 * 100 * 0.4);
            
            return {
                ...p,
                totalOrdens: total,
                concluidas: concluidas,
                taxa: taxa,
                pontuacao: pontuacao
            };
        }).sort((a, b) => b.pontuacao - a.pontuacao);
        
        const medals = ['🥇', '🥈', '🥉'];
        
        container.innerHTML = `
            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Prestador</th>
                            <th>Especialidade</th>
                            <th>OS</th>
                            <th>Concluídas</th>
                            <th>Taxa</th>
                            <th>Avaliação</th>
                            <th>Pontuação</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${ranking.map((p, index) => `
                            <tr>
                                <td style="font-size: 1.5rem;">${index < 3 ? medals[index] : `#${index + 1}`}</td>
                                <td>
                                    <div class="provider">
                                        <div class="provider-badge">${p.nome?.charAt(0) || 'P'}</div>
                                        <div>
                                            <strong>${p.nome || 'Sem nome'}</strong>
                                            <div class="muted">${p.cidade || 'Local não informado'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td><span class="badge badge-info">${p.especialidade || 'Geral'}</span></td>
                                <td>${p.totalOrdens}</td>
                                <td>${p.concluidas}</td>
                                <td>
                                    <div style="display: flex; align-items: center; gap: 8px;">
                                        <div class="progress-bar" style="width: 80px; height: 6px;">
                                            <div class="progress-fill ${p.taxa >= 90 ? 'success' : p.taxa >= 70 ? 'warning' : 'danger'}" 
                                                 style="width: ${p.taxa}%;"></div>
                                        </div>
                                        <span>${p.taxa.toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td>${p.avaliacao ? '⭐ ' + p.avaliacao.toFixed(1) : '-'}</td>
                                <td><strong style="color: var(--primary);">${p.pontuacao.toFixed(0)}</strong></td>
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
            const prestadores = storage.get('prestadores', []);
            const ordens = storage.get('ordens', []);
            
            let report = '📊 RELATÓRIO DE PERFORMANCE\n';
            report += '='.repeat(50) + '\n\n';
            report += `📅 Data: ${new Date().toLocaleDateString('pt-BR')}\n`;
            report += `⏰ Hora: ${new Date().toLocaleTimeString('pt-BR')}\n\n`;
            
            report += '🏆 RANKING DE PRESTADORES\n';
            report += '-'.repeat(40) + '\n\n';
            
            const ranking = prestadores.map(p => {
                const ordensPrestador = ordens.filter(o => o.prestadorId === p.id);
                const concluidas = ordensPrestador.filter(o => o.status === 'concluido').length;
                const total = ordensPrestador.length;
                const taxa = total > 0 ? (concluidas / total * 100) : 0;
                const pontuacao = (taxa * 0.6) + ((p.avaliacao || 0) / 5 * 100 * 0.4);
                return { ...p, taxa, pontuacao };
            }).sort((a, b) => b.pontuacao - a.pontuacao);
            
            ranking.forEach((p, i) => {
                report += `${i + 1}. ${p.nome || 'Sem nome'}\n`;
                report += `   📌 Especialidade: ${p.especialidade || 'Geral'}\n`;
                report += `   📊 Taxa de Conclusão: ${p.taxa.toFixed(1)}%\n`;
                report += `   ⭐ Avaliação: ${p.avaliacao || 'N/A'}\n`;
                report += `   🏆 Pontuação: ${p.pontuacao.toFixed(0)}\n\n`;
            });
            
            const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `performance_${new Date().toISOString().slice(0,10)}.txt`;
            link.click();
            
            UI.hideLoader();
            UI.success('Relatório exportado com sucesso!');
        }, 500);
    },
    
    // ===== REFRESH =====
    refresh() {
        UI.showLoader('Atualizando...');
        setTimeout(() => {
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
function renderPerformance() {
    PerformanceModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.PerformanceModule = PerformanceModule;
window.renderPerformance = renderPerformance;