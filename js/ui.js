// ============================================
// ui.js - Helpers de Interface do Usuário
// ============================================

const UI = {
    // ===== SKELETON LOADING =====
    showSkeleton(container) {
        const skeleton = document.getElementById('skeletonContainer');
        if (skeleton) {
            skeleton.style.display = 'block';
            if (container) {
                skeleton.innerHTML = container;
            }
        }
    },
    
    hideSkeleton() {
        const skeleton = document.getElementById('skeletonContainer');
        if (skeleton) {
            skeleton.style.display = 'none';
        }
    },
    
    // ===== LOADER =====
    showLoader(text = 'Carregando...') {
        const overlay = document.getElementById('loaderOverlay');
        if (overlay) {
            const textEl = overlay.querySelector('.loader-text');
            if (textEl) textEl.textContent = text;
            overlay.classList.add('active');
        }
    },
    
    hideLoader() {
        const overlay = document.getElementById('loaderOverlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
    },
    
    // ===== TOAST (via Toast Manager) =====
    toast(message, type = 'info', title = '') {
        return Toast.show(message, { type, title });
    },
    
    success(message, title = 'Sucesso!') {
        return Toast.success(message, title);
    },
    
    error(message, title = 'Erro!') {
        return Toast.error(message, title);
    },
    
    warning(message, title = 'Atenção!') {
        return Toast.warning(message, title);
    },
    
    info(message, title = 'Informação') {
        return Toast.info(message, title);
    },
    
    // ===== MODAL (via Modal Manager) =====
    modal(options) {
        return Modal.open(options);
    },
    
    confirm(options) {
        return Modal.confirm(options);
    },
    
    form(options) {
        return Modal.form(options);
    },
    
    // ===== RENDERIZAÇÃO DE TABELAS =====
    renderTable(data, columns, options = {}) {
        const {
            className = '',
            actions = null,
            emptyText = 'Nenhum registro encontrado.'
        } = options;
        
        if (!data || data.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <div class="empty-title">Nenhum dado encontrado</div>
                    <div class="empty-description">${emptyText}</div>
                </div>
            `;
        }
        
        let html = `<table class="${className}">`;
        
        // Cabeçalho
        html += '<thead><tr>';
        columns.forEach(col => {
            const sortable = col.sortable ? 'data-sortable="true"' : '';
            html += `<th ${sortable}>${col.label}</th>`;
        });
        if (actions) {
            html += '<th>Ações</th>';
        }
        html += '</tr></thead>';
        
        // Corpo
        html += '<tbody>';
        data.forEach((row, index) => {
            html += '<tr>';
            columns.forEach(col => {
                const value = row[col.key] || '-';
                html += `<td>${value}</td>`;
            });
            if (actions) {
                html += `<td class="table-actions">${actions(row, index)}</td>`;
            }
            html += '</tr>';
        });
        html += '</tbody></table>';
        
        return html;
    },
    
    // ===== RENDERIZAÇÃO DE CARDS =====
    renderCards(data, options = {}) {
        const {
            className = 'cards-grid',
            cardClass = 'card',
            renderCard = null
        } = options;
        
        if (!data || data.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <div class="empty-title">Nenhum dado encontrado</div>
                </div>
            `;
        }
        
        let html = `<div class="${className}">`;
        data.forEach(item => {
            if (renderCard) {
                html += renderCard(item);
            } else {
                html += `
                    <div class="${cardClass}">
                        <pre>${JSON.stringify(item, null, 2)}</pre>
                    </div>
                `;
            }
        });
        html += '</div>';
        
        return html;
    },
    
    // ===== BADGES =====
    badge(text, type = 'secondary') {
        return `<span class="badge badge-${type}">${text}</span>`;
    },
    
    statusBadge(status) {
        const type = Utils.getStatusBadge(status);
        return `<span class="status-dot ${type}">${status}</span>`;
    },
    
    // ===== PAGINAÇÃO =====
    renderPagination(pagination, onPageChange) {
        const { page, totalPages, total, perPage } = pagination;
        const start = (page - 1) * perPage + 1;
        const end = Math.min(page * perPage, total);
        
        let html = `
            <div class="table-pagination">
                <div class="pagination-info">
                    Mostrando ${start} - ${end} de ${total} registros
                </div>
                <div class="pagination-controls">
        `;
        
        // Botão Anterior
        html += `
            <button class="page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>
                ◀
            </button>
        `;
        
        // Números das páginas
        const maxVisible = 5;
        let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }
        
        if (startPage > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                html += `<span class="page-ellipsis">…</span>`;
            }
        }
        
        for (let i = startPage; i <= endPage; i++) {
            html += `
                <button class="page-btn ${i === page ? 'active' : ''}" data-page="${i}">
                    ${i}
                </button>
            `;
        }
        
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                html += `<span class="page-ellipsis">…</span>`;
            }
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }
        
        // Botão Próximo
        html += `
            <button class="page-btn" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>
                ▶
            </button>
        `;
        
        html += `
                </div>
            </div>
        `;
        
        // Event listeners
        const container = document.createElement('div');
        container.innerHTML = html;
        
        container.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (!isNaN(page) && page >= 1 && page <= totalPages) {
                    if (onPageChange) onPageChange(page);
                }
            });
        });
        
        return container;
    },
    
    // ===== FORMULÁRIOS =====
    buildForm(fields, values = {}) {
        const form = document.createElement('form');
        form.className = 'form';
        
        fields.forEach(field => {
            const group = document.createElement('div');
            group.className = 'form-group';
            
            const label = document.createElement('label');
            label.htmlFor = `field_${field.key}`;
            label.textContent = field.label;
            if (field.required) {
                const required = document.createElement('span');
                required.className = 'required';
                required.textContent = '*';
                label.appendChild(required);
            }
            group.appendChild(label);
            
            let input;
            const value = values[field.key] || '';
            
            if (field.type === 'select') {
                input = document.createElement('select');
                input.id = `field_${field.key}`;
                input.name = field.key;
                
                field.options.forEach(opt => {
                    const option = document.createElement('option');
                    option.value = opt.value;
                    option.textContent = opt.label;
                    if (opt.value === value) option.selected = true;
                    input.appendChild(option);
                });
            } else if (field.type === 'textarea') {
                input = document.createElement('textarea');
                input.id = `field_${field.key}`;
                input.name = field.key;
                input.rows = field.rows || 4;
                input.value = value;
            } else {
                input = document.createElement('input');
                input.type = field.type || 'text';
                input.id = `field_${field.key}`;
                input.name = field.key;
                input.value = value;
                if (field.placeholder) input.placeholder = field.placeholder;
                if (field.readonly) input.readOnly = true;
            }
            
            if (field.required) input.required = true;
            group.appendChild(input);
            
            if (field.helper) {
                const helper = document.createElement('div');
                helper.className = 'helper-text';
                helper.textContent = field.helper;
                group.appendChild(helper);
            }
            
            form.appendChild(group);
        });
        
        return form;
    },
    
    // ===== GET FORM DATA =====
    getFormData(form) {
        const data = {};
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                data[input.name] = input.checked;
            } else if (input.type === 'radio') {
                if (input.checked) {
                    data[input.name] = input.value;
                }
            } else {
                data[input.name] = input.value;
            }
        });
        return data;
    },
    
    // ===== ANIMAÇÕES =====
    animateElement(el, animation, duration = 300) {
        return new Promise(resolve => {
            el.style.animation = `${animation} ${duration}ms ease forwards`;
            setTimeout(() => {
                el.style.animation = '';
                resolve();
            }, duration);
        });
    },
    
    // ===== SCROLL TO =====
    scrollTo(el, offset = 0) {
        if (typeof el === 'string') {
            el = document.querySelector(el);
        }
        if (el) {
            const rect = el.getBoundingClientRect();
            window.scrollTo({
                top: rect.top + window.scrollY + offset,
                behavior: 'smooth'
            });
        }
    },
    
    // ===== COPY TO CLIPBOARD =====
    copyToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        } else {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return Promise.resolve();
        }
    },
    
    // ===== DARK MODE =====
    toggleDarkMode() {
        const html = document.documentElement;
        const isDark = html.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('lm-theme', newTheme);
        
        // Atualizar ícones
        const themeIcon = document.querySelector('.theme-icon');
        const themeLabel = document.querySelector('.theme-label');
        const themeIconMobile = document.querySelector('.theme-icon-mobile');
        
        if (themeIcon) themeIcon.textContent = isDark ? '🌙' : '☀️';
        if (themeLabel) themeLabel.textContent = isDark ? 'Modo escuro' : 'Modo claro';
        if (themeIconMobile) themeIconMobile.textContent = isDark ? '🌙' : '☀️';
        
        return newTheme;
    },
    
    // ===== CONFIRMAR AÇÃO =====
    async confirmAction(message, title = 'Confirmar') {
        return new Promise((resolve) => {
            Modal.confirm({
                title: title,
                content: `<p>${message}</p>`,
                confirmText: 'Confirmar',
                confirmClass: 'btn-primary',
                onConfirm: () => resolve(true),
                onCancel: () => resolve(false)
            });
        });
    },
    
    async confirmDelete(message, title = 'Excluir') {
        return new Promise((resolve) => {
            Modal.danger({
                title: title,
                content: `<p>${message}</p><p style="color: var(--danger); font-weight: bold; margin-top: 8px;">Esta ação não pode ser desfeita.</p>`,
                confirmText: 'Excluir',
                onConfirm: () => resolve(true),
                onCancel: () => resolve(false)
            });
        });
    }
};

// ============================================
// Exportar para uso global
// ============================================
window.UI = UI;