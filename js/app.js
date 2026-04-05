// Finance Dashboard Application
class FinanceDashboard {
    constructor() {
        this.state = {
            transactions: [],
            currentRole: 'viewer',
            currentTheme: 'light',
            currentSection: 'dashboard',
            filters: {
                category: '',
                type: '',
                search: ''
            },
            charts: {
                balance: null,
                category: null
            }
        };

        this.init();
    }

    init() {
        this.loadFromStorage();
        this.generateMockData();
        this.setupEventListeners();
        this.initializeTheme();
        this.updateUI();
        this.initializeCharts();
        this.updateInsights();
    }

    // Data Management
    generateMockData() {
        if (this.state.transactions.length === 0) {
            const mockTransactions = [
                {
                    id: 1,
                    date: '2024-01-15',
                    description: 'Salary January',
                    category: 'income',
                    type: 'income',
                    amount: 5000
                },
                {
                    id: 2,
                    date: '2024-01-16',
                    description: 'Grocery Store',
                    category: 'food',
                    type: 'expense',
                    amount: -150
                },
                {
                    id: 3,
                    date: '2024-01-17',
                    description: 'Gas Station',
                    category: 'transport',
                    type: 'expense',
                    amount: -60
                },
                {
                    id: 4,
                    date: '2024-01-18',
                    description: 'Restaurant',
                    category: 'food',
                    type: 'expense',
                    amount: -85
                },
                {
                    id: 5,
                    date: '2024-01-19',
                    description: 'Freelance Project',
                    category: 'income',
                    type: 'income',
                    amount: 1200
                },
                {
                    id: 6,
                    date: '2024-01-20',
                    description: 'Electric Bill',
                    category: 'bills',
                    type: 'expense',
                    amount: -120
                },
                {
                    id: 7,
                    date: '2024-01-21',
                    description: 'Shopping Mall',
                    category: 'shopping',
                    type: 'expense',
                    amount: -200
                },
                {
                    id: 8,
                    date: '2024-01-22',
                    description: 'Movie Tickets',
                    category: 'entertainment',
                    type: 'expense',
                    amount: -45
                }
            ];
            this.state.transactions = mockTransactions;
            this.saveToStorage();
        }
    }

    // Local Storage
    saveToStorage() {
        localStorage.setItem('financeDashboard', JSON.stringify({
            transactions: this.state.transactions,
            currentTheme: this.state.currentTheme
        }));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('financeDashboard');
        if (saved) {
            const data = JSON.parse(saved);
            if (data.transactions) this.state.transactions = data.transactions;
            if (data.currentTheme) this.state.currentTheme = data.currentTheme;
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const section = btn.dataset.section;
                this.switchSection(section);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Role selector
        document.getElementById('roleSelect').addEventListener('change', (e) => {
            this.state.currentRole = e.target.value;
            this.updateUI();
        });

        // Filters
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.state.filters.category = e.target.value;
            this.filterTransactions();
        });

        document.getElementById('typeFilter').addEventListener('change', (e) => {
            this.state.filters.type = e.target.value;
            this.filterTransactions();
        });

        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.state.filters.search = e.target.value.toLowerCase();
            this.filterTransactions();
        });

        // Add transaction
        document.getElementById('addTransactionBtn').addEventListener('click', () => {
            this.showTransactionModal();
        });

        // Modal
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideTransactionModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.hideTransactionModal();
        });

        // Transaction form
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // Time range selector
        document.getElementById('timeRange').addEventListener('change', () => {
            this.updateCharts();
        });
    }

    // Section Management
    switchSection(section) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Update sections
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        this.state.currentSection = section;

        // Update insights when switching to insights section
        if (section === 'insights') {
            this.updateInsights();
        }
    }

    // Theme Management
    initializeTheme() {
        document.documentElement.setAttribute('data-theme', this.state.currentTheme);
        this.updateThemeIcon();
    }

    toggleTheme() {
        this.state.currentTheme = this.state.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.state.currentTheme);
        this.updateThemeIcon();
        this.saveToStorage();
    }

    updateThemeIcon() {
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = this.state.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    // UI Updates
    updateUI() {
        this.updateSummaryCards();
        this.updateTransactionsTable();
        this.updateRoleBasedUI();
    }

    updateSummaryCards() {
        const totalIncome = this.state.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalExpenses = Math.abs(this.state.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0));

        const totalBalance = totalIncome - totalExpenses;
        const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0;

        document.getElementById('totalBalance').textContent = this.formatCurrency(totalBalance);
        document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('savingsRate').textContent = `${savingsRate}%`;
    }

    updateRoleBasedUI() {
        const addTransactionBtn = document.getElementById('addTransactionBtn');
        const actionButtons = document.querySelectorAll('.btn-edit, .btn-delete');

        if (this.state.currentRole === 'admin') {
            addTransactionBtn.style.display = 'inline-flex';
            actionButtons.forEach(btn => btn.style.display = 'inline-flex');
        } else {
            addTransactionBtn.style.display = 'none';
            actionButtons.forEach(btn => btn.style.display = 'none');
        }
    }

    // Transactions Management
    showTransactionModal() {
        document.getElementById('transactionModal').classList.add('active');
        document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
    }

    hideTransactionModal() {
        document.getElementById('transactionModal').classList.remove('active');
        document.getElementById('transactionForm').reset();
    }

    addTransaction() {
        const description = document.getElementById('transactionDescription').value;
        const amount = parseFloat(document.getElementById('transactionAmount').value);
        const category = document.getElementById('transactionCategory').value;
        const type = document.getElementById('transactionType').value;
        const date = document.getElementById('transactionDate').value;

        const transaction = {
            id: Date.now(),
            date: date,
            description: description,
            category: category,
            type: type,
            amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount)
        };

        this.state.transactions.push(transaction);
        this.saveToStorage();
        this.updateUI();
        this.updateCharts();
        this.hideTransactionModal();
    }

    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.state.transactions = this.state.transactions.filter(t => t.id !== id);
            this.saveToStorage();
            this.updateUI();
            this.updateCharts();
        }
    }

    filterTransactions() {
        const tbody = document.getElementById('transactionsBody');
        const filtered = this.state.transactions.filter(transaction => {
            const matchesCategory = !this.state.filters.category || transaction.category === this.state.filters.category;
            const matchesType = !this.state.filters.type || transaction.type === this.state.filters.type;
            const matchesSearch = !this.state.filters.search || 
                transaction.description.toLowerCase().includes(this.state.filters.search) ||
                transaction.category.toLowerCase().includes(this.state.filters.search);

            return matchesCategory && matchesType && matchesSearch;
        });

        tbody.innerHTML = filtered.map(transaction => `
            <tr>
                <td>${new Date(transaction.date).toLocaleDateString()}</td>
                <td>${transaction.description}</td>
                <td>
                    <span class="category-badge ${transaction.category}">
                        ${this.formatCategory(transaction.category)}
                    </span>
                </td>
                <td>
                    <span class="type-badge ${transaction.type}">
                        ${transaction.type}
                    </span>
                </td>
                <td class="amount ${transaction.type}">
                    ${this.formatCurrency(transaction.amount)}
                </td>
                <td>
                    <button class="btn btn-secondary btn-edit" onclick="app.editTransaction(${transaction.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-delete" onclick="app.deleteTransaction(${transaction.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        this.updateRoleBasedUI();
    }

    updateTransactionsTable() {
        this.filterTransactions();
    }

    // Charts
    initializeCharts() {
        this.createBalanceChart();
        this.createCategoryChart();
    }

    createBalanceChart() {
        const ctx = document.getElementById('balanceChart').getContext('2d');
        
        // Generate sample data for the last 30 days
        const labels = [];
        const data = [];
        let currentBalance = 0;

        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            
            // Simulate balance changes
            currentBalance += (Math.random() - 0.5) * 200;
            data.push(currentBalance);
        }

        this.state.charts.balance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Balance',
                    data: data,
                    borderColor: '#4F46E5',
                    backgroundColor: 'rgba(79, 70, 229, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#4F46E5',
                    pointBorderColor: '#FFFFFF',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#6B7280'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(107, 114, 128, 0.1)'
                        },
                        ticks: {
                            color: '#6B7280',
                            callback: function(value) {
                                return '$' + value.toFixed(0);
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }

    createCategoryChart() {
        const ctx = document.getElementById('categoryChart').getContext('2d');
        
        // Calculate spending by category
        const categoryData = {};
        this.state.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                categoryData[t.category] = (categoryData[t.category] || 0) + Math.abs(t.amount);
            });

        const labels = Object.keys(categoryData).map(cat => this.formatCategory(cat));
        const data = Object.values(categoryData);
        const colors = [
            '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4'
        ];

        this.state.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            color: '#6B7280'
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    updateCharts() {
        if (this.state.charts.balance) {
            this.state.charts.balance.destroy();
        }
        if (this.state.charts.category) {
            this.state.charts.category.destroy();
        }
        this.initializeCharts();
    }

    // Insights
    updateInsights() {
        const expenses = this.state.transactions.filter(t => t.type === 'expense');
        
        // Highest spending category
        const categorySpending = {};
        expenses.forEach(t => {
            categorySpending[t.category] = (categorySpending[t.category] || 0) + Math.abs(t.amount);
        });
        
        const highestCategory = Object.entries(categorySpending)
            .sort(([,a], [,b]) => b - a)[0];

        if (highestCategory) {
            document.getElementById('highestCategory').textContent = 
                `${this.formatCategory(highestCategory[0])}: ${this.formatCurrency(highestCategory[1])}`;
        }

        // Monthly comparison
        const currentMonth = new Date().getMonth();
        const currentMonthExpenses = expenses
            .filter(t => new Date(t.date).getMonth() === currentMonth)
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);
        
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthExpenses = expenses
            .filter(t => new Date(t.date).getMonth() === lastMonth)
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const change = lastMonthExpenses > 0 
            ? ((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(1)
            : 0;

        document.getElementById('monthlyComparison').textContent = 
            change > 0 ? `+${change}% vs last month` : `${change}% vs last month`;

        // Smart suggestion
        const avgDailySpending = expenses.length > 0 
            ? expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0) / 30
            : 0;
        
        if (avgDailySpending > 100) {
            document.getElementById('smartSuggestion').textContent = 
                'Consider reducing daily spending to improve savings rate.';
        } else {
            document.getElementById('smartSuggestion').textContent = 
                'Great job maintaining low daily expenses!';
        }

        // Savings potential
        const savingsPotential = totalIncome * 0.2 - (totalIncome - totalExpenses);
        document.getElementById('savingsPotential').textContent = 
            savingsPotential > 0 
                ? `You could save ${this.formatCurrency(savingsPotential)} more per month`
                : 'You are saving above the recommended 20%';
    }

    // Utility Functions
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatCategory(category) {
        const categories = {
            food: 'Food & Dining',
            transport: 'Transportation',
            shopping: 'Shopping',
            entertainment: 'Entertainment',
            bills: 'Bills & Utilities',
            income: 'Income',
            other: 'Other'
        };
        return categories[category] || category;
    }
}

// Initialize the application
const app = new FinanceDashboard();