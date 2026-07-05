// ============================================
// modal.js - Sistema de Modais Premium
// ============================================

class ModalManager {
    constructor() {
        this.overlay = document.getElementById('modalOverlay');
        this.content = document.getElementById('modalContent');
        this.title = document.getElementById('modalTitle');
        this.body = document.getElementById('modalBody');
        this.footer = document.getElementById('modalFooter');
        this.closeBtn = document.getElementById('modalClose');
        this.cancelBtn = document.getElementById('modalCancel');
        this.confirmBtn = document.getElementById('modalConfirm');
        
        this.isOpen = false;
        this.onConfirm = null;
        this.onCancel = null;
        this.onClose = null;
        this.currentForm = null;
        this.currentFields = [];
        this.currentOnSave = null;
        
        this.initEvents();
    }
    
    initEvents() {
        // Fechar com o botão X
        this.closeBtn.addEventListener('click', () => this.close());
        
        // Fechar com o botão Cancelar
        this.cancelBtn.addEventListener('click', () => this.close());
        
        // Fechar com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
        
        // Fechar clicando no overlay
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.close();
            }
        });

        this.confirmBtn.type = 'button';
        this.cancelBtn.type = 'button';
        
        // Botão Salvar - fluxo único e confiável
        this.confirmBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleConfirm();
        });

        this.body.addEventListener('submit', (e) => {
            if (e.target && e.target.matches('form')) {
                e.preventDefault();
                this.handleConfirm();
            }
        });
    }

    collectFormData() {
        const form = this.currentForm || this.body.querySelector('form');
        const data = {};

        this.currentFields.forEach(field => {
            const el = document.getElementById(`field_${field.key}`);
            if (!el) return;

            if (field.type === 'checkbox') {
                data[field.key] = el.checked;
            } else if (field.type === 'select') {
                data[field.key] = el.value;
            } else if (field.type === 'textarea') {
                data[field.key] = el.value;
            } else {
                data[field.key] = el.value;
            }
        });

        return { form, data };
    }

    handleConfirm() {
        console.log('🔘 Botão Salvar clicado!');

        const { form, data } = this.collectFormData();

        if (form) {
            console.log('📝 Formulário encontrado, coletando dados...');
            console.log('📊 Dados coletados:', data);

            if (this.currentOnSave) {
                console.log('💾 Salvando dados...');
                this.currentOnSave(data);
            } else if (this.onConfirm) {
                console.log('💾 Usando onConfirm...');
                this.onConfirm(data);
            } else {
                console.log('⚠️ Nenhum callback de salvamento definido!');
                alert('Nenhuma função de salvamento definida.');
            }

            this.close();
        } else {
            console.log('⚠️ Nenhum formulário encontrado');
            if (this.onConfirm) {
                this.onConfirm({});
            }
            this.close();
        }
    }
    
    // ===== ABRIR MODAL =====
    open(options = {}) {
        const {
            title = 'Modal',
            content = '',
            confirmText = 'Salvar',
            cancelText = 'Cancelar',
            size = 'md',
            showConfirm = true,
            showCancel = true,
            confirmClass = 'btn-primary',
            onConfirm = null,
            onCancel = null,
            onClose = null
        } = options;
        
        console.log('📂 Abrindo modal:', title);
        
        // Configurar título
        this.title.textContent = title;
        
        // Configurar corpo
        if (typeof content === 'string') {
            this.body.innerHTML = content;
        } else if (content instanceof HTMLElement) {
            this.body.innerHTML = '';
            this.body.appendChild(content);
        } else {
            this.body.innerHTML = '<p>Conteúdo do modal</p>';
        }
        
        // Configurar tamanho
        this.content.className = `modal modal-${size}`;
        
        // Configurar botões
        this.confirmBtn.textContent = confirmText;
        this.confirmBtn.className = `btn ${confirmClass}`;
        this.confirmBtn.style.display = showConfirm ? 'inline-flex' : 'none';
        
        this.cancelBtn.textContent = cancelText;
        this.cancelBtn.style.display = showCancel ? 'inline-flex' : 'none';
        
        // Armazenar callbacks
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;
        this.onClose = onClose;
        
        // Abrir modal
        this.overlay.classList.add('active');
        this.isOpen = true;
        document.body.style.overflow = 'hidden';
        
        // Foco no modal
        setTimeout(() => {
            this.content.focus();
        }, 100);
        
        return this;
    }
    
    // ===== FECHAR MODAL =====
    close() {
        if (!this.isOpen) return;
        
        this.overlay.classList.remove('active');
        this.isOpen = false;
        document.body.style.overflow = '';
        
        // Limpar referências
        this.currentForm = null;
        this.currentFields = [];
        this.currentOnSave = null;
        
        if (this.onClose) {
            this.onClose();
        }
        
        this.onConfirm = null;
        this.onCancel = null;
        this.onClose = null;
        
        return this;
    }
    
    // ===== MÉTODOS DE ATALHO =====
    confirm(options = {}) {
        return this.open({
            confirmText: 'Confirmar',
            confirmClass: 'btn-primary',
            ...options
        });
    }
    
    danger(options = {}) {
        return this.open({
            confirmText: 'Excluir',
            confirmClass: 'btn-danger',
            ...options
        });
    }
    
    info(options = {}) {
        return this.open({
            confirmText: 'OK',
            confirmClass: 'btn-primary',
            showCancel: false,
            ...options
        });
    }
    
    // ===== MODAL DE FORMULÁRIO =====
    form(options = {}) {
        const {
            title = 'Formulário',
            fields = [],
            onSave = null,
            onCancel = null,
            submitText = 'Salvar',
            cancelText = 'Cancelar'
        } = options;
        
        console.log('📝 Criando formulário com', fields.length, 'campos');
        
        // Armazenar para uso no botão Salvar
        this.currentFields = fields;
        this.currentOnSave = onSave;
        
        // Verificar se há campos
        if (!fields || fields.length === 0) {
            console.warn('Nenhum campo definido para o formulário');
            this.info({
                title: 'Aviso',
                content: '<p>Nenhum campo disponível para edição.</p>',
                confirmText: 'OK'
            });
            return this;
        }
        
        // Construir formulário
        const form = document.createElement('form');
        form.className = 'form';
        form.id = 'modalForm';
        form.style.display = 'flex';
        form.style.flexDirection = 'column';
        form.style.gap = '16px';
        
        // Armazenar referência ao formulário
        this.currentForm = form;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleConfirm();
        });
        
        fields.forEach(field => {
            const fieldId = `field_${field.key}`;
            const value = field.value || '';
            const isRequired = field.required ? 'required' : '';
            const isReadonly = field.readonly ? 'readonly' : '';
            
            const group = document.createElement('div');
            group.className = 'form-group';
            
            const label = document.createElement('label');
            label.htmlFor = fieldId;
            label.style.cssText = 'font-weight: 600; font-size: 0.85rem; color: var(--text-soft, #5a675d); margin-bottom: 4px; display: block;';
            label.innerHTML = field.label + (field.required ? ' <span style="color: var(--danger, #dc2626);">*</span>' : '');
            group.appendChild(label);
            
            let input;
            
            if (field.type === 'select') {
                input = document.createElement('select');
                input.id = fieldId;
                input.name = field.key;
                if (field.required) input.required = true;
                if (field.readonly) input.disabled = true;
                input.style.cssText = 'width: 100%; padding: 10px 14px; border: 1px solid var(--line, #e2e8f0); border-radius: 12px; background: var(--bg-input, #ffffff); color: var(--text, #132018); font-size: 0.95rem; outline: none; transition: border-color 0.3s;';
                
                if (field.placeholder) {
                    const opt = document.createElement('option');
                    opt.value = '';
                    opt.textContent = field.placeholder;
                    opt.disabled = true;
                    opt.selected = true;
                    input.appendChild(opt);
                }
                
                if (field.options && Array.isArray(field.options)) {
                    field.options.forEach(opt => {
                        const option = document.createElement('option');
                        option.value = opt.value;
                        option.textContent = opt.label;
                        if (opt.value === value) option.selected = true;
                        input.appendChild(option);
                    });
                }
            } else if (field.type === 'textarea') {
                input = document.createElement('textarea');
                input.id = fieldId;
                input.name = field.key;
                input.rows = field.rows || 4;
                if (field.required) input.required = true;
                if (field.readonly) input.readOnly = true;
                input.value = value;
                input.style.cssText = 'width: 100%; padding: 10px 14px; border: 1px solid var(--line, #e2e8f0); border-radius: 12px; background: var(--bg-input, #ffffff); color: var(--text, #132018); font-size: 0.95rem; outline: none; resize: vertical; transition: border-color 0.3s; min-height: 80px;';
            } else if (field.type === 'checkbox') {
                const wrapper = document.createElement('div');
                wrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
                
                input = document.createElement('input');
                input.type = 'checkbox';
                input.id = fieldId;
                input.name = field.key;
                if (field.value) input.checked = true;
                if (field.required) input.required = true;
                if (field.readonly) input.disabled = true;
                input.style.cssText = 'width: 18px; height: 18px; accent-color: #78BE20; cursor: pointer;';
                wrapper.appendChild(input);
                
                const labelCheck = document.createElement('label');
                labelCheck.htmlFor = fieldId;
                labelCheck.textContent = field.label;
                labelCheck.style.cssText = 'font-weight: 500; color: var(--text, #132018); cursor: pointer;';
                wrapper.appendChild(labelCheck);
                
                group.appendChild(wrapper);
                group.appendChild(input);
                
                if (field.helper) {
                    const helper = document.createElement('div');
                    helper.className = 'helper-text';
                    helper.style.cssText = 'font-size: 0.75rem; color: var(--text-muted, #94a3b8); margin-top: 4px;';
                    helper.textContent = field.helper;
                    group.appendChild(helper);
                }
                
                form.appendChild(group);
                return;
            } else if (field.type === 'readonly') {
                const div = document.createElement('div');
                div.style.cssText = 'padding: 10px 14px; border: 1px solid var(--line, #e2e8f0); border-radius: 12px; background: var(--bg-tint, #f1f5f9); color: var(--text-soft, #5a675d); font-size: 0.95rem;';
                div.textContent = value;
                group.appendChild(div);
                form.appendChild(group);
                return;
            } else {
                input = document.createElement('input');
                input.type = field.type || 'text';
                input.id = fieldId;
                input.name = field.key;
                input.value = value;
                input.autocomplete = 'off';
                input.inputMode = field.key === 'telefone' ? 'tel' : 'text';
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.required) input.required = true;
                if (field.readonly) input.readOnly = true;
                if (field.step) input.step = field.step;
                if (field.min) input.min = field.min;
                if (field.max) input.max = field.max;
                input.style.cssText = 'width: 100%; padding: 10px 14px; border: 1px solid var(--line, #e2e8f0); border-radius: 12px; background: var(--bg-input, #ffffff); color: var(--text, #132018); font-size: 0.95rem; outline: none; transition: border-color 0.3s;';
                input.style.setProperty('pointer-events', 'auto');
                input.disabled = false;
                input.readOnly = false;
            }
            
            if (input) {
                group.appendChild(input);
            }
            
            if (field.helper && field.type !== 'checkbox') {
                const helper = document.createElement('div');
                helper.className = 'helper-text';
                helper.style.cssText = 'font-size: 0.75rem; color: var(--text-muted, #94a3b8); margin-top: 4px;';
                helper.textContent = field.helper;
                group.appendChild(helper);
            }
            
            form.appendChild(group);
        });
        
        // Abrir modal com o formulário
        return this.open({
            title: title,
            content: form,
            confirmText: submitText,
            cancelText: cancelText,
            showConfirm: true,
            showCancel: true,
            onCancel: onCancel,
            onConfirm: function() {
                // Este callback é chamado pelo clique no botão Salvar
                console.log('🔘 onConfirm chamado');
                
                // Coletar dados diretamente
                const data = {};
                fields.forEach(field => {
                    const el = document.getElementById(`field_${field.key}`);
                    if (el) {
                        if (field.type === 'checkbox') {
                            data[field.key] = el.checked;
                        } else {
                            data[field.key] = el.value;
                        }
                    }
                });
                
                console.log('📊 Dados coletados:', data);
                
                if (onSave) {
                    console.log('💾 Chamando onSave...');
                    onSave(data);
                }
            }
        });
    }
}

// ============================================
// Instância Global
// ============================================
const Modal = new ModalManager();
window.Modal = Modal;