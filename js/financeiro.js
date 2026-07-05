// ============================================
// financeiro.js - Módulo Financeiro
// ============================================

var FinanceiroModule = {
    crudReceitas: null,
    crudDespesas: null,
    
    // ===== INICIALIZAR =====
    init: function() {
        console.log('📂 Inicializando FinanceiroModule...');
        
        // Limpar dados antigos
        this.limparDadosAntigos();
        
        // CRUD para Receitas
        this.crudReceitas = new Crud({
            module: 'receitas',
            storageKey: 'receitas',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'descricao', label: 'Descrição', type: 'text', required: true },
                { key: 'categoria', label: 'Categoria', type: 'select', options: [
                    { value: 'servico', label: 'Serviço' },
                    { value: 'comissao', label: 'Comissão' },
                    { value: 'outros', label: 'Outros' }
                ]},
                { key: 'valor', label: 'Valor (R$)', type: 'number', step: '0.01', required: true },
                { key: 'data', label: 'Data', type: 'date', required: true },
                { key: 'cliente', label: 'Cliente', type: 'text' },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'recebido', label: 'Recebido' },
                    { value: 'pendente', label: 'Pendente' },
                    { value: 'cancelado', label: 'Cancelado' }
                ]},
                { key: 'observacoes', label: 'Observações', type: 'textarea' }
            ],
            perPage: 10,
            sortField: 'data',
            sortDirection: 'desc'
        });
        
        // CRUD para Despesas
        this.crudDespesas = new Crud({
            module: 'despesas',
            storageKey: 'despesas',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'descricao', label: 'Descrição', type: 'text', required: true },
                { key: 'categoria', label: 'Categoria', type: 'select', options: [
                    { value: 'material', label: 'Material' },
                    { value: 'ferramenta', label: 'Ferramenta' },
                    { value: 'transporte', label: 'Transporte' },
                    { value: 'comissao', label: 'Comissão' },
                    { value: 'outros', label: 'Outros' }
                ]},
                { key: 'valor', label: 'Valor (R$)', type: 'number', step: '0.01', required: true },
                { key: 'data', label: 'Data', type: 'date', required: true },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'pago', label: 'Pago' },
                    { value: 'pendente', label: 'Pendente' },
                    { value: 'cancelado', label: 'Cancelado' }
                ]},
                { key: 'observacoes', label: 'Observações', type: 'textarea' }
            ],
            perPage: 10,
            sortField: 'data',
            sortDirection: 'desc'
        });
        
        // Carregar dados iniciais se não existirem
        if (this.crudReceitas.total() === 0) {
            this.loadMockData();
        }
        
        this.render();
    },
    
    // ===== LIMPAR DADOS ANTIGOS =====
    limparDadosAntigos: function() {
        console.log('🧹 Limpando dados antigos do storage...');
        
        var receitasAntigas = storage.get('receitas', []);
        if (receitasAntigas.length > 0) {
            var temValorAlto = receitasAntigas.some(function(r) { return r.valor > 1000000; });
            if (temValorAlto) {
                console.log('⚠️ Dados corrompidos detectados! Limpando...');
                storage.set('receitas', []);
            }
        }
        
        var despesasAntigas = storage.get('despesas', []);
        if (despesasAntigas.length > 0) {
            var temValorAlto = despesasAntigas.some(function(d) { return d.valor > 1000000; });
            if (temValorAlto) {
                console.log('⚠️ Dados corrompidos detectados! Limpando...');
                storage.set('despesas', []);
            }
        }
        
        console.log('✅ Limpeza concluída!');
    },
    
    // ===== DADOS MOCK =====
    loadMockData: function() {
        var hoje = new Date();
        var self = this;
        
        var mockReceitas = [
            {
                descricao: 'Instalação Elétrica - João Almeida',
                categoria: 'servico',
                valor: 580.00,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 6).toISOString().slice(0,10),
                cliente: 'João Almeida',
                status: 'recebido',
                observacoes: 'OS-2025-001'
            },
            {
                descricao: 'Revestimento Cerâmico - Maria Gonçalves',
                categoria: 'servico',
                valor: 1240.00,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 3).toISOString().slice(0,10),
                cliente: 'Maria Gonçalves',
                status: 'pendente',
                observacoes: 'OS-2025-002'
            },
            {
                descricao: 'Comissão - Prática Obras',
                categoria: 'comissao',
                valor: 350.00,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 2).toISOString().slice(0,10),
                cliente: 'Prática Obras',
                status: 'pendente',
                observacoes: 'Comissão referente a OS-2025-002'
            }
        ];
        
        var mockDespesas = [
            {
                descricao: 'Material Elétrico',
                categoria: 'material',
                valor: 150.00,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 4).toISOString().slice(0,10),
                status: 'pago',
                observacoes: 'Fios, tomadas e interruptores'
            },
            {
                descricao: 'Combustível',
                categoria: 'transporte',
                valor: 80.00,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 2).toISOString().slice(0,10),
                status: 'pago',
                observacoes: 'Deslocamento para atendimento'
            },
            {
                descricao: 'Comissão - Alpha Instalações',
                categoria: 'comissao',
                valor: 280.00,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString().slice(0,10),
                status: 'pendente',
                observacoes: 'Comissão referente a OS-2025-001'
            }
        ];
        
        mockReceitas.forEach(function(item) {
            self.crudReceitas.create(item);
        });
        
        mockDespesas.forEach(function(item) {
            self.crudDespesas.create(item);
        });
    },
    
    // ===== RENDERIZAR =====
    render: function() {
        var container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderReceitas();
        this.renderDespesas();
        this.setupEvents();
    },
    
    getTemplate: function() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>💰 Financeiro</h2>
                    <p>Gerencie todas as receitas e despesas</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-success" onclick="FinanceiroModule.showForm('receita')">
                        ➕ Nova Receita
                    </button>
                    <button class="btn btn-danger" onclick="FinanceiroModule.showForm('despesa')">
                        ➕ Nova Despesa
                    </button>
                    <button class="btn btn-ghost" onclick="FinanceiroModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="financeiroStats" style="margin-top: 20px;"></div>
            
            <div class="grid-2" style="margin-top: 20px;">
                <div class="card">
                    <h3 style="margin-bottom: var(--spacing-4); color: var(--success);">🟢 Receitas</h3>
                    <div class="table-toolbar">
                        <div class="table-toolbar-left">
                            <div class="search-input">
                                <input type="text" id="searchReceita" placeholder="🔍 Buscar receita..." class="search-input">
                            </div>
                        </div>
                    </div>
                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Descrição</th>
                                    <th>Categoria</th>
                                    <th>Valor</th>
                                    <th>Data</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody id="receitasTableBody">
                                <tr><td colspan="6" class="text-center text-muted">Carregando...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="card">
                    <h3 style="margin-bottom: var(--spacing-4); color: var(--danger);">🔴 Despesas</h3>
                    <div class="table-toolbar">
                        <div class="table-toolbar-left">
                            <div class="search-input">
                                <input type="text" id="searchDespesa" placeholder="🔍 Buscar despesa..." class="search-input">
                            </div>
                        </div>
                    </div>
                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Descrição</th>
                                    <th>Categoria</th>
                                    <th>Valor</th>
                                    <th>Data</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody id="despesasTableBody">
                                <tr><td colspan="6" class="text-center text-muted">Carregando...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },
    
    renderStats: function() {
        var container = document.getElementById('financeiroStats');
        if (!container) return;
        
        var receitas = this.crudReceitas.getAll();
        var despesas = this.crudDespesas.getAll();
        
        var totalReceitas = receitas.reduce(function(sum, r) { return sum + (r.status === 'recebido' ? parseFloat(r.valor) : 0); }, 0);
        var totalDespesas = despesas.reduce(function(sum, d) { return sum + (d.status === 'pago' ? parseFloat(d.valor) : 0); }, 0);
        var saldo = totalReceitas - totalDespesas;
        
        var receitasPendentes = receitas.filter(function(r) { return r.status === 'pendente'; }).reduce(function(sum, r) { return sum + parseFloat(r.valor); }, 0);
        var despesasPendentes = despesas.filter(function(d) { return d.status === 'pendente'; }).reduce(function(sum, d) { return sum + parseFloat(d.valor); }, 0);
        var totalPendentes = receitasPendentes + despesasPendentes;
        
        container.innerHTML = `
            <div class="card card-accent success">
                <div class="card-header">
                    <span class="card-title">Total Receitas</span>
                    <span class="card-icon success">💰</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(totalReceitas)}</div>
                <span class="card-change positive">↑ Recebidas</span>
            </div>
            <div class="card card-accent danger">
                <div class="card-header">
                    <span class="card-title">Total Despesas</span>
                    <span class="card-icon danger">💳</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(totalDespesas)}</div>
                <span class="card-change negative">↓ Pagas</span>
            </div>
            <div class="card card-accent ${saldo >= 0 ? 'success' : 'danger'}">
                <div class="card-header">
                    <span class="card-title">Saldo</span>
                    <span class="card-icon ${saldo >= 0 ? 'success' : 'danger'}">${saldo >= 0 ? '📈' : '📉'}</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(saldo)}</div>
                <span class="card-change ${saldo >= 0 ? 'positive' : 'negative'}">${saldo >= 0 ? '↑ Positivo' : '↓ Negativo'}</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pendentes</span>
                    <span class="card-icon warning">⏳</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(totalPendentes)}</div>
                <span class="card-change warning">Aguardando</span>
            </div>
        `;
    },
    
    renderReceitas: function() {
        var tbody = document.getElementById('receitasTableBody');
        if (!tbody) return;
        
        var data = this.crudReceitas.getAll();
        var self = this;
        
        if (data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted" style="padding: 20px 0;">
                        Nenhuma receita registrada.
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = data.map(function(receita) {
            return `
                <tr>
                    <td><strong>${receita.descricao}</strong></td>
                    <td><span class="badge badge-info">${self.getCategoriaLabel(receita.categoria)}</span></td>
                    <td><strong style="color: var(--success);">${Utils.formatCurrency(parseFloat(receita.valor))}</strong></td>
                    <td>${receita.data ? Utils.formatDate(receita.data) : '-'}</td>
                    <td>
                        <span class="status-dot ${receita.status || 'pendente'}">${self.getStatusLabel(receita.status)}</span>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-icon edit" onclick="FinanceiroModule.showForm('receita', '${receita.id}')" title="Editar">✏️</button>
                            <button class="btn-icon delete" onclick="FinanceiroModule.delete('receita', '${receita.id}')" title="Excluir">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    renderDespesas: function() {
        var tbody = document.getElementById('despesasTableBody');
        if (!tbody) return;
        
        var data = this.crudDespesas.getAll();
        var self = this;
        
        if (data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted" style="padding: 20px 0;">
                        Nenhuma despesa registrada.
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = data.map(function(despesa) {
            return `
                <tr>
                    <td><strong>${despesa.descricao}</strong></td>
                    <td><span class="badge badge-secondary">${self.getCategoriaDespesaLabel(despesa.categoria)}</span></td>
                    <td><strong style="color: var(--danger);">${Utils.formatCurrency(parseFloat(despesa.valor))}</strong></td>
                    <td>${despesa.data ? Utils.formatDate(despesa.data) : '-'}</td>
                    <td>
                        <span class="status-dot ${despesa.status || 'pendente'}">${self.getStatusLabel(despesa.status)}</span>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-icon edit" onclick="FinanceiroModule.showForm('despesa', '${despesa.id}')" title="Editar">✏️</button>
                            <button class="btn-icon delete" onclick="FinanceiroModule.delete('despesa', '${despesa.id}')" title="Excluir">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    // ===== FORMULÁRIO =====
    showForm: function(tipo, id) {
        var crud = tipo === 'receita' ? this.crudReceitas : this.crudDespesas;
        var item = id ? crud.find(id) : null;
        var isEdit = !!item;
        var self = this;
        
        var fields = crud.fields.map(function(f) {
            return {
                ...f,
                value: item ? item[f.key] : (f.key === 'data' ? new Date().toISOString().slice(0,10) : ''),
                required: f.required || f.key === 'descricao' || f.key === 'valor' || f.key === 'data'
            };
        });
        
        var title = isEdit 
            ? '✏️ Editar ' + (tipo === 'receita' ? 'Receita' : 'Despesa')
            : '📝 Nova ' + (tipo === 'receita' ? 'Receita' : 'Despesa');
        
        Modal.form({
            title: title,
            fields: fields,
            onSave: function(data) {
                data.valor = parseFloat(data.valor) || 0;
                
                if (isEdit) {
                    crud.update(id, data);
                    UI.success((tipo === 'receita' ? 'Receita' : 'Despesa') + ' atualizada com sucesso!');
                } else {
                    crud.create(data);
                    UI.success((tipo === 'receita' ? 'Receita' : 'Despesa') + ' criada com sucesso!');
                }
                self.render();
            }
        });
    },
    
    // ===== DELETE =====
    delete: function(tipo, id) {
        var crud = tipo === 'receita' ? this.crudReceitas : this.crudDespesas;
        var item = crud.find(id);
        if (!item) return;
        
        var self = this;
        UI.confirmDelete(
            'Tem certeza que deseja excluir esta ' + (tipo === 'receita' ? 'receita' : 'despesa') + ':<br><strong>' + item.descricao + '</strong>',
            '🗑️ Excluir ' + (tipo === 'receita' ? 'Receita' : 'Despesa')
        ).then(function(confirmed) {
            if (confirmed) {
                crud.delete(id);
                UI.success((tipo === 'receita' ? 'Receita' : 'Despesa') + ' excluída com sucesso!');
                self.render();
            }
        });
    },
    
    // ===== REFRESH =====
    refresh: function() {
        UI.showLoader('Atualizando...');
        var self = this;
        setTimeout(function() {
            self.render();
            UI.hideLoader();
            UI.success('Dados atualizados!');
        }, 300);
    },
    
    // ===== HELPERS =====
    getStatusLabel: function(status) {
        var labels = {
            'recebido': 'Recebido',
            'pendente': 'Pendente',
            'cancelado': 'Cancelado',
            'pago': 'Pago'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    getCategoriaLabel: function(categoria) {
        var labels = {
            'servico': 'Serviço',
            'comissao': 'Comissão',
            'outros': 'Outros'
        };
        return labels[categoria] || categoria || 'Não definida';
    },
    
    getCategoriaDespesaLabel: function(categoria) {
        var labels = {
            'material': 'Material',
            'ferramenta': 'Ferramenta',
            'transporte': 'Transporte',
            'comissao': 'Comissão',
            'outros': 'Outros'
        };
        return labels[categoria] || categoria || 'Não definida';
    },
    
    // ===== EVENTOS =====
    setupEvents: function() {
        var searchReceita = document.getElementById('searchReceita');
        var self = this;
        
        if (searchReceita) {
            searchReceita.addEventListener('input', Utils.debounce(function(e) {
                self.crudReceitas.search(e.target.value);
                self.renderReceitas();
            }, 300));
        }
        
        var searchDespesa = document.getElementById('searchDespesa');
        if (searchDespesa) {
            searchDespesa.addEventListener('input', Utils.debounce(function(e) {
                self.crudDespesas.search(e.target.value);
                self.renderDespesas();
            }, 300));
        }
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderFinanceiro() {
    FinanceiroModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.FinanceiroModule = FinanceiroModule;
window.renderFinanceiro = renderFinanceiro;