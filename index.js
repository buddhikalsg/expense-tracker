
// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const transactionForm = document.getElementById("transaction-form");

const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");

const transactionList = document.getElementById("transaction-list");

const overviewCards = document.querySelectorAll(".overview-cards .card");

const incomeDisplay = overviewCards[0].querySelector("p");
const expenseDisplay = overviewCards[1].querySelector("p");
const balanceDisplay = overviewCards[2].querySelector("p");

const incomeBar = document.querySelector(".income-bar");
const expenseBar = document.querySelector(".expense-bar");

const incomeChartDisplay = document.querySelector(
    ".chart-item:first-child p"
);

const expenseChartDisplay = document.querySelector(
    ".chart-item:last-child p"
);


// ======================================
// 2. APPLICATION DATA
// ======================================

let transactions = [];

let editTransactionId = null;


// ======================================
// 3. LOAD DATA FROM LOCAL STORAGE
// ======================================

function loadTransactions() {

    const savedTransactions = localStorage.getItem("transactions");

    if (savedTransactions) {

        try {
            const parsedTransactions = JSON.parse(savedTransactions);

            if (Array.isArray(parsedTransactions)) {
                transactions = parsedTransactions;
            }

        } catch (error) {
            console.error("Error loading transactions:", error);
            transactions = [];
        }

    }

}


// ======================================
// 4. SAVE DATA TO LOCAL STORAGE
// ======================================

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// ======================================
// 5. FORMAT CURRENCY
// ======================================

function formatCurrency(amount) {

    return "Rs. " + Number(amount).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// ======================================
// 6. UPDATE OVERVIEW
// ======================================

function updateOverview() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {

            totalIncome += Number(transaction.amount);

        } else if (transaction.type === "expense") {

            totalExpenses += Number(transaction.amount);

        }

    });

    const balance = totalIncome - totalExpenses;

        incomeDisplay.textContent = formatCurrency(totalIncome);
        expenseDisplay.textContent = formatCurrency(totalExpenses);

        balanceDisplay.textContent =
            (balance < 0 ? "- " : balance > 0 ? "+ " : "") +
            formatCurrency(Math.abs(balance));

        balanceDisplay.classList.remove("positive", "negative");

        if (balance < 0) {
            balanceDisplay.classList.add("negative");
        } else if (balance > 0) {
            balanceDisplay.classList.add("positive");
        }

        updateChart(totalIncome, totalExpenses);

        }


        const categoryGroup = document.getElementById("category-group");

typeInput.addEventListener("change", function() {

    if (typeInput.value === "income") {

        categoryGroup.style.display = "none";
        categoryInput.required = false;

    } else {

        categoryGroup.style.display = "block";
        categoryInput.required = true;

    }

});

// ======================================
// 7. UPDATE CHART
// ======================================

function updateChart(totalIncome, totalExpenses) {

    const highestAmount = Math.max(totalIncome, totalExpenses);

    let incomeWidth = 0;
    let expenseWidth = 0;

    if (highestAmount > 0) {

        incomeWidth = (totalIncome / highestAmount) * 100;

        expenseWidth = (totalExpenses / highestAmount) * 100;

    }

    incomeBar.style.width = incomeWidth + "%";

    expenseBar.style.width = expenseWidth + "%";

    incomeChartDisplay.textContent = formatCurrency(totalIncome);

    expenseChartDisplay.textContent = formatCurrency(totalExpenses);

}


// ======================================
// 8. DISPLAY TRANSACTIONS
// ======================================

function displayTransactions() {

    transactionList.innerHTML = "";

    transactions.forEach(function(transaction) {

        const listItem = document.createElement("li");

        listItem.className = "transaction-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");

        title.textContent = transaction.description;

        const info = document.createElement("p");

        info.textContent =
            transaction.type.charAt(0).toUpperCase() +
            transaction.type.slice(1) +
            " | " +
            transaction.category +
            " | " +
            transaction.date;

        details.appendChild(title);
        details.appendChild(info);

        const amount = document.createElement("span");

        amount.className = transaction.type;

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + " " + formatCurrency(transaction.amount);

        const actions = document.createElement("div");

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            editTransaction(transaction.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            deleteTransaction(transaction.id);

        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        listItem.appendChild(details);
        listItem.appendChild(amount);
        listItem.appendChild(actions);

        transactionList.appendChild(listItem);

    });

}


// ======================================
// 9. ADD / UPDATE TRANSACTION
// ======================================

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const date = dateInput.value;
    const type = typeInput.value;
    const description = descriptionInput.value.trim();
    const category = categoryInput.value;
    const amount = Number(amountInput.value);

    if (!date || !description || !Number.isFinite(amount) || amount <= 0) {

        alert("Please enter valid transaction details.");

        return;

    }

    if (editTransactionId !== null) {

        const transactionToEdit = transactions.find(function(transaction) {

            return transaction.id === editTransactionId;

        });

        if (transactionToEdit) {

            transactionToEdit.date = date;
            transactionToEdit.type = type;
            transactionToEdit.description = description;
            transactionToEdit.category = category;
            transactionToEdit.amount = amount;

        }

        editTransactionId = null;

        document.getElementById("add-btn").textContent =
            "+ Add Transaction";

    } else {

        const newTransaction = {

            id: Date.now(),

            date: date,

            type: type,

            description: description,

            category: category,

            amount: amount

        };

        transactions.unshift(newTransaction);

    }

    saveTransactions();

    updateApplication();

    transactionForm.reset();

    dateInput.value = getTodayDate();

});


// ======================================
// 10. DELETE TRANSACTION
// ======================================

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) {
        return;
    }

    transactions = transactions.filter(function(transaction) {

        return transaction.id !== id;

    });

    if (editTransactionId === id) {

        editTransactionId = null;

        transactionForm.reset();

        document.getElementById("add-btn").textContent =
            "+ Add Transaction";

    }

    saveTransactions();

    updateApplication();

}


// ======================================
// 11. EDIT TRANSACTION
// ======================================

function editTransaction(id) {

    const transaction = transactions.find(function(transaction) {

        return transaction.id === id;

    });

    if (!transaction) {
        return;
    }

    dateInput.value = transaction.date;

    typeInput.value = transaction.type;

    descriptionInput.value = transaction.description;

    categoryInput.value = transaction.category;

    amountInput.value = transaction.amount;

    editTransactionId = id;

    document.getElementById("add-btn").textContent =
        "Update Transaction";

    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ======================================
// 12. GET TODAY'S DATE
// ======================================

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ======================================
// 13. UPDATE APPLICATION
// ======================================

function updateApplication() {

    displayTransactions();

    updateOverview();

}


// ======================================
// 14. INITIALIZE APPLICATION
// ======================================

loadTransactions();

dateInput.value = getTodayDate();

updateApplication();
