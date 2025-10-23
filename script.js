// Modern Expense Tracker JavaScript
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const balanceEl = document.getElementById('balance');
    const incomeEl = document.getElementById('income');
    const expenseEl = document.getElementById('expense');
    const transactionListEl = document.getElementById('transaction-list');
    const form = document.getElementById('transaction-form');
    const descriptionInput = document.getElementById('description');
    const amountInput = document.getElementById('amount');
    const typeInput = document.getElementById('type');
    const transactionCountEl = document.getElementById('transaction-count');

    // Initialize transactions from localStorage
    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

    // Initialize the app
    init();

    function init() {
        form.addEventListener('submit', addTransaction);
        renderTransactions();
        updateUI();
    }

    // Add new transaction
    function addTransaction(e) {
        e.preventDefault();
        
        const description = descriptionInput.value.trim();
        const amount = parseFloat(amountInput.value);
        const type = typeInput.value;
        
        // Validation
        if (description === '' || isNaN(amount) || amount <= 0) {
            showNotification('Please enter valid transaction details', 'error');
            return;
        }
        
        // Create transaction object
        const transaction = {
            id: generateId(),
            description,
            amount,
            type,
            date: new Date().toISOString()
        };
        
        // Add to transactions array
        transactions.push(transaction);
        saveTransactions();
        
        // Update UI
        renderTransactions();
        updateUI();
        
        // Reset form
        form.reset();
        showNotification('Transaction added successfully!', 'success');
    }

    // Generate unique ID
    function generateId() {
        return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
    }

    // Render transactions list
    function renderTransactions() {
        transactionListEl.innerHTML = '';
        
        if (transactions.length === 0) {
            transactionListEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No transactions yet. Add your first one!</p>
                </div>
            `;
            transactionCountEl.textContent = '0 transactions';
            return;
        }
        
        // Sort transactions by date (newest first)
        const sortedTransactions = [...transactions].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );
        
        sortedTransactions.forEach(transaction => {
            const transactionEl = document.createElement('div');
            transactionEl.classList.add('transaction', transaction.type);
            
            // Format date
            const date = new Date(transaction.date);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
            
            // Format amount
            const formattedAmount = `$${transaction.amount.toFixed(2)}`;
            
            transactionEl.innerHTML = `
                <div class="transaction-info">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-meta">
                        <span>${formattedDate}</span>
                        <span>${transaction.type === 'income' ? 'Income' : 'Expense'}</span>
                    </div>
                </div>
                <div class="transaction-amount">${formattedAmount}</div>
                <button class="delete-btn" data-id="${transaction.id}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            transactionListEl.appendChild(transactionEl);
        });
        
        // Update transaction count
        transactionCountEl.textContent = `${transactions.length} ${transactions.length === 1 ? 'transaction' : 'transactions'}`;
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', deleteTransaction);
        });
    }

    // Delete transaction
    function deleteTransaction(e) {
        const id = e.currentTarget.getAttribute('data-id');
        transactions = transactions.filter(transaction => transaction.id !== id);
        saveTransactions();
        renderTransactions();
        updateUI();
        showNotification('Transaction deleted!', 'success');
    }

    // Update UI with calculations
    function updateUI() {
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);
            
        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);
            
        const balance = income - expense;
        
        // Update DOM
        balanceEl.textContent = `$${balance.toFixed(2)}`;
        incomeEl.textContent = `$${income.toFixed(2)}`;
        expenseEl.textContent = `$${expense.toFixed(2)}`;
    }

    // Save to localStorage
    function saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }

    // Show notification
    function showNotification(message, type) {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
});