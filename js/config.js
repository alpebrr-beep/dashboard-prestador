// ============================================
// config.js - Configurações Globais
// ============================================

const CONFIG = {
    APP_NAME: 'Leroy Merlin Dashboard',
    APP_VERSION: '2.0.0',
    
    // Módulos do sistema - ATUALIZADO COM TODOS OS MÓDULOS
    MODULES: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊', active: true },
        { id: 'prestadores', label: 'Prestadores', icon: '👷', active: true },
        { id: 'clientes', label: 'Clientes', icon: '👥', active: true },
        { id: 'agenda', label: 'Agenda', icon: '📅', active: true },
        { id: 'ordens', label: 'Ordens de Serviço', icon: '📄', active: true },
        { id: 'financeiro', label: 'Financeiro', icon: '💰', active: true },
        { id: 'comissoes', label: 'Comissões', icon: '💳', active: true },
        { id: 'checklist', label: 'Checklist', icon: '✅', active: true },
        { id: 'fotos', label: 'Fotos', icon: '📷', active: true },
        { id: 'assinatura', label: 'Assinatura', icon: '✍️', active: true },
        { id: 'performance', label: 'Performance', icon: '📈', active: true },
        { id: 'operacao', label: 'Operação', icon: '⚙️', active: true },
        { id: 'sla', label: 'SLA & Qualidade', icon: '🎯', active: true },
        { id: 'agenda-tecnica', label: 'Agenda Técnica', icon: '🛠️', active: true },
        { id: 'regioes', label: 'Controle por Região', icon: '🌎', active: true }
    ],
    
    // Configurações de paginação
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_PER_PAGE: 10,
        PER_PAGE_OPTIONS: [10, 25, 50, 100]
    },
    
    // Configurações de tema
    THEME: {
        STORAGE_KEY: 'lm-theme',
        DEFAULT: 'light'
    },
    
    // Configurações de storage
    STORAGE: {
        PREFIX: 'lm_'
    }
};

// ============================================
// Utilitários de Configuração
// ============================================

const ConfigUtils = {
    getModule(id) {
        return CONFIG.MODULES.find(m => m.id === id);
    },
    
    getActiveModules() {
        return CONFIG.MODULES.filter(m => m.active);
    },
    
    getModuleLabel(id) {
        const module = this.getModule(id);
        return module ? module.label : id;
    },
    
    getModuleIcon(id) {
        const module = this.getModule(id);
        return module ? module.icon : '📦';
    }
};

// Exportar para uso global
window.CONFIG = CONFIG;
window.ConfigUtils = ConfigUtils;