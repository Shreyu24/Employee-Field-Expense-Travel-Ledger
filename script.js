let expenses = JSON.parse(localStorage.getItem('sadhna_field_expenses')) || [];
let currentStatusFilter = 'All';

const expenseForm = document.getElementById('expenseForm');
const editExpenseForm = document.getElementById('editExpenseForm');
const expenseTableBody = document.getElementById('expenseTableBody');
const editModal = document.getElementById('editModal');

document.addEventListener('DOMContentLoaded', () => {
  renderExpenses();
});

// Submit New Expense
expenseForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newExpense = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    empName: document.getElementById('empName').value.trim(),
    travelCity: document.getElementById('travelCity').value.trim(),
    category: document.getElementById('expenseCategory').value,
    amount: parseFloat(document.getElementById('expenseAmount').value),
    date: document.getElementById('expenseDate').value,
    billRef: document.getElementById('billRef').value.trim(),
    status: 'Pending'
  };

  expenses.unshift(newExpense);
  saveAndRender();
  expenseForm.reset();
});

// Direct One-Click Approve or Reject Status Change
function updateStatusDirect(id, newStatus) {
  const index = expenses.findIndex(e => e.id === id);
  if (index === -1) return;

  expenses[index].status = newStatus;
  saveAndRender();
}

// Set Filter Pill ('All', 'Pending', 'Approved', 'Rejected')
function setStatusFilter(status) {
  currentStatusFilter = status;

  const buttons = document.querySelectorAll('#statusFilterPills .filter-btn');
  buttons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.status === status);
  });

  renderExpenses();
}

// Load Sample Records for Mentor Demo
function loadSampleRecords() {
  const sampleData = [
    {
      id: 'samp-1',
      empName: 'Rahul Sharma',
      travelCity: 'Pune',
      category: 'Travel / Transport',
      amount: 1450,
      date: '2026-11-24',
      billRef: 'BUS-8841',
      status: 'Pending'
    },
    {
      id: 'samp-2',
      empName: 'Anjali Verma',
      travelCity: 'Akola',
      category: 'Hotel / Accommodation',
      amount: 1800,
      date: '2026-11-25',
      billRef: 'HTL-309',
      status: 'Pending'
    },
    {
      id: 'samp-3',
      empName: 'Vikram Patil',
      travelCity: 'Nagpur',
      category: 'Food / Meals',
      amount: 620,
      date: '2026-11-26',
      billRef: 'DIN-512',
      status: 'Approved'
    },
    {
      id: 'samp-4',
      empName: 'Sneha Kulkarni',
      travelCity: 'Mumbai',
      category: 'Client Meeting / Misc',
      amount: 950,
      date: '2026-11-26',
      billRef: 'MTG-108',
      status: 'Rejected'
    }
  ];

  expenses = sampleData;
  currentStatusFilter = 'All';
  setStatusFilter('All');
  saveAndRender();
}

// Render Table Data with Search & Status Filter
function renderExpenses() {
  expenseTableBody.innerHTML = '';

  const query = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();

  const filtered = expenses.filter(item => {
    const matchesStatus = currentStatusFilter === 'All' || item.status === currentStatusFilter;
    const matchesQuery =
      !query ||
      item.empName.toLowerCase().includes(query) ||
      item.travelCity.toLowerCase().includes(query) ||
      item.billRef.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  document.getElementById('recordCount').innerText =
    `${filtered.length} of ${expenses.length} ${expenses.length === 1 ? 'Record' : 'Records'}`;

  if (filtered.length === 0) {
    expenseTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; color:#64748b; padding:24px;">
          No matching records found. Submit a bill, change filter, or click <strong>Load Sample Data</strong>.
        </td>
      </tr>
    `;
    updateStats();
    return;
  }

  filtered.forEach(item => {
    const row = document.createElement('tr');

    let badgeClass = 'badge-pending';
    if (item.status === 'Approved') badgeClass = 'badge-approved';
    if (item.status === 'Rejected') badgeClass = 'badge-rejected';

    row.innerHTML = `
      <td>
        <strong>${escapeHtml(item.empName)}</strong><br>
        <small style="color:#64748b;">Ref: ${escapeHtml(item.billRef)}</small>
      </td>
      <td>${escapeHtml(item.travelCity)}</td>
      <td>${escapeHtml(item.category)}</td>
      <td><strong>₹${item.amount.toLocaleString('en-IN')}</strong></td>
      <td>${escapeHtml(item.date)}</td>
      <td><span class="badge ${badgeClass}">${escapeHtml(item.status)}</span></td>
      <td>
        <div class="action-group">
          <button type="button" class="btn-action btn-approve" onclick="updateStatusDirect('${item.id}', 'Approved')">Approve</button>
          <button type="button" class="btn-action btn-reject" onclick="updateStatusDirect('${item.id}', 'Rejected')">Reject</button>
          <button type="button" class="btn-action btn-edit" onclick="openEditModal('${item.id}')">Edit</button>
          <button type="button" class="btn-action btn-delete" onclick="deleteExpense('${item.id}')">Delete</button>
        </div>
      </td>
    `;
    expenseTableBody.appendChild(row);
  });

  updateStats();
}

// Open Edit Modal Popup with Existing Data
function openEditModal(id) {
  const item = expenses.find(e => e.id === id);
  if (!item) return;

  document.getElementById('editExpenseId').value = item.id;
  document.getElementById('editEmpName').value = item.empName;
  document.getElementById('editTravelCity').value = item.travelCity;
  document.getElementById('editExpenseCategory').value = item.category;
  document.getElementById('editExpenseAmount').value = item.amount;
  document.getElementById('editExpenseDate').value = item.date;
  document.getElementById('editExpenseStatus').value = item.status;

  editModal.style.display = 'flex';
}

// Close Modal
function closeEditModal() {
  editModal.style.display = 'none';
}

// Update On-The-Spot Changes from Modal
editExpenseForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const id = document.getElementById('editExpenseId').value;
  const index = expenses.findIndex(e => e.id === id);

  if (index !== -1) {
    expenses[index].empName = document.getElementById('editEmpName').value.trim();
    expenses[index].travelCity = document.getElementById('editTravelCity').value.trim();
    expenses[index].category = document.getElementById('editExpenseCategory').value;
    expenses[index].amount = parseFloat(document.getElementById('editExpenseAmount').value);
    expenses[index].date = document.getElementById('editExpenseDate').value;
    expenses[index].status = document.getElementById('editExpenseStatus').value;

    saveAndRender();
    closeEditModal();
  }
});

// Delete Record
function deleteExpense(id) {
  if (confirm('Kya aap is expense record ko delete karna chahte hain?')) {
    expenses = expenses.filter(e => e.id !== id);
    saveAndRender();
  }
}

// Update Summary Totals
function updateStats() {
  const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const pending = expenses.filter(e => e.status === 'Pending').reduce((acc, curr) => acc + curr.amount, 0);
  const approved = expenses.filter(e => e.status === 'Approved').reduce((acc, curr) => acc + curr.amount, 0);
  const rejected = expenses.filter(e => e.status === 'Rejected').reduce((acc, curr) => acc + curr.amount, 0);

  document.getElementById('totalAmount').innerText = `₹${total.toLocaleString('en-IN')}`;
  document.getElementById('pendingAmount').innerText = `₹${pending.toLocaleString('en-IN')}`;
  document.getElementById('approvedAmount').innerText = `₹${approved.toLocaleString('en-IN')}`;
  document.getElementById('rejectedAmount').innerText = `₹${rejected.toLocaleString('en-IN')}`;
}

// Export Records to CSV
function exportToCSV() {
  if (expenses.length === 0) {
    alert('Export karne ke liye koi record nahi hai.');
    return;
  }

  const headers = ['Employee Name', 'Bill Ref', 'City', 'Category', 'Amount (INR)', 'Date', 'Status'];
  const rows = expenses.map(e => [
    `"${String(e.empName).replace(/"/g, '""')}"`,
    `"${String(e.billRef).replace(/"/g, '""')}"`,
    `"${String(e.travelCity).replace(/"/g, '""')}"`,
    `"${String(e.category).replace(/"/g, '""')}"`,
    e.amount,
    `"${String(e.date).replace(/"/g, '""')}"`,
    `"${String(e.status).replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'sadhna-infotech-expenses.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// LocalStorage Helper
function saveAndRender() {
  localStorage.setItem('sadhna_field_expenses', JSON.stringify(expenses));
  renderExpenses();
}

// Utility to prevent basic HTML injection
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
  });
}