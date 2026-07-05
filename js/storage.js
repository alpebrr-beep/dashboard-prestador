// ============================================
// storage.js - Gerenciador de LocalStorage
// ============================================

class StorageManager {
    constructor(prefix = 'lm_') {
        this.prefix = prefix;
        this.memory = {};
        this.isAvailable = this.checkAvailability();
    }
    
    checkAvailability() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            console.warn('⚠️ Storage indisponível, usando memória.', e);
            return false;
        }
    }
    
    getKey(key) {
        return this.prefix + key;
    }
    
    set(key, value) {
        const fullKey = this.getKey(key);
        const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
        
        try {
            if (this.isAvailable) {
                localStorage.setItem(fullKey, stringValue);
            }
        } catch (e) {
            console.warn('Erro ao salvar:', e);
        }
        
        this.memory[key] = value;
        return this;
    }
    
    get(key, defaultValue = null) {
        const fullKey = this.getKey(key);
        
        if (this.memory.hasOwnProperty(key)) {
            return this.memory[key];
        }
        
        try {
            if (this.isAvailable) {
                const value = localStorage.getItem(fullKey);
                if (value === null) return defaultValue;
                
                try {
                    const parsed = JSON.parse(value);
                    this.memory[key] = parsed;
                    return parsed;
                } catch (e) {
                    this.memory[key] = value;
                    return value;
                }
            }
        } catch (e) {
            console.warn('Erro ao ler:', e);
        }
        
        return defaultValue;
    }
    
    remove(key) {
        const fullKey = this.getKey(key);
        try {
            if (this.isAvailable) {
                localStorage.removeItem(fullKey);
            }
        } catch (e) {
            console.warn('Erro ao remover:', e);
        }
        delete this.memory[key];
        return this;
    }
    
    clear() {
        const keys = [];
        try {
            if (this.isAvailable) {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith(this.prefix)) {
                        keys.push(key);
                    }
                }
                keys.forEach(key => localStorage.removeItem(key));
            }
        } catch (e) {
            console.warn('Erro ao limpar:', e);
        }
        this.memory = {};
        return this;
    }
    
    keys() {
        const keys = [];
        try {
            if (this.isAvailable) {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith(this.prefix)) {
                        keys.push(key.replace(this.prefix, ''));
                    }
                }
            }
        } catch (e) {
            console.warn('Erro ao listar:', e);
        }
        return keys;
    }
    
    exportData() {
        const data = {};
        this.keys().forEach(key => {
            data[key] = this.get(key);
        });
        return data;
    }
    
    importData(data) {
        Object.entries(data).forEach(([key, value]) => {
            this.set(key, value);
        });
        return this;
    }
}

// ============================================
// Instância Global
// ============================================
const storage = new StorageManager('lm_');
window.storage = storage;