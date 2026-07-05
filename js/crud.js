// ============================================
// crud.js - CRUD Genérico Inteligente
// ============================================

class Crud {
    constructor(options = {}) {
        this.module = options.module || 'default';
        this.fields = options.fields || [];
        this.storageKey = options.storageKey || this.module;
        this.perPage = options.perPage || 10;
        this.sortField = options.sortField || 'id';
        this.sortDirection = options.sortDirection || 'desc';
        
        this.data = [];
        this.filtered = [];
        this.currentPage = 1;
        this.searchTerm = '';
        this.filters = {};
        this.selection = [];
        this.observers = [];
        
        this.init();
    }
    
    // ===== INICIALIZAÇÃO =====
    init() {
        this.load();
        this.applyFilters();
        this.notify();
    }
    
    // ===== CARREGAR DADOS =====
    load() {
        this.data = storage.get(this.storageKey, []);
        return this;
    }
    
    // ===== SALVAR DADOS =====
    save() {
        storage.set(this.storageKey, this.data);
        this.applyFilters();
        this.notify();
        return this;
    }
    
    // ===== CRIAR =====
    create(item) {
        const newItem = {
            id: Utils.generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...item
        };
        
        this.data.unshift(newItem);
        this.save();
        return newItem;
    }
    
    // ===== LER =====
    find(id) {
        return this.data.find(item => item.id === id);
    }
    
    findAll() {
        return this.getFiltered();
    }
    
    // ===== ATUALIZAR =====
    update(id, updates) {
        const index = this.data.findIndex(item => item.id === id);
        if (index === -1) return null;
        
        this.data[index] = {
            ...this.data[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        
        this.save();
        return this.data[index];
    }
    
    // ===== DELETAR =====
    delete(id) {
        const index = this.data.findIndex(item => item.id === id);
        if (index === -1) return false;
        
        this.data.splice(index, 1);
        this.save();
        return true;
    }
    
    // ===== DELETAR MÚLTIPLO =====
    deleteMany(ids) {
        ids.forEach(id => this.delete(id));
        return this;
    }
    
    // ===== DUPLICAR =====
    duplicate(id) {
        const item = this.find(id);
        if (!item) return null;
        
        const newItem = {
            ...item,
            id: Utils.generateId(),
            name: `${item.name || 'Cópia'} (cópia)`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        delete newItem.id;
        return this.create(newItem);
    }
    
    // ===== BUSCAR =====
    search(term, fields = null) {
        this.searchTerm = term;
        if (!term || term.length < 2) {
            this.filtered = [...this.data];
        } else {
            const searchFields = fields || this.fields.map(f => f.key);
            const lowerTerm = term.toLowerCase();
            
            this.filtered = this.data.filter(item => {
                return searchFields.some(field => {
                    const value = item[field] || '';
                    return value.toString().toLowerCase().includes(lowerTerm);
                });
            });
        }
        
        this.currentPage = 1;
        this.notify();
        return this;
    }
    
    // ===== FILTRAR =====
    filter(filters) {
        this.filters = { ...this.filters, ...filters };
        this.applyFilters();
        this.notify();
        return this;
    }
    
    applyFilters() {
        let result = [...this.data];
        
        // Aplicar busca
        if (this.searchTerm && this.searchTerm.length >= 2) {
            const searchFields = this.fields.map(f => f.key);
            const lowerTerm = this.searchTerm.toLowerCase();
            
            result = result.filter(item => {
                return searchFields.some(field => {
                    const value = item[field] || '';
                    return value.toString().toLowerCase().includes(lowerTerm);
                });
            });
        }
        
        // Aplicar filtros
        Object.keys(this.filters).forEach(key => {
            const value = this.filters[key];
            if (value && value !== '') {
                result = result.filter(item => {
                    const itemValue = item[key] || '';
                    return itemValue.toString().toLowerCase() === value.toString().toLowerCase();
                });
            }
        });
        
        this.filtered = result;
    }
    
    // ===== ORDENAR =====
    sort(field, direction = 'asc') {
        this.sortField = field;
        this.sortDirection = direction;
        
        this.filtered = Utils.sortBy(this.filtered, field, direction);
        this.notify();
        return this;
    }
    
    // ===== PAGINAR =====
    paginate(page = 1, perPage = null) {
        this.currentPage = page;
        if (perPage) this.perPage = perPage;
        
        const paginated = Utils.paginate(this.filtered, page, this.perPage);
        this.notify();
        return paginated;
    }
    
    // ===== OBTER DADOS PAGINADOS =====
    getPaginated() {
        return Utils.paginate(this.getFiltered(), this.currentPage, this.perPage);
    }
    
    getFiltered() {
        return this.filtered;
    }
    
    getAll() {
        return this.data;
    }
    
    // ===== ESTATÍSTICAS =====
    count() {
        return this.filtered.length;
    }
    
    total() {
        return this.data.length;
    }
    
    getStats() {
        return {
            total: this.total(),
            filtered: this.count(),
            page: this.currentPage,
            perPage: this.perPage,
            totalPages: Math.ceil(this.count() / this.perPage)
        };
    }
    
    // ===== SELEÇÃO =====
    select(id) {
        if (!this.selection.includes(id)) {
            this.selection.push(id);
        }
        this.notify();
        return this;
    }
    
    deselect(id) {
        this.selection = this.selection.filter(item => item !== id);
        this.notify();
        return this;
    }
    
    toggleSelect(id) {
        if (this.selection.includes(id)) {
            this.deselect(id);
        } else {
            this.select(id);
        }
        return this;
    }
    
    selectAll() {
        this.selection = this.filtered.map(item => item.id);
        this.notify();
        return this;
    }
    
    deselectAll() {
        this.selection = [];
        this.notify();
        return this;
    }
    
    getSelection() {
        return this.selection;
    }
    
    getSelectedItems() {
        return this.data.filter(item => this.selection.includes(item.id));
    }
    
    // ===== OBSERVADORES =====
    observe(callback) {
        this.observers.push(callback);
        return this;
    }
    
    unobserve(callback) {
        this.observers = this.observers.filter(cb => cb !== callback);
        return this;
    }
    
    notify() {
        const state = this.getState();
        this.observers.forEach(callback => callback(state));
    }
    
    getState() {
        return {
            data: this.data,
            filtered: this.filtered,
            paginated: this.getPaginated(),
            stats: this.getStats(),
            selection: this.selection,
            searchTerm: this.searchTerm,
            filters: this.filters,
            sortField: this.sortField,
            sortDirection: this.sortDirection,
            currentPage: this.currentPage,
            perPage: this.perPage
        };
    }
    
    // ===== EXPORTAR =====
    exportCSV() {
        if (this.filtered.length === 0) return null;
        
        const headers = this.fields.map(f => f.label || f.key);
        const keys = this.fields.map(f => f.key);
        
        let csv = headers.join(',') + '\n';
        this.filtered.forEach(item => {
            const row = keys.map(key => {
                let value = item[key] || '';
                if (typeof value === 'string' && value.includes(',')) {
                    value = `"${value}"`;
                }
                return value;
            });
            csv += row.join(',') + '\n';
        });
        
        return csv;
    }
    
    exportJSON() {
        return JSON.stringify(this.filtered, null, 2);
    }
    
    // ===== IMPORTAR =====
    importData(data) {
        if (Array.isArray(data)) {
            data.forEach(item => {
                if (!item.id) {
                    item.id = Utils.generateId();
                }
                if (!item.createdAt) {
                    item.createdAt = new Date().toISOString();
                }
                item.updatedAt = new Date().toISOString();
                this.data.push(item);
            });
            this.save();
        }
        return this;
    }
    
    // ===== RESET =====
    reset() {
        this.data = [];
        this.filtered = [];
        this.currentPage = 1;
        this.searchTerm = '';
        this.filters = {};
        this.selection = [];
        this.save();
        return this;
    }
}

// ============================================
// Fábrica de CRUD
// ============================================
function createCrud(module, options = {}) {
    const defaultFields = [
        { key: 'id', label: 'ID', type: 'text', readonly: true },
        { key: 'name', label: 'Nome', type: 'text', required: true },
        { key: 'status', label: 'Status', type: 'select', options: [
            { value: 'ativo', label: 'Ativo' },
            { value: 'inativo', label: 'Inativo' },
            { value: 'pendente', label: 'Pendente' }
        ]}
    ];
    
    return new Crud({
        module,
        fields: options.fields || defaultFields,
        storageKey: options.storageKey || module,
        perPage: options.perPage || 10,
        sortField: options.sortField || 'createdAt',
        sortDirection: options.sortDirection || 'desc'
    });
}

// ============================================
// Exportar para uso global
// ============================================
window.Crud = Crud;
window.createCrud = createCrud;