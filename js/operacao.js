// ============================================
// operacao.js - Módulo de Operação
// ============================================

const OperacaoModule = {
    crud: null,
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando OperacaoModule...');
        
        this.crud = new Crud({
            module: 'operacao',
            storageKey: 'operacao',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'nome', label: 'Nome da Operação', type: 'text', required: true },
                { key: 'responsavel', label: 'Responsável', type: 'text', required: true },
                { key: 'equipe', label: 'Equipe', type: 'text' },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'ativa', label: 'Ativa' },
                    { value: 'pausada', label: 'Pausada' },
                    { value: 'concluida', label: 'Concluída' },
                    { value: 'cancelada', label: 'Cancelada' }
                ]},
                { key: 'data_inicio', label: 'Data de Início', type: 'date' },
                { key: 'data_fim', label: 'Data de Término', type: 'date' },
                { key: 'observacoes', label: 'Observações', type: 'textarea' }
            ],
            perPage: 10,
            sortField: 'nome',
            sortDirection: 'asc'
        });
        
        // Carregar dados iniciais se não existirem
        if (this.crud.total() === 0) {
            this.loadMockData();
        }
        
        this.render();
    },
    
    // ===== DADOS MOCK =====
    loadMockData() {
        const hoje = new Date();
        const mockData = [
            {
                nome: 'Instalação Elétrica - Zona Sul',
                responsavel: 'Roberto Carvalho',
                equipe: 'Alpha Instalações',
                status: 'ativa',
                data_inicio: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 5).toISOString().slice(0,10),
                data_fim: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 3).toISOString().slice(0,10),
                observacoes: 'Instalação completa em 3 apartamentos'
            },
            {
                nome: 'Reforma do Banheiro - Matriz',
                responsavel: 'Juliana Santos',
                equipe: 'Prática Obras',
                status: 'ativa',
                data_inicio: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 3).toISOString().slice(0,10),
                data_fim: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 7).toISOString().slice(0,10),
                observacoes: 'Reforma completa com revestimento cerâmico'
            },
            {
                nome: 'Montagem Móveis - Filial Centro',
                responsavel: 'Fernanda Lima',
                equipe: 'Construtec Pro',
                status: 'pausada',
                data_inicio: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 10).toISOString().slice(0,10),
                data_fim: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 5).toISOString().slice(0,10),
                observacoes: 'Aguardando chegada de materiais'
            },
            {
                nome: 'Pintura - Unidade Jardim',
                responsavel: 'Cleber Rocha',
                equipe: 'InstalaLar',
                status: 'concluida',
                data_inicio: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 15).toISOString().slice(0,10),
                data_fim: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 2).toISOString().slice(0,10),
                observacoes: 'Pintura interna e externa concluída'
            }
        ];
        
        mockData.forEach(item => {
            this.crud.create(item);
        });
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) {
            console.warn('⚠️ container #moduleContent não encontrado!');
            return;
        }
        
        console.log('🎯 Renderizando Operação...');
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderTable();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>⚙️ Operação</h2>
                    <p>Monitoramento operacional e execução de processos</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="OperacaoModule.showForm()">
                        ➕ Nova Operação
                    </button>
                    <button class="btn btn-ghost" onclick="OperacaoModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="OperacaoModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="operacaoStats" style="margin-top: 20px;"></div>
            
            <div class="table-container" style="margin-top: 20px;">
                <div class="table-toolbar">
                    <div class="table-toolbar-left">
                        <div class="search-input">
                            <input type="text" id="searchOperacao" placeholder="🔍 Buscar operação..." class="search-input">
                        </div>
                        <div class="filter-select">
                            <select id="filterStatus">
                                <option value="">Todos os status</option>
                                <option value="ativa">Ativa</option>
                                <option value="pausada">Pausada</option>
                                <option value="concluida">Concluída</option>
                                <option value="cancelada">Cancelada</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-toolbar-right">
                        <span id="operacaoCount" class="text-muted text-sm"></span>
                    </div>
                </div>
                
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Operação</th>
                                <th>Responsável</th>
                                <th>Equipe</th>
                                <th>Status</th>
                                <th>Data Início</th>
                                <th>Data Fim</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="operacaoTableBody">
                            <tr>
                                <td colspan="7" class="text-center text-muted">Carregando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div id="operacaoPagination"></div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('operacaoStats');
        if (!container) return;
        
        const data = this.crud.getAll();
        const total = data.length;
        const ativas = data.filter(o => o.status === 'ativa').length;
        const pausadas = data.filter(o => o.status === 'pausada').length;
        const concluidas = data.filter(o => o.status === 'concluida').length;
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Operações</span>
                    <span class="card-icon primary">📋</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Registradas</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Em Andamento</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${ativas}</div>
                <span class="card-change positive">${total > 0 ? Math.round(ativas/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pausadas</span>
                    <span class="card-icon warning">⏸️</span>
                </div>
                <div class="card-value">${pausadas}</div>
                <span class="card-change warning">Aguardando retomada</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Concluídas</span>
                    <span class="card-icon info">🏁</span>
                </div>
                <div class="card-value">${concluidas}</div>
                <span class="card-change positive">${total > 0 ? Math.round(concluidas/total*100) : 0}% do total</span>
            </div>
        `;
    },
    
    renderTable() {
        const tbody = document.getElementById('operacaoTableBody');
        if (!tbody) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhuma operação encontrada.
                        <br>
                        <button class="btn btn-primary btn-sm" onclick="OperacaoModule.showForm()" style="margin-top: 8px;">
                            ➕ Nova Operação
                        </button>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(operacao => `
            <tr>
                <td><strong>${operacao.nome || 'Sem nome'}</strong></td>
                <td>${operacao.responsavel || '-'}</td>
                <td>${operacao.equipe || '-'}</td>
                <td>
                    <span class="status-dot ${operacao.status || 'pendente'}">${this.getStatusLabel(operacao.status)}</span>
                </td>
                <td>${operacao.data_inicio ? Utils.formatDate(operacao.data_inicio) : '-'}</td>
                <td>${operacao.data_fim ? Utils.formatDate(operacao.data_fim) : '-'}</td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon view" onclick="OperacaoModule.view('${operacao.id}')" title="Visualizar">👁️</button>
                        <button class="btn-icon edit" onclick="OperacaoModule.showForm('${operacao.id}')" title="Editar">✏️</button>
                        <button class="btn-icon duplicate" onclick="OperacaoModule.duplicate('${operacao.id}')" title="Duplicar">📋</button>
                        <button class="btn-icon delete" onclick="OperacaoModule.delete('${operacao.id}')" title="Excluir">🗑️</button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('operacaoPagination');
        if (!container) return;
        
        const paginationEl = UI.renderPagination(paginated, (page) => {
            this.crud.paginate(page);
            this.renderTable();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    // ===== FORMULÁRIO =====
    showForm(id = null) {
        const operacao = id ? this.crud.find(id) : null;
        const isEdit = !!operacao;
        
        const fields = this.crud.fields.map(f => ({
            ...f,
            value: operacao ? operacao[f.key] : '',
            required: f.required || f.key === 'nome' || f.key === 'responsavel'
        }));
        
        Modal.form({
            title: isEdit ? '✏️ Editar Operação' : '⚙️ Nova Operação',
            fields: fields,
            onSave: (data) => {
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('Operação atualizada com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('Operação criada com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== VIEW =====
    view(id) {
        const operacao = this.crud.find(id);
        if (!operacao) {
            UI.error('Operação não encontrada!');
            return;
        }
        
        const content = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                <div style="display: flex; align-items: center; gap: var(--spacing-4);">
                    <div style="width: 64px; height: 64px; border-radius: var(--radius-full); background: linear-gradient(135deg, #0055a4, #4F7FFF); display: flex; align-items: center; justify-content: center; font-size: 2rem; color: white; font-weight: bold;">
                        ⚙️
                    </div>
                    <div>
                        <h3 style="margin: 0;">${operacao.nome || 'Sem nome'}</h3>
                        <span class="status-dot ${operacao.status || 'pendente'}">${this.getStatusLabel(operacao.status)}</span>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
                    <div><strong>Responsável:</strong> ${operacao.responsavel || '-'}</div>
                    <div><strong>Equipe:</strong> ${operacao.equipe || '-'}</div>
                    <div><strong>Data de Início:</strong> ${operacao.data_inicio ? Utils.formatDate(operacao.data_inicio) : '-'}</div>
                    <div><strong>Data de Término:</strong> ${operacao.data_fim ? Utils.formatDate(operacao.data_fim) : '-'}</div>
                    <div style="grid-column: 1 / -1;"><strong>Observações:</strong> ${operacao.observacoes || '-'}</div>
                </div>
                
                <div style="margin-top: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-color);">
                    <small class="text-muted">
                        Criado em: ${Utils.formatDateTime(operacao.createdAt)}
                        ${operacao.updatedAt ? ' • Atualizado em: ' + Utils.formatDateTime(operacao.updatedAt) : ''}
                    </small>
                </div>
            </div>
        `;
        
        Modal.open({
            title: '👁️ Visualizar Operação',
            content: content,
            confirmText: 'Fechar',
            showCancel: false
        });
    },
    
    // ===== DUPLICAR =====
    duplicate(id) {
        if (confirm('Deseja duplicar esta operação?')) {
            const newItem = this.crud.duplicate(id);
            if (newItem) {
                UI.success('Operação duplicada com sucesso!');
                this.render();
            }
        }
    },
    
    // ===== DELETE =====
    async delete(id) {
        const operacao = this.crud.find(id);
        if (!operacao) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir a operação:<br><strong>${operacao.nome}</strong>`,
            '🗑️ Excluir Operação'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('Operação excluída com sucesso!');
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
        link.download = `operacao_${new Date().toISOString().slice(0,10)}.csv`;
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
            'ativa': 'Ativa',
            'pausada': 'Pausada',
            'concluida': 'Concluída',
            'cancelada': 'Cancelada'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const searchInput = document.getElementById('searchOperacao');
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
function renderOperacao() {
    OperacaoModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.OperacaoModule = OperacaoModule;
window.renderOperacao = renderOperacao;

console.log('✅ Operacao Module carregado!');