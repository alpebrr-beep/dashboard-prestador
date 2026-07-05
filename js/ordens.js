// ============================================
// ordens.js - Módulo de Ordens de Serviço
// ============================================

const OrdensModule = {
    crud: null,
    prestadores: [],
    clientes: [],
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando OrdensModule...');
        
        this.prestadores = storage.get('prestadores', []);
        this.clientes = storage.get('clientes', []);
        
        this.crud = new Crud({
            module: 'ordens',
            storageKey: 'ordens',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'numero', label: 'Número da OS', type: 'text', required: true },
                { key: 'clienteId', label: 'Cliente', type: 'select', options: this.getClientesOptions() },
                { key: 'prestadorId', label: 'Prestador', type: 'select', options: this.getPrestadoresOptions() },
                { key: 'servico', label: 'Serviço', type: 'text', required: true },
                { key: 'data', label: 'Data', type: 'date' },
                { key: 'valor', label: 'Valor (R$)', type: 'number', step: 0.01 },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'pendente', label: 'Pendente' },
                    { value: 'andamento', label: 'Em Andamento' },
                    { value: 'concluido', label: 'Concluído' },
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
    getClientesOptions() {
        return this.clientes.map(c => ({
            value: c.id,
            label: c.nome
        }));
    },
    
    getPrestadoresOptions() {
        return this.prestadores.map(p => ({
            value: p.id,
            label: p.nome
        }));
    },
    
    // ===== DADOS MOCK =====
    loadMockData() {
        const clientes = this.clientes;
        const prestadores = this.prestadores;
        
        if (clientes.length === 0 || prestadores.length === 0) return;
        
        const mockData = [
            {
                numero: 'OS-2025-001',
                clienteId: clientes[0]?.id || '',
                prestadorId: prestadores[0]?.id || '',
                servico: 'Instalação elétrica completa',
                data: new Date().toISOString().slice(0,10),
                valor: 580.00,
                status: 'concluido',
                observacoes: 'Serviço realizado com sucesso'
            },
            {
                numero: 'OS-2025-002',
                clienteId: clientes[1]?.id || '',
                prestadorId: prestadores[1]?.id || '',
                servico: 'Revestimento cerâmico - sala e cozinha',
                data: new Date(Date.now() - 86400000).toISOString().slice(0,10),
                valor: 1240.00,
                status: 'andamento',
                observacoes: 'Em execução'
            },
            {
                numero: 'OS-2025-003',
                clienteId: clientes[2]?.id || '',
                prestadorId: prestadores[2]?.id || '',
                servico: 'Manutenção hidráulica - banheiro',
                data: new Date(Date.now() - 172800000).toISOString().slice(0,10),
                valor: 380.00,
                status: 'pendente',
                observacoes: 'Aguardando aprovação do cliente'
            }
        ];
        
        mockData.forEach(item => {
            this.crud.create(item);
        });
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderTable();
        this.renderStats();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>📄 Ordens de Serviço</h2>
                    <p>Gerencie todas as ordens de serviço</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="OrdensModule.showForm()">
                        ➕ Nova OS
                    </button>
                    <button class="btn btn-ghost" onclick="OrdensModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="OrdensModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="ordensStats" style="margin-top: 20px;"></div>
            
            <div class="table-container" style="margin-top: 20px;">
                <div class="table-toolbar">
                    <div class="table-toolbar-left">
                        <div class="search-input">
                            <input type="text" id="searchOrdem" placeholder="🔍 Buscar OS..." class="search-input">
                        </div>
                        <div class="filter-select">
                            <select id="filterStatus">
                                <option value="">Todos os status</option>
                                <option value="pendente">Pendente</option>
                                <option value="andamento">Em Andamento</option>
                                <option value="concluido">Concluído</option>
                                <option value="cancelado">Cancelado</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-toolbar-right">
                        <span id="ordensCount" class="text-muted text-sm"></span>
                    </div>
                </div>
                
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Nº OS</th>
                                <th>Cliente</th>
                                <th>Prestador</th>
                                <th>Serviço</th>
                                <th>Data</th>
                                <th>Valor</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="ordensTableBody">
                            <tr>
                                <td colspan="8" class="text-center text-muted">Carregando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div id="ordensPagination"></div>
            </div>
        `;
    },
    
    renderTable() {
        const tbody = document.getElementById('ordensTableBody');
        if (!tbody) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhuma ordem de serviço encontrada.
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(ordem => {
            const cliente = this.clientes.find(c => c.id === ordem.clienteId);
            const prestador = this.prestadores.find(p => p.id === ordem.prestadorId);
            
            return `
                <tr>
                    <td><strong>${ordem.numero || 'N/A'}</strong></td>
                    <td>${cliente?.nome || 'Cliente não encontrado'}</td>
                    <td>${prestador?.nome || 'Prestador não encontrado'}</td>
                    <td>${ordem.servico || '-'}</td>
                    <td>${ordem.data ? Utils.formatDate(ordem.data) : '-'}</td>
                    <td><strong>${ordem.valor ? Utils.formatCurrency(ordem.valor) : '-'}</strong></td>
                    <td>
                        <span class="status-dot ${ordem.status || 'pendente'}">${this.getStatusLabel(ordem.status)}</span>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-icon view" onclick="OrdensModule.view('${ordem.id}')" title="Visualizar">👁️</button>
                            <button class="btn-icon edit" onclick="OrdensModule.showForm('${ordem.id}')" title="Editar">✏️</button>
                            <button class="btn-icon duplicate" onclick="OrdensModule.duplicate('${ordem.id}')" title="Duplicar">📋</button>
                            <button class="btn-icon delete" onclick="OrdensModule.delete('${ordem.id}')" title="Excluir">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('ordensPagination');
        if (!container) return;
        
        const paginationEl = UI.renderPagination(paginated, (page) => {
            this.crud.paginate(page);
            this.renderTable();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    renderStats() {
        const container = document.getElementById('ordensStats');
        if (!container) return;
        
        const data = this.crud.getAll();
        const total = data.length;
        const concluidas = data.filter(o => o.status === 'concluido').length;
        const pendentes = data.filter(o => o.status === 'pendente' || o.status === 'andamento').length;
        const valorTotal = data.reduce((sum, o) => sum + (o.valor || 0), 0);
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de OS</span>
                    <span class="card-icon primary">📄</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Registradas no sistema</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Concluídas</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${concluidas}</div>
                <span class="card-change positive">${total > 0 ? Math.round(concluidas/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pendentes</span>
                    <span class="card-icon warning">⏳</span>
                </div>
                <div class="card-value">${pendentes}</div>
                <span class="card-change warning">Aguardando execução</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Valor Total</span>
                    <span class="card-icon info">💰</span>
                </div>
                <div class="card-value">${Utils.formatCurrency(valorTotal)}</div>
                <span class="card-change positive">↑ Faturamento total</span>
            </div>
        `;
    },
    
    // ===== FORMULÁRIO =====
    showForm(id = null) {
        const ordem = id ? this.crud.find(id) : null;
        const isEdit = !!ordem;
        
        this.clientes = storage.get('clientes', []);
        this.prestadores = storage.get('prestadores', []);
        
        const fields = [
            { key: 'id', label: 'ID', type: 'readonly', value: ordem?.id || 'Novo' },
            { key: 'numero', label: 'Número da OS', type: 'text', required: true, value: ordem?.numero || `OS-${new Date().getFullYear()}-${String(this.crud.total() + 1).padStart(3, '0')}` },
            { key: 'clienteId', label: 'Cliente', type: 'select', required: true, options: this.getClientesOptions(), value: ordem?.clienteId || '' },
            { key: 'prestadorId', label: 'Prestador', type: 'select', required: true, options: this.getPrestadoresOptions(), value: ordem?.prestadorId || '' },
            { key: 'servico', label: 'Serviço', type: 'text', required: true, value: ordem?.servico || '' },
            { key: 'data', label: 'Data', type: 'date', value: ordem?.data || new Date().toISOString().slice(0,10) },
            { key: 'valor', label: 'Valor (R$)', type: 'number', step: 0.01, value: ordem?.valor || '' },
            { key: 'status', label: 'Status', type: 'select', options: [
                { value: 'pendente', label: 'Pendente' },
                { value: 'andamento', label: 'Em Andamento' },
                { value: 'concluido', label: 'Concluído' },
                { value: 'cancelado', label: 'Cancelado' }
            ], value: ordem?.status || 'pendente' },
            { key: 'observacoes', label: 'Observações', type: 'textarea', value: ordem?.observacoes || '' }
        ];
        
        Modal.form({
            title: isEdit ? '✏️ Editar OS' : '📄 Nova Ordem de Serviço',
            fields: fields,
            onSave: (data) => {
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('OS atualizada com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('OS criada com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== VIEW =====
    view(id) {
        const ordem = this.crud.find(id);
        if (!ordem) {
            UI.error('Ordem não encontrada!');
            return;
        }
        
        const cliente = this.clientes.find(c => c.id === ordem.clienteId);
        const prestador = this.prestadores.find(p => p.id === ordem.prestadorId);
        
        const content = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3 style="margin: 0;">${ordem.numero || 'N/A'}</h3>
                        <span class="status-dot ${ordem.status || 'pendente'}">${this.getStatusLabel(ordem.status)}</span>
                    </div>
                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary);">
                        ${ordem.valor ? Utils.formatCurrency(ordem.valor) : '-'}
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
                    <div><strong>Cliente:</strong> ${cliente?.nome || 'Não informado'}</div>
                    <div><strong>Prestador:</strong> ${prestador?.nome || 'Não informado'}</div>
                    <div><strong>Serviço:</strong> ${ordem.servico || '-'}</div>
                    <div><strong>Data:</strong> ${ordem.data ? Utils.formatDate(ordem.data) : '-'}</div>
                    <div><strong>Observações:</strong> ${ordem.observacoes || '-'}</div>
                </div>
                
                <div style="margin-top: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-color);">
                    <small class="text-muted">
                        Criado em: ${Utils.formatDateTime(ordem.createdAt)}
                        ${ordem.updatedAt ? ' • Atualizado em: ' + Utils.formatDateTime(ordem.updatedAt) : ''}
                    </small>
                </div>
            </div>
        `;
        
        Modal.open({
            title: '👁️ Visualizar OS',
            content: content,
            confirmText: 'Fechar',
            showCancel: false
        });
    },
    
    // ===== DUPLICAR =====
    duplicate(id) {
        if (confirm('Deseja duplicar esta ordem de serviço?')) {
            const newItem = this.crud.duplicate(id);
            if (newItem) {
                const newNumero = `OS-${new Date().getFullYear()}-${String(this.crud.total()).padStart(3, '0')}`;
                this.crud.update(newItem.id, { numero: newNumero });
                UI.success('OS duplicada com sucesso!');
                this.render();
            }
        }
    },
    
    // ===== DELETE =====
    async delete(id) {
        const ordem = this.crud.find(id);
        if (!ordem) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir a OS:<br><strong>${ordem.numero}</strong>`,
            '🗑️ Excluir OS'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('OS excluída com sucesso!');
            this.render();
        }
    },
    
    // ===== EXPORTAR =====
    exportCSV() {
        const csv = this.crud.exportCSV();
        if (!csv) {
            UI.warning('Nenhum dado para exportar.');
            return;
        }
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `ordens_${new Date().toISOString().slice(0,10)}.csv`;
        link.click();
        
        UI.success('CSV exportado com sucesso!');
    },
    
    // ===== REFRESH =====
    refresh() {
        UI.showLoader('Atualizando...');
        setTimeout(() => {
            this.prestadores = storage.get('prestadores', []);
            this.clientes = storage.get('clientes', []);
            this.render();
            UI.hideLoader();
            UI.success('Dados atualizados!');
        }, 300);
    },
    
    // ===== HELPERS =====
    getStatusLabel(status) {
        const labels = {
            'pendente': 'Pendente',
            'andamento': 'Em Andamento',
            'concluido': 'Concluído',
            'cancelado': 'Cancelado'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const searchInput = document.getElementById('searchOrdem');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.crud.search(e.target.value);
                this.renderTable();
            }, 300));
        }
        
        const filterStatus = document.getElementById('filterStatus');
        if (filterStatus) {
            filterStatus.addEventListener('change', (e) => {
                this.crud.filter({ status: e.target.value });
                this.renderTable();
            });
        }
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderOrdens() {
    OrdensModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.OrdensModule = OrdensModule;
window.renderOrdens = renderOrdens;