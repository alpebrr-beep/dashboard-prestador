// ============================================
// app.js - Inicialização da Aplicação
// ============================================

class App {
    constructor() {
        this.currentModule = 'dashboard';
        this.currentAction = 'index';
        this.modules = CONFIG.MODULES;
        this.sidebarCollapsed = false;
        this.mobileMenuOpen = false;
        this.moduleCache = {};
        
        this.init();
    }
    
    init() {
        this.loadTheme();
        this.setupEvents();
        this.setupNavigation();
        this.setupGlobalSearch();
        this.loadModule('dashboard');
        this.setupSidebar();
        
        console.log(`🚀 ${CONFIG.APP_NAME} v${CONFIG.APP_VERSION} carregado!`);
        console.log('📌 Módulos disponíveis:', this.modules.map(m => m.id).join(', '));
    }
    
    loadTheme() {
        const savedTheme = storage.get('theme', CONFIG.THEME.DEFAULT);
        const html = document.documentElement;
        html.setAttribute('data-theme', savedTheme);
        
        const themeIcon = document.querySelector('.theme-icon');
        const themeLabel = document.querySelector('.theme-label');
        const themeIconMobile = document.querySelector('.theme-icon-mobile');
        
        if (themeIcon) themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
        if (themeLabel) themeLabel.textContent = savedTheme === 'dark' ? 'Modo claro' : 'Modo escuro';
        if (themeIconMobile) themeIconMobile.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    }
    
    setupEvents() {
        document.addEventListener('click', (e) => {
            const target = e.target.closest('.theme-toggle, #themeToggleTopbar');
            if (target) {
                this.toggleTheme();
            }
        });
        
        const toggleBtn = document.getElementById('sidebarToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }
        
        const mobileToggle = document.getElementById('mobileSidebarToggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
        
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('.search-wrap input');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
            if (e.key === 'Escape') {
                if (this.mobileMenuOpen) {
                    this.closeMobileMenu();
                }
            }
        });
        
        const notifBtn = document.getElementById('notificationsBtn');
        if (notifBtn) {
            notifBtn.addEventListener('click', () => {
                UI.info('Você tem 3 notificações não lidas.', 'Notificações');
            });
        }
    }
    
    toggleTheme() {
        const html = document.documentElement;
        const isDark = html.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        storage.set('theme', newTheme);
        
        const themeIcon = document.querySelector('.theme-icon');
        const themeLabel = document.querySelector('.theme-label');
        const themeIconMobile = document.querySelector('.theme-icon-mobile');
        
        if (themeIcon) themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        if (themeLabel) themeLabel.textContent = newTheme === 'dark' ? 'Modo claro' : 'Modo escuro';
        if (themeIconMobile) themeIconMobile.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    }
    
    setupSidebar() {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar && this.sidebarCollapsed) {
            sidebar.classList.add('collapsed');
        }
    }
    
    toggleSidebar() {
        this.sidebarCollapsed = !this.sidebarCollapsed;
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.toggle('collapsed');
        }
    }
    
    toggleMobileMenu() {
        this.mobileMenuOpen = !this.mobileMenuOpen;
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar) {
            sidebar.classList.toggle('mobile-open');
        }
        if (overlay) {
            overlay.classList.toggle('active');
        }
        document.body.style.overflow = this.mobileMenuOpen ? 'hidden' : '';
    }
    
    closeMobileMenu() {
        this.mobileMenuOpen = false;
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar) {
            sidebar.classList.remove('mobile-open');
        }
        if (overlay) {
            overlay.classList.remove('active');
        }
        document.body.style.overflow = '';
    }
    
    setupNavigation() {
        document.querySelectorAll('.nav-item[data-module]').forEach(item => {
            item.addEventListener('click', () => {
                const moduleId = item.dataset.module;
                this.loadModule(moduleId);
                this.closeMobileMenu();
            });
        });
    }
    
    loadModule(moduleId) {
        const module = CONFIG.MODULES.find(m => m.id === moduleId);
        if (!module) {
            UI.error(`Módulo "${moduleId}" não encontrado.`);
            return;
        }
        
        this.currentModule = moduleId;
        
        document.querySelectorAll('.nav-item[data-module]').forEach(item => {
            item.classList.toggle('active', item.dataset.module === moduleId);
        });
        
        const breadcrumb = document.getElementById('breadcrumbModule');
        if (breadcrumb) {
            breadcrumb.textContent = module.label;
        }
        
        this.renderModule(moduleId);
    }
    
    renderModule(moduleId) {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        UI.showSkeleton();
        
        if (this.moduleCache[moduleId]) {
            container.innerHTML = this.moduleCache[moduleId];
            UI.hideSkeleton();
            this.initModule(moduleId);
            return;
        }
        
        setTimeout(() => {
            UI.hideSkeleton();
            
            const renderFunction = window[`render${this.capitalize(moduleId)}`];
            if (typeof renderFunction === 'function') {
                container.innerHTML = renderFunction();
                this.moduleCache[moduleId] = container.innerHTML;
                this.initModule(moduleId);
            } else {
                container.innerHTML = this.getDefaultModuleContent(moduleId);
                this.moduleCache[moduleId] = container.innerHTML;
            }
        }, 300);
    }
    
    // ===== INIT MODULE - ADICIONADO CHECKLIST =====
    initModule(moduleId) {
        const moduleMap = {
            'dashboard': window.DashboardModule,
            'prestadores': window.PrestadoresModule,
            'clientes': window.ClientesModule,
            'ordens': window.OrdensModule,
            'agenda': window.AgendaModule,
            'financeiro': window.FinanceiroModule,
            'comissoes': window.ComissoesModule,
            'checklist': window.ChecklistModule,  // ← ADICIONADO
            'fotos': window.FotosModule,
            'assinatura': window.AssinaturaModule,
            'performance': window.PerformanceModule,
            'sla': window.SLAModule,
            'agenda-tecnica': window.AgendaTecnicaModule,
            'regioes': window.RegioesModule
        };
        
        const module = moduleMap[moduleId];
        if (module && typeof module.init === 'function') {
            try {
                module.init();
                console.log(`✅ Módulo "${moduleId}" inicializado.`);
            } catch (e) {
                console.error(`❌ Erro ao inicializar módulo "${moduleId}":`, e);
            }
        }
    }
    
    getDefaultModuleContent(moduleId) {
        const module = CONFIG.MODULES.find(m => m.id === moduleId);
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>${module ? module.icon : '📦'} ${module ? module.label : moduleId}</h2>
                    <p>Módulo em desenvolvimento. Em breve mais funcionalidades.</p>
                </div>
                <div class="module-actions">
                    <button class="btn btn-ghost" onclick="App.handleModuleAction('edit')">
                        ✏️ Editar
                    </button>
                    <button class="btn btn-primary" onclick="App.handleModuleAction('save')">
                        💾 Salvar
                    </button>
                    <button class="btn btn-danger" onclick="App.handleModuleAction('delete')">
                        🗑️ Excluir
                    </button>
                    <button class="btn btn-primary" onclick="UI.toast('Funcionalidade em desenvolvimento.')">
                        ➕ Novo
                    </button>
                    <button class="btn btn-ghost" onclick="UI.toast('Funcionalidade em desenvolvimento.')">
                        🔍 Buscar
                    </button>
                </div>
            </div>
            <div class="empty-state">
                <div class="empty-icon">🚧</div>
                <div class="empty-title">Módulo em construção</div>
                <div class="empty-description">
                    O módulo <strong>${module ? module.label : moduleId}</strong> está sendo desenvolvido.
                    Em breve estará disponível com todas as funcionalidades.
                </div>
                <button class="btn btn-primary" onclick="UI.toast('Em breve!')">
                    🔔 Receber notificação
                </button>
            </div>
        `;
    }
    
    setupGlobalSearch() {
        const searchInput = document.querySelector('.search-wrap input');
        if (!searchInput) return;
        
        const debouncedSearch = Utils.debounce((term) => {
            if (term.length < 2) return;
            UI.info(`Buscando por "${term}"...`, 'Busca Global');
        }, 500);
        
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.trim();
            if (term.length > 0) {
                debouncedSearch(term);
            }
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchInput.value = '';
                searchInput.blur();
            }
        });
    }
    
    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    
    getModuleIcon(moduleId) {
        const module = CONFIG.MODULES.find(m => m.id === moduleId);
        return module ? module.icon : '📦';
    }
    
    getModuleLabel(moduleId) {
        const module = CONFIG.MODULES.find(m => m.id === moduleId);
        return module ? module.label : moduleId;
    }
    
    carregarModulo(moduleId, callback) {
        const tabBtn = document.querySelector(`[data-module="${moduleId}"]`);
        if (tabBtn) {
            tabBtn.click();
            setTimeout(() => {
                if (callback && typeof callback === 'function') {
                    callback();
                }
            }, 400);
        } else {
            UI.error(`Módulo "${moduleId}" não encontrado.`);
        }
    }
    
    handleModuleAction(action) {
        const actions = {
            'edit': '✏️ Modo de edição ativado',
            'save': '💾 Dados salvos com sucesso!',
            'delete': '🗑️ Item excluído com sucesso!'
        };
        const message = actions[action] || 'Ação executada!';
        UI.toast(message, 'info');
        console.log(`📌 Ação "${action}" executada no módulo "${this.currentModule}"`);
    }
}

// ============================================
// Inicializar App
// ============================================
(function() {
    if (!document.querySelector('.sidebar-overlay')) {
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.addEventListener('click', () => {
            const app = window.app;
            if (app) app.closeMobileMenu();
        });
        document.body.appendChild(overlay);
    }
    
    const app = new App();
    window.app = app;
    window.App = app;
})();

window.capitalize = function(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};