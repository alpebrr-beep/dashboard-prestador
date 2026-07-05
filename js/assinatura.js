// ============================================
// assinatura.js - Módulo de Assinatura Digital
// ============================================

const AssinaturaModule = {
    crud: null,
    ordens: [],
    signatureData: null,
    isDrawing: false,
    canvas: null,
    ctx: null,
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando AssinaturaModule...');
        
        this.ordens = storage.get('ordens', []);
        
        this.crud = new Crud({
            module: 'assinaturas',
            storageKey: 'assinaturas',
            fields: [
                { key: 'id', label: 'ID', type: 'text', readonly: true },
                { key: 'ordemId', label: 'Ordem de Serviço', type: 'select', options: this.getOrdensOptions(), required: true },
                { key: 'nome', label: 'Nome do Signatário', type: 'text', required: true },
                { key: 'cargo', label: 'Cargo', type: 'text' },
                { key: 'data', label: 'Data', type: 'date', required: true },
                { key: 'status', label: 'Status', type: 'select', options: [
                    { value: 'pendente', label: 'Pendente' },
                    { value: 'assinado', label: 'Assinado' },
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
    
    // ===== HELPERS =====
    getOrdensOptions() {
        return this.ordens.map(o => ({
            value: o.id,
            label: `${o.numero} - ${o.servico}`
        }));
    },
    
    // ===== DADOS MOCK =====
    loadMockData() {
        if (this.ordens.length === 0) return;
        
        const hoje = new Date();
        const mockData = [
            {
                ordemId: this.ordens[0]?.id || '',
                nome: 'João Almeida',
                cargo: 'Cliente',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1).toISOString().slice(0,10),
                status: 'assinado',
                observacoes: 'Assinatura coletada no local da instalação'
            },
            {
                ordemId: this.ordens[1]?.id || '',
                nome: 'Maria Gonçalves',
                cargo: 'Cliente',
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 3).toISOString().slice(0,10),
                status: 'pendente',
                observacoes: 'Aguardando assinatura do cliente'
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
        this.renderTable();
        this.initSignaturePad();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>✍️ Assinatura Digital</h2>
                    <p>Gerencie as assinaturas digitais das ordens de serviço</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="AssinaturaModule.showForm()">
                        ➕ Nova Assinatura
                    </button>
                    <button class="btn btn-ghost" onclick="AssinaturaModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="AssinaturaModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="assinaturaStats" style="margin-top: 20px;"></div>
            
            <div class="grid-2" style="margin-top: 20px; align-items: start;">
                <div class="table-container">
                    <div class="table-toolbar">
                        <div class="table-toolbar-left">
                            <div class="search-input">
                                <input type="text" id="searchAssinatura" placeholder="🔍 Buscar assinatura..." class="search-input">
                            </div>
                            <div class="filter-select">
                                <select id="filterStatus">
                                    <option value="">Todos os status</option>
                                    <option value="pendente">Pendente</option>
                                    <option value="assinado">Assinado</option>
                                    <option value="cancelado">Cancelado</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    
                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>OS</th>
                                    <th>Signatário</th>
                                    <th>Data</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody id="assinaturaTableBody">
                                <tr>
                                    <td colspan="5" class="text-center text-muted">Carregando...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    
                    <div id="assinaturaPagination"></div>
                </div>
                
                <div class="card">
                    <h3 style="margin-bottom: var(--spacing-4);">✍️ Assinatura Digital</h3>
                    <p class="text-muted" style="margin-bottom: var(--spacing-4);">
                        Selecione uma OS e desenhe a assinatura abaixo.
                    </p>
                    
                    <div class="form-group">
                        <label for="signatureOrdem">Ordem de Serviço</label>
                        <select id="signatureOrdem">
                            <option value="">Selecione uma OS</option>
                            ${this.ordens.map(o => `<option value="${o.id}">${o.numero} - ${o.servico}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="signatureNome">Nome do Signatário</label>
                        <input type="text" id="signatureNome" placeholder="Digite o nome completo">
                    </div>
                    
                    <div class="form-group">
                        <label for="signatureCargo">Cargo</label>
                        <input type="text" id="signatureCargo" placeholder="Ex: Cliente, Responsável Técnico">
                    </div>
                    
                    <div style="margin: var(--spacing-4) 0;">
                        <label style="display: block; margin-bottom: var(--spacing-2); font-weight: 600;">Área de Assinatura</label>
                        <div class="signature-pad" id="signaturePad" style="background: var(--bg-solid); border: 2px dashed var(--border-color); border-radius: var(--radius-md); height: 180px; position: relative; cursor: crosshair;">
                            <canvas id="signatureCanvas" style="width: 100%; height: 100%;"></canvas>
                            <div id="signaturePlaceholder" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: var(--text-muted); pointer-events: none;">
                                ✍️ Assine aqui
                            </div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: var(--spacing-2); flex-wrap: wrap;">
                        <button class="btn btn-ghost" onclick="AssinaturaModule.limparAssinatura()">
                            🗑️ Limpar
                        </button>
                        <button class="btn btn-success" onclick="AssinaturaModule.salvarAssinatura()">
                            💾 Salvar Assinatura
                        </button>
                        <button class="btn btn-ghost" onclick="AssinaturaModule.baixarAssinatura()">
                            📥 Baixar PNG
                        </button>
                    </div>
                </div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('assinaturaStats');
        if (!container) return;
        
        const data = this.crud.getAll();
        const total = data.length;
        const assinados = data.filter(a => a.status === 'assinado').length;
        const pendentes = data.filter(a => a.status === 'pendente').length;
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Assinaturas</span>
                    <span class="card-icon primary">✍️</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Registradas</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Assinadas</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${assinados}</div>
                <span class="card-change positive">${total > 0 ? Math.round(assinados/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pendentes</span>
                    <span class="card-icon warning">⏳</span>
                </div>
                <div class="card-value">${pendentes}</div>
                <span class="card-change warning">Aguardando assinatura</span>
            </div>
        `;
    },
    
    renderTable() {
        const tbody = document.getElementById('assinaturaTableBody');
        if (!tbody) return;
        
        const state = this.crud.getState();
        const paginated = state.paginated;
        
        if (paginated.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-muted" style="padding: 40px 0;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                        Nenhuma assinatura encontrada.
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = paginated.data.map(assinatura => {
            const ordem = this.ordens.find(o => o.id === assinatura.ordemId);
            
            return `
                <tr>
                    <td><strong>${ordem?.numero || 'N/A'}</strong></td>
                    <td>${assinatura.nome || '-'}</td>
                    <td>${assinatura.data ? Utils.formatDate(assinatura.data) : '-'}</td>
                    <td>
                        <span class="status-dot ${assinatura.status || 'pendente'}">${this.getStatusLabel(assinatura.status)}</span>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-icon view" onclick="AssinaturaModule.view('${assinatura.id}')" title="Visualizar">👁️</button>
                            <button class="btn-icon edit" onclick="AssinaturaModule.showForm('${assinatura.id}')" title="Editar">✏️</button>
                            <button class="btn-icon delete" onclick="AssinaturaModule.delete('${assinatura.id}')" title="Excluir">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
        
        this.renderPagination(paginated);
    },
    
    renderPagination(paginated) {
        const container = document.getElementById('assinaturaPagination');
        if (!container) return;
        
        const paginationEl = UI.renderPagination(paginated, (page) => {
            this.crud.paginate(page);
            this.renderTable();
        });
        
        container.innerHTML = '';
        container.appendChild(paginationEl);
    },
    
    // ===== ASSINATURA DIGITAL =====
    initSignaturePad() {
        this.canvas = document.getElementById('signatureCanvas');
        if (!this.canvas) return;
        
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width || 600;
        this.canvas.height = 180;
        
        this.ctx = this.canvas.getContext('2d');
        this.ctx.strokeStyle = '#1e293b';
        this.ctx.lineWidth = 2.5;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        this.canvas.addEventListener('mousedown', (e) => this.startDraw(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDraw());
        this.canvas.addEventListener('mouseleave', () => this.stopDraw());
        
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startDraw(e);
        }, { passive: false });
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.draw(e);
        }, { passive: false });
        this.canvas.addEventListener('touchend', () => this.stopDraw());
    },
    
    startDraw(e) {
        if (!this.ctx) return;
        this.isDrawing = true;
        const pos = this.getPosition(e);
        this.ctx.beginPath();
        this.ctx.moveTo(pos.x, pos.y);
        this.hidePlaceholder();
    },
    
    draw(e) {
        if (!this.isDrawing || !this.ctx) return;
        const pos = this.getPosition(e);
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();
    },
    
    stopDraw() {
        this.isDrawing = false;
    },
    
    getPosition(e) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    },
    
    hidePlaceholder() {
        const placeholder = document.getElementById('signaturePlaceholder');
        if (placeholder) {
            placeholder.style.opacity = '0';
        }
    },
    
    limparAssinatura() {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const placeholder = document.getElementById('signaturePlaceholder');
        if (placeholder) {
            placeholder.style.opacity = '1';
        }
    },
    
    salvarAssinatura() {
        const ordemId = document.getElementById('signatureOrdem')?.value;
        const nome = document.getElementById('signatureNome')?.value;
        const cargo = document.getElementById('signatureCargo')?.value;
        
        if (!ordemId) {
            UI.warning('Selecione uma ordem de serviço.');
            return;
        }
        
        if (!nome) {
            UI.warning('Digite o nome do signatário.');
            return;
        }
        
        const imageData = this.ctx?.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const hasDrawing = imageData?.data.some(channel => channel !== 0);
        
        if (!hasDrawing) {
            UI.warning('Desenhe a assinatura antes de salvar.');
            return;
        }
        
        const signatureData = this.canvas.toDataURL('image/png');
        const hoje = new Date();
        
        this.crud.create({
            ordemId: ordemId,
            nome: nome,
            cargo: cargo || 'Cliente',
            data: hoje.toISOString().slice(0,10),
            status: 'assinado',
            observacoes: 'Assinatura digital coletada em ' + hoje.toLocaleString('pt-BR'),
            signatureData: signatureData
        });
        
        UI.success('Assinatura salva com sucesso!');
        this.limparAssinatura();
        this.render();
    },
    
    baixarAssinatura() {
        if (!this.canvas) return;
        const link = document.createElement('a');
        link.download = `assinatura_${new Date().toISOString().slice(0,10)}.png`;
        link.href = this.canvas.toDataURL('image/png');
        link.click();
    },
    
    // ===== VIEW =====
    view(id) {
        const assinatura = this.crud.find(id);
        if (!assinatura) {
            UI.error('Assinatura não encontrada!');
            return;
        }
        
        const ordem = this.ordens.find(o => o.id === assinatura.ordemId);
        
        const content = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3 style="margin: 0;">Assinatura - ${ordem?.numero || 'N/A'}</h3>
                        <span class="status-dot ${assinatura.status || 'pendente'}">${this.getStatusLabel(assinatura.status)}</span>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
                    <div><strong>Signatário:</strong> ${assinatura.nome || '-'}</div>
                    <div><strong>Cargo:</strong> ${assinatura.cargo || '-'}</div>
                    <div><strong>OS:</strong> ${ordem?.numero || 'N/A'}</div>
                    <div><strong>Data:</strong> ${assinatura.data ? Utils.formatDate(assinatura.data) : '-'}</div>
                </div>
                
                ${assinatura.observacoes ? `<div><strong>Observações:</strong> ${assinatura.observacoes}</div>` : ''}
                
                ${assinatura.signatureData ? `
                    <div style="background: var(--bg-elevated); border-radius: var(--radius-md); padding: var(--spacing-4); text-align: center;">
                        <img src="${assinatura.signatureData}" style="max-width: 100%; max-height: 150px; border: 1px solid var(--border-color); border-radius: var(--radius-sm);">
                    </div>
                ` : ''}
                
                <div style="margin-top: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-color);">
                    <small class="text-muted">
                        Criado em: ${Utils.formatDateTime(assinatura.createdAt)}
                        ${assinatura.updatedAt ? ' • Atualizado em: ' + Utils.formatDateTime(assinatura.updatedAt) : ''}
                    </small>
                </div>
            </div>
        `;
        
        Modal.open({
            title: '👁️ Visualizar Assinatura',
            content: content,
            confirmText: 'Fechar',
            showCancel: false
        });
    },
    
    // ===== FORMULÁRIO =====
    showForm(id = null) {
        const assinatura = id ? this.crud.find(id) : null;
        const isEdit = !!assinatura;
        
        this.ordens = storage.get('ordens', []);
        
        const fields = this.crud.fields.map(f => ({
            ...f,
            value: assinatura ? assinatura[f.key] : '',
            required: f.required
        }));
        
        Modal.form({
            title: isEdit ? '✏️ Editar Assinatura' : '✍️ Nova Assinatura',
            fields: fields,
            onSave: (data) => {
                if (isEdit) {
                    this.crud.update(id, data);
                    UI.success('Assinatura atualizada com sucesso!');
                } else {
                    this.crud.create(data);
                    UI.success('Assinatura criada com sucesso!');
                }
                this.render();
            }
        });
    },
    
    // ===== DELETE =====
    async delete(id) {
        const assinatura = this.crud.find(id);
        if (!assinatura) return;
        
        const confirmed = await UI.confirmDelete(
            `Tem certeza que deseja excluir esta assinatura?`,
            '🗑️ Excluir Assinatura'
        );
        
        if (confirmed) {
            this.crud.delete(id);
            UI.success('Assinatura excluída com sucesso!');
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
        link.download = `assinaturas_${new Date().toISOString().slice(0,10)}.csv`;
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
    
    // ===== HELPERS =====
    getStatusLabel(status) {
        const labels = {
            'pendente': 'Pendente',
            'assinado': 'Assinado',
            'cancelado': 'Cancelado'
        };
        return labels[status] || status || 'Desconhecido';
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        const searchInput = document.getElementById('searchAssinatura');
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
function renderAssinatura() {
    AssinaturaModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.AssinaturaModule = AssinaturaModule;
window.renderAssinatura = renderAssinatura;