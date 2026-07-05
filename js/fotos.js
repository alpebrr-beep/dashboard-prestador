// ============================================
// fotos.js - Módulo de Galeria de Fotos
// ============================================

const FotosModule = {
    crud: null,
    ordens: [],
    currentFilter: 'todas',
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando FotosModule...');
        
        this.ordens = storage.get('ordens', []);
        
        this.crud = new Crud({
            module: 'fotos',
            storageKey: 'fotos',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'ordemId', label: 'Ordem de Serviço', type: 'select', options: this.getOrdensOptions() },
                { key: 'titulo', label: 'Título', type: 'text', required: true },
                { key: 'descricao', label: 'Descrição', type: 'textarea' },
                { key: 'categoria', label: 'Categoria', type: 'select', options: [
                    { value: 'antes', label: 'Antes' },
                    { value: 'durante', label: 'Durante' },
                    { value: 'depois', label: 'Depois' },
                    { value: 'detalhe', label: 'Detalhe' },
                    { value: 'outros', label: 'Outros' }
                ]},
                { key: 'data', label: 'Data', type: 'date' },
                { key: 'tags', label: 'Tags', type: 'text' }
            ],
            perPage: 12,
            sortField: 'data',
            sortDirection: 'desc'
        });
        
        if (this.crud.total() === 0) {
            this.loadMockData();
        }
        
        this.render();
    },
    
    // ===== HELPERS =====
    getOrdensOptions() {
        return this.ordens.map(o => ({
            value: o.id,
            label: `${o.numero} - ${o.servico}`
        }));
    },
    
    // ===== DADOS MOCK =====
    loadMockData() {
        const hoje = new Date();
        const mockData = [
            {
                ordemId: this.ordens[0]?.id || '',
                titulo: 'Sala - Antes da Instalação',
                descricao: 'Sala antes da instalação elétrica, paredes vazias',
                categoria: 'antes',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 5).toISOString().slice(0,10),
                tags: 'sala, antes, instalação'
            },
            {
                ordemId: this.ordens[0]?.id || '',
                titulo: 'Sala - Durante a Instalação',
                descricao: 'Execução da instalação elétrica na sala',
                categoria: 'durante',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 3).toISOString().slice(0,10),
                tags: 'sala, durante, instalação'
            },
            {
                ordemId: this.ordens[0]?.id || '',
                titulo: 'Sala - Depois da Instalação',
                descricao: 'Sala com instalação elétrica concluída',
                categoria: 'depois',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1).toISOString().slice(0,10),
                tags: 'sala, depois, instalação'
            },
            {
                ordemId: this.ordens[1]?.id || '',
                titulo: 'Cozinha - Antes do Revestimento',
                descricao: 'Cozinha antes do revestimento cerâmico',
                categoria: 'antes',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 4).toISOString().slice(0,10),
                tags: 'cozinha, antes, revestimento'
            },
            {
                ordemId: this.ordens[1]?.id || '',
                titulo: 'Cozinha - Depois do Revestimento',
                descricao: 'Cozinha com revestimento cerâmico concluído',
                categoria: 'depois',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 2).toISOString().slice(0,10),
                tags: 'cozinha, depois, revestimento'
            },
            {
                ordemId: this.ordens[2]?.id || '',
                titulo: 'Banheiro - Detalhe da Instalação',
                descricao: 'Detalhe da instalação hidráulica no banheiro',
                categoria: 'detalhe',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 3).toISOString().slice(0,10),
                tags: 'banheiro, detalhe, hidráulica'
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
        this.renderStats();
        this.renderGallery();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>📷 Galeria de Fotos</h2>
                    <p>Gerencie as fotos das ordens de serviço</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="FotosModule.showForm()">
                        📷 Adicionar Foto
                    </button>
                    <button class="btn btn-ghost" onclick="FotosModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="FotosModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="fotosStats" style="margin-top: 20px;"></div>
            
            <div class="card" style="margin-top: 20px;">
                <div class="table-toolbar">
                    <div class="table-toolbar-left">
                        <div class="search-input">
                            <input type="text" id="searchFoto" placeholder="🔍 Buscar foto..." class="search-input">
                        </div>
                        <div class="filter-select">
                            <select id="filterCategoria">
                                <option value="todas">Todas as categorias</option>
                                <option value="antes">Antes</option>
                                <option value="durante">Durante</option>
                                <option value="depois">Depois</option>
                                <option value="detalhe">Detalhe</option>
                                <option value="outros">Outros</option>
                            </select>
                        </div>
                    </div>
                    <div class="table-toolbar-right">
                        <span id="fotosCount" class="text-muted text-sm"></span>
                    </div>
                </div>
                
                <div class="gallery-grid" id="galleryGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--spacing-4); padding: var(--spacing-4);">
                    <div class="text-center text-muted" style="grid-column: 1 / -1; padding: 40px 0;">
                        Carregando...
                    </div>
                </div>
                
                <div id="fotosPagination"></div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('fotosStats');
        if (!container) return;
        
        const data = this.crud.getAll();
        const total = data.length;
        const antes = data.filter(f => f.categoria === 'antes').length;
        const durante = data.filter(f => f.categoria === 'durante').length;
        const depois = data.filter(f => f.categoria === 'depois').length;
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Fotos</span>
                    <span class="card-icon primary">📷</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Registradas</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Antes</span>
                    <span class="card-icon warning">⏳</span>
                </div>
                <div class="card-value">${antes}</div>
                <span class="card-change">${total > 0 ? Math.round(antes/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Durante</span>
                    <span class="card-icon info">🔧</span>
                </div>
                <div class="card-value">${durante}</div>
                <span class="card-change">${total > 0 ? Math.round(durante/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Depois</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${depois}</div>
                <span class="card-change">${total > 0 ? Math.round(depois/total*100) : 0}% do total</span>
            </div>
        `;
    },
    
    renderGallery() {
        const container = document.getElementById('galleryGrid');
        if (!container) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        const data = paginated.data;
        
        if (data.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted" style="grid-column: 1 / -1; padding: 40px 0;">
                    <div style="font-size: 3rem; margin-bottom: 16px;">📭</div>
                    <h3>Nenhuma foto encontrada</h3>
                    <p style="color: var(--text-muted);">Clique em "Adicionar Foto" para começar</p>
                    <button class="btn btn-primary btn-sm" onclick="FotosModule.showForm()" style="margin-top: 8px;">
                        📷 Adicionar Foto
                    </button>
                </div>
            `;
            return;
        }
        
        const categoryColors = {
            'antes': '#f59e0b',
            'durante': '#3b82f6',
            'depois': '#16a34a',
            'detalhe': '#8b5cf6',
            'outros': '#6b7280'
        };
        const categoryLabels = {
            'antes': '📷 Antes',
            'durante': '🔧 Durante',
            'depois': '✅ Depois',
            'detalhe': '🔍 Detalhe',
            'outros': '📦 Outros'
        };
        
        container.innerHTML = data.map(foto => {
            const ordem = this.ordens.find(o => o.id === foto.ordemId);
            
            return `
                <div class="photo-card" style="position: relative; aspect-ratio: 4/3; background: var(--bg-elevated); border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; cursor: pointer; transition: all var(--transition);"
                     onclick="FotosModule.view('${foto.id}')"
                     onmouseover="this.style.transform='scale(1.03)'; this.style.boxShadow='var(--shadow-md)';"
                     onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='none';">
                    <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: linear-gradient(135deg, var(--bg-elevated), var(--bg-tint)); font-size: 4rem;">
                        🖼️
                    </div>
                    <div style="position: absolute; bottom: 0; left: 0; right: 0; padding: 12px; background: linear-gradient(transparent, rgba(0,0,0,0.7)); color: white;">
                        <div style="font-weight: 600; font-size: 0.9rem;">${foto.titulo}</div>
                        <div style="font-size: 0.75rem; opacity: 0.8;">${ordem?.numero || 'N/A'} • ${categoryLabels[foto.categoria] || foto.categoria}</div>
                    </div>
                    <div style="position: absolute; top: 8px; right: 8px;">
                        <span style="background: ${categoryColors[foto.categoria] || '#6b7280'}; color: white; padding: 2px 8px; border-radius: var(--radius-full); font-size: 0.65rem; font-weight: 600;">
                            ${foto.categoria || 'outros'}
                        </span>
                    </div>
                </div>
            `;
        }).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('fotosPagination');
        if (!container) return;
        
        const paginationEl = UI.renderPagination(paginated, (page) => {
            this.crud.paginate(page);
            this.renderGallery();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    // ===== VIEW =====
    view(id) {
        const foto = this.crud.find(id);
        if (!foto) {
            UI.error('Foto não encontrada!');
            return;
        }
        
        const ordem = this.ordens.find(o => o.id === foto.ordemId);
        
        const content = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                <div style="display: flex; justify-content: center; background: var(--bg-elevated); border-radius: var(--radius-md); padding: var(--spacing-4); min-height: 200px; align-items: center;">
                    <div style="font-size: 6rem;">🖼️</div>
                </div>
                
                <div>
                    <h3 style="margin: 0;">${foto.titulo}</h3>
                    <div style="display: flex; gap: var(--spacing-2); margin-top: var(--spacing-2); flex-wrap: wrap;">
                        <span class="badge badge-${foto.categoria === 'antes' ? 'warning' : foto.categoria === 'durante' ? 'info' : foto.categoria === 'depois' ? 'success' : 'secondary'}">
                            ${foto.categoria || 'outros'}
                        </span>
                        ${foto.tags ? foto.tags.split(',').map(tag => `<span class="badge badge-secondary">#${tag.trim()}</span>`).join('') : ''}
                    </div>
                </div>
                
                ${foto.descricao ? `<div><strong>Descrição:</strong> ${foto.descricao}</div>` : ''}
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
                    <div><strong>OS:</strong> ${ordem?.numero || 'N/A'}</div>
                    <div><strong>Data:</strong> ${foto.data ? Utils.formatDate(foto.data) : '-'}</div>
                </div>
                
                <div style="margin-top: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-color);">
                    <small class="text-muted">
                        Criado em: ${Utils.formatDateTime(foto.createdAt)}
                        ${foto.updatedAt ? ' • Atualizado em: ' + Utils.formatDateTime(foto.updatedAt) : ''}
                    </small>
                </div>
            </div>
        `;
        
        Modal.open({
            title: '👁️ Visualizar Foto',
            content: content,
            confirmText: 'Fechar',
            showCancel: false
        });
    },
    
    // ===== FORMULÁRIO =====
    showForm(id = null) {
        const foto = id ? this.crud.find(id) : null;
        const isEdit = !!foto;
        
        this.ordens = storage.get('ordens', []);
        
        const fields = this.crud.fields.map(f => ({
            ...f,
            value: foto ? foto[f.key] : (f.key === 'data' ? new Date().toISOString().slice(0,10) : ''),
            required: f.required || f.key === 'titulo'
        }));
        
        Modal.form({
            title: isEdit ? '✏️ Editar Foto' : '📷 Nova Foto',
            fields: fields,
            onSave: (data) => {
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('Foto atualizada com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('Foto adicionada com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== DELETE =====
    async delete(id) {
        const foto = this.crud.find(id);
        if (!foto) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir a foto:<br><strong>${foto.titulo}</strong>`,
            '🗑️ Excluir Foto'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('Foto excluída com sucesso!');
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
        link.download = `fotos_${new Date().toISOString().slice(0,10)}.csv`;
        link.click();
        
        UI.success('CSV exportado com sucesso!');
    },
    
    // ===== REFRESH =====
    refresh() {
        UI.showLoader('Atualizando...');
        setTimeout(() => {
            this.ordens = storage.get('ordens', []);
            this.render();
            UI.hideLoader();
            UI.success('Dados atualizados!');
        }, 300);
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const searchInput = document.getElementById('searchFoto');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.crud.search(e.target.value);
                this.renderGallery();
            }, 300));
        }
        
        const filterCategoria = document.getElementById('filterCategoria');
        if (filterCategoria) {
            filterCategoria.addEventListener('change', (e) => {
                this.currentFilter = e.target.value;
                if (this.currentFilter === 'todas') {
                    this.crud.filter({});
                } else {
                    this.crud.filter({ categoria: this.currentFilter });
                }
                this.renderGallery();
            });
        }
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderFotos() {
    FotosModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.FotosModule = FotosModule;
window.renderFotos = renderFotos;