// ============================================
// toast.js - Gerenciador de mensagens toast
// ============================================

class ToastManager {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        if (!document.getElementById('toastContainer')) {
            const container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        this.container = document.getElementById('toastContainer');
    }

    show(message, options = {}) {
        const {
            type = 'info',
            title = '',
            duration = 3200
        } = options;

        if (!this.container) this.init();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const iconMap = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            danger: '❌',
            info: 'ℹ️'
        };

        const titleText = title || this.getDefaultTitle(type);
        toast.innerHTML = `
            <div class="toast-icon">${iconMap[type] || iconMap.info}</div>
            <div class="toast-content">
                <div class="toast-title">${titleText}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" aria-label="Fechar">×</button>
        `;

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.remove(toast));

        this.container.appendChild(toast);

        setTimeout(() => this.remove(toast), duration);
        return toast;
    }

    remove(toast) {
        if (!toast || !toast.isConnected) return;
        toast.remove();
    }

    success(message, title = 'Sucesso') {
        return this.show(message, { type: 'success', title });
    }

    error(message, title = 'Erro') {
        return this.show(message, { type: 'error', title });
    }

    warning(message, title = 'Atenção') {
        return this.show(message, { type: 'warning', title });
    }

    info(message, title = 'Informação') {
        return this.show(message, { type: 'info', title });
    }

    getDefaultTitle(type) {
        const titles = {
            success: 'Sucesso',
            error: 'Erro',
            warning: 'Atenção',
            danger: 'Erro',
            info: 'Informação'
        };
        return titles[type] || 'Informação';
    }
}

const Toast = new ToastManager();
window.Toast = Toast;
