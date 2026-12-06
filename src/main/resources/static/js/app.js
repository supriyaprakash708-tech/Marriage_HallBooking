const API = '/api/bookings';
const $ = id => document.getElementById(id);
let bookings = [];
let deleteId = null;
const bookingModal = new bootstrap.Modal($('bookingModal'));
const deleteModal = new bootstrap.Modal($('deleteModal'));

function showAlert(message, type='danger', target='pageAlert') {
  $(target).innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
async function api(url, options={}) {
  const response = await fetch(url, options);
  if (response.status === 204) return null;
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) {
    const message = data?.message || data?.error || (typeof data === 'string' ? data : `Request failed (${response.status})`);
    throw new Error(message);
  }
  return data;
}
function keepAlphabetsOnly(value) {
  return value.replace(/[^A-Za-z ]/g, '');
}
function populateHallOptions(selectedHall = '') {
  const select = $('hallName');
  const hallNames = [...new Set(bookings.map(b => String(b.hallName || '').trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  select.innerHTML = '<option value="">Select a marriage hall</option>';
  hallNames.forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
  const addOption = document.createElement('option');
  addOption.value = 'ADD_NEW';
  addOption.textContent = '+ Add new hall';
  select.appendChild(addOption);
  if (selectedHall) {
    // Keep an existing hall selectable while editing, even if it is not in the current list.
    if (![...select.options].some(option => option.value === selectedHall)) {
      const option = document.createElement('option');
      option.value = selectedHall;
      option.textContent = selectedHall;
      select.insertBefore(option, addOption);
    }
    select.value = selectedHall;
  }
  $('newHallGroup').classList.toggle('d-none', select.value !== 'ADD_NEW');
  $('newHallName').required = select.value === 'ADD_NEW';
}
function money(value) {
  return '₹' + Number(value || 0).toLocaleString('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2});
}
function badge(status) {
  const s = String(status || 'PENDING').toUpperCase();
  return `<span class="status status-${s.toLowerCase()}">${escapeHtml(s)}</span>`;
}
function render() {
  const q = $('searchBox').value.trim().toLowerCase();
  const shown = bookings.filter(b => `${b.customerName} ${b.hallName} ${b.bookingStatus}`.toLowerCase().includes(q));
  $('bookingRows').innerHTML = shown.map(b => `
    <tr>
      <td class="fw-semibold">${escapeHtml(b.bookingId)}</td>
      <td>${escapeHtml(b.customerName)}</td><td>${escapeHtml(b.hallName)}</td>
      <td>${escapeHtml(b.eventDate)}</td><td class="text-end">${escapeHtml(b.hallCapacity)}</td>
      <td class="text-end">${money(b.rentAmount)}</td><td>${badge(b.bookingStatus)}</td>
      <td><button class="btn btn-sm btn-outline-primary action-btn" data-action="edit" data-id="${escapeHtml(b.bookingId)}">Edit</button><button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${escapeHtml(b.bookingId)}">Delete</button></td>
    </tr>`).join('');
  $('emptyMessage').classList.toggle('d-none', shown.length !== 0);
  $('bookingRows').classList.toggle('d-none', shown.length === 0);
  $('totalCount').textContent = bookings.length;
  $('pendingCount').textContent = bookings.filter(b => String(b.bookingStatus).toUpperCase()==='PENDING').length;
  $('confirmedCount').textContent = bookings.filter(b => String(b.bookingStatus).toUpperCase()==='CONFIRMED').length;
  $('cancelledCount').textContent = bookings.filter(b => String(b.bookingStatus).toUpperCase()==='CANCELLED').length;
  $('totalRent').textContent = money(bookings.filter(b => String(b.bookingStatus).toUpperCase()==='CONFIRMED').reduce((s,b)=>s+Number(b.rentAmount||0),0));
}
async function loadBookings() {
  try {
    bookings = await api(API) || [];
    render();
  } catch (e) {
    $('bookingRows').innerHTML = '<tr><td colspan="8" class="text-center text-danger py-4">Could not load bookings.</td></tr>';
    showAlert(e.message);
  }
}
function openForm(b=null) {
  $('bookingForm').reset();
  $('formAlert').innerHTML = '';
  $('bookingId').value = b ? b.bookingId : '';
  $('modalHeading').textContent = b ? `Edit booking #${b.bookingId}` : 'Create booking';
  $('eventDate').min = new Date(Date.now() - new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  if (b) {
    $('customerName').value = b.customerName || '';
    populateHallOptions(b.hallName || '');
    $('eventDate').value = b.eventDate || '';
    $('hallCapacity').value = b.hallCapacity ?? '';
    $('rentAmount').value = b.rentAmount ?? '';
    $('bookingStatus').value = b.bookingStatus || 'PENDING';
  } else {
    populateHallOptions();
    $('rentAmount').value = 500;
    $('newHallName').value = '';
  }
  bookingModal.show();
}
$('addBookingBtn').addEventListener('click', () => openForm());
$('refreshBtn').addEventListener('click', loadBookings);
$('searchBox').addEventListener('input', render);
$('customerName').addEventListener('input', e => {
  e.target.value = keepAlphabetsOnly(e.target.value);
});
$('newHallName').addEventListener('input', e => {
  e.target.value = keepAlphabetsOnly(e.target.value);
});
$('hallName').addEventListener('change', () => {
  const isNewHall = $('hallName').value === 'ADD_NEW';
  $('newHallGroup').classList.toggle('d-none', !isNewHall);
  $('newHallName').required = isNewHall;
  if (!isNewHall) $('newHallName').value = '';
});

$('bookingForm').addEventListener('submit', async e => {
  e.preventDefault();
  const date = $('eventDate').value;
  const today = new Date(); today.setHours(0,0,0,0);
  const selected = new Date(date + 'T00:00:00');
  if (!date || selected <= today) { showAlert('Event date must be after today.', 'warning', 'formAlert'); return; }
  if (Number($('hallCapacity').value) < 50) { showAlert('Hall capacity must be at least 50.', 'warning', 'formAlert'); return; }
  const rent = Number($('rentAmount').value);
  if (rent < 500 || (rent - 500) % 50 !== 0) { showAlert('Rent must start at ₹500 and increase in steps of ₹50.', 'warning', 'formAlert'); return; }

  const id = $('bookingId').value;
  const selectedHall = $('hallName').value;
  const customerName = $('customerName').value.trim();
  const hallName = selectedHall === 'ADD_NEW' ? $('newHallName').value.trim() : selectedHall;
  if (!/^[A-Za-z ]+$/.test(customerName)) { showAlert('Customer name must contain alphabets and spaces only.', 'warning', 'formAlert'); return; }
  if (!/^[A-Za-z ]+$/.test(hallName)) { showAlert('Hall name must contain alphabets and spaces only.', 'warning', 'formAlert'); return; }
  const payload = {
    customerName,
    hallName,
    eventDate: date,
    hallCapacity: Number($('hallCapacity').value),
    rentAmount: Number($('rentAmount').value),
    bookingStatus: $('bookingStatus').value
  };
  if (!payload.customerName || !payload.hallName) { showAlert('Enter customer name and hall name.', 'warning', 'formAlert'); return; }
  $('saveBtn').disabled = true;
  try {
    await api(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    bookingModal.hide();
    showAlert(id ? 'Booking updated successfully.' : 'Booking created successfully.', 'success');
    await loadBookings();
  } catch (err) { showAlert(err.message, 'danger', 'formAlert'); }
  finally { $('saveBtn').disabled = false; }
});

$('bookingRows').addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const b = bookings.find(x => String(x.bookingId) === btn.dataset.id);
  if (!b) return;
  if (btn.dataset.action === 'edit') openForm(b);
  else {
    deleteId = b.bookingId;
    $('deleteMessage').textContent = `Delete booking #${b.bookingId} for ${b.customerName} at ${b.hallName}?`;
    deleteModal.show();
  }
});
$('confirmDeleteBtn').addEventListener('click', async () => {
  if (deleteId == null) return;
  $('confirmDeleteBtn').disabled = true;
  try {
    await api(`${API}/${deleteId}`, {method:'DELETE'});
    deleteModal.hide();
    showAlert('Booking deleted successfully.', 'success');
    await loadBookings();
  } catch (err) { deleteModal.hide(); showAlert(err.message); }
  finally { deleteId = null; $('confirmDeleteBtn').disabled = false; }
});
loadBookings();


// Date-wise report and performance analytics
function reportQuery() {
  const start = $('reportStartDate').value;
  const end = $('reportEndDate').value;
  if (!start || !end) throw new Error('Please select both From date and To date.');
  if (end < start) throw new Error('To date must be on or after From date.');
  return `startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`;
}
function renderMonthlyChart(items) {
  const target = $('monthlyChart');
  if (!items || items.length === 0) {
    target.innerHTML = '<span class="text-secondary small">No monthly data for this period.</span>';
    return;
  }
  const max = Math.max(...items.map(x => Number(x.bookings)), 1);
  target.innerHTML = items.map(item => {
    const count = Number(item.bookings);
    const height = Math.max(5, Math.round((count / max) * 72));
    return `<div class="month-bar-wrap"><b>${count}</b><div class="month-bar" style="height:${height}px" title="${count} bookings"></div><small>${escapeHtml(item.month)}</small></div>`;
  }).join('');
}
function renderReportRows(rows) {
  $('reportRows').innerHTML = rows.map(b => `
    <tr><td>${escapeHtml(b.bookingId)}</td><td>${escapeHtml(b.customerName)}</td>
    <td>${escapeHtml(b.hallName)}</td><td>${escapeHtml(b.eventDate)}</td>
    <td>${escapeHtml(b.hallCapacity)}</td><td class="text-end">${money(b.rentAmount)}</td>
    <td>${badge(b.bookingStatus)}</td></tr>`).join('');
  $('reportEmpty').classList.toggle('d-none', rows.length !== 0);
}
async function generateReport() {
  $('generateReportBtn').disabled = true;
  $('downloadCsvBtn').disabled = true;
  $('reportAlert').innerHTML = '';
  try {
    const query = reportQuery();
    const [summary, rows] = await Promise.all([
      api(`${API}/reports/summary?${query}`),
      api(`${API}/search/date-range?${query}`)
    ]);
    $('periodTotal').textContent = summary.totalBookings;
    $('periodConfirmed').textContent = summary.confirmedBookings;
    $('periodPending').textContent = summary.pendingBookings;
    $('periodCancelled').textContent = summary.cancelledBookings;
    $('periodRevenue').textContent = money(summary.confirmedRevenue);
    $('mostBookedHall').textContent = summary.mostBookedHall || 'N/A';
    renderMonthlyChart(summary.monthlyBookings);
    renderReportRows(rows);
    $('reportResults').classList.remove('d-none');
    $('downloadCsvBtn').disabled = rows.length === 0;
  } catch (err) {
    showAlert(err.message, 'danger', 'reportAlert');
  } finally {
    $('generateReportBtn').disabled = false;
  }
}
$('generateReportBtn').addEventListener('click', generateReport);
$('downloadCsvBtn').addEventListener('click', async () => {
  try {
    const query = reportQuery();
    const response = await fetch(`${API}/reports/csv?${query}`);
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Download failed (${response.status})`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `marriage-hall-bookings-${$('reportStartDate').value}-to-${$('reportEndDate').value}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    showAlert(err.message, 'danger', 'reportAlert');
  }
});

// Default report window: today through one year from today.
const todayLocal = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
const todayString = todayLocal.toISOString().slice(0, 10);
const nextYear = new Date(todayLocal);
nextYear.setFullYear(nextYear.getFullYear() + 1);
$('reportStartDate').value = todayString;
$('reportEndDate').value = nextYear.toISOString().slice(0, 10);

// Royal Gold multi-page navigation and booking-derived directories.
function showPage(page) {
  const groups = {
    dashboard: ['.dashboard-page'], bookings: ['.bookings-page'],
    halls: ['#hallsPage'], customers: ['#customersPage'], reports: ['.reports-page']
  };
  document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
  (groups[page] || groups.dashboard).forEach(selector => document.querySelectorAll(selector).forEach(el => el.classList.add('active')));
  document.querySelectorAll('.side-nav [data-page]').forEach(btn => btn.classList.toggle('active', btn.dataset.page === page));
  $('sidebar').classList.remove('open');
  window.scrollTo({top: 0, behavior: 'smooth'});
}
document.querySelectorAll('.side-nav [data-page], .brand[data-page]').forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); showPage(btn.dataset.page); }));
document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => showPage(btn.dataset.go)));
$('mobileMenu')?.addEventListener('click', () => $('sidebar').classList.toggle('open'));
$('addBookingBtnPage')?.addEventListener('click', () => openForm());
function renderDirectories() {
  const hallMap = new Map();
  const customerMap = new Map();
  bookings.forEach(b => {
    const hall = String(b.hallName || 'Unnamed hall');
    if (!hallMap.has(hall)) hallMap.set(hall, {name: hall, count: 0, capacity: Number(b.hallCapacity || 0), revenue: 0});
    const h = hallMap.get(hall); h.count++; h.capacity = Math.max(h.capacity, Number(b.hallCapacity || 0));
    if (String(b.bookingStatus).toUpperCase() === 'CONFIRMED') h.revenue += Number(b.rentAmount || 0);
    const customer = String(b.customerName || 'Unnamed customer');
    if (!customerMap.has(customer)) customerMap.set(customer, {name: customer, count: 0, halls: new Set(), latest: ''});
    const c = customerMap.get(customer); c.count++; c.halls.add(hall);
    if (String(b.eventDate || '') > c.latest) c.latest = String(b.eventDate || '');
  });
  $('hallCards').innerHTML = [...hallMap.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(h => `
    <div class="col-sm-6 col-xl-4"><div class="content-card h-100"><div class="metric-icon"><i class="bi bi-building"></i></div><h3 class="h5 mt-2">${escapeHtml(h.name)}</h3><p class="small text-secondary mb-3">${h.count} booking${h.count===1?'':'s'} recorded</p><div class="d-flex justify-content-between small"><span class="text-secondary">Capacity</span><strong>${h.capacity.toLocaleString('en-IN')}</strong></div><div class="d-flex justify-content-between small mt-2"><span class="text-secondary">Confirmed revenue</span><strong>${money(h.revenue)}</strong></div></div></div>`).join('') || '<div class="col-12"><div class="content-card text-secondary">No halls found. Add a booking to see its hall here.</div></div>';
  $('customerRows').innerHTML = [...customerMap.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(c => `<tr><td class="fw-semibold">${escapeHtml(c.name)}</td><td>${c.count}</td><td>${escapeHtml([...c.halls].join(', '))}</td><td>${escapeHtml(c.latest || '—')}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-secondary py-4">No customers found.</td></tr>';
  const upcoming = [...bookings].filter(b => String(b.eventDate) >= new Date().toISOString().slice(0,10) && String(b.bookingStatus).toUpperCase() !== 'CANCELLED').sort((a,b)=>String(a.eventDate).localeCompare(String(b.eventDate))).slice(0,6);
  $('upcomingRows').innerHTML = upcoming.map(b => `<tr><td class="fw-semibold">${escapeHtml(b.customerName)}</td><td>${escapeHtml(b.hallName)}</td><td>${escapeHtml(b.eventDate)}</td><td>${escapeHtml(b.hallCapacity)}</td><td>${badge(b.bookingStatus)}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center text-secondary py-4">No upcoming celebrations yet.</td></tr>';
}
const originalRender = render;
render = function() { originalRender(); renderDirectories(); };
