// ============================================
// agenda-tecnica.js - Módulo de Agenda Técnica
// ============================================

const AgendaTecnicaModule = {
    crud: null,
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando AgendaTecnicaModule...');
        
        this.crud = new Crud({
            module: 'agenda-tecnica',
            storageKey: 'agenda-tecnica',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'tecnico', label: 'Técnico', type: 'text', required: true },
                { key: 'prestador', label: 'Prestador', type: 'text', required: true },
                { key: 'seg', label: 'Segunda (OS)', type: 'number', min: 0, step: 1 },
                { key: 'ter', label: 'Terça (OS)', type: 'number', min: 0, step: 1 },
                { key: 'qua', label: 'Quarta (OS)', type: 'number', min: 0, step: 1 },
                { key: 'qui', label: 'Quinta (OS)', type: 'number', min: 0, step: 1 },
                { key: 'sex', label: 'Sexta (OS)', type: 'number', min: 0, step: 1 }
            ],
            perPage: 10,
            sortField: 'tecnico',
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
                tecnico: 'Roberto Carvalho',
                prestador: 'Alpha Instalações',
                seg: 3,
                ter: 4,
                qua: 3,
                qui: 2,
                sex: 3
            },
            {
                tecnico: 'Fernanda Lima',
                prestador: 'Construtec Pro',
                seg: 2,
                ter: 3,
                qua: 4,
                qui: 3,
                sex: 1
            },
            {
                tecnico: 'Marcos Oliveira',
                prestador: 'Nova Casa Serviços',
                seg: 1,
                ter: 2,
                qua: 2,
                qui: 0,
                sex: 2
            },
            {
                tecnico: 'Juliana Santos',
                prestador: 'Prática Obras',
                seg: 4,
                ter: 5,
                qua: 4,
                qui: 4,
                sex: 3
            },
            {
                tecnico: 'Cleber Rocha',
                prestador: 'InstalaLar',
                seg: 3,
                ter: 2,
                qua: 3,
                qui: 3,
                sex: 2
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
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>🗓️ Agenda Técnica</h2>
                    <p>Visão consolidada por técnico — semana de 07 a 13 de julho de 2025</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="AgendaTecnicaModule.showForm()">
                        ➕ Novo Técnico
                    </button>
                    <button class="btn btn-ghost" onclick="AgendaTecnicaModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="AgendaTecnicaModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="card" style="margin-top: 20px;">
                <div class="table-wrapper" style="padding: 8px 0 18px;">
                    <table>
                        <thead>
                            <tr>
                                <th>Técnico</th>
                                <th>Prestador</th>
                                <th style="text-align: center;">Seg 07</th>
                                <th style="text-align: center;">Ter 08</th>
                                <th style="text-align: center;">Qua 09</th>
                                <th style="text-align: center;">Qui 10</th>
                                <th style="text-align: center;">Sex 11</th>
                                <th style="text-align: center;">Total</th>
                                <th style="text-align: center;">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="agendaTecnicaTableBody">
                            <tr>
                                <td colspan="9" class="text-center text-muted">Carregando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div id="agendaTecnicaPagination"></div>
            </div>
        `;
    },
    
    renderTable() {
        const tbody = document.getElementById('agendaTecnicaTableBody');
        if (!tbody) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhum técnico encontrado.
                        <br>
                        <button class="btn btn-primary btn-sm" onclick="AgendaTecnicaModule.showForm()" style="margin-top: 8px;">
                            ➕ Novo Técnico
                        </button>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(item => {
            const total = (item.seg || 0) + (item.ter || 0) + (item.qua || 0) + (item.qui || 0) + (item.sex || 0);
            
            const getBadgeColor = (value) => {
                if (value >= 4) return 'green';
                if (value >= 2) return 'blue';
                if (value === 0) return 'red';
                return 'amber';
            };
            
            const renderBadge = (value) => {
                const color = getBadgeColor(value);
                const colors = {
                    'green': 'background: rgba(22, 163, 74, 0.12); color: #16a34a;',
                    'blue': 'background: rgba(59, 130, 246, 0.12); color: #3b82f6;',
                    'amber': 'background: rgba(245, 158, 11, 0.15); color: #b77714;',
                    'red': 'background: rgba(220, 38, 38, 0.12); color: #dc2626;'
                };
                return `<span style="padding: 2px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 700; ${colors[color] || colors.blue}">${value}</span>`;
            };
            
            return `
                <tr>
                    <td><strong>${item.tecnico}</strong></td>
                    <td class="muted">${item.prestador}</td>
                    <td style="text-align: center;">${renderBadge(item.seg)}</td>
                    <td style="text-align: center;">${renderBadge(item.ter)}</td>
                    <td style="text-align: center;">${renderBadge(item.qua)}</td>
                    <td style="text-align: center;">${renderBadge(item.qui)}</td>
                    <td style="text-align: center;">${renderBadge(item.sex)}</td>
                    <td style="text-align: center;"><strong style="font-size: 1.1rem; color: var(--primary);">${total}</strong></td>
                    <td style="text-align: center;">
                        <div class="table-actions" style="display: flex; justify-content: center; gap: 4px;">
                            <button class="btn-icon edit" onclick="AgendaTecnicaModule.showForm('${item.id}')" title="Editar" style="background: rgba(120, 190, 32, 0.12); color: #3E6B12; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">✏️</button>
                            <button class="btn-icon delete" onclick="AgendaTecnicaModule.delete('${item.id}')" title="Excluir" style="background: rgba(220, 38, 38, 0.12); color: #dc2626; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('agendaTecnicaPagination');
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
        const item = id ? this.crud.find(id) : null;
        const isEdit = !!item;
        
        const fields = [
            { key: 'id', label: 'ID', type: 'readonly', value: item?.id || 'Novo' },
            { key: 'tecnico', label: 'Nome do Técnico', type: 'text', required: true, value: item?.tecnico || '' },
            { key: 'prestador', label: 'Prestador', type: 'text', required: true, value: item?.prestador || '' },
            { key: 'seg', label: 'Segunda (OS)', type: 'number', min: 0, step: 1, value: item?.seg || 0 },
            { key: 'ter', label: 'Terça (OS)', type: 'number', min: 0, step: 1, value: item?.ter || 0 },
            { key: 'qua', label: 'Quarta (OS)', type: 'number', min: 0, step: 1, value: item?.qua || 0 },
            { key: 'qui', label: 'Quinta (OS)', type: 'number', min: 0, step: 1, value: item?.qui || 0 },
            { key: 'sex', label: 'Sexta (OS)', type: 'number', min: 0, step: 1, value: item?.sex || 0 }
        ];
        
        Modal.form({
            title: isEdit ? '✏️ Editar Técnico' : '👨‍🔧 Novo Técnico',
            fields: fields,
            onSave: (data) => {
                data.seg = parseInt(data.seg) || 0;
                data.ter = parseInt(data.ter) || 0;
                data.qua = parseInt(data.qua) || 0;
                data.qui = parseInt(data.qui) || 0;
                data.sex = parseInt(data.sex) || 0;
                
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('Técnico atualizado com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('Técnico cadastrado com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== DELETE =====
    async delete(id) {
        const item = this.crud.find(id);
        if (!item) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir o técnico:<br><strong>${item.tecnico}</strong>`,
            '🗑️ Excluir Técnico'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('Técnico excluído com sucesso!');
            this.render();
        }
    },
    
    // ===== EXPORTAR =====
    exportCSV() {
        const data = this.crud.getAll();
        if (data.length === 0) {
            UI.warning('Nenhum dado para exportar.');
            return;
        }
        
        let csv = 'Técnico;Prestador;Segunda;Terça;Quarta;Quinta;Sexta;Total\n';
        data.forEach(item => {
            const total = (item.seg || 0) + (item.ter || 0) + (item.qua || 0) + (item.qui || 0) + (item.sex || 0);
            csv += `${item.tecnico};${item.prestador};${item.seg};${item.ter};${item.qua};${item.qui};${item.sex};${total}\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `agenda_tecnica_${new Date().toISOString().slice(0,10)}.csv`;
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
    
    // ===== EVENTOS =====
    setupEvents() {
        // Busca
        const searchInput = document.getElementById('searchAgendaTecnica');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.crud.search(e.target.value);
                this.renderTable();
            }, 300));
        }
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderAgendaTecnica() {
    AgendaTecnicaModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.AgendaTecnicaModule = AgendaTecnicaModule;
window.renderAgendaTecnica = renderAgendaTecnica;