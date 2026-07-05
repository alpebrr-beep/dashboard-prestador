// ============================================
// clientes.js - Módulo de Clientes
// ============================================

const ClientesModule = {
    crud: null,
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando ClientesModule...');
        
        this.crud = new Crud({
            module: 'clientes',
            storageKey: 'clientes',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'nome', label: 'Nome Completo', type: 'text', required: true },
                { key: 'cpf_cnpj', label: 'CPF/CNPJ', type: 'text' },
                { key: 'telefone', label: 'Telefone', type: 'text' },
                { key: 'email', label: 'E-mail', type: 'email' },
                { key: 'cidade', label: 'Cidade', type: 'text' },
                { key: 'endereco', label: 'Endereço', type: 'text' },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'ativo', label: 'Ativo' },
                    { value: 'inativo', label: 'Inativo' },
                    { value: 'bloqueado', label: 'Bloqueado' }
                ]},
                { key: 'observacoes', label: 'Observações', type: 'textarea' }
            ],
            perPage: 10,
            sortField: 'nome',
            sortDirection: 'asc'
        });
        
        if (this.crud.total() === 0) {
            this.loadMockData();
        }
        
        this.render();
    },
    
    // ===== DADOS MOCK =====
    loadMockData() {
        const mockData = [
            {
                nome: 'João Almeida',
                cpf_cnpj: '123.456.789-00',
                telefone: '(11) 99999-1111',
                email: 'joao@email.com',
                cidade: 'São Paulo - SP',
                endereco: 'Rua das Flores, 100',
                status: 'ativo',
                observacoes: 'Cliente desde 2020'
            },
            {
                nome: 'Maria Gonçalves',
                cpf_cnpj: '987.654.321-00',
                telefone: '(21) 98888-2222',
                email: 'maria@email.com',
                cidade: 'Rio de Janeiro - RJ',
                endereco: 'Av. Atlântica, 500',
                status: 'ativo',
                observacoes: 'Indicou 3 novos clientes'
            },
            {
                nome: 'Carlos Ferreira',
                cpf_cnpj: '456.789.123-00',
                telefone: '(31) 97777-3333',
                email: 'carlos@email.com',
                cidade: 'Belo Horizonte - MG',
                endereco: 'Rua das Palmeiras, 200',
                status: 'inativo',
                observacoes: 'Último serviço em 05/2025'
            },
            {
                nome: 'Ana Souza',
                cpf_cnpj: '321.654.987-00',
                telefone: '(41) 96666-4444',
                email: 'ana@email.com',
                cidade: 'Curitiba - PR',
                endereco: 'Rua das Araucárias, 300',
                status: 'ativo',
                observacoes: 'Cliente Premium'
            },
            {
                nome: 'Empresa ABC Construções',
                cpf_cnpj: '12.345.678/0001-90',
                telefone: '(11) 95555-5555',
                email: 'abc@construcoes.com',
                cidade: 'São Paulo - SP',
                endereco: 'Av. Paulista, 1000',
                status: 'ativo',
                observacoes: 'Empresa de construção civil'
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
                    <h2>👥 Clientes</h2>
                    <p>Gerencie todos os clientes cadastrados</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="ClientesModule.showForm()">
                        ➕ Novo Cliente
                    </button>
                    <button class="btn btn-ghost" onclick="ClientesModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="ClientesModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="clientesStats" style="margin-top: 20px;"></div>
            
            <div class="table-container" style="margin-top: 20px;">
                <div class="table-toolbar">
                    <div class="table-toolbar-left">
                        <div class="search-input">
                            <input type="text" id="searchCliente" placeholder="🔍 Buscar cliente..." class="search-input">
                        </div>
                        <div class="filter-select">
                            <select id="filterStatus">
                                <option value="">Todos os status</option>
                                <option value="ativo">Ativo</option>
                                <option value="inativo">Inativo</option>
                                <option value="bloqueado">Bloqueado</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-toolbar-right">
                        <span id="clientesCount" class="text-muted text-sm"></span>
                    </div>
                </div>
                
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Cliente</th>
                                <th>CPF/CNPJ</th>
                                <th>Telefone</th>
                                <th>Cidade</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="clientesTableBody">
                            <tr>
                                <td colspan="6" class="text-center text-muted">Carregando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div id="clientesPagination"></div>
            </div>
        `;
    },
    
    renderTable() {
        const tbody = document.getElementById('clientesTableBody');
        if (!tbody) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhum cliente encontrado.
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(cliente => `
            <tr>
                <td>
                    <div class="provider">
                        <div class="provider-badge" style="background: linear-gradient(135deg, #4F7FFF, #90b0ff); color: #fff;">
                            ${cliente.nome?.charAt(0) || 'C'}
                        </div>
                        <div>
                            <strong>${cliente.nome || 'Sem nome'}</strong>
                            <div class="muted">${cliente.email || 'Sem e-mail'}</div>
                        </div>
                    </div>
                </td>
                <td>${cliente.cpf_cnpj || '-'}</td>
                <td>${cliente.telefone || '-'}</td>
                <td>${cliente.cidade || '-'}</td>
                <td>
                    <span class="status-dot ${cliente.status || 'inativo'}">${this.getStatusLabel(cliente.status)}</span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon view" onclick="ClientesModule.view('${cliente.id}')" title="Visualizar">👁️</button>
                        <button class="btn-icon edit" onclick="ClientesModule.showForm('${cliente.id}')" title="Editar">✏️</button>
                        <button class="btn-icon duplicate" onclick="ClientesModule.duplicate('${cliente.id}')" title="Duplicar">📋</button>
                        <button class="btn-icon delete" onclick="ClientesModule.delete('${cliente.id}')" title="Excluir">🗑️</button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('clientesPagination');
        if (!container) return;
        
        const paginationEl = UI.renderPagination(paginated, (page) => {
            this.crud.paginate(page);
            this.renderTable();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    renderStats() {
        const container = document.getElementById('clientesStats');
        if (!container) return;
        
        const data = this.crud.getAll();
        const total = data.length;
        const ativos = data.filter(c => c.status === 'ativo').length;
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Clientes</span>
                    <span class="card-icon primary">👥</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Cadastrados no sistema</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Clientes Ativos</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${ativos}</div>
                <span class="card-change positive">${total > 0 ? Math.round(ativos/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Taxa de Retenção</span>
                    <span class="card-icon info">📊</span>
                </div>
                <div class="card-value">${total > 0 ? Math.round(ativos/total*100) : 0}%</div>
                <span class="card-change positive">↑ Clientes ativos</span>
            </div>
        `;
    },
    
    // ===== FORMULÁRIO =====
    showForm(id = null) {
        const cliente = id ? this.crud.find(id) : null;
        const isEdit = !!cliente;
        
        const fields = this.crud.fields.map(f => ({
            ...f,
            value: cliente ? cliente[f.key] : '',
            required: f.required || f.key === 'nome'
        }));
        
        Modal.form({
            title: isEdit ? '✏️ Editar Cliente' : '👥 Novo Cliente',
            fields: fields,
            onSave: (data) => {
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('Cliente atualizado com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('Cliente cadastrado com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== VIEW =====
    view(id) {
        const cliente = this.crud.find(id);
        if (!cliente) {
            UI.error('Cliente não encontrado!');
            return;
        }
        
        const content = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                <div style="display: flex; align-items: center; gap: var(--spacing-4);">
                    <div style="width: 64px; height: 64px; border-radius: var(--radius-full); background: linear-gradient(135deg, #4F7FFF, #90b0ff); display: flex; align-items: center; justify-content: center; font-size: 2rem; color: white; font-weight: bold;">
                        ${cliente.nome?.charAt(0) || 'C'}
                    </div>
                    <div>
                        <h3 style="margin: 0;">${cliente.nome || 'Sem nome'}</h3>
                        <span class="status-dot ${cliente.status || 'inativo'}">${this.getStatusLabel(cliente.status)}</span>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
                    <div><strong>CPF/CNPJ:</strong> ${cliente.cpf_cnpj || '-'}</div>
                    <div><strong>Telefone:</strong> ${cliente.telefone || '-'}</div>
                    <div><strong>E-mail:</strong> ${cliente.email || '-'}</div>
                    <div><strong>Cidade:</strong> ${cliente.cidade || '-'}</div>
                    <div><strong>Endereço:</strong> ${cliente.endereco || '-'}</div>
                    <div><strong>Observações:</strong> ${cliente.observacoes || '-'}</div>
                </div>
                
                <div style="margin-top: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-color);">
                    <small class="text-muted">
                        Criado em: ${Utils.formatDateTime(cliente.createdAt)}
                        ${cliente.updatedAt ? ' • Atualizado em: ' + Utils.formatDateTime(cliente.updatedAt) : ''}
                    </small>
                </div>
            </div>
        `;
        
        Modal.open({
            title: '👁️ Visualizar Cliente',
            content: content,
            confirmText: 'Fechar',
            showCancel: false
        });
    },
    
    // ===== DUPLICAR =====
    duplicate(id) {
        if (confirm('Deseja duplicar este cliente?')) {
            const newItem = this.crud.duplicate(id);
            if (newItem) {
                UI.success('Cliente duplicado com sucesso!');
                this.render();
            }
        }
    },
    
    // ===== DELETE =====
    async delete(id) {
        const cliente = this.crud.find(id);
        if (!cliente) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir o cliente:<br><strong>${cliente.nome}</strong>`,
            '🗑️ Excluir Cliente'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('Cliente excluído com sucesso!');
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
        link.download = `clientes_${new Date().toISOString().slice(0,10)}.csv`;
        link.click();
        
        UI.success('CSV exportado com sucesso!');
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
    
    // ===== HELPERS =====
    getStatusLabel(status) {
        const labels = {
            'ativo': 'Ativo',
            'inativo': 'Inativo',
            'bloqueado': 'Bloqueado'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const searchInput = document.getElementById('searchCliente');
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
function renderClientes() {
    ClientesModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.ClientesModule = ClientesModule;
window.renderClientes = renderClientes;