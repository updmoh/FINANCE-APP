const transactionForm =
  document.getElementById("transactionForm");

const transactionIdInput =
  document.getElementById("transactionId");

const descriptionInput =
  document.getElementById("description");

const amountInput =
  document.getElementById("amount");

const typeInput =
  document.getElementById("type");

const categoryInput =
  document.getElementById("category");

const dateInput =
  document.getElementById("date");

const transactionModal =
  document.getElementById("transactionModal");

const modalTitle =
  document.getElementById("modalTitle");

const addTransactionBtn =
  document.getElementById("addTransactionBtn");

const closeModalBtn =
  document.getElementById("closeModalBtn");

const cancelBtn =
  document.getElementById("cancelBtn");

const searchInput =
  document.getElementById("searchInput");

const typeFilter =
  document.getElementById("typeFilter");

const categoryFilter =
  document.getElementById("categoryFilter");

const transactionList =
  document.getElementById("transactionList");

const transactionCount =
  document.getElementById("transactionCount");

const balanceElement =
  document.getElementById("balance");

const incomeElement =
  document.getElementById("income");

const expensesElement =
  document.getElementById("expenses");

const budgetUsedElement =
  document.getElementById("budgetUsed");

const budgetAmountElement =
  document.getElementById("budgetAmount");

const budgetSpentElement =
  document.getElementById("budgetSpent");

const budgetRemainingElement =
  document.getElementById("budgetRemaining");

const budgetProgress =
  document.getElementById("budgetProgress");

const setBudgetBtn =
  document.getElementById("setBudgetBtn");

const budgetModal =
  document.getElementById("budgetModal");

const closeBudgetModal =
  document.getElementById("closeBudgetModal");

const cancelBudgetBtn =
  document.getElementById("cancelBudgetBtn");

const budgetForm =
  document.getElementById("budgetForm");

const budgetInput =
  document.getElementById("budgetInput");


let transactions =
  loadTransactions();

let monthlyBudget =
  Number(
    localStorage.getItem(
      "moneyFlowBudget"
    )
  ) || 1000;


/* =========================
   STORAGE
========================= */

function loadTransactions() {

  try {

    return JSON.parse(
      localStorage.getItem(
        "moneyFlowTransactions"
      )
    ) || [];

  } catch (error) {

    console.error(
      "Could not load transactions:",
      error
    );

    return [];
  }
}


function saveTransactions() {

  localStorage.setItem(
    "moneyFlowTransactions",
    JSON.stringify(transactions)
  );
}


function saveBudget() {

  localStorage.setItem(
    "moneyFlowBudget",
    monthlyBudget
  );
}


/* =========================
   HELPERS
========================= */

function formatCurrency(value) {

  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "USD"
    }
  ).format(value);
}


function formatDate(date) {

  if (!date) return "";

  const parsed =
    new Date(`${date}T00:00:00`);

  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric"
    }
  ).format(parsed);
}


function escapeHTML(value) {

  const div =
    document.createElement("div");

  div.textContent = value;

  return div.innerHTML;
}


/* =========================
   TRANSACTION MODAL
========================= */

function openAddModal() {

  transactionForm.reset();

  transactionIdInput.value = "";

  modalTitle.textContent =
    "Add Transaction";

  typeInput.value =
    "expense";

  categoryInput.value =
    "Food";

  dateInput.value =
    new Date()
      .toISOString()
      .split("T")[0];

  transactionModal.classList.remove(
    "hidden"
  );

  descriptionInput.focus();
}


function openEditModal(id) {

  const transaction =
    transactions.find(
      item => item.id === id
    );

  if (!transaction) return;

  transactionIdInput.value =
    transaction.id;

  descriptionInput.value =
    transaction.description;

  amountInput.value =
    transaction.amount;

  typeInput.value =
    transaction.type;

  categoryInput.value =
    transaction.category;

  dateInput.value =
    transaction.date;

  modalTitle.textContent =
    "Edit Transaction";

  transactionModal.classList.remove(
    "hidden"
  );
}


function closeTransactionModal() {

  transactionModal.classList.add(
    "hidden"
  );

  transactionForm.reset();

  transactionIdInput.value = "";
}


addTransactionBtn.addEventListener(
  "click",
  openAddModal
);

closeModalBtn.addEventListener(
  "click",
  closeTransactionModal
);

cancelBtn.addEventListener(
  "click",
  closeTransactionModal
);

transactionModal
  .querySelector(".modal-overlay")
  .addEventListener(
    "click",
    closeTransactionModal
);


/* =========================
   ADD / EDIT
========================= */

transactionForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const description =
      descriptionInput.value.trim();

    const amount =
      Number(amountInput.value);

    const type =
      typeInput.value;

    const category =
      categoryInput.value;

    const date =
      dateInput.value;

    if (
      !description ||
      amount <= 0 ||
      !date
    ) {

      alert(
        "Please enter valid transaction details."
      );

      return;
    }

    const id =
      transactionIdInput.value;


    if (id) {

      const index =
        transactions.findIndex(
          transaction =>
            transaction.id === id
        );

      if (index !== -1) {

        transactions[index] = {
          ...transactions[index],

          description,
          amount,
          type,
          category,
          date
        };
      }

    } else {

      transactions.unshift({

        id:
          crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(),

        description,

        amount,

        type,

        category,

        date,

        createdAt:
          Date.now()
      });
    }

    saveTransactions();

    closeTransactionModal();

    render();
  }
);


/* =========================
   DELETE
========================= */

function deleteTransaction(id) {

  const transaction =
    transactions.find(
      item => item.id === id
    );

  if (!transaction) return;

  const confirmed =
    confirm(
      `Delete "${transaction.description}"?`
    );

  if (!confirmed) return;

  transactions =
    transactions.filter(
      item => item.id !== id
    );

  saveTransactions();

  render();
}


/* =========================
   FILTER
========================= */

searchInput.addEventListener(
  "input",
  render
);

typeFilter.addEventListener(
  "change",
  render
);

categoryFilter.addEventListener(
  "change",
  render
);


function getFilteredTransactions() {

  const search =
    searchInput.value
      .trim()
      .toLowerCase();

  const type =
    typeFilter.value;

  const category =
    categoryFilter.value;

  return transactions.filter(
    transaction => {

      const matchesSearch =
        transaction.description
          .toLowerCase()
          .includes(search);

      const matchesType =
        type === "all" ||
        transaction.type === type;

      const matchesCategory =
        category === "all" ||
        transaction.category === category;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory
      );
    }
  );
}


/* =========================
   SUMMARY
========================= */

function calculateSummary() {

  let income = 0;

  let expenses = 0;

  transactions.forEach(
    transaction => {

      if (transaction.type === "income") {
        income += transaction.amount;
      }

      if (transaction.type === "expense") {
        expenses += transaction.amount;
      }

    }
  );

  const balance =
    income - expenses;

  balanceElement.textContent =
    formatCurrency(balance);

  incomeElement.textContent =
    formatCurrency(income);

  expensesElement.textContent =
    formatCurrency(expenses);


  const used =
    monthlyBudget > 0
      ? Math.min(
          Math.round(
            (expenses / monthlyBudget) * 100
          ),
          100
        )
      : 0;

  budgetUsedElement.textContent =
    `${used}%`;

  budgetAmountElement.textContent =
    formatCurrency(monthlyBudget);

  budgetSpentElement.textContent =
    formatCurrency(expenses);

  const remaining =
    monthlyBudget - expenses;

  budgetRemainingElement.textContent =
    formatCurrency(
      Math.max(remaining, 0)
    );

  budgetProgress.style.width =
    `${used}%`;
}


/* =========================
   RENDER TRANSACTIONS
========================= */

function renderTransactions() {

  const filtered =
    getFilteredTransactions();

  transactionCount.textContent =
    `${filtered.length} ${
      filtered.length === 1
        ? "transaction"
        : "transactions"
    }`;


  if (filtered.length === 0) {

    transactionList.innerHTML = `
      <div class="empty-state">

        <h3>
          No transactions found
        </h3>

        <p>
          Add a transaction or change your filters.
        </p>

      </div>
    `;

    return;
  }


  transactionList.innerHTML =
    filtered.map(
      transaction => {

        const isIncome =
          transaction.type === "income";

        return `
          <article class="transaction-item">

            <div class="transaction-icon ${
              isIncome
                ? "income"
                : "expense"
            }">

              ${
                isIncome
                  ? "↗"
                  : "↘"
              }

            </div>

            <div class="transaction-info">

              <h3>
                ${escapeHTML(
                  transaction.description
                )}
              </h3>

              <p>
                ${formatDate(
                  transaction.date
                )}
              </p>

            </div>

            <span class="transaction-category">
              ${escapeHTML(
                transaction.category
              )}
            </span>

            <div class="transaction-amount ${
              isIncome
                ? "income"
                : "expense"
            }">

              ${
                isIncome
                  ? "+"
                  : "-"
              }${formatCurrency(
                transaction.amount
              )}

            </div>

            <div class="transaction-actions">

              <button
                class="action-btn"
                onclick="openEditModal('${transaction.id}')"
                title="Edit"
              >
                ✎
              </button>

              <button
                class="action-btn delete"
                onclick="deleteTransaction('${transaction.id}')"
                title="Delete"
              >
                🗑
              </button>

            </div>

          </article>
        `;
      }
    ).join("");
}


/* =========================
   BUDGET
========================= */

function openBudgetModal() {

  budgetInput.value =
    monthlyBudget;

  budgetModal.classList.remove(
    "hidden"
  );

  budgetInput.focus();
}


function closeBudgetModalWindow() {

  budgetModal.classList.add(
    "hidden"
  );

  budgetForm.reset();
}


setBudgetBtn.addEventListener(
  "click",
  openBudgetModal
);

closeBudgetModal.addEventListener(
  "click",
  closeBudgetModalWindow
);

cancelBudgetBtn.addEventListener(
  "click",
  closeBudgetModalWindow
);

budgetModal
  .querySelector(".modal-overlay")
  .addEventListener(
    "click",
    closeBudgetModalWindow
);


budgetForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const value =
      Number(budgetInput.value);

    if (value < 0) {

      alert(
        "Budget cannot be negative."
      );

      return;
    }

    monthlyBudget = value;

    saveBudget();

    closeBudgetModalWindow();

    render();
  }
);


/* =========================
   ESC
========================= */

document.addEventListener(
  "keydown",
  event => {

    if (event.key !== "Escape") {
      return;
    }

    closeTransactionModal();

    closeBudgetModalWindow();
  }
);


/* =========================
   RENDER
========================= */

function render() {

  calculateSummary();

  renderTransactions();
}


/* =========================
   START
========================= */

render();