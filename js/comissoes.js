// ============================================
// comissoes.js - Módulo de Comissões
// ============================================

var ComissoesModule = {
    crud: null,
    prestadores: [],
    ordens: [],
    
    // ===== INICIALIZAR =====
    init: function() {
        console.log('📂 Inicializando ComissoesModule...');
        
        this.prestadores = storage.get('prestadores', []);
        this.ordens = storage.get('ordens', []);
        
        this.crud = new Crud({
            module: 'comissoes',
            storageKey: 'comissoes',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'prestadorId', label: 'Prestador', type: 'select', options: this.getPrestadoresOptions(), required: true },
                { key: 'ordemId', label: 'Ordem de Serviço', type: 'select', options: this.getOrdensOptions(), required: true },
                { key: 'valor_ordem', label: 'Valor da OS (R$)', type: 'text', required: true },
                { key: 'percentual', label: 'Percentual (%)', type: 'number', step: 0.1, required: true },
                { key: 'valor_comissao', label: 'Valor da Comissão (R$)', type: 'text', readonly: true },
                { key: 'data', label: 'Data', type: 'date', required: true },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'pendente', label: 'Pendente' },
                    { value: 'pago', label: 'Pago' },
                    { value: 'cancelado', label: 'Cancelado' }
                ]},
                { key: 'observacoes', label: 'Observações', type: 'textarea' }
            ],
            perPage: 10,
            sortField: 'data',
            sortDirection: 'desc'
        });
        
        if (this.crud.total() === 0) {
            this.loadMockData();
        }
        
        this.render();
    },
    
    // ===== HELPERS DE OPÇÕES =====
    getPrestadoresOptions: function() {
        return this.prestadores.map(function(p) {
            return {
                value: p.id,
                label: p.nome
            };
        });
    },
    
    getOrdensOptions: function() {
        return this.ordens.map(function(o) {
            return {
                value: o.id,
                label: o.numero + ' - ' + o.servico
            };
        });
    },
    
    // ===== DADOS MOCK =====
    loadMockData: function() {
        if (this.prestadores.length === 0 || this.ordens.length === 0) return;
        
        var hoje = new Date();
        var self = this;
        
        var mockData = [
            {
                prestadorId: this.prestadores[0]?.id || '',
                ordemId: this.ordens[0]?.id || '',
                valor_ordem: 580.00,
                percentual: 8,
                valor_comissao: 46.40,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 5).toISOString().slice(0,10),
                status: 'pago',
                observacoes: 'Comissão referente a OS-2025-001'
            },
            {
                prestadorId: this.prestadores[1]?.id || '',
                ordemId: this.ordens[1]?.id || '',
                valor_ordem: 1240.00,
                percentual: 7,
                valor_comissao: 86.80,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 2).toISOString().slice(0,10),
                status: 'pendente',
                observacoes: 'Comissão referente a OS-2025-002'
            },
            {
                prestadorId: this.prestadores[2]?.id || '',
                ordemId: this.ordens[2]?.id || '',
                valor_ordem: 380.00,
                percentual: 6,
                valor_comissao: 22.80,
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1).toISOString().slice(0,10),
                status: 'pendente',
                observacoes: 'Comissão referente a OS-2025-003'
            }
        ];
        
        mockData.forEach(function(item) {
            self.crud.create(item);
        });
    },
    
    // ===== RENDERIZAR =====
    render: function() {
        var container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderTable();
        this.setupEvents();
    },
    
    getTemplate: function() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>💳 Comissões</h2>
                    <p>Gerencie as comissões dos prestadores</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="ComissoesModule.showForm()">
                        ➕ Nova Comissão
                    </button>
                    <button class="btn btn-success" onclick="ComissoesModule.calcularComissoes()">
                        🧮 Calcular Comissões
                    </button>
                    <button class="btn btn-ghost" onclick="ComissoesModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="ComissoesModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="comissoesStats" style="margin-top: 20px;"></div>
            
            <div class="table-container" style="margin-top: 20px;">
                <div class="table-toolbar">
                    <div class="table-toolbar-left">
                        <div class="search-input">
                            <input type="text" id="searchComissao" placeholder="🔍 Buscar comissão..." class="search-input">
                        </div>
                        <div class="filter-select">
                            <select id="filterStatus">
                                <option value="">Todos os status</option>
                                <option value="pendente">Pendente</option>
                                <option value="pago">Pago</option>
                                <option value="cancelado">Cancelado</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-toolbar-right">
                        <span id="comissoesCount" class="text-muted text-sm"></span>
                    </div>
                </div>
                
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Prestador</th>
                                <th>OS</th>
                                <th>Valor OS</th>
                                <th>%</th>
                                <th>Valor Comissão</th>
                                <th>Data</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="comissoesTableBody">
                            <tr>
                                <td colspan="8" class="text-center text-muted">Carregando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div id="comissoesPagination"></div>
            </div>
        `;
    },
    
    renderStats: function() {
        var container = document.getElementById('comissoesStats');
        if (!container) return;
        
        var data = this.crud.getAll();
        var total = data.length;
        var totalValor = data.reduce(function(sum, c) { return sum + parseFloat(c.valor_comissao || 0); }, 0);
        var pagas = data.filter(function(c) { return c.status === 'pago'; }).reduce(function(sum, c) { return sum + parseFloat(c.valor_comissao || 0); }, 0);
        var pendentes = data.filter(function(c) { return c.status === 'pendente'; }).reduce(function(sum, c) { return sum + parseFloat(c.valor_comissao || 0); }, 0);
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Comissões</span>
                    <span class="card-icon primary">💳</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Registradas</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Valor Total</span>
                    <span class="card-icon info">💰</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(totalValor)}</div>
                <span class="card-change positive">↑ Total em comissões</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pagas</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(pagas)}</div>
                <span class="card-change positive">${totalValor > 0 ? Math.round(pagas/totalValor*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pendentes</span>
                    <span class="card-icon warning">⏳</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(pendentes)}</div>
                <span class="card-change warning">Aguardando pagamento</span>
            </div>
        `;
    },
    
    renderTable: function() {
        var tbody = document.getElementById('comissoesTableBody');
        if (!tbody) return;
        
        var state = this.crud.getState();
        var paginated = state.paginated;
        var self = this;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhuma comissão encontrada.
                        <br>
                        <button class="btn btn-primary btn-sm" onclick="ComissoesModule.showForm()" style="margin-top: 8px;">
                            ➕ Nova Comissão
                        </button>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(function(comissao) {
            var prestador = self.prestadores.find(function(p) { return p.id === comissao.prestadorId; });
            var ordem = self.ordens.find(function(o) { return o.id === comissao.ordemId; });
            
            return `
                <tr>
                    <td><strong>${prestador?.nome || 'Não encontrado'}</strong></td>
                    <td>${ordem?.numero || 'N/A'}</td>
                    <td>${Utils.formatCurrency(parseFloat(comissao.valor_ordem) || 0)}</td>
                    <td>${comissao.percentual || 0}%</td>
                    <td><strong style="color: var(--primary);">${Utils.formatCurrency(parseFloat(comissao.valor_comissao) || 0)}</strong></td>
                    <td>${comissao.data ? Utils.formatDate(comissao.data) : '-'}</td>
                    <td>
                        <span class="status-dot ${comissao.status || 'pendente'}">${self.getStatusLabel(comissao.status)}</span>
                    </td>
                    <td>
                        <div class="table-actions">
                            ${comissao.status === 'pendente' ? `<button class="btn-icon success" onclick="ComissoesModule.pagar('${comissao.id}')" title="Pagar" style="background: rgba(22, 163, 74, 0.12); color: #16a34a; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">💸</button>` : ''}
                            <button class="btn-icon edit" onclick="ComissoesModule.showForm('${comissao.id}')" title="Editar" style="background: rgba(120, 190, 32, 0.12); color: #3E6B12; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">✏️</button>
                            <button class="btn-icon delete" onclick="ComissoesModule.delete('${comissao.id}')" title="Excluir" style="background: rgba(220, 38, 38, 0.12); color: #dc2626; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination: function(paginated) {
        var container = document.getElementById('comissoesPagination');
        if (!container) return;
        
        var self = this;
        var paginationEl = UI.renderPagination(paginated, function(page) {
            self.crud.paginate(page);
            self.renderTable();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    // ===== FORMULÁRIO =====
    showForm: function(id) {
        var comissao = id ? this.crud.find(id) : null;
        var isEdit = !!comissao;
        
        this.prestadores = storage.get('prestadores', []);
        this.ordens = storage.get('ordens', []);
        
        var self = this;
        var fields = [
            { key: 'id', label: 'ID', type: 'readonly', value: comissao?.id || 'Novo' },
            { key: 'prestadorId', label: 'Prestador', type: 'select', options: this.getPrestadoresOptions(), required: true, value: comissao?.prestadorId || '' },
            { key: 'ordemId', label: 'Ordem de Serviço', type: 'select', options: this.getOrdensOptions(), required: true, value: comissao?.ordemId || '' },
            { key: 'valor_ordem', label: 'Valor da OS (R$)', type: 'text', required: true, value: comissao?.valor_ordem || '' },
            { key: 'percentual', label: 'Percentual (%)', type: 'number', step: 0.1, required: true, value: comissao?.percentual || 8 },
            { key: 'valor_comissao', label: 'Valor da Comissão (R$)', type: 'text', readonly: true, value: comissao ? Utils.formatCurrency(parseFloat(comissao.valor_comissao) || 0) : 'R$ 0,00' },
            { key: 'data', label: 'Data', type: 'date', required: true, value: comissao?.data || new Date().toISOString().slice(0,10) },
            { key: 'status', label: 'Status', type: 'select', options: [
                { value: 'pendente', label: 'Pendente' },
                { value: 'pago', label: 'Pago' },
                { value: 'cancelado', label: 'Cancelado' }
            ], value: comissao?.status || 'pendente' },
            { key: 'observacoes', label: 'Observações', type: 'textarea', value: comissao?.observacoes || '' }
        ];
        
        Modal.form({
            title: isEdit ? '✏️ Editar Comissão' : '💳 Nova Comissão',
            fields: fields,
            onSave: function(data) {
                var valorOrdemStr = data.valor_ordem.replace(/\./g, '').replace(',', '.');
                var valorOrdem = parseFloat(valorOrdemStr) || 0;
                var percentual = parseFloat(data.percentual) || 0;
                var valorComissao = (valorOrdem * percentual) / 100;
                data.valor_ordem = valorOrdem;
                data.valor_comissao = valorComissao;
                
                if (isEdit) {
                    self.crud.update(id, data);
                    UI.success('Comissão atualizada com sucesso!');
                } else {
                    self.crud.create(data);
                    UI.success('Comissão criada com sucesso!');
                }
                self.render();
            }
        });
    },
    
    // ===== PAGAR =====
    pagar: function(id) {
        var comissao = this.crud.find(id);
        if (!comissao) return;
        
        var self = this;
        UI.confirmAction(
            'Confirmar pagamento da comissão de <strong>' + Utils.formatCurrency(parseFloat(comissao.valor_comissao) || 0) + '</strong> para o prestador?',
            '💸 Confirmar Pagamento'
        ).then(function(confirmed) {
            if (confirmed) {
                self.crud.update(id, { 
                    status: 'pago',
                    data_pagamento: new Date().toISOString()
                });
                UI.success('Pagamento registrado com sucesso!');
                self.render();
            }
        });
    },
    
    // ===== CALCULAR COMISSÕES =====
    calcularComissoes: function() {
        var ordensConcluidas = this.ordens.filter(function(o) { return o.status === 'concluido'; });
        var comissoesExistentes = this.crud.getAll();
        var ordensComComissao = comissoesExistentes.map(function(c) { return c.ordemId; });
        
        var novasOrdens = ordensConcluidas.filter(function(o) { return !ordensComComissao.includes(o.id); });
        
        if (novasOrdens.length === 0) {
            UI.info('Todas as ordens já possuem comissão calculada.');
            return;
        }
        
        var self = this;
        var count = 0;
        novasOrdens.forEach(function(ordem) {
            var prestador = self.prestadores.find(function(p) { return p.id === ordem.prestadorId; });
            if (!prestador) return;
            
            var percentual = 8;
            var valorOrdem = ordem.valor || 0;
            var valorComissao = (valorOrdem * percentual) / 100;
            
            self.crud.create({
                prestadorId: ordem.prestadorId,
                ordemId: ordem.id,
                valor_ordem: valorOrdem,
                percentual: percentual,
                valor_comissao: valorComissao,
                data: new Date().toISOString().slice(0,10),
                status: 'pendente',
                observacoes: 'Comissão calculada automaticamente para ' + ordem.numero
            });
            count++;
        });
        
        UI.success(count + ' comissão(ões) calculada(s) com sucesso!');
        self.render();
    },
    
    // ===== DELETE =====
    delete: function(id) {
        var comissao = this.crud.find(id);
        if (!comissao) return;
        
        var self = this;
        UI.confirmDelete(
            'Tem certeza que deseja excluir esta comissão:<br><strong>' + Utils.formatCurrency(parseFloat(comissao.valor_comissao) || 0) + '</strong>',
            '🗑️ Excluir Comissão'
        ).then(function(confirmed) {
            if (confirmed) {
                self.crud.delete(id);
                UI.success('Comissão excluída com sucesso!');
                self.render();
            }
        });
    },
    
    // ===== EXPORTAR =====
    exportCSV: function() {
        var data = this.crud.getAll();
        if (data.length === 0) {
            UI.warning('Nenhum dado para exportar.');
            return;
        }
        
        var self = this;
        var csv = 'Prestador;OS;Valor OS;Percentual;Valor Comissão;Data;Status\n';
        data.forEach(function(item) {
            var prestador = self.prestadores.find(function(p) { return p.id === item.prestadorId; });
            var ordem = self.ordens.find(function(o) { return o.id === item.ordemId; });
            csv += (prestador?.nome || 'N/A') + ';' + (ordem?.numero || 'N/A') + ';' + (item.valor_ordem || 0) + ';' + (item.percentual || 0) + '%;' + (item.valor_comissao || 0) + ';' + (item.data || '') + ';' + (item.status || '') + '\n';
        });
        
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        var link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'comissoes_' + new Date().toISOString().slice(0,10) + '.csv';
        link.click();
        
        UI.success('CSV exportado com sucesso!');
    },
    
    // ===== REFRESH =====
    refresh: function() {
        UI.showLoader('Atualizando...');
        var self = this;
        setTimeout(function() {
            self.prestadores = storage.get('prestadores', []);
            self.ordens = storage.get('ordens', []);
            self.render();
            UI.hideLoader();
            UI.success('Dados atualizados!');
        }, 300);
    },
    
    // ===== HELPERS =====
    getStatusLabel: function(status) {
        var labels = {
            'pendente': 'Pendente',
            'pago': 'Pago',
            'cancelado': 'Cancelado'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    // ===== EVENTOS =====
    setupEvents: function() {
        var searchInput = document.getElementById('searchComissao');
        var self = this;
        
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce(function(e) {
                self.crud.search(e.target.value);
                self.renderTable();
            }, 300));
        }
        
        var filterStatus = document.getElementById('filterStatus');
        if (filterStatus) {
            filterStatus.addEventListener('change', function(e) {
                self.crud.filter({ status: e.target.value });
                self.renderTable();
            });
        }
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderComissoes() {
    console.log('🔄 renderComissoes() chamado!');
    ComissoesModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.ComissoesModule = ComissoesModule;
window.renderComissoes = renderComissoes;

console.log('✅ Comissoes Module carregado!');