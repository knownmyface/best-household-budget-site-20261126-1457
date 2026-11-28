// Hearth main: router, state and controls. Hash routes only — no network.
// Routes: #/ dashboard, #/budget, #/transactions, #/bills, #/goals, #/reports.

import { loadState, saveState, resetState, monthLabel, shiftMonth, categoryName } from './data.js';
import { money, escapeHtml } from './format.js';
import {
  renderDashboard, renderBudget, renderTransactions, renderBills, renderGoals, renderReports,
} from './views.js';

let state = loadState();
let txQuery = '';
let txCat = '';
let txAcct = '';

const app = document.getElementById('app');
const monthLabelEl = document.getElementById('month-label');

function route() {
  const hash = window.location.hash || '#/';
  const name = hash.replace(/^#\//, '').split('/')[0] || 'dashboard';
  return ['dashboard', 'budget', 'transactions', 'bills', 'goals', 'reports'].includes(name) ? name : 'dashboard';
}

function render() {
  const name = route();
  monthLabelEl.textContent = monthLabel(state.month);
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === name);
  });
  if (name === 'dashboard') app.innerHTML = renderDashboard(state);
  else if (name === 'budget') app.innerHTML = renderBudget(state);
  else if (name === 'transactions') app.innerHTML = renderTransactions(state, txQuery, txCat, txAcct);
  else if (name === 'bills') app.innerHTML = renderBills(state);
  else if (name === 'goals') app.innerHTML = renderGoals(state);
  else if (name === 'reports') app.innerHTML = renderReports(state);
  document.getElementById('data-note').textContent =
    `${state.transactions.length} transactions · saved in this browser`;
  window.scrollTo(0, 0);
}

// --- controls, wired once on #app (event delegation survives re-renders) ---

app.addEventListener('change', (event) => {
  const target = event.target;
  // Budgeted amount edited in the budget table.
  if (target.matches('[data-budget-for]')) {
    const id = target.dataset.budgetFor;
    const value = Math.max(0, Math.round(Number(target.value) || 0));
    state.budgets[id] = value;
    saveState(state);
    render();
    return;
  }
  if (target.id === 'tx-cat') { txCat = target.value; render(); }
  if (target.id === 'tx-acct') { txAcct = target.value; render(); }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    txQuery = event.target.value;
    // Re-render, but keep focus in the search box.
    const pos = event.target.selectionStart;
    render();
    const box = document.getElementById('tx-search');
    if (box) { box.focus(); box.setSelectionRange(pos, pos); }
  }
});

app.addEventListener('submit', (event) => {
  if (event.target.id !== 'add-tx-form') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const amount = Number(form.get('amount'));
  const payee = String(form.get('payee') || '').trim();
  const date = String(form.get('date') || state.month + '-26');
  if (!payee || !(amount > 0)) return;
  state.transactions.push({
    id: `t${Date.now()}`,
    date,
    payee,
    category: String(form.get('category')),
    account: String(form.get('account')),
    amount: Math.round(amount * 100) / 100,
    note: String(form.get('note') || '').trim(),
  });
  saveState(state);
  render();
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === id);
    if (tx && window.confirm(`Delete "${tx.payee}" — ${money(tx.amount)}?`)) {
      state.transactions = state.transactions.filter((t) => t.id !== id);
      saveState(state);
      render();
    }
  }

  if (action === 'edit-tx') {
    const tx = state.transactions.find((t) => t.id === id);
    if (!tx) return;
    const next = window.prompt(`Edit amount for "${tx.payee}" (${categoryName(tx.category)}):`, String(tx.amount));
    if (next === null) return;
    const value = Number(next);
    if (value > 0) {
      tx.amount = Math.round(value * 100) / 100;
      saveState(state);
      render();
    } else {
      window.alert('That is not a valid amount — nothing changed.');
    }
  }

  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (!bill) return;
    bill.paid = !bill.paid;
    saveState(state);
    render();
  }

  if (action === 'add-goal') {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    const amount = Number(button.dataset.amount) || 0;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    saveState(state);
    render();
  }
});

document.getElementById('prev-month').addEventListener('click', () => {
  state.month = shiftMonth(state.month, -1);
  saveState(state);
  render();
});
document.getElementById('next-month').addEventListener('click', () => {
  state.month = shiftMonth(state.month, 1);
  saveState(state);
  render();
});
document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Reset Hearth to the original demo household? Your edits will be lost.')) {
    state = resetState();
    txQuery = ''; txCat = ''; txAcct = '';
    render();
  }
});

window.addEventListener('hashchange', render);
render();
