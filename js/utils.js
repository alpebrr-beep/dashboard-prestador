// ============================================
// utils.js - Funções Utilitárias
// ============================================

const Utils = {
    // ===== FORMATAÇÃO =====
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value || 0);
    },
    
    formatNumber(value) {
        return new Intl.NumberFormat('pt-BR').format(value || 0);
    },
    
    formatDate(date) {
        if (!date) return '-';
        const d = typeof date === 'string' ? new Date(date) : date;
        return new Intl.DateTimeFormat('pt-BR').format(d);
    },
    
    formatDateTime(date) {
        if (!date) return '-';
        const d = typeof date === 'string' ? new Date(date) : date;
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(d);
    },
    
    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return 'agora mesmo';
        if (minutes < 60) return `${minutes} min atrás`;
        if (hours < 24) return `${hours} h atrás`;
        if (days < 7) return `${days} d atrás`;
        return Utils.formatDate(date);
    },
    
    formatPhone(phone) {
        const cleaned = phone?.replace(/\D/g, '') || '';
        if (cleaned.length === 11) {
            return `(${cleaned.slice(0,2)}) ${cleaned.slice(2,7)}-${cleaned.slice(7)}`;
        }
        if (cleaned.length === 10) {
            return `(${cleaned.slice(0,2)}) ${cleaned.slice(2,6)}-${cleaned.slice(6)}`;
        }
        return phone || '-';
    },
    
    // ===== VALIDAÇÃO =====
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
    },
    
    // ===== GERADORES =====
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    },
    
    // ===== MANIPULAÇÃO =====
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },
    
    sortBy(arr, key, direction = 'asc') {
        const sorted = [...(arr || [])];
        return sorted.sort((a, b) => {
            const valA = a?.[key] || '';
            const valB = b?.[key] || '';
            if (typeof valA === 'string') {
                return direction === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
            }
            return direction === 'asc' ? valA - valB : valB - valA;
        });
    },
    
    filterBy(arr, key, value) {
        if (!value || !arr) return arr || [];
        return arr.filter(item => {
            const val = item?.[key] || '';
            return val.toString().toLowerCase().includes(value.toLowerCase());
        });
    },
    
    paginate(arr, page = 1, perPage = 10) {
        const data = arr || [];
        const start = (page - 1) * perPage;
        const end = start + perPage;
        return {
            data: data.slice(start, end),
            total: data.length,
            page,
            perPage,
            totalPages: Math.ceil(data.length / perPage)
        };
    },
    
    // ===== DEBOUNCE =====
    debounce(fn, delay = 300) {
        let timer;
        return function(...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    },
    
    // ===== CORES =====
    getStatusColor(status) {
        const colors = {
            'ativo': '#16a34a',
            'inativo': '#dc2626',
            'pendente': '#f59e0b',
            'concluido': '#16a34a',
            'cancelado': '#dc2626',
            'andamento': '#3b82f6',
            'suspenso': '#8b5cf6',
            'aguardando': '#f59e0b',
            'revisao': '#8b5cf6',
            'aprovado': '#16a34a',
            'reprovado': '#dc2626',
            'pago': '#16a34a',
            'recebido': '#16a34a'
        };
        return colors[status?.toLowerCase()] || '#6b7280';
    },
    
    getStatusBadge(status) {
        const badges = {
            'ativo': 'success',
            'inativo': 'danger',
            'pendente': 'warning',
            'concluido': 'success',
            'cancelado': 'danger',
            'andamento': 'info',
            'suspenso': 'secondary',
            'aguardando': 'warning',
            'revisao': 'secondary',
            'aprovado': 'success',
            'reprovado': 'danger',
            'pago': 'success',
            'recebido': 'success'
        };
        return badges[status?.toLowerCase()] || 'secondary';
    },
    
    // ===== DOM =====
    getElement(selector) {
        return document.querySelector(selector);
    },
    
    getElements(selector) {
        return document.querySelectorAll(selector);
    },
    
    // ===== TELA =====
    isMobile() {
        return window.innerWidth <= 768;
    },
    
    isTablet() {
        return window.innerWidth <= 1024;
    },
    
    isDesktop() {
        return window.innerWidth > 1024;
    }
};

// ============================================
// Exportar para uso global
// ============================================
window.Utils = Utils;