// ============================================
// agenda.js - Módulo de Agenda/Calendário
// Estilo Leroy Merlin
// ============================================

const AgendaModule = {
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    agendamentos: [],
    
    // ===== INICIALIZAR =====
    init() {
        // Carregar agendamentos do storage
        this.agendamentos = storage.get('agendamentos', []);
        
        // Carregar dados iniciais se não existirem
        if (this.agendamentos.length === 0) {
            this.loadMockData();
        }
        
        this.render();
    },
    
    // ===== DADOS MOCK =====
    loadMockData() {
        const hoje = new Date();
        const mockData = [
            { 
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1).toISOString().slice(0,10), 
                nome: "Marcos Silva", 
                servico: "Piso Vitrificado", 
                urgente: true,
                observacoes: "Cliente solicitou urgência"
            },
            { 
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 2).toISOString().slice(0,10), 
                nome: "Havem Souza", 
                servico: "Porcelanato", 
                urgente: true,
                observacoes: "Área de 45m²"
            },
            { 
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 3).toISOString().slice(0,10), 
                nome: "Ana Ferreira", 
                servico: "Rejunte", 
                urgente: false,
                observacoes: "Rejunte de banheiro e cozinha"
            },
            { 
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 4).toISOString().slice(0,10), 
                nome: "Carlos Mendes", 
                servico: "Instalação de Piso", 
                urgente: false,
                observacoes: "Sala e quartos"
            },
            { 
                data: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 5).toISOString().slice(0,10), 
                nome: "Patrícia Lima", 
                servico: "Reforma de Banheiro", 
                urgente: true,
                observacoes: "Troca de azulejos e piso"
            }
        ];
        
        mockData.forEach(item => {
            this.agendamentos.push(item);
        });
        
        storage.set('agendamentos', this.agendamentos);
    },
    
    // ===== RENDERIZAR =====
    render() {
        const container = document.getElementById('moduleContent');
        if (!container) return;
        
        container.innerHTML = this.getTemplate();
        this.renderCalendar();
        this.setupEvents();
    },
    
    getTemplate() {
        return `
            <div class="module-header">
                <div class="module-header-left">
                    <h2>📅 Agenda</h2>
                    <p>Gerencie seus agendamentos de serviços</p>
                </div>
                <div class="module-actions" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <button class="btn btn-primary" onclick="AgendaModule.adicionarAgendamento()">
                        ➕ Novo Agendamento
                    </button>
                    <button class="btn btn-ghost" onclick="AgendaModule.refresh()">
                        🔄 Atualizar
                    </button>
                </div>
            </div>
            
            <div class="card" style="overflow: hidden; margin-top: 20px;">
                <div class="month-header">
                    <div class="month-nav">
                        <button class="month-nav-btn" onclick="AgendaModule.changeMonth(-1)">◀</button>
                        <div class="month-display" id="currentMonthDisplay">${this.getMonthName(this.currentMonth)} ${this.currentYear}</div>
                        <button class="month-nav-btn" onclick="AgendaModule.changeMonth(1)">▶</button>
                    </div>
                </div>
                
                <div class="week-days">
                    <div>DOM</div>
                    <div>SEG</div>
                    <div>TER</div>
                    <div>QUA</div>
                    <div>QUI</div>
                    <div>SEX</div>
                    <div>SÁB</div>
                </div>
                
                <div class="week-view" id="weekView"></div>
                
                <div class="agenda-grid" id="agendaGrid"></div>
            </div>
        `;
    },
    
    // ===== CALENDÁRIO =====
    renderCalendar() {
        const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", 
                           "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
        
        const monthDisplay = document.getElementById("currentMonthDisplay");
        if (monthDisplay) {
            monthDisplay.textContent = `${monthNames[this.currentMonth]} ${this.currentYear}`;
        }
        
        const weekView = document.getElementById("weekView");
        const agendaGrid = document.getElementById("agendaGrid");
        
        if (!weekView || !agendaGrid) return;
        
        // Limpar conteúdo anterior
        weekView.innerHTML = "";
        agendaGrid.innerHTML = "";
        
        // Obter primeiro dia do mês e quantidade de dias
        const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
        const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
        const hoje = new Date();
        
        // Preencher dias vazios antes do primeiro dia do mês
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement("div");
            emptyDay.className = "agenda-day";
            emptyDay.style.visibility = "hidden";
            emptyDay.style.minHeight = "80px";
            emptyDay.style.background = "transparent";
            emptyDay.style.border = "none";
            weekView.appendChild(emptyDay);
        }
        
        // Renderizar todos os dias do mês
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayElement = document.createElement("div");
            dayElement.className = "agenda-day";
            
            // Verificar se é hoje
            const isToday = hoje.getDate() === day && 
                           hoje.getMonth() === this.currentMonth && 
                           hoje.getFullYear() === this.currentYear;
            
            // Data
            const dateLabel = document.createElement("div");
            dateLabel.className = `agenda-date ${isToday ? 'today' : ''}`;
            dateLabel.textContent = `${String(day).padStart(2, '0')}/${String(this.currentMonth + 1).padStart(2, '0')}`;
            if (isToday) {
                dateLabel.style.background = "#ffcc00";
                dateLabel.style.color = "#003d7a";
            }
            dayElement.appendChild(dateLabel);
            
            // Procurar agendamentos para esse dia
            const dayAgendamentos = this.agendamentos.filter(a => a.data === dateStr);
            
            if (dayAgendamentos.length > 0) {
                // Limitar a 3 agendamentos visíveis
                const visible = dayAgendamentos.slice(0, 3);
                visible.forEach(agg => {
                    const appointmentCard = document.createElement("div");
                    appointmentCard.className = `appointment-card ${agg.urgente ? 'urgent' : ''}`;
                    
                    const nameDiv = document.createElement("div");
                    nameDiv.className = "appointment-name";
                    nameDiv.textContent = agg.nome.length > 12 ? agg.nome.substring(0, 12) + '...' : agg.nome;
                    appointmentCard.appendChild(nameDiv);
                    
                    const serviceDiv = document.createElement("div");
                    serviceDiv.className = "appointment-service";
                    serviceDiv.textContent = agg.servico.length > 15 ? agg.servico.substring(0, 15) + '...' : agg.servico;
                    appointmentCard.appendChild(serviceDiv);
                    
                    if (agg.urgente) {
                        const badge = document.createElement("div");
                        badge.className = "urgent-badge";
                        badge.textContent = "URGENTE";
                        appointmentCard.appendChild(badge);
                    }
                    
                    // Botão excluir
                    const deleteBtn = document.createElement("button");
                    deleteBtn.className = "btn-delete-agenda";
                    deleteBtn.textContent = "🗑";
                    deleteBtn.onclick = (e) => {
                        e.stopPropagation();
                        this.excluirAgendamento(dateStr, agg.nome);
                    };
                    appointmentCard.appendChild(deleteBtn);
                    
                    dayElement.appendChild(appointmentCard);
                });
                
                // Se houver mais agendamentos, mostrar contador
                if (dayAgendamentos.length > 3) {
                    const more = document.createElement("div");
                    more.style.cssText = "font-size: 0.6rem; color: #64748b; text-align: center; margin-top: 2px;";
                    more.textContent = `+${dayAgendamentos.length - 3} mais...`;
                    dayElement.appendChild(more);
                }
            } else {
                // Se não tiver agendamentos, mostrar botão agenda
                const btn = document.createElement("button");
                btn.className = "agenda-btn";
                btn.innerHTML = "📋 AGENDA";
                btn.onclick = () => this.adicionarAgendamento(dateStr);
                dayElement.appendChild(btn);
            }
            
            weekView.appendChild(dayElement);
        }
        
        // Renderizar lista de agendamentos do mês
        this.renderAgendaList();
    },
    
    // ===== LISTA DE AGENDAMENTOS =====
    renderAgendaList() {
        const agendaGrid = document.getElementById("agendaGrid");
        if (!agendaGrid) return;
        
        // Filtrar agendamentos do mês atual
        const mesStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}`;
        const mesAgendamentos = this.agendamentos.filter(a => a.data.startsWith(mesStr));
        
        if (mesAgendamentos.length === 0) {
            agendaGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 20px; color: var(--text-soft);">
                    📭 Nenhum agendamento para este mês
                </div>
            `;
            return;
        }
        
        // Ordenar por data
        mesAgendamentos.sort((a, b) => a.data.localeCompare(b.data));
        
        agendaGrid.innerHTML = mesAgendamentos.map(agg => `
            <div class="agenda-item">
                <div class="agenda-info">
                    <div class="agenda-title">${agg.nome}</div>
                    <div class="agenda-meta">
                        📅 ${agg.data.split('-').reverse().join('/')} 
                        • ${agg.servico}
                        ${agg.urgente ? ' ⚠️' : ''}
                    </div>
                </div>
                <div style="display: flex; gap: 4px;">
                    <button class="btn-edit-agenda" onclick="AgendaModule.editarAgendamento('${agg.data}', '${agg.nome}')" style="background: #ffcc00; color: #003d7a; border: none; border-radius: 6px; padding: 4px 10px; font-size: 0.7rem; cursor: pointer; font-weight: 700;">
                        ✏️
                    </button>
                    <button class="btn-delete-agenda" onclick="AgendaModule.excluirAgendamento('${agg.data}', '${agg.nome}')" style="background: #ef4444; color: white; border: none; border-radius: 6px; padding: 4px 10px; font-size: 0.7rem; cursor: pointer;">
                        🗑
                    </button>
                </div>
            </div>
        `).join('');
    },
    
    // ===== NAVEGAÇÃO =====
    changeMonth(dir) {
        this.currentMonth += dir;
        if (this.currentMonth > 11) { 
            this.currentMonth = 0; 
            this.currentYear++; 
        }
        if (this.currentMonth < 0) { 
            this.currentMonth = 11; 
            this.currentYear--; 
        }
        this.renderCalendar();
    },
    
    // ===== ADICIONAR AGENDAMENTO =====
    adicionarAgendamento(data = null) {
        let dataStr = data;
        if (!dataStr) {
            dataStr = prompt("Data (YYYY-MM-DD):", new Date().toISOString().slice(0,10));
            if (!dataStr) return;
        }
        
        const nome = prompt("Nome do cliente:");
        if (!nome) return;
        
        const servico = prompt("Serviço:");
        if (!servico) return;
        
        const urgente = confirm("Marcar como URGENTE?");
        
        const observacoes = prompt("Observações (opcional):") || "";
        
        this.agendamentos.push({ 
            data: dataStr, 
            nome, 
            servico, 
            urgente,
            observacoes
        });
        
        storage.set('agendamentos', this.agendamentos);
        this.renderCalendar();
        this.showToast('✅ Agendamento criado com sucesso!', 'success');
    },
    
    // ===== EDITAR AGENDAMENTO =====
    editarAgendamento(data, nome) {
        const index = this.agendamentos.findIndex(a => a.data === data && a.nome === nome);
        if (index === -1) {
            this.showToast('❌ Agendamento não encontrado!', 'danger');
            return;
        }
        
        const agendamento = this.agendamentos[index];
        
        if (typeof Modal !== 'undefined') {
            Modal.form({
                title: '✏️ Editar Agendamento',
                fields: [
                    { key: 'data', label: 'Data', type: 'date', value: agendamento.data, required: true },
                    { key: 'nome', label: 'Nome do Cliente', type: 'text', value: agendamento.nome, required: true },
                    { key: 'servico', label: 'Serviço', type: 'text', value: agendamento.servico, required: true },
                    { key: 'urgente', label: 'Urgente', type: 'checkbox', value: agendamento.urgente },
                    { key: 'observacoes', label: 'Observações', type: 'textarea', value: agendamento.observacoes || '' }
                ],
                onSave: (dados) => {
                    this.agendamentos[index] = {
                        ...this.agendamentos[index],
                        data: dados.data,
                        nome: dados.nome,
                        servico: dados.servico,
                        urgente: dados.urgente || false,
                        observacoes: dados.observacoes || ''
                    };
                    storage.set('agendamentos', this.agendamentos);
                    this.renderCalendar();
                    this.showToast('✅ Agendamento atualizado com sucesso!', 'success');
                }
            });
        }
    },
    
    // ===== EXCLUIR AGENDAMENTO =====
    excluirAgendamento(data, nome) {
        if (confirm(`Tem certeza que deseja excluir o agendamento de ${nome} em ${data}?`)) {
            this.agendamentos = this.agendamentos.filter(a => !(a.data === data && a.nome === nome));
            storage.set('agendamentos', this.agendamentos);
            this.renderCalendar();
            this.showToast('🗑 Agendamento excluído com sucesso!', 'info');
        }
    },
    
    // ===== REFRESH =====
    refresh() {
        this.agendamentos = storage.get('agendamentos', []);
        this.renderCalendar();
        this.showToast('🔄 Agenda atualizada!', 'info');
    },
    
    // ===== HELPERS =====
    getMonthName(month) {
        const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", 
                       "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
        return months[month];
    },
    
    // ===== TOAST =====
    showToast(message, type = 'info') {
        if (typeof Toast !== 'undefined') {
            Toast.show(message, { type });
        } else {
            alert(message);
        }
    },
    
    // ===== EVENTOS =====
    setupEvents() {
        // Nada adicional necessário
    }
};

// ============================================
// Renderizador do Módulo
// ============================================
function renderAgenda() {
    AgendaModule.init();
    return '';
}

// ============================================
// Exportar
// ============================================
window.AgendaModule = AgendaModule;
window.renderAgenda = renderAgenda;