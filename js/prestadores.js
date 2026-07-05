// ============================================
// prestadores.js - Módulo de Prestadores
// ============================================

const PrestadoresModule = {
    crud: null,
    
    // ===== INICIALIZAR =====
    init() {
        this.crud = new Crud({
            module: 'prestadores',
            storageKey: 'prestadores',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'nome', label: 'Nome', type: 'text', required: true },
                { key: 'cnpj', label: 'CNPJ', type: 'text' },
                { key: 'especialidade', label: 'Especialidade', type: 'select', options: [
                    { value: 'elétrica', label: 'Elétrica' },
                    { value: 'hidráulica', label: 'Hidráulica' },
                    { value: 'marcenaria', label: 'Marcenaria' },
                    { value: 'pintura', label: 'Pintura' },
                    { value: 'pisos', label: 'Pisos e Revestimentos' },
                    { value: 'geral', label: 'Geral' }
                ]},
                { key: 'telefone', label: 'Telefone', type: 'text' },
                { key: 'email', label: 'E-mail', type: 'email' },
                { key: 'cidade', label: 'Cidade', type: 'text' },
                { key: 'endereco', label: 'Endereço', type: 'text' },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'ativo', label: 'Ativo' },
                    { value: 'inativo', label: 'Inativo' },
                    { value: 'suspenso', label: 'Suspenso' },
                    { value: 'revisao', label: 'Em Revisão' }
                ]},
                { key: 'avaliacao', label: 'Avaliação', type: 'number', min: 0, max: 5, step: 0.1 },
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
        const mockData = [
            {
                nome: 'Alpha Instalações',
                cnpj: '12.345.678/0001-90',
                especialidade: 'elétrica',
                telefone: '(11) 98765-4321',
                email: 'alpha@instalacoes.com',
                cidade: 'São Paulo - SP',
                endereco: 'Rua das Instalações, 100',
                status: 'ativo',
                avaliacao: 4.8,
                observacoes: 'Especialista em instalações elétricas residenciais e comerciais.'
            },
            {
                nome: 'Construtec Pro',
                cnpj: '98.765.432/0001-10',
                especialidade: 'marcenaria',
                telefone: '(19) 97654-3210',
                email: 'contato@construtec.com',
                cidade: 'Campinas - SP',
                endereco: 'Av. das Marcenarias, 500',
                status: 'ativo',
                avaliacao: 4.7,
                observacoes: 'Marcenaria e montagem de móveis planejados.'
            },
            {
                nome: 'Nova Casa Serviços',
                cnpj: '11.222.333/0001-44',
                especialidade: 'hidráulica',
                telefone: '(21) 96543-2109',
                email: 'nova@casa.com',
                cidade: 'Rio de Janeiro - RJ',
                endereco: 'Rua Hidráulica, 200',
                status: 'revisao',
                avaliacao: 4.3,
                observacoes: 'Serviços hidráulicos e instalações sanitárias.'
            },
            {
                nome: 'Prática Obras',
                cnpj: '44.555.666/0001-77',
                especialidade: 'pisos',
                telefone: '(31) 95432-1098',
                email: 'pratica@obras.com',
                cidade: 'Belo Horizonte - MG',
                endereco: 'Rua dos Pisos, 300',
                status: 'ativo',
                avaliacao: 4.9,
                observacoes: 'Especialista em pisos e revestimentos.'
            },
            {
                nome: 'Reforma+ Express',
                cnpj: '77.888.999/0001-22',
                especialidade: 'pintura',
                telefone: '(41) 94321-0987',
                email: 'reforma@express.com',
                cidade: 'Curitiba - PR',
                endereco: 'Av. das Pinturas, 400',
                status: 'suspenso',
                avaliacao: 4.0,
                observacoes: 'Pintura e acabamentos em geral.'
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
                    <h2>👷 Prestadores</h2>
                    <p>Gerencie todos os prestadores de serviços cadastrados</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="PrestadoresModule.showForm()">
                        ➕ Novo Prestador
                    </button>
                    <button class="btn btn-ghost" onclick="PrestadoresModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="PrestadoresModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="prestadoresStats" style="margin-top: 20px;"></div>
            
            <div class="table-container" style="margin-top: 20px;">
                <div class="table-toolbar">
                    <div class="table-toolbar-left">
                        <div class="search-input">
                            <input type="text" id="searchPrestador" placeholder="🔍 Buscar prestador..." class="search-input">
                        </div>
                        <div class="filter-select">
                            <select id="filterStatus">
                                <option value="">Todos os status</option>
                                <option value="ativo">Ativo</option>
                                <option value="inativo">Inativo</option>
                                <option value="suspenso">Suspenso</option>
                                <option value="revisao">Em Revisão</option>
                            </select>
                        </div>
                        <div class="filter-select">
                            <select id="filterEspecialidade">
                                <option value="">Todas as especialidades</option>
                                <option value="elétrica">Elétrica</option>
                                <option value="hidráulica">Hidráulica</option>
                                <option value="marcenaria">Marcenaria</option>
                                <option value="pintura">Pintura</option>
                                <option value="pisos">Pisos e Revestimentos</option>
                                <option value="geral">Geral</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-toolbar-right">
                        <span id="prestadoresCount" class="text-muted text-sm"></span>
                    </div>
                </div>
                
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Prestador</th>
                                <th>Especialidade</th>
                                <th>Telefone</th>
                                <th>Cidade</th>
                                <th>Avaliação</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="prestadoresTableBody">
                            <tr>
                                <td colspan="7" class="text-center text-muted">Carregando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div id="prestadoresPagination"></div>
            </div>
        `;
    },
    
    renderTable() {
        const tbody = document.getElementById('prestadoresTableBody');
        if (!tbody) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhum prestador encontrado.
                        <br>
                        <button class="btn btn-primary btn-sm" onclick="PrestadoresModule.showForm()" style="margin-top: 8px;">
                            ➕ Cadastrar Prestador
                        </button>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(prestador => `
            <tr>
                <td>
                    <div class="provider">
                        <div class="provider-badge">${prestador.nome?.charAt(0) || 'P'}</div>
                        <div>
                            <strong>${prestador.nome || 'Sem nome'}</strong>
                            <div class="muted">${prestador.cnpj || 'Sem CNPJ'}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="badge badge-info">${this.getEspecialidadeLabel(prestador.especialidade)}</span>
                </td>
                <td>${prestador.telefone || '-'}</td>
                <td>${prestador.cidade || '-'}</td>
                <td>
                    ${prestador.avaliacao ? '⭐ ' + prestador.avaliacao.toFixed(1) : '-'}
                </td>
                <td>
                    <span class="status-dot ${prestador.status || 'inativo'}">${this.getStatusLabel(prestador.status)}</span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon view" onclick="PrestadoresModule.view('${prestador.id}')" title="Visualizar">👁️</button>
                        <button class="btn-icon edit" onclick="PrestadoresModule.showForm('${prestador.id}')" title="Editar">✏️</button>
                        <button class="btn-icon duplicate" onclick="PrestadoresModule.duplicate('${prestador.id}')" title="Duplicar">📋</button>
                        <button class="btn-icon delete" onclick="PrestadoresModule.delete('${prestador.id}')" title="Excluir">🗑️</button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('prestadoresPagination');
        if (!container) return;
        
        const paginationEl = UI.renderPagination(paginated, (page) => {
            this.crud.paginate(page);
            this.renderTable();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    renderStats() {
        const container = document.getElementById('prestadoresStats');
        if (!container) return;
        
        const data = this.crud.getAll();
        const total = data.length;
        const ativos = data.filter(p => p.status === 'ativo').length;
        const avaliacaoMedia = data.reduce((sum, p) => sum + (p.avaliacao || 0), 0) / (total || 1);
        const statusLabel = avaliacaoMedia >= 4.5 ? '🏆 Excelente' : avaliacaoMedia >= 4 ? '👍 Bom' : '📈 Em melhoria';
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Prestadores</span>
                    <span class="card-icon primary">👷</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Cadastrados no sistema</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Ativos</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${ativos}</div>
                <span class="card-change positive">${total > 0 ? Math.round(ativos/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Avaliação Média</span>
                    <span class="card-icon warning">⭐</span>
                </div>
                <div class="card-value">${avaliacaoMedia.toFixed(1)}</div>
                <span class="card-change positive">${statusLabel}</span>
            </div>
        `;
    },
    
    // ===== FORMULÁRIO =====
    showForm(id = null) {
        const prestador = id ? this.crud.find(id) : null;
        const isEdit = !!prestador;
        
        const fields = this.crud.fields.map(f => ({
            ...f,
            value: prestador ? prestador[f.key] : '',
            required: f.required || f.key === 'nome'
        }));
        
        Modal.form({
            title: isEdit ? '✏️ Editar Prestador' : '👷 Novo Prestador',
            fields: fields,
            onSave: (data) => {
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('Prestador atualizado com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('Prestador cadastrado com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== VIEW =====
    view(id) {
        const prestador = this.crud.find(id);
        if (!prestador) {
            UI.error('Prestador não encontrado!');
            return;
        }
        
        const content = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                <div style="display: flex; align-items: center; gap: var(--spacing-4);">
                    <div style="width: 64px; height: 64px; border-radius: var(--radius-full); background: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 2rem; color: white; font-weight: bold;">
                        ${prestador.nome?.charAt(0) || 'P'}
                    </div>
                    <div>
                        <h3 style="margin: 0;">${prestador.nome || 'Sem nome'}</h3>
                        <span class="status-dot ${prestador.status || 'inativo'}">${this.getStatusLabel(prestador.status)}</span>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
                    <div><strong>CNPJ:</strong> ${prestador.cnpj || '-'}</div>
                    <div><strong>Especialidade:</strong> ${this.getEspecialidadeLabel(prestador.especialidade)}</div>
                    <div><strong>Telefone:</strong> ${prestador.telefone || '-'}</div>
                    <div><strong>E-mail:</strong> ${prestador.email || '-'}</div>
                    <div><strong>Cidade:</strong> ${prestador.cidade || '-'}</div>
                    <div><strong>Endereço:</strong> ${prestador.endereco || '-'}</div>
                    <div><strong>Avaliação:</strong> ${prestador.avaliacao ? '⭐ ' + prestador.avaliacao.toFixed(1) : '-'}</div>
                    <div><strong>Observações:</strong> ${prestador.observacoes || '-'}</div>
                </div>
                
                <div style="margin-top: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-color);">
                    <small class="text-muted">
                        Criado em: ${Utils.formatDateTime(prestador.createdAt)}
                        ${prestador.updatedAt ? ' • Atualizado em: ' + Utils.formatDateTime(prestador.updatedAt) : ''}
                    </small>
                </div>
            </div>
        `;
        
        Modal.open({
            title: '👁️ Visualizar Prestador',
            content: content,
            confirmText: 'Fechar',
            showCancel: false
        });
    },
    
    // ===== DUPLICAR =====
    duplicate(id) {
        if (confirm('Deseja duplicar este prestador?')) {
            const newItem = this.crud.duplicate(id);
            if (newItem) {
                UI.success('Prestador duplicado com sucesso!');
                this.render();
            }
        }
    },
    
    // ===== DELETE =====
    async delete(id) {
        const prestador = this.crud.find(id);
        if (!prestador) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir o prestador:<br><strong>${prestador.nome}</strong>`,
            '🗑️ Excluir Prestador'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('Prestador excluído com sucesso!');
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
        link.download = `prestadores_${new Date().toISOString().slice(0,10)}.csv`;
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
            'suspenso': 'Suspenso',
            'revisao': 'Em Revisão'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    getEspecialidadeLabel(especialidade) {
        const labels = {
            'elétrica': 'Elétrica',
            'hidráulica': 'Hidráulica',
            'marcenaria': 'Marcenaria',
            'pintura': 'Pintura',
            'pisos': 'Pisos e Revestimentos',
            'geral': 'Geral'
        };
        return labels[especialidade] || especialidade || 'Não definida';
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const searchInput = document.getElementById('searchPrestador');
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
        
        const filterEspecialidade = document.getElementById('filterEspecialidade');
        if (filterEspecialidade) {
            filterEspecialidade.addEventListener('change', (e) => {
                this.crud.filter({ especialidade: e.target.value });
                this.renderTable();
            });
        }
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderPrestadores() {
    PrestadoresModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.PrestadoresModule = PrestadoresModule;
window.renderPrestadores = renderPrestadores;