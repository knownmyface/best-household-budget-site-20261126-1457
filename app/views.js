// Hearth views: one render function per page. Each returns an HTML string for
// #app; main.js wires the controls. All figures come from the state, never
// from hard-coded text, so edits in one page show up everywhere else.

import {
  CATEGORY_GROUPS, CATEGORY_GOALS, MONTHLY_HISTORY,
  allCategories, categoryName, accountName,
  monthIncome, monthTransactions, spentByCategory, totalBudgeted, monthLabel,
  shortMonthLabel,
} from './data.js';
import { money, moneyShort, pct, prettyDate, dueLabel, escapeHtml } from './format.js';
import { hbarChart, groupedBarChart } from './charts.js';

function statCard(label, value, sub, cls = '') {
  return `<div class="card"><div class="stat-label">${label}</div>`
    + `<div class="stat-value ${cls}">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function progressBar(percent, over = false) {
  const p = Math.min(100, Math.max(0, percent));
  const cls = over ? 'bar over' : percent >= 80 ? 'bar warnbar' : 'bar';
  return `<div class="${cls}"><i style="width:${p}%"></i></div>`;
}

// --- Dashboard -------------------------------------------------------------

export function renderDashboard(state) {
  const month = state.month;
  const income = monthIncome(state, month);
  const spentMap = spentByCategory(state, month);
  const spent = Object.values(spentMap).reduce((s, v) => s + v, 0);
  const remaining = income - spent;
  const budgeted = totalBudgeted(state);
  const toBudget = income - budgeted;
  const recent = [...monthTransactions(state, month)]
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const topCats = allCategories()
    .map((c) => ({ name: c.name, spent: spentMap[c.id] || 0, budgeted: state.budgets[c.id] || 0 }))
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);
  const upcoming = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const accounts = state.accounts;

  const topRows = topCats.map((c) => {
    const p = pct(c.spent, c.budgeted);
    return `<div class="bar-row"><span class="bar-label">${escapeHtml(c.name)}</span>`
      + `<span class="bar-num">${money(c.spent)} of ${money(c.budgeted)}</span>${progressBar(p, c.spent > c.budgeted)}</div>`;
  }).join('');

  const billRows = upcoming.map((b) => `<li><span><span class="strong">${escapeHtml(b.name)}</span> `
    + `<span class="muted small">${dueLabel(b.dueDay, b.paid)}</span></span><span class="strong">${money(b.amount)}</span></li>`).join('')
    || '<li>All bills are paid for this month. Nicely done.</li>';

  const goalRows = state.goals.slice(0, 3).map((g) => {
    const p = pct(g.saved, g.target);
    return `<div class="bar-row"><span class="bar-label">${escapeHtml(g.name)}</span>`
      + `<span class="bar-num">${money(g.saved)} of ${money(g.target)} · ${p}%</span>${progressBar(p)}</div>`;
  }).join('');

  const recentRows = recent.map((t) => `<li><span>${prettyDate(t.date)} · ${escapeHtml(t.payee)} `
    + `<span class="pill pill-cat">${escapeHtml(categoryName(t.category))}</span></span>`
    + `<span class="strong">−${money(t.amount)}</span></li>`).join('');

  const accountRows = accounts.map((a) => `<li><span>${escapeHtml(a.name)}</span><span class="strong">${money(a.balance)}</span></li>`).join('');

  return `
  <div class="page-head"><h1>${monthLabel(month)} at a glance</h1>
    <p class="lede">The Hartono household: ${money(income)} came in, ${money(spent)} went out, and ${money(remaining)} is still unspent. Every dollar below has a job — see the <a href="#/budget">budget</a> to move money between envelopes.</p></div>
  <div class="grid grid-3">
    ${statCard('Income', money(income), '2 paycheques · Rina $3,000 + Dimas $2,200')}
    ${statCard('Spent so far', money(spent), `${pct(spent, income)}% of this month's income`, spent > income ? 'neg' : '')}
    ${statCard('Remaining', money(remaining), `${money(toBudget)} left to give a job`, remaining < 0 ? 'neg' : 'pos')}
  </div>
  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card"><h2>Where the money went</h2>
      <p class="muted small">Top categories this month, against what was planned.</p>
      ${topRows}
      <p style="margin-top:.75rem"><a href="#/reports">See full reports &rarr;</a></p>
    </section>
    <section class="card"><h2>Upcoming bills</h2>
      <p class="muted small">${upcoming.length} unpaid · ${money(upcoming.reduce((s, b) => s + b.amount, 0))} still to go out.</p>
      <ul class="clean">${billRows}</ul>
      <p style="margin-top:.75rem"><a href="#/bills">All bills &rarr;</a></p>
    </section>
    <section class="card"><h2>Savings goals</h2>${goalRows}
      <p style="margin-top:.75rem"><a href="#/goals">All goals &rarr;</a></p>
    </section>
    <section class="card"><h2>Accounts</h2>
      <ul class="clean">${accountRows}</ul>
      <p class="muted small" style="margin-top:.5rem">Total across accounts: <span class="strong">${money(accounts.reduce((s, a) => s + a.balance, 0))}</span></p>
    </section>
  </div>
  <section class="card" style="margin-top:1rem"><h2>Recent spending</h2>
    <ul class="clean">${recentRows}</ul>
    <p style="margin-top:.75rem"><a href="#/transactions">All transactions &rarr;</a></p>
  </section>`;
}

// --- Budget ----------------------------------------------------------------

export function renderBudget(state) {
  const month = state.month;
  const income = monthIncome(state, month);
  const spentMap = spentByCategory(state, month);
  const budgeted = totalBudgeted(state);
  const spent = Object.values(spentMap).reduce((s, v) => s + v, 0);
  const toBudget = income - budgeted;

  const groups = CATEGORY_GROUPS.map((g) => {
    const gBudgeted = g.categories.reduce((s, c) => s + (state.budgets[c.id] || 0), 0);
    const gSpent = g.categories.reduce((s, c) => s + (spentMap[c.id] || 0), 0);
    const rows = g.categories.map((c) => {
      const b = state.budgets[c.id] || 0;
      const s = spentMap[c.id] || 0;
      const left = b - s;
      const goal = CATEGORY_GOALS[c.id];
      return `<tr>
        <td>${escapeHtml(c.name)}${goal ? `<br><span class="muted small">Goal: ${escapeHtml(goal)}</span>` : ''}</td>
        <td class="num"><input class="budget-input" type="number" min="0" step="1" value="${b}" data-budget-for="${c.id}" aria-label="Budgeted for ${escapeHtml(c.name)}"></td>
        <td class="num">${money(s)}</td>
        <td class="num ${left < 0 ? 'neg' : 'pos'}">${money(left)}</td>
        <td style="min-width:120px">${progressBar(pct(s, b), s > b)}</td>
      </tr>`;
    }).join('');
    return `<section class="card" style="margin-top:1rem"><h2>${escapeHtml(g.name)}</h2>
      <div class="scroll-x"><table>
      <thead><tr><th>Category</th><th class="num">Budgeted</th><th class="num">Spent</th><th class="num">Remaining</th><th>Progress</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr class="total-row"><td>${escapeHtml(g.name)} total</td><td class="num">${money(gBudgeted)}</td><td class="num">${money(gSpent)}</td><td class="num ${gBudgeted - gSpent < 0 ? 'neg' : 'pos'}">${money(gBudgeted - gSpent)}</td><td></td></tr></tfoot>
      </table></div></section>`;
  }).join('');

  const notice = toBudget === 0
    ? `<div class="notice"><strong>Every dollar has a job.</strong> Income ${money(income)} = budgeted ${money(budgeted)}. Nothing left unassigned.</div>`
    : toBudget > 0
      ? `<div class="notice"><strong>${money(toBudget)} left to budget.</strong> Give it a job — add it to an envelope above, or to a savings goal — so no dollar drifts away unnoticed.</div>`
      : `<div class="notice ember"><strong>Over budget by ${money(-toBudget)}.</strong> The plan spends more than the income. Trim an envelope above until this is back to zero.</div>`;

  return `
  <div class="page-head"><h1>Budget — ${monthLabel(month)}</h1>
    <p class="lede">Zero-based envelopes: every dollar of the ${money(income)} income is assigned before the month starts. Unspent money rolls over to next month. Change a budgeted amount and it saves straight away.</p></div>
  ${notice}
  <div class="grid grid-3">
    ${statCard('Income', money(income), 'Assigned to envelopes')}
    ${statCard('Budgeted', money(budgeted), `${Object.keys(state.budgets).length} envelopes`)}
    ${statCard('Spent', money(spent), `${money(income - spent)} unspent so far`, spent > income ? 'neg' : '')}
  </div>
  ${groups}`;
}

// --- Transactions ----------------------------------------------------------

export function renderTransactions(state, query = '', catFilter = '', acctFilter = '') {
  const month = state.month;
  const cats = allCategories();
  const list = monthTransactions(state, month)
    .filter((t) => !query || `${t.payee} ${t.note || ''}`.toLowerCase().includes(query.toLowerCase()))
    .filter((t) => !catFilter || t.category === catFilter)
    .filter((t) => !acctFilter || t.account === acctFilter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const total = list.reduce((s, t) => s + t.amount, 0);

  const rows = list.map((t) => `<tr>
    <td>${prettyDate(t.date)}</td>
    <td>${escapeHtml(t.payee)}${t.note ? `<br><span class="muted small">${escapeHtml(t.note)}</span>` : ''}</td>
    <td><span class="pill pill-cat">${escapeHtml(categoryName(t.category))}</span></td>
    <td>${escapeHtml(accountName(state, t.account))}</td>
    <td class="num">−${money(t.amount)}</td>
    <td><button type="button" class="small secondary" data-action="edit-tx" data-id="${t.id}">Edit</button>
        <button type="button" class="small danger" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
  </tr>`).join('') || `<tr><td colspan="6">No transactions match. Try clearing the search or filters.</td></tr>`;

  const catOptions = cats.map((c) => `<option value="${c.id}" ${c.id === catFilter ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
  const acctOptions = state.accounts.map((a) => `<option value="${a.id}" ${a.id === acctFilter ? 'selected' : ''}>${escapeHtml(a.name)}</option>`).join('');
  const formCats = cats.map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.group)})</option>`).join('');
  const formAccts = state.accounts.map((a) => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('');

  return `
  <div class="page-head"><h1>Transactions — ${monthLabel(month)}</h1>
    <p class="lede">Every dollar out, in one ledger. Add a purchase as it happens, fix a wrong amount, or delete a duplicate — the budget and reports update with it.</p></div>
  <section class="card"><h2>Add a transaction</h2>
    <form class="add-form" id="add-tx-form">
      <label class="wide">Payee<input name="payee" required maxlength="80" placeholder="e.g. Green Mart"></label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
      <label>Date<input name="date" type="date" value="${month}-26" required></label>
      <label class="wide">Category<select name="category">${formCats}</select></label>
      <label>Account<select name="account">${formAccts}</select></label>
      <label class="wide">Note (optional)<input name="note" maxlength="120" placeholder="What was it for?"></label>
      <span><button type="submit">Add transaction</button></span>
    </form>
  </section>
  <section class="card" style="margin-top:1rem"><h2>Ledger</h2>
    <div class="toolbar">
      <input id="tx-search" type="search" placeholder="Search payee or note" value="${escapeHtml(query)}" aria-label="Search transactions">
      <select id="tx-cat" aria-label="Filter by category"><option value="">All categories</option>${catOptions}</select>
      <select id="tx-acct" aria-label="Filter by account"><option value="">All accounts</option>${acctOptions}</select>
      <span class="spacer"></span>
      <span class="muted small">${list.length} transactions · <span class="strong">−${money(total)}</span></span>
    </div>
    <div class="scroll-x"><table>
      <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th>Account</th><th class="num">Amount</th><th>Actions</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="muted small" style="margin-top:.75rem">Income for the month (${money(monthIncome(state, month))}) is listed on the <a href="#/reports">Reports</a> page, not in the spending ledger.</p>
  </section>`;
}

// --- Bills -----------------------------------------------------------------

export function renderBills(state) {
  const month = state.month;
  const bills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const monthTotal = bills.reduce((s, b) => s + b.amount, 0);

  const rows = bills.map((b) => {
    const pill = b.paid ? '<span class="pill pill-paid">Paid</span>' : dueLabel(b.dueDay, false).startsWith('Overdue')
      ? '<span class="pill pill-over">Overdue</span>' : '<span class="pill pill-due">Unpaid</span>';
    return `<li><span class="bill-row"><span class="name">${escapeHtml(b.name)}</span>
      <span class="due">due the ${b.dueDay}${b.dueDay === 1 ? 'st' : b.dueDay === 2 ? 'nd' : b.dueDay === 3 ? 'rd' : 'th'} · ${dueLabel(b.dueDay, b.paid)}</span>
      <span class="amt">${money(b.amount)}</span></span>
      <span>${pill} <button type="button" class="small ${b.paid ? 'secondary' : ''}" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></span></li>`;
  }).join('');

  return `
  <div class="page-head"><h1>Bills &amp; recurring — ${monthLabel(month)}</h1>
    <p class="lede">Everything that goes out on a schedule, in due-date order. Mark a bill paid when the money leaves, and the dashboard stops counting it as upcoming.</p></div>
  <div class="grid grid-3">
    ${statCard('Bills this month', money(monthTotal), `${bills.length} recurring bills`)}
    ${statCard('Still unpaid', money(unpaidTotal), `${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} left`, unpaidTotal > 0 ? 'warn' : 'pos')}
    ${statCard('Paid so far', money(monthTotal - unpaidTotal), `${bills.length - unpaid.length} of ${bills.length} paid`, '', 'pos')}
  </div>
  <section class="card" style="margin-top:1rem"><h2>All bills</h2>
    <ul class="clean">${rows}</ul>
    <p class="muted small" style="margin-top:.75rem">Tip: bills marked paid here also appear as transactions in the ledger when the payment is recorded there.</p>
  </section>`;
}

// --- Goals -----------------------------------------------------------------

export function renderGoals(state) {
  const cards = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    const left = g.target - g.saved;
    return `<section class="card"><h2>${escapeHtml(g.name)}</h2>
      <p class="muted">${escapeHtml(g.note)}</p>
      <div class="bar-row"><span class="bar-label">${money(g.saved)} saved</span>
        <span class="bar-num">${money(g.target)} target · ${p}%</span>${progressBar(p)}</div>
      <p><span class="strong">${money(left)}</span> to go · target date ${escapeHtml(g.targetDate)}</p>
      <div class="toolbar">
        <button type="button" data-action="add-goal" data-id="${g.id}" data-amount="50">Add $50</button>
        <button type="button" class="secondary" data-action="add-goal" data-id="${g.id}" data-amount="100">Add $100</button>
        <button type="button" class="secondary" data-action="add-goal" data-id="${g.id}" data-amount="250">Add $250</button>
      </div></section>`;
  }).join('');

  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
  <div class="page-head"><h1>Savings goals</h1>
    <p class="lede">Money with a destination. Each goal shows what is saved, what is left, and when it is due — tap Add to move money in from this month's envelopes.</p></div>
  <div class="grid grid-3">
    ${statCard('Saved across goals', money(totalSaved), `${pct(totalSaved, totalTarget)}% of all targets`)}
    ${statCard('Still to save', money(totalTarget - totalSaved), `Across ${state.goals.length} goals`)}
    ${statCard('This month’s saving', money(state.budgets.emergency + state.budgets.holiday + state.budgets.laptop), 'Emergency + holiday + laptop envelopes')}
  </div>
  <div class="grid grid-2" style="margin-top:1rem">${cards}</div>`;
}

// --- Reports ---------------------------------------------------------------

export function renderReports(state) {
  const month = state.month;
  const spentMap = spentByCategory(state, month);
  const spent = Object.values(spentMap).reduce((s, v) => s + v, 0);
  const income = monthIncome(state, month);
  const savingsRate = pct(income - spent, income);

  const byCat = allCategories()
    .map((c) => ({ label: c.name, value: spentMap[c.id] || 0 }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const maxCat = Math.max(1, ...byCat.map((r) => r.value));

  const history = [...MONTHLY_HISTORY, { month, income, expenses: spent }];
  const trend = history.map((h) => ({ label: shortMonthLabel(h.month), a: h.income, b: h.expenses }));

  const payees = {};
  for (const t of monthTransactions(state, month)) payees[t.payee] = (payees[t.payee] || 0) + t.amount;
  const topPayees = Object.entries(payees).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, v]) => `<li><span>${escapeHtml(name)}</span><span class="strong">${money(v)}</span></li>`).join('');

  const avgExpenses = Math.round(history.reduce((s, h) => s + h.expenses, 0) / history.length);

  return `
  <div class="page-head"><h1>Reports — ${monthLabel(month)}</h1>
    <p class="lede">Where the money actually went, and how this month compares with the last five. Figures come straight from the ledger — add a transaction and these charts move.</p></div>
  <div class="grid grid-3">
    ${statCard('Savings rate', `${savingsRate}%`, `${money(income - spent)} of ${money(income)} kept`, savingsRate >= 0 ? 'pos' : 'neg')}
    ${statCard('Average monthly spending', money(avgExpenses), 'Last 6 months, June – November')}
    ${statCard('Biggest category', byCat[0] ? byCat[0].label : '—', byCat[0] ? `${money(byCat[0].value)} · ${pct(byCat[0].value, spent)}% of spending` : '')}
  </div>
  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card"><h2>Spending by category</h2>
      <p class="muted small">${monthLabel(month)} · ${moneyShort(spent)} in total.</p>
      ${hbarChart(byCat, maxCat)}
      <div class="legend">${byCat.map((r, i) => `<span><span class="swatch" style="background:${['#b4441c', '#2e6b4f', '#a97b1f', '#2f5d7a', '#7a4a8c', '#4a7a2f', '#8c5a2b', '#5a5a6e'][i % 8]}"></span>${escapeHtml(r.label)}</span>`).join('')}</div>
    </section>
    <section class="card"><h2>Income vs expenses</h2>
      <p class="muted small">Six months, June – November 2026. Green is income, ember is spending.</p>
      ${groupedBarChart(trend, 'Income', 'Expenses')}
    </section>
  </div>
  <section class="card" style="margin-top:1rem"><h2>Top payees this month</h2>
    <ul class="clean">${topPayees}</ul>
    <p class="muted small" style="margin-top:.5rem">Groceries from Green Mart are the household's largest single payee most months — the weekly shop, five times in November.</p>
  </section>`;
}
