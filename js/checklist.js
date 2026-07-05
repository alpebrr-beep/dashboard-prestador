// ============================================
// checklist.js - Módulo de Checklist
// Visual: Cards + Checklist Interativo + Modelos
// ============================================

const ChecklistModule = {
    crud: null,
    ordens: [],
    currentChecklistId: null,
    checklistItems: [],
    
    // ===== INICIALIZAR =====
    init() {
        console.log('📂 Inicializando ChecklistModule...');
        
        this.ordens = storage.get('ordens', []);
        this.checklistItems = storage.get('checklistItems', this.getDefaultItems());
        
        this.render();
    },
    
    // ===== ITENS PADRÃO =====
    getDefaultItems() {
        return [
            { id: 1, label: 'Identificação e apresentação ao cliente', sub: 'Técnico deve mostrar crachá e confirmar OS', checked: false },
            { id: 2, label: 'Vistoria prévia do local', sub: 'Fotografar antes de iniciar o serviço', checked: false },
            { id: 3, label: 'EPI utilizado corretamente', sub: 'Capacete, luvas e óculos de proteção', checked: false },
            { id: 4, label: 'Material conferido com a OS', sub: 'Verificar itens listados na ordem de serviço', checked: false },
            { id: 5, label: 'Execução do serviço conforme especificação', sub: 'Seguir manual técnico e normas da ABNT', checked: false },
            { id: 6, label: 'Teste e validação pós-execução', sub: 'Cliente deve aprovar o resultado', checked: false },
            { id: 7, label: 'Limpeza do local', sub: 'Deixar o ambiente como encontrou', checked: false },
            { id: 8, label: 'Coleta de assinatura do cliente', sub: 'Assinar digitalmente na aba Assinatura', checked: false },
            { id: 9, label: 'Fotos finais tiradas', sub: 'Mínimo 3 fotos do serviço concluído', checked: false },
            { id: 10, label: 'OS encerrada no sistema', sub: 'Alterar status para "Concluída"', checked: false }
        ];
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderStats();
        this.renderChecklistItems();
        this.renderModels();
        this.setupEvents();
        this.updateProgress();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>✅ Checklist Técnico</h2>
                    <p>Gerencie os checklists das ordens de serviço</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-ghost" onclick="ChecklistModule.resetItems()">
                        🔄 Resetar Itens
                    </button>
                    <button class="btn btn-ghost" onclick="ChecklistModule.exportCSV()">
                        📤 Exportar CSV
                    </button>
                    <button class="btn btn-ghost" onclick="ChecklistModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="cards-grid" id="checklistStats" style="margin-top: 20px;"></div>
            
            <div class="grid-2" style="align-items: start; margin-top: 20px;">
                <!-- Coluna Esquerda: Checklist Interativo -->
                <div class="card" style="padding: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <h3 style="margin: 0; font-size: 1.1rem;">📋 Checklist de Serviço</h3>
                        <div style="display: flex; gap: 6px;">
                            <button class="btn btn-ghost btn-sm" onclick="ChecklistModule.editarItem()" style="padding: 4px 12px; font-size: 0.7rem; border-radius: 8px;">
                                ✏️ Editar
                            </button>
                            <button class="btn btn-danger btn-sm" onclick="ChecklistModule.excluirItem()" style="padding: 4px 12px; font-size: 0.7rem; border-radius: 8px;">
                                🗑 Excluir
                            </button>
                        </div>
                    </div>
                    <p style="color: var(--text-soft); font-size: 0.85rem; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--line);">
                        OS #2024-0482 · Alpha Instalações · João Almeida
                    </p>
                    
                    <div id="checklistItemsContainer" style="display: flex; flex-direction: column; gap: 8px; max-height: 450px; overflow-y: auto; padding-right: 4px;"></div>
                    
                    <div style="margin-top: 16px; background: var(--bg-tint); border-radius: 12px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 700; font-size: 0.9rem;">Progresso: <span id="checkProgress">0 / 10</span> itens</span>
                        <button class="btn btn-success" onclick="ChecklistModule.enviarCliente()" style="padding: 8px 18px; font-size: 0.85rem;">
                            📤 Enviar ao cliente
                        </button>
                    </div>
                </div>
                
                <!-- Coluna Direita: Modelos de Checklist -->
                <div class="card" style="padding: 20px;">
                    <h3 style="margin-bottom: 8px; font-size: 1.1rem;">📋 Modelos de Checklist</h3>
                    <p style="color: var(--text-soft); font-size: 0.85rem; margin-bottom: 16px;">
                        Selecione um modelo para aplicar à OS.
                    </p>
                    <div id="modelsContainer" style="display: flex; flex-direction: column; gap: 8px;"></div>
                </div>
            </div>
        `;
    },
    
    renderStats() {
        const container = document.getElementById('checklistStats');
        if (!container) return;
        
        const total = this.checklistItems.length;
        const concluidos = this.checklistItems.filter(item => item.checked).length;
        const pendentes = total - concluidos;
        
        container.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Total de Checklists</span>
                    <span class="card-icon primary">📋</span>
                </div>
                <div class="card-value">${total}</div>
                <span class="card-change positive">↑ Registrados</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Concluídos</span>
                    <span class="card-icon success">✅</span>
                </div>
                <div class="card-value">${concluidos}</div>
                <span class="card-change positive">${total > 0 ? Math.round(concluidos/total*100) : 0}% do total</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Pendentes</span>
                    <span class="card-icon warning">⏳</span>
                </div>
                <div class="card-value">${pendentes}</div>
                <span class="card-change warning">Aguardando conclusão</span>
            </div>
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Reprovados</span>
                    <span class="card-icon danger">❌</span>
                </div>
                <div class="card-value">0</div>
                <span class="card-change negative">0% do total</span>
            </div>
        `;
    },
    
    // ===== RENDER CHECKLIST ITEMS =====
    renderChecklistItems() {
        const container = document.getElementById('checklistItemsContainer');
        if (!container) return;
        
        if (this.checklistItems.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 30px 0; color: var(--text-soft);">
                    <div style="font-size: 2rem; margin-bottom: 8px;">📭</div>
                    <p>Nenhum item no checklist.</p>
                    <button class="btn btn-primary btn-sm" onclick="ChecklistModule.resetItems()" style="margin-top: 8px;">
                        🔄 Carregar itens padrão
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.checklistItems.map(item => {
            const isChecked = item.checked || false;
            return `
                <div class="checklist-item" id="cl${item.id}" style="
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    padding: 10px 12px;
                    background: ${isChecked ? 'rgba(120, 190, 32, 0.06)' : 'var(--bg-solid, #ffffff)'};
                    border: 1px solid ${isChecked ? 'rgba(120, 190, 32, 0.3)' : 'var(--line, #e2e8f0)'};
                    border-radius: 10px;
                    transition: all 0.3s;
                    ${isChecked ? 'opacity: 0.7;' : ''}
                ">
                    <input type="checkbox" 
                           ${isChecked ? 'checked' : ''} 
                           onchange="ChecklistModule.toggleCheck(${item.id})" 
                           style="width: 18px; height: 18px; accent-color: #78BE20; cursor: pointer; flex-shrink: 0; margin-top: 2px;" />
                    <div style="flex: 1;">
                        <div style="
                            font-weight: 700;
                            font-size: 0.9rem;
                            color: ${isChecked ? 'var(--text-soft)' : 'var(--text, #132018)'};
                            ${isChecked ? 'text-decoration: line-through;' : ''}
                            margin-bottom: 3px;
                        ">${item.label}</div>
                        <div style="
                            font-size: 0.8rem;
                            color: var(--text-soft, #5a675d);
                            line-height: 1.4;
                            padding-left: 2px;
                        ">${item.sub}</div>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    // ===== RENDER MODELS =====
    renderModels() {
        const container = document.getElementById('modelsContainer');
        if (!container) return;
        
        const models = [
            { icon: '⚡', name: 'Instalação Elétrica', items: '12 itens', norm: 'Norma NR-10' },
            { icon: '💧', name: 'Hidráulica', items: '9 itens', norm: 'Norma NBR 5626' },
            { icon: '🪨', name: 'Pisos e Revestimentos', items: '11 itens', norm: 'Padrão LM' },
            { icon: '🪵', name: 'Marcenaria e Montagem', items: '8 itens', norm: 'Manual de montagem' },
            { icon: '🎨', name: 'Pintura e Acabamento', items: '7 itens', norm: 'Padrão LM' }
        ];
        
        container.innerHTML = models.map(model => `
            <div class="region-card" style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 12px 14px;
                background: var(--bg-solid, #ffffff);
                border: 1px solid var(--line, #e2e8f0);
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.3s;
                margin-bottom: 0;
            " onclick="ChecklistModule.aplicarModelo('${model.name}')" 
               onmouseover="this.style.borderColor='#78BE20'; this.style.background='var(--bg-tint, #edf3e3)'" 
               onmouseout="this.style.borderColor='var(--line, #e2e8f0)'; this.style.background='var(--bg-solid, #ffffff)'">
                <div>
                    <div style="font-weight: 700; font-size: 0.9rem;">${model.icon} ${model.name}</div>
                    <div style="color: var(--text-soft, #5a675d); font-size: 0.78rem; margin-top: 1px;">${model.items} · ${model.norm}</div>
                </div>
                <span style="
                    display: inline-flex;
                    align-items: center;
                    padding: 3px 12px;
                    border-radius: 999px;
                    font-size: 0.7rem;
                    font-weight: 700;
                    background: rgba(120, 190, 32, 0.12);
                    color: #3E6B12;
                    cursor: pointer;
                    transition: all 0.3s;
                " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">Aplicar</span>
            </div>
        `).join('');
    },
    
    // ===== TOGGLE CHECK =====
    toggleCheck(id) {
        const item = this.checklistItems.find(i => i.id === id);
        if (item) {
            item.checked = !item.checked;
            storage.set('checklistItems', this.checklistItems);
            this.renderChecklistItems();
            this.renderStats();
            this.updateProgress();
        }
    },
    
    // ===== UPDATE PROGRESS =====
    updateProgress() {
        const total = this.checklistItems.length;
        const concluidos = this.checklistItems.filter(item => item.checked).length;
        const progress = document.getElementById('checkProgress');
        if (progress) {
            progress.textContent = `${concluidos} / ${total}`;
        }
    },
    
    // ===== APPLY MODEL =====
    aplicarModelo(nome) {
        let items = [];
        
        const modelos = {
            'Instalação Elétrica': [
                { id: 1, label: 'Desligar energia geral', sub: 'Certificar-se de que a energia está desligada', checked: false },
                { id: 2, label: 'Verificar fiação existente', sub: 'Avaliar estado da fiação atual', checked: false },
                { id: 3, label: 'Instalar novos pontos', sub: 'Seguir projeto elétrico', checked: false },
                { id: 4, label: 'Testar circuitos', sub: 'Verificar continuidade e isolamento', checked: false },
                { id: 5, label: 'Aterramento', sub: 'Verificar sistema de aterramento', checked: false },
                { id: 6, label: 'Proteção contra sobrecarga', sub: 'Instalar disjuntores corretos', checked: false }
            ],
            'Hidráulica': [
                { id: 1, label: 'Verificar vazamentos', sub: 'Inspecionar tubulações aparentes', checked: false },
                { id: 2, label: 'Testar pressão', sub: 'Medir pressão da água', checked: false },
                { id: 3, label: 'Instalar registros', sub: 'Instalar registros de passagem', checked: false },
                { id: 4, label: 'Verificar vedação', sub: 'Testar todas as conexões', checked: false }
            ],
            'Pisos e Revestimentos': [
                { id: 1, label: 'Conferência do contrapiso', sub: 'Verificar nivelamento e umidade', checked: false },
                { id: 2, label: 'Nivelamento realizado', sub: 'Aplicar argamassa niveladora', checked: false },
                { id: 3, label: 'Argamassa correta aplicada', sub: 'Verificar tipo de argamassa', checked: false },
                { id: 4, label: 'Espaçamento conferido', sub: 'Utilizar cruzetas para espaçamento', checked: false },
                { id: 5, label: 'Limpeza final realizada', sub: 'Remover excessos de argamassa', checked: false }
            ],
            'Marcenaria e Montagem': [
                { id: 1, label: 'Conferir peças', sub: 'Verificar se todas as peças estão presentes', checked: false },
                { id: 2, label: 'Montagem estrutural', sub: 'Seguir manual de montagem', checked: false },
                { id: 3, label: 'Fixação correta', sub: 'Utilizar parafusos e buchas adequados', checked: false },
                { id: 4, label: 'Nivelamento', sub: 'Verificar nivelamento do móvel', checked: false }
            ],
            'Pintura e Acabamento': [
                { id: 1, label: 'Preparação da superfície', sub: 'Lixar e limpar a superfície', checked: false },
                { id: 2, label: 'Aplicação de fundo', sub: 'Aplicar selador ou fundo preparador', checked: false },
                { id: 3, label: 'Pintura', sub: 'Aplicar tinta conforme especificação', checked: false },
                { id: 4, label: 'Acabamento', sub: 'Verificar uniformidade e textura', checked: false }
            ]
        };
        
        items = modelos[nome] || this.getDefaultItems();
        
        items = items.map((item, index) => ({
            ...item,
            id: Date.now() + index
        }));
        
        this.checklistItems = items;
        storage.set('checklistItems', this.checklistItems);
        this.renderChecklistItems();
        this.renderStats();
        this.updateProgress();
        UI.success(`✅ Modelo "${nome}" aplicado com sucesso!`);
    },
    
    // ===== RESET ITEMS =====
    resetItems() {
        if (confirm('Resetar todos os itens do checklist?')) {
            this.checklistItems = this.getDefaultItems();
            storage.set('checklistItems', this.checklistItems);
            this.renderChecklistItems();
            this.renderStats();
            this.updateProgress();
            UI.success('🔄 Checklist resetado com sucesso!');
        }
    },
    
    // ===== EDITAR ITEM =====
    editarItem() {
        const fields = [
            { key: 'label', label: 'Nome do Item', type: 'text', required: true, value: '' },
            { key: 'sub', label: 'Descrição', type: 'textarea', value: '' }
        ];
        
        Modal.form({
            title: '✏️ Adicionar Item ao Checklist',
            fields: fields,
            onSave: (data) => {
                if (data.label && data.label.trim() !== '') {
                    this.checklistItems.push({
                        id: Date.now(),
                        label: data.label,
                        sub: data.sub || 'Sem descrição',
                        checked: false
                    });
                    storage.set('checklistItems', this.checklistItems);
                    this.renderChecklistItems();
                    this.renderStats();
                    this.updateProgress();
                    UI.success('✅ Item adicionado com sucesso!');
                } else {
                    UI.warning('Por favor, informe o nome do item.');
                }
            }
        });
    },
    
    // ===== EXCLUIR ITEM =====
    excluirItem() {
        if (this.checklistItems.length === 0) {
            UI.warning('Nenhum item para excluir.');
            return;
        }
        
        const options = this.checklistItems.map(item => ({
            value: item.id,
            label: item.label
        }));
        
        const fields = [
            { key: 'itemId', label: 'Selecione o item para excluir', type: 'select', options: options, required: true }
        ];
        
        Modal.form({
            title: '🗑️ Excluir Item do Checklist',
            fields: fields,
            onSave: (data) => {
                this.checklistItems = this.checklistItems.filter(item => item.id !== parseInt(data.itemId));
                storage.set('checklistItems', this.checklistItems);
                this.renderChecklistItems();
                this.renderStats();
                this.updateProgress();
                UI.success('✅ Item excluído com sucesso!');
            }
        });
    },
    
    // ===== ENVIAR AO CLIENTE =====
    enviarCliente() {
        const concluidos = this.checklistItems.filter(item => item.checked).length;
        const total = this.checklistItems.length;
        
        if (concluidos === total) {
            UI.success('✅ Checklist completo! Enviado ao cliente com sucesso!');
        } else {
            UI.warning(`⚠️ Ainda faltam ${total - concluidos} itens para concluir o checklist.`);
        }
    },
    
    // ===== EXPORTAR =====
    exportCSV() {
        let csv = 'Item;Status;Descrição\n';
        this.checklistItems.forEach(item => {
            csv += `${item.label};${item.checked ? 'Concluído' : 'Pendente'};${item.sub}\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `checklist_${new Date().toISOString().slice(0,10)}.csv`;
        link.click();
        
        UI.success('📤 CSV exportado com sucesso!');
    },
    
    // ===== REFRESH =====
    refresh() {
        this.checklistItems = storage.get('checklistItems', this.getDefaultItems());
        this.render();
        UI.success('🔄 Dados atualizados!');
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        // Nada adicional necessário
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderChecklist() {
    ChecklistModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.ChecklistModule = ChecklistModule;
window.renderChecklist = renderChecklist;

console.log('✅ Checklist Module carregado!');