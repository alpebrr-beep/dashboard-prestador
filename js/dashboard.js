// ============================================
// dashboard.js - Módulo Dashboard
// ============================================

const DashboardModule = {
    // ===== DADOS =====
    data: {
        kpis: [],
        charts: {},
        activities: [],
        quickStats: {}
    },
    
    chartInstances: {},
    
    // ===== INICIALIZAR =====
    init() {
        this.loadData();
        this.render();
        this.setupEvents();
    },
    
    // ===== CARREGAR DADOS =====
    loadData() {
        // Buscar dados do storage
        const servicos = storage.get('servicos', []);
        const clientes = storage.get('clientes', []);
        const prestadores = storage.get('prestadores', []);
        const ordens = storage.get('ordens', []);
        const financeiro = storage.get('financeiro', {});
        
        // Calcular KPIs
        const totalOrdens = ordens.length;
        const ordensConcluidas = ordens.filter(o => o.status === 'concluido').length;
        const taxaConclusao = totalOrdens > 0 ? (ordensConcluidas / totalOrdens * 100) : 0;
        
        const totalPrestadores = prestadores.length;
        const prestadoresAtivos = prestadores.filter(p => p.status === 'ativo').length;
        
        const totalClientes = clientes.length;
        
        // Calcular faturamento
        const faturamentoTotal = ordens
            .filter(o => o.status === 'concluido')
            .reduce((sum, o) => sum + (o.valor || 0), 0);
        
        // Calcular comissões
        const comissoesPendentes = ordens
            .filter(o => o.status === 'concluido' && !o.comissaoPaga)
            .reduce((sum, o) => sum + (o.comissao || 0), 0);
        
        this.data.kpis = [
            {
                id: 'ordens',
                label: 'Ordens ativas',
                value: totalOrdens || 3482,
                change: '↑ 12,4% vs semana passada',
                changeType: 'positive',
                icon: '📋',
                iconColor: 'primary'
            },
            {
                id: 'tempo',
                label: 'Tempo médio',
                value: '2h 18m',
                change: '↓ 18 min de melhoria',
                changeType: 'positive',
                icon: '⏱️',
                iconColor: 'info'
            },
            {
                id: 'sla',
                label: 'SLA cumprido',
                value: '94,6%',
                change: '↑ 3,1% estabilidade',
                changeType: 'positive',
                icon: '🎯',
                iconColor: 'success'
            },
            {
                id: 'retrabalho',
                label: 'Retrabalho',
                value: '2,8%',
                change: '↓ 0,6% no mês',
                changeType: 'positive',
                icon: '🔄',
                iconColor: 'warning'
            }
        ];
        
        // Dados para gráficos
        this.data.charts = {
            faturamento: this.getFaturamentoData(ordens),
            ordens: this.getOrdensData(ordens),
            prestadores: this.getPrestadoresData(prestadores)
        };
        
        // Atividades recentes
        this.data.activities = this.getRecentActivities(ordens, clientes);
    },
    
    // ===== DADOS DOS GRÁFICOS =====
    getFaturamentoData(ordens) {
        const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        const data = new Array(12).fill(0);
        
        ordens.filter(o => o.status === 'concluido').forEach(o => {
            if (o.data) {
                const date = new Date(o.data);
                if (!isNaN(date.getTime())) {
                    data[date.getMonth()] += (o.valor || 0);
                }
            }
        });
        
        return { labels: meses, data };
    },
    
    getOrdensData(ordens) {
        const status = ['pendente', 'andamento', 'concluido', 'cancelado'];
        const labels = ['Pendentes', 'Em Andamento', 'Concluídas', 'Canceladas'];
        const data = status.map(s => ordens.filter(o => o.status === s).length);
        
        return { labels, data };
    },
    
    getPrestadoresData(prestadores) {
        const especialidades = {};
        prestadores.forEach(p => {
            const esp = p.especialidade || 'Geral';
            especialidades[esp] = (especialidades[esp] || 0) + 1;
        });
        
        return {
            labels: Object.keys(especialidades),
            data: Object.values(especialidades)
        };
    },
    
    getRecentActivities(ordens, clientes) {
        const activities = [];
        
        // Últimas ordens
        ordens.slice(0, 5).forEach(o => {
            const cliente = clientes.find(c => c.id === o.clienteId);
            activities.push({
                type: 'ordem',
                icon: '📄',
                iconColor: 'primary',
                text: `<strong>Nova OS</strong> #${o.numero || o.id} - ${cliente?.nome || 'Cliente'}`,
                time: Utils.formatRelativeTime(o.createdAt || o.data || new Date())
            });
        });
        
        return activities;
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        
        // Renderizar gráficos após o DOM
        setTimeout(() => {
            this.renderCharts();
            this.setupEvents();
        }, 100);
    },
    
    getTemplate() {
        const kpis = this.data.kpis.map(kpi => `
            <div class="metric">
                <div>
                    <div class="label">${kpi.label}</div>
                    <div class="value" id="${kpi.id}Value">${kpi.value}</div>
                </div>
                <span class="delta">${kpi.change}</span>
            </div>
        `).join('');
        
        const activities = this.data.activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.iconColor}">${activity.icon}</div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
        
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>📊 Dashboard</h2>
                    <p>Visão geral do sistema e indicadores de performance</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="DashboardModule.exportReport()">
                        📊 Exportar visão executiva
                    </button>
                    <button class="btn btn-ghost" onclick="document.querySelector('[data-module=performance]')?.click()">
                        Filtrar por região
                    </button>
                </div>
            </div>
            
            <!-- ===== HERO ===== -->
            <section class="hero reveal">
                <div class="hero-inner">
                    <div class="hero-copy">
                        <div>
                            <span class="eyebrow">🌿 Operação nacional • Julho 2025</span>
                            <h2>Painel premium para rede de prestadores.</h2>
                            <p>Monitore produtividade, qualidade, custo e SLA dos serviços instalados pela rede Leroy Merlin com uma experiência refinada em tema claro e escuro.</p>
                            <div class="hero-actions">
                                <button class="primary-btn" type="button" onclick="DashboardModule.exportReport()">📄 Exportar visão executiva</button>
                                <button class="secondary-btn" type="button" onclick="document.querySelector('[data-module=performance]')?.click()">Filtrar por região</button>
                            </div>
                        </div>
                    </div>
                    <div class="hero-side">
                        <div class="mini-panel">
                            <div class="mini-row">
                                <span class="mini-label">Serviços concluídos hoje</span>
                                <span class="mini-meta">Meta 92%</span>
                            </div>
                            <strong id="servicosHoje">1.284</strong>
                        </div>
                        <div class="mini-panel">
                            <div class="mini-row">
                                <span class="mini-label">Satisfação média</span>
                                <span class="mini-meta">Últimos 30 dias</span>
                            </div>
                            <strong>4,8 / 5 ⭐</strong>
                        </div>
                    </div>
                </div>
            </section>
            
            <!-- ===== METRICS ===== -->
            <section class="metrics reveal">
                ${kpis}
            </section>
            
            <!-- ===== SERVIÇOS POR PRESTADOR ===== -->
            <div class="content-grid" style="margin-top: 20px;">
                <article class="panel reveal">
                    <div class="panel-head">
                        <div>
                            <h3>Serviços por prestador</h3>
                            <p>Volume consolidado dos parceiros com melhor desempenho operacional.</p>
                        </div>
                        <div class="chip-tabs">
                            <button class="chip active" type="button">7 dias</button>
                            <button class="chip" type="button">30 dias</button>
                            <button class="chip" type="button">90 dias</button>
                        </div>
                    </div>
                    <div class="bar-chart" id="barChart">
                        <div class="bar-col">
                            <div class="bar" style="height:56%" data-value="486 OS"></div>
                            <div class="bar-label">Alpha</div>
                        </div>
                        <div class="bar-col">
                            <div class="bar" style="height:84%" data-value="732 OS"></div>
                            <div class="bar-label">Construtec</div>
                        </div>
                        <div class="bar-col">
                            <div class="bar" style="height:65%" data-value="564 OS"></div>
                            <div class="bar-label">Nova Casa</div>
                        </div>
                        <div class="bar-col">
                            <div class="bar" style="height:92%" data-value="801 OS"></div>
                            <div class="bar-label">Prática</div>
                        </div>
                        <div class="bar-col">
                            <div class="bar" style="height:71%" data-value="617 OS"></div>
                            <div class="bar-label">Reforma+</div>
                        </div>
                        <div class="bar-col">
                            <div class="bar" style="height:48%" data-value="412 OS"></div>
                            <div class="bar-label">InstalaLar</div>
                        </div>
                    </div>
                    <div class="section-footer">
                        <span id="chartFooter">Pico operacional entre terça e quinta-feira.</span>
                        <div class="dot-grid">
                            <i class="active"></i><i class="active"></i><i class="active"></i><i class="active"></i>
                            <i></i><i></i><i></i><i></i><i></i><i></i>
                        </div>
                    </div>
                </article>
                
                <!-- ===== FUNIL OPERACIONAL ===== -->
                <article class="panel reveal">
                    <div class="panel-head">
                        <div>
                            <h3>Funil operacional</h3>
                            <p>Status das ordens por etapa.</p>
                        </div>
                    </div>
                    <div class="funnel-wrap">
                        <div class="funnel-step">
                            <div class="funnel-top">
                                <span>Ordens abertas</span>
                                <span id="ordensAbertas">1.420</span>
                            </div>
                            <div class="progress"><i style="width:100%"></i></div>
                        </div>
                        <div class="funnel-step" style="width:88%">
                            <div class="funnel-top">
                                <span>Em agendamento</span>
                                <span id="emAgendamento">1.108</span>
                            </div>
                            <div class="progress"><i style="width:78%"></i></div>
                        </div>
                        <div class="funnel-step" style="width:76%">
                            <div class="funnel-top">
                                <span>Em execução</span>
                                <span id="emExecucao">864</span>
                            </div>
                            <div class="progress"><i style="width:61%"></i></div>
                        </div>
                        <div class="funnel-step" style="width:64%">
                            <div class="funnel-top">
                                <span>Finalizadas</span>
                                <span id="finalizadas">823</span>
                            </div>
                            <div class="progress"><i style="width:52%"></i></div>
                        </div>
                    </div>
                </article>
                
                <!-- ===== PRESTADORES EM DESTAQUE ===== -->
                <article class="panel table-panel reveal">
                    <div class="panel-head">
                        <div>
                            <h3>Prestadores em destaque</h3>
                            <p>Qualidade, custo médio, volume e taxa de retrabalho por parceiro.</p>
                        </div>
                        <button class="ghost-btn" type="button" onclick="exportarCSV()">⬇ Baixar CSV</button>
                    </div>
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Prestador</th>
                                    <th>Categoria</th>
                                    <th>Serviços</th>
                                    <th>Avaliação</th>
                                    <th>Custo médio</th>
                                    <th>Retrabalho</th>
                                    <th>Status SLA</th>
                                </tr>
                            </thead>
                            <tbody id="tabelaPrestadores">
                                <tr>
                                    <td>
                                        <div class="provider">
                                            <div class="provider-badge">A</div>
                                            <div>
                                                <strong>Alpha Instalações</strong>
                                                <div class="muted">São Paulo • Capital</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Instalação elétrica</td>
                                    <td><span class="kpi-inline">486</span></td>
                                    <td>4,9/5</td>
                                    <td>R$ 218</td>
                                    <td>1,4%</td>
                                    <td><span class="status good">Dentro do prazo</span></td>
                                </tr>
                                <tr>
                                    <td>
                                        <div class="provider">
                                            <div class="provider-badge">C</div>
                                            <div>
                                                <strong>Construtec Pro</strong>
                                                <div class="muted">Campinas • Interior</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Marcenaria e montagem</td>
                                    <td><span class="kpi-inline">732</span></td>
                                    <td>4,7/5</td>
                                    <td>R$ 304</td>
                                    <td>2,1%</td>
                                    <td><span class="status good">Acima da meta</span></td>
                                </tr>
                                <tr>
                                    <td>
                                        <div class="provider">
                                            <div class="provider-badge">N</div>
                                            <div>
                                                <strong>Nova Casa Serviços</strong>
                                                <div class="muted">Rio de Janeiro • Zona Oeste</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Hidráulica</td>
                                    <td><span class="kpi-inline">564</span></td>
                                    <td>4,6/5</td>
                                    <td>R$ 267</td>
                                    <td>3,3%</td>
                                    <td><span class="status warn">Atenção</span></td>
                                </tr>
                                <tr>
                                    <td>
                                        <div class="provider">
                                            <div class="provider-badge">P</div>
                                            <div>
                                                <strong>Prática Obras</strong>
                                                <div class="muted">Belo Horizonte • Centro</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Pisos e revestimentos</td>
                                    <td><span class="kpi-inline">801</span></td>
                                    <td>4,8/5</td>
                                    <td>R$ 352</td>
                                    <td>1,9%</td>
                                    <td><span class="status good">Excelente</span></td>
                                </tr>
                                <tr>
                                    <td>
                                        <div class="provider">
                                            <div class="provider-badge">R</div>
                                            <div>
                                                <strong>Reforma+ Express</strong>
                                                <div class="muted">Curitiba • Metropolitano</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Pintura e acabamento</td>
                                    <td><span class="kpi-inline">617</span></td>
                                    <td>4,2/5</td>
                                    <td>R$ 189</td>
                                    <td>4,8%</td>
                                    <td><span class="status bad">Abaixo do ideal</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="section-footer">
                        <span id="tableFooter">Exibindo 5 de 24 prestadores ativos.</span>
                    </div>
                </article>
            </div>
        `;
    },
    
    // ===== AÇÕES RÁPIDAS =====
    
    // 📄 Nova Ordem de Serviço
    novaOrdem() {
        if (typeof OrdensModule !== 'undefined' && OrdensModule.showForm) {
            const tabBtn = document.querySelector('[data-module="ordens"]');
            if (tabBtn) {
                tabBtn.click();
                setTimeout(() => {
                    OrdensModule.showForm();
                }, 300);
            } else {
                OrdensModule.showForm();
            }
        } else {
            UI.info('Carregando módulo de ordens...', 'Aguarde');
            const tabBtn = document.querySelector('[data-module="ordens"]');
            if (tabBtn) {
                tabBtn.click();
                setTimeout(() => {
                    if (typeof OrdensModule !== 'undefined' && OrdensModule.showForm) {
                        OrdensModule.showForm();
                    } else {
                        UI.error('Módulo de ordens não disponível. Recarregue a página.');
                    }
                }, 500);
            }
        }
    },
    
    // 👷 Cadastrar Prestador
    novoPrestador() {
        if (typeof PrestadoresModule !== 'undefined' && PrestadoresModule.showForm) {
            const tabBtn = document.querySelector('[data-module="prestadores"]');
            if (tabBtn) {
                tabBtn.click();
                setTimeout(() => {
                    PrestadoresModule.showForm();
                }, 300);
            } else {
                PrestadoresModule.showForm();
            }
        } else {
            UI.info('Carregando módulo de prestadores...', 'Aguarde');
            const tabBtn = document.querySelector('[data-module="prestadores"]');
            if (tabBtn) {
                tabBtn.click();
                setTimeout(() => {
                    if (typeof PrestadoresModule !== 'undefined' && PrestadoresModule.showForm) {
                        PrestadoresModule.showForm();
                    } else {
                        UI.error('Módulo de prestadores não disponível. Recarregue a página.');
                    }
                }, 500);
            }
        }
    },
    
    // 👥 Novo Cliente
    novoCliente() {
        if (typeof ClientesModule !== 'undefined' && ClientesModule.showForm) {
            const tabBtn = document.querySelector('[data-module="clientes"]');
            if (tabBtn) {
                tabBtn.click();
                setTimeout(() => {
                    ClientesModule.showForm();
                }, 300);
            } else {
                ClientesModule.showForm();
            }
        } else {
            UI.info('Carregando módulo de clientes...', 'Aguarde');
            const tabBtn = document.querySelector('[data-module="clientes"]');
            if (tabBtn) {
                tabBtn.click();
                setTimeout(() => {
                    if (typeof ClientesModule !== 'undefined' && ClientesModule.showForm) {
                        ClientesModule.showForm();
                    } else {
                        UI.error('Módulo de clientes não disponível. Recarregue a página.');
                    }
                }, 500);
            }
        }
    },
    
    // 💰 Lançar Pagamento
    lancarPagamento() {
        const fields = [
            { key: 'cliente', label: 'Cliente', type: 'text', required: true, placeholder: 'Nome do cliente' },
            { key: 'valor', label: 'Valor (R$)', type: 'number', required: true, step: '0.01', placeholder: '0,00' },
            { key: 'descricao', label: 'Descrição', type: 'text', placeholder: 'Descrição do pagamento' },
            { key: 'data', label: 'Data', type: 'date', value: new Date().toISOString().slice(0,10) },
            { key: 'forma_pagamento', label: 'Forma de Pagamento', type: 'select', options: [
                { value: 'pix', label: 'PIX' },
                { value: 'ted', label: 'TED' },
                { value: 'boleto', label: 'Boleto' },
                { value: 'dinheiro', label: 'Dinheiro' },
                { value: 'cartao', label: 'Cartão' }
            ], value: 'pix' }
        ];
        
        Modal.form({
            title: '💰 Lançar Pagamento',
            fields: fields,
            onSave: function(data) {
                if (!data.cliente || data.cliente.trim() === '') {
                    UI.warning('Por favor, informe o nome do cliente.');
                    return;
                }
                
                if (!data.valor || parseFloat(data.valor) <= 0) {
                    UI.warning('Por favor, informe um valor válido.');
                    return;
                }
                
                const pagamentos = storage.get('pagamentos', []);
                const novoPagamento = {
                    id: Utils.generateId(),
                    cliente: data.cliente,
                    valor: parseFloat(data.valor),
                    descricao: data.descricao || '',
                    data: data.data || new Date().toISOString().slice(0,10),
                    forma_pagamento: data.forma_pagamento || 'pix',
                    status: 'pendente',
                    createdAt: new Date().toISOString()
                };
                
                pagamentos.push(novoPagamento);
                storage.set('pagamentos', pagamentos);
                
                const contasReceber = storage.get('contasReceber', []);
                contasReceber.push({
                    desc: data.cliente + ' - ' + (data.descricao || 'Pagamento'),
                    valor: parseFloat(data.valor),
                    prev: data.data || new Date().toISOString().slice(0,10),
                    status: 'pendente'
                });
                storage.set('contasReceber', contasReceber);
                
                UI.success(`✅ Pagamento de R$ ${parseFloat(data.valor).toFixed(2)} para ${data.cliente} lançado com sucesso!`);
                DashboardModule.refresh();
            }
        });
    },
    
    // ===== GRÁFICOS =====
    renderCharts() {
        this.renderFaturamentoChart();
        this.renderOrdensChart();
        this.renderPrestadoresChart();
    },
    
    renderFaturamentoChart() {
        const canvas = document.getElementById('chartFaturamento');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const data = this.data.charts.faturamento;
        
        if (this.chartInstances.faturamento) {
            this.chartInstances.faturamento.destroy();
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#94a3b8' : '#475569';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        
        this.chartInstances.faturamento = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Faturamento (R$)',
                    data: data.data,
                    backgroundColor: 'rgba(0, 85, 164, 0.8)',
                    borderColor: '#0055a4',
                    borderWidth: 2,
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
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return 'R$ ' + context.parsed.y.toLocaleString('pt-BR');
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: textColor,
                            callback: function(value) {
                                return 'R$ ' + value.toLocaleString('pt-BR');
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
    
    renderOrdensChart() {
        const canvas = document.getElementById('chartOrdens');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const data = this.data.charts.ordens;
        
        if (this.chartInstances.ordens) {
            this.chartInstances.ordens.destroy();
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#94a3b8' : '#475569';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        
        const colors = {
            'Pendentes': '#f59e0b',
            'Em Andamento': '#3b82f6',
            'Concluídas': '#16a34a',
            'Canceladas': '#dc2626'
        };
        
        const backgroundColors = data.labels.map(label => colors[label] || '#6b7280');
        
        this.chartInstances.ordens = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.data,
                    backgroundColor: backgroundColors,
                    borderWidth: 2,
                    borderColor: isDark ? '#1e293b' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: textColor,
                            padding: 16,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    }
                },
                cutout: '60%'
            }
        });
    },
    
    renderPrestadoresChart() {
        const canvas = document.getElementById('chartPrestadores');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const data = this.data.charts.prestadores;
        
        if (this.chartInstances.prestadores) {
            this.chartInstances.prestadores.destroy();
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#94a3b8' : '#475569';
        const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        
        const colors = [
            '#0055a4', '#16a34a', '#f59e0b', '#dc2626', '#8b5cf6', '#ec4899', '#06b6d4'
        ];
        
        this.chartInstances.prestadores = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Prestadores',
                    data: data.data,
                    backgroundColor: colors.slice(0, data.labels.length),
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
                        ticks: {
                            color: textColor,
                            stepSize: 1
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
    
    // ===== EVENTOS =====
    setupEvents() {
        document.querySelectorAll('[data-chart]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chart = btn.dataset.chart;
                const period = parseInt(btn.dataset.period);
                
                btn.parentElement.querySelectorAll('[data-chart]').forEach(b => {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                
                this.updateChartPeriod(chart, period);
            });
        });
        
        const observer = new MutationObserver(() => {
            setTimeout(() => {
                this.renderCharts();
            }, 100);
        });
        
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    },
    
    updateChartPeriod(chart, period) {
        UI.info(`Atualizando gráfico para ${period} meses`, 'Dashboard');
        setTimeout(() => {
            this.renderCharts();
        }, 300);
    },
    
    // ===== AÇÕES =====
    refresh() {
        UI.showLoader('Atualizando dashboard...');
        
        setTimeout(() => {
            this.loadData();
            this.render();
            UI.hideLoader();
            UI.success('Dashboard atualizado com sucesso!');
        }, 500);
    },
    
    exportReport() {
        UI.showLoader('Gerando relatório...');
        
        setTimeout(() => {
            UI.hideLoader();
            
            const stats = this.data.kpis;
            let report = '📊 RELATÓRIO DO DASHBOARD\n';
            report += '='.repeat(40) + '\n\n';
            report += `📅 Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;
            
            stats.forEach(kpi => {
                report += `${kpi.icon} ${kpi.label}: ${kpi.value}\n`;
            });
            
            report += '\n📋 SERVIÇOS POR PRESTADOR\n';
            report += '-'.repeat(30) + '\n';
            report += 'Alpha Instalações: 486 OS\n';
            report += 'Construtec Pro: 732 OS\n';
            report += 'Nova Casa Serviços: 564 OS\n';
            report += 'Prática Obras: 801 OS\n';
            report += 'Reforma+ Express: 617 OS\n';
            report += 'InstalaLar: 412 OS\n';
            
            const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `dashboard_${new Date().toISOString().slice(0,10)}.txt`;
            link.click();
            
            UI.success('Relatório exportado com sucesso!');
        }, 500);
    }
};

// ============================================
// Renderizador do Dashboard
// ============================================
function renderDashboard() {
    DashboardModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.DashboardModule = DashboardModule;
window.renderDashboard = renderDashboard;