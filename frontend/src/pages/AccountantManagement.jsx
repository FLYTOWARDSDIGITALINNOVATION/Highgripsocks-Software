import React, { useState } from 'react';
import { ArrowUpRight, Copy, Pencil, Printer, Trash2 } from 'lucide-react';
import './accountant-management.css';

const quickLinks = ['Daily Expenses', 'Customer Details', 'Invoice Management', 'Purchase Management', 'Product Details', 'Yarn Details', 'Journey Entry', 'Employee Details', 'Attendance Management', 'Salary Management', 'Report Analysis'];
const buckets = {
  'Daily Expenses': 'expenses', 'Customer Details': 'customers', 'Invoice Management': 'invoices', 'Purchase Management': 'purchases',
  'Product Details': 'products', 'Yarn Details': 'yarns', 'Journey Entry': 'journeys', 'Employee Details': 'employees',
  'Attendance Management': 'attendance', 'Salary Management': 'salaries',
};
const selectOptions = {
  expenseCategory: ['Transport', 'Food', 'Utilities', 'Maintenance', 'Office supplies', 'Salary', 'Other'],
  paymentMode: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque'],
  customerType: ['Retail', 'Wholesale', 'Distributor', 'Export', 'Other'],
  invoiceType: ['Proforma Invoice', 'Tax Invoice'],
  gstRate: ['0', '5', '12', '18', '28'],
  paymentTerms: ['Due on receipt', 'Net 7 days', 'Net 15 days', 'Net 30 days', 'Advance'],
  paymentStatus: ['Pending', 'Partially Paid', 'Paid', 'Overdue'],
  productSize: ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'Free Size'],
  productStatus: ['In Production', 'Quality Check', 'Ready', 'Dispatched'],
  yarnType: ['Cotton', 'Polyester', 'Nylon', 'Spandex', 'Wool', 'Other'],
  department: ['Production', 'Linking', 'Printing', 'Packing', 'Dispatch', 'Accounts', 'Sales', 'Admin', 'Other'],
  salaryType: ['Monthly', 'Daily', 'Hourly'],
  shift: ['Morning', 'Evening', 'Night', 'General'],
  attendanceStatus: ['Present', 'Absent', 'Half Day', 'Leave'],
  salaryStatus: ['Pending', 'Paid', 'On Hold'],
  reportType: ['Expense Report', 'Purchase Report', 'Invoice Report', 'Salary Report', 'Customer Report', 'Yarn Report', 'Attendance Report'],
};

const forms = {
  'Daily Expenses': [
    ['expenseDate', 'Expense Date *', 'date', '', true], ['expenseCategory', 'Expense Category *', 'select', 'Select Category', true],
    ['expenseTitle', 'Expense Title *', 'text', 'Enter title', true], ['amount', 'Amount (₹) *', 'number', 'Enter amount', true],
    ['paymentMode', 'Payment Mode *', 'select', 'Select Mode', true], ['paidBy', 'Paid By *', 'text', 'Employee Name', true],
    ['receiptName', 'Bill / Receipt Upload', 'file', 'Upload receipt or bill'], ['remarks', 'Remarks', 'textarea', 'Enter expense details'],
  ],
  'Customer Details': [
    ['customerName', 'Customer Name *', 'text', 'Enter name', true], ['mobileNumber', 'Mobile Number *', 'tel', 'Mobile number', true],
    ['email', 'Email', 'email', 'Email address'], ['gstNumber', 'GST Number', 'text', 'GSTIN'], ['customerType', 'Customer Type', 'select', 'Select Type'],
    ['billingAddress', 'Billing Address *', 'textarea', 'Enter billing address', true], ['shippingAddress', 'Shipping Address', 'textarea', 'Enter shipping address'],
  ],
  'Invoice Management': [
    ['invoiceDate', 'Invoice Date *', 'date', '', true], ['customerName', 'Customer Name *', 'customer', 'Select Customer', true],
    ['orderId', 'Order ID', 'order', 'Select Order'], ['productName', 'Product Name *', 'product', 'Select Product', true],
    ['quantity', 'Quantity *', 'number', 'Enter quantity', true], ['unitPrice', 'Unit Price (₹) *', 'number', 'Enter price', true],
    ['notes', 'Notes', 'textarea', 'Enter invoice notes'],
  ],
  'Purchase Management': [
    ['vendorName', 'Vendor Name *', 'text', 'Enter vendor name', true], ['vendorContact', 'Contact Number *', 'tel', 'Mobile number', true],
    ['vendorGst', 'GST Number', 'text', 'GSTIN'], ['vendorAddress', 'Vendor Address', 'textarea', 'Enter address'],
    ['purchaseDate', 'Purchase Date *', 'date', '', true], ['purchaseBillNumber', 'Purchase Bill Number', 'text', 'Enter bill number'],
    ['purchaseAmount', 'Purchase Amount (₹) *', 'number', 'Enter amount', true], ['paymentStatus', 'Payment Status', 'select', 'Select Status'],
    ['purchaseBill', 'Purchase Bill Upload', 'file', 'Upload bill'],
  ],
  'Product Details': [
    ['orderId', 'Order ID *', 'order', 'Select Order', true], ['productName', 'Product Name *', 'text', 'Product name', true],
    ['productCategory', 'Product Category', 'text', 'Category'], ['productSize', 'Size *', 'select', 'Select Size', true], ['color', 'Color', 'text', 'Product color'],
    ['actualProductionQuantity', 'Actual Production Quantity *', 'number', 'Enter quantity', true], ['rejectedQuantity', 'Rejected Quantity', 'number', 'Enter quantity'],
    ['unitPrice', 'Unit Price (₹)', 'number', 'Enter price'], ['productionCompletionDate', 'Production Completion Date', 'date', '', false],
    ['productStatus', 'Product Status', 'select', 'Select Status'], ['productDescription', 'Product Description', 'textarea', 'Enter final product details'],
  ],
  'Yarn Details': [
    ['yarnName', 'Yarn Name *', 'text', 'Enter yarn name', true], ['yarnQuality', 'Yarn Quality *', 'text', 'Enter quality', true], ['shadeNumber', 'Shade Number *', 'text', 'Enter shade', true],
    ['yarnType', 'Yarn Type', 'select', 'Select Type'], ['quantity', 'Quantity (KG) *', 'number', 'Enter quantity', true], ['ratePerKg', 'Rate per KG (₹) *', 'number', 'Enter rate', true],
    ['purchaseDate', 'Purchase Date', 'date', '', false], ['vendorName', 'Vendor Name', 'vendor', 'Select Vendor'], ['remarks', 'Remarks', 'textarea', 'Enter yarn details'],
  ],
  'Journey Entry': [
    ['journeyDate', 'Entry Date *', 'date', '', true], ['customerName', 'Customer Name *', 'text', 'Enter customer name', true], ['journeyFrom', 'Journey From *', 'text', 'Starting place', true],
    ['journeyTo', 'Journey To *', 'text', 'Destination', true], ['journeyPurpose', 'Journey Purpose *', 'text', 'Enter purpose', true], ['vehicleNumber', 'Vehicle Number', 'text', 'Vehicle number'],
    ['amount', 'Price / Amount (₹) *', 'number', 'Enter amount', true], ['paidBy', 'Paid By', 'text', 'Employee name'], ['remarks', 'Remarks', 'textarea', 'Enter journey details'],
  ],
  'Employee Details': [
    ['employeeName', 'Employee Name *', 'text', 'Full name', true], ['mobileNumber', 'Mobile Number *', 'tel', 'Mobile number', true], ['email', 'Email', 'email', 'Email'],
    ['department', 'Department *', 'select', 'Select Department', true], ['designation', 'Designation *', 'text', 'Job role', true], ['joiningDate', 'Joining Date *', 'date', '', true],
    ['workShift', 'Work Shift *', 'select', 'Select Shift', true], ['salaryType', 'Salary Type', 'select', 'Select Type'], ['basicSalary', 'Basic Salary (₹)', 'number', 'Enter salary'],
    ['address', 'Address', 'textarea', 'Employee address'], ['bankDetails', 'Bank Account Details', 'text', 'Account details'],
  ],
  'Attendance Management': [
    ['attendanceDate', 'Attendance Date *', 'date', '', true], ['employeeId', 'Employee ID *', 'employee', 'Select Employee', true], ['attendanceStatus', 'Attendance Status *', 'select', 'Select Status', true],
    ['shift', 'Shift *', 'select', 'Select Shift', true], ['inTime', 'In Time', 'time', '09:00'], ['outTime', 'Out Time', 'time', '18:00'],
    ['remarks', 'Remarks', 'textarea', 'Attendance remarks'],
  ],
  'Salary Management': [
    ['salaryMonth', 'Salary Month *', 'month', '', true], ['employeeId', 'Employee ID *', 'employee', 'Select Employee', true], ['shiftType', 'Shift Type', 'select', 'Select Shift'],
    ['presentDays', 'Present Days', 'number', 'Auto Fetch'], ['absentDays', 'Absent Days', 'number', 'Auto Fetch'], ['overtimeRate', 'Overtime Rate (₹/Hour)', 'number', 'Enter OT rate'],
    ['allowances', 'Allowances (₹)', 'number', 'Enter amount'], ['deductions', 'Deductions (₹)', 'number', 'Enter amount'], ['paymentDate', 'Payment Date', 'date', '', false],
    ['paymentMode', 'Payment Mode', 'select', 'Select Mode'], ['salaryStatus', 'Salary Status', 'select', 'Select Status'],
  ],
};

function money(value) { return `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function hoursBetween(start, end) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number); const [eh, em] = end.split(':').map(Number);
  let minutes = eh * 60 + em - (sh * 60 + sm); if (minutes < 0) minutes += 1440;
  return Math.round(minutes / 60 * 100) / 100;
}

export default function AccountantManagement({ section, data, orders, onNavigate, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({});
  const [notice, setNotice] = useState('');
  const [report, setReport] = useState(null);
  const [latestInvoice, setLatestInvoice] = useState(null);
  const key = buckets[section];
  const records = key ? data[key] : [];
  const employees = data.employees;
  const vendors = [...new Set(data.purchases.map((item) => item.vendorName).filter(Boolean))];
  const customers = data.customers;
  const orderIds = [...new Set(orders.map((item) => item.orderNumber).filter(Boolean))];
  const employee = employees.find((item) => item.employeeId === draft.employeeId);
  const invoiceCustomer = customers.find((item) => item.customerName === draft.customerName);
  const invoiceProduct = data.products.find((item) => item.productName === draft.productName);
  const subtotal = Number(draft.quantity || 0) * Number(draft.unitPrice || 0);
  const invoiceTax = Math.max(0, subtotal - Number(draft.discount || 0)) * Number(draft.gstRate || 0) / 100;
  const invoiceTotal = Math.max(0, subtotal - Number(draft.discount || 0)) + invoiceTax;
  const yarnCost = Number(draft.quantity || 0) * Number(draft.ratePerKg || 0);
  const attendanceHours = draft.attendanceStatus === 'Absent' || draft.attendanceStatus === 'Leave' ? 0 : hoursBetween(draft.inTime, draft.outTime);
  const overtimeHours = Math.max(0, attendanceHours - (draft.attendanceStatus === 'Half Day' ? 4 : 8));
  const monthAttendance = data.attendance.filter((item) => item.employeeId === draft.employeeId && (item.attendanceDate || '').startsWith(draft.salaryMonth || ''));
  const presentDays = monthAttendance.filter((item) => ['Present', 'Half Day'].includes(item.attendanceStatus)).reduce((sum, item) => sum + (item.attendanceStatus === 'Half Day' ? 0.5 : 1), 0);
  const absentDays = monthAttendance.filter((item) => ['Absent', 'Leave'].includes(item.attendanceStatus)).length;
  const monthlyOvertime = monthAttendance.reduce((sum, item) => sum + Number(item.overtimeHours || 0), 0);
  const basicSalary = Number(employee?.basicSalary || 0);
  const salaryBasic = basicSalary && draft.salaryMonth ? basicSalary / 26 * presentDays : basicSalary;
  const overtimeAmount = monthlyOvertime * Number(draft.overtimeRate || 0);
  const grossSalary = salaryBasic + overtimeAmount + Number(draft.allowances || 0);
  const deductionsTotal = Number(draft.deductions || 0);
  const netSalary = Math.max(0, grossSalary - deductionsTotal);

  function fieldDescriptor([name, label, type, placeholder, required = false]) {
    const isFull = type === 'textarea' || ['billingAddress', 'shippingAddress', 'vendorAddress', 'productDescription', 'remarks'].includes(name);
    if (type === 'customer') return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<select name={name} defaultValue={draft[name] || ''} required={required}><option value="" disabled>Select Customer</option>{customers.map((item) => <option key={item.id}>{item.customerName}</option>)}</select></label>;
    if (type === 'product') return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<select name={name} defaultValue={draft[name] || ''} required={required}><option value="" disabled>Select Product</option>{data.products.map((item) => <option key={item.id}>{item.productName}</option>)}</select></label>;
    if (type === 'employee') return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<select name={name} defaultValue={draft[name] || ''} required={required} onChange={(event) => setDraft((old) => ({ ...old, employeeId: event.target.value }))}><option value="" disabled>Select Employee</option>{employees.map((item) => <option key={item.employeeId} value={item.employeeId}>{item.employeeId} · {item.employeeName}</option>)}</select></label>;
    if (type === 'order') return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<select name={name} defaultValue={draft[name] || ''} required={required}><option value="" disabled>Select Order</option>{orderIds.map((id) => <option key={id}>{id}</option>)}</select></label>;
    if (type === 'vendor') return <label className="accountant-field" key={name}>{label}<select name={name} defaultValue={draft[name] || ''}><option value="" disabled>Select Vendor</option>{vendors.map((vendor) => <option key={vendor}>{vendor}</option>)}</select></label>;
    if (type === 'select') return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<select name={name} defaultValue={draft[name] || ''} required={required}><option value="" disabled>{placeholder}</option>{(selectOptions[name] || []).map((option) => <option key={option}>{option}</option>)}</select></label>;
    if (type === 'file') return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<input name={name} type="file" accept="image/*,.pdf" /></label>;
    if (type === 'textarea') return <label className="accountant-field full" key={name}>{label}<textarea name={name} rows="3" placeholder={placeholder} defaultValue={draft[name] || ''} required={required} /></label>;
    return <label className={`accountant-field${isFull ? ' full' : ''}`} key={name}>{label}<input name={name} type={type} min={type === 'number' ? '0' : undefined} step={type === 'number' ? '0.01' : undefined} placeholder={placeholder} defaultValue={draft[name] || ''} required={required} /></label>;
  }

  function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    for (const fileKey of ['receiptName', 'purchaseBill']) if (values[fileKey] instanceof File) values[fileKey] = values[fileKey].size ? values[fileKey].name : editing?.record?.[fileKey] || '';
    const current = editing?.section === section ? editing.record : null;
    const saved = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    if (section === 'Customer Details') saved.customerId = current?.customerId || `CUS-${String(data.customers.length + 1).padStart(4, '0')}`;
    if (section === 'Purchase Management') saved.purchaseId = current?.purchaseId || `PUR-${String(data.purchases.length + 1).padStart(4, '0')}`;
    if (section === 'Product Details') saved.productId = current?.productId || `PRD-${String(data.products.length + 1).padStart(4, '0')}`;
    if (section === 'Product Details') saved.totalProductValue = (Number(values.actualProductionQuantity || 0) * Number(values.unitPrice || 0)).toFixed(2);
    if (section === 'Yarn Details') { saved.yarnId = current?.yarnId || `YRN-${String(data.yarns.length + 1).padStart(4, '0')}`; saved.totalYarnCost = yarnCost.toFixed(2); }
    if (section === 'Employee Details') saved.employeeId = current?.employeeId || `EMP-${String(data.employees.length + 1).padStart(4, '0')}`;
    if (section === 'Invoice Management') {
      saved.invoiceNumber = current?.invoiceNumber || `INV-${String(data.invoices.length + 1).padStart(4, '0')}`;
      saved.customerPhone = invoiceCustomer?.mobileNumber || '';
      saved.subtotal = subtotal.toFixed(2); saved.taxAmount = invoiceTax.toFixed(2); saved.totalAmount = invoiceTotal.toFixed(2);
    }
    if (section === 'Attendance Management') { saved.totalWorkingHours = attendanceHours.toFixed(2); saved.overtimeHours = overtimeHours.toFixed(2); saved.employeeName = employee?.employeeName || ''; saved.department = employee?.department || ''; }
    if (section === 'Salary Management') {
      saved.employeeName = employee?.employeeName || ''; saved.department = employee?.department || ''; saved.basicSalary = String(basicSalary);
      saved.presentDays = String(presentDays); saved.absentDays = String(absentDays); saved.overtimeHours = String(monthlyOvertime);
      saved.overtimeAmount = overtimeAmount.toFixed(2); saved.grossSalary = grossSalary.toFixed(2); saved.totalDeductions = deductionsTotal.toFixed(2); saved.netSalary = netSalary.toFixed(2);
    }
    if (section === 'Journey Entry') saved.billAvailability = 'No Bill';
    current ? onUpdate(key, saved) : onAdd(key, saved);
    if (section === 'Invoice Management') setLatestInvoice(saved);
    event.currentTarget.reset(); setEditing(null); setDraft({}); setNotice(`${section} ${current ? 'updated' : 'saved'} successfully.`);
  }

  function beginEdit(record) { setEditing({ section, record }); setDraft({ ...record }); setNotice(''); requestAnimationFrame(() => document.querySelector('.accountant-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })); }
  function handleFormChange(event) { const values = Object.fromEntries(new FormData(event.currentTarget).entries()); setDraft((old) => ({ ...old, ...values })); }

  function invoiceMessage(invoice) {
    return `Hello ${invoice.customerName || 'Customer'},\n\nYour ${invoice.invoiceType || 'invoice'} has been generated successfully.\n\nInvoice No: ${invoice.invoiceNumber}\nAmount: ${money(invoice.totalAmount)}\n\nPlease find your invoice attached.\nThank you!`;
  }
  async function copyInvoiceMessage(invoice) {
    try { await navigator.clipboard.writeText(invoiceMessage(invoice)); setNotice('WhatsApp message copied.'); }
    catch { setNotice('Clipboard access is not available in this browser.'); }
  }
  function openWhatsApp(invoice) {
    const phone = (invoice.customerPhone || '').replace(/\D/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(invoiceMessage(invoice))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  const reportRecords = report ? (report.type === 'Expense Report' ? data.expenses : report.type === 'Purchase Report' ? data.purchases : report.type === 'Invoice Report' ? data.invoices : report.type === 'Salary Report' ? data.salaries : report.type === 'Customer Report' ? data.customers : report.type === 'Yarn Report' ? data.yarns : data.attendance).filter((item) => {
    const date = item.expenseDate || item.purchaseDate || item.invoiceDate || item.paymentDate || item.joiningDate || item.attendanceDate || '';
    return (!report.fromDate || date >= report.fromDate) && (!report.toDate || date <= report.toDate);
  }) : [];

  function recordTitle(record) { return record.expenseTitle || record.customerName || record.invoiceNumber || record.vendorName || record.productName || record.yarnName || record.customerName || record.employeeName || record.journeyPurpose || record.employeeId || record.name || 'Saved record'; }
  function recordMeta(record) { return record.expenseDate || record.purchaseDate || record.invoiceDate || record.attendanceDate || record.journeyDate || record.salaryMonth || record.orderId || record.designation || record.invoiceType || ''; }
  function recordAmount(record) { return record.amount || record.purchaseAmount || record.totalAmount || record.totalYarnCost || record.netSalary || record.actualProductionQuantity || record.price || ''; }

  if (section === 'Dashboard') {
    const totals = [
      ['Total Expenses', data.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)],
      ['Total Purchases', data.purchases.reduce((sum, item) => sum + Number(item.purchaseAmount || 0), 0)],
      ['Invoice Amount', data.invoices.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0)],
      ['Salary Expenses', data.salaries.reduce((sum, item) => sum + Number(item.netSalary || 0), 0)],
    ];
    return <div className="accountant-dashboard">
      <div className="accountant-heading"><p className="dashboard-eyebrow">FINANCE WORKSPACE</p><h1>Accountant Dashboard</h1></div>
      <div className="accountant-metrics">{totals.map(([label, value]) => <article className="accountant-metric" key={label}><span>{label}</span><strong>{money(value)}</strong></article>)}</div>
      <section className="accountant-quick-access"><h2>Quick Access</h2><div className="accountant-quick-grid">{quickLinks.map((label) => <button key={label} type="button" onClick={() => onNavigate(label)}><ArrowUpRight aria-hidden="true" />{label}</button>)}</div></section>
    </div>;
  }

  if (section === 'Report Analysis') {
    const totals = [['Total Expenses', data.expenses.reduce((n, item) => n + Number(item.amount || 0), 0)], ['Total Purchases', data.purchases.reduce((n, item) => n + Number(item.purchaseAmount || 0), 0)], ['Invoice Amount', data.invoices.reduce((n, item) => n + Number(item.totalAmount || 0), 0)], ['Salary Expenses', data.salaries.reduce((n, item) => n + Number(item.netSalary || 0), 0)]];
    return <div className="accountant-page"><div className="accountant-heading"><p className="dashboard-eyebrow">FINANCE WORKSPACE</p><h1>Report Analysis Dashboard</h1></div><div className="accountant-metrics">{totals.map(([label, value]) => <article className="accountant-metric" key={label}><span>{label}</span><strong>{money(value)}</strong></article>)}</div><section className="accountant-card"><h2>Report Filters</h2><form className="accountant-form" onSubmit={(event) => { event.preventDefault(); setReport(Object.fromEntries(new FormData(event.currentTarget).entries())); }}><div className="accountant-fields"><label className="accountant-field">From Date<input type="date" name="fromDate" /></label><label className="accountant-field">To Date<input type="date" name="toDate" /></label><label className="accountant-field full">Report Type<select name="type" required defaultValue=""><option value="" disabled>Select Report</option>{selectOptions.reportType.map((type) => <option key={type}>{type}</option>)}</select></label></div><button className="accountant-submit" type="submit">Generate Report</button></form>{report && <div className="accountant-report-result"><strong>{report.type}: {reportRecords.length} records</strong><span>Total amount: {money(reportRecords.reduce((sum, item) => sum + Number(item.amount || item.purchaseAmount || item.totalAmount || item.netSalary || 0), 0))}</span><div className="accountant-record-list">{reportRecords.map((item) => <article className="accountant-record" key={item.id}><div><strong>{recordTitle(item)}</strong><span>{recordMeta(item)}</span></div><b>{recordAmount(item) ? money(recordAmount(item)) : ''}</b></article>)}</div></div>}</section></div>;
  }

  const title = section;
  const fields = forms[section] || [];
  const current = editing?.section === section ? editing.record : null;
  const generatedId = section === 'Customer Details' ? `CUS-${String(data.customers.length + 1).padStart(4, '0')}` : section === 'Purchase Management' ? `PUR-${String(data.purchases.length + 1).padStart(4, '0')}` : section === 'Product Details' ? `PRD-${String(data.products.length + 1).padStart(4, '0')}` : section === 'Yarn Details' ? `YRN-${String(data.yarns.length + 1).padStart(4, '0')}` : section === 'Employee Details' ? `EMP-${String(data.employees.length + 1).padStart(4, '0')}` : `INV-${String(data.invoices.length + 1).padStart(4, '0')}`;

  return <div className="accountant-page"><div className="accountant-heading"><p className="dashboard-eyebrow">FINANCE WORKSPACE</p><h1>{section}</h1><p className="dashboard-subtitle">Manage {section.toLowerCase()} in one place.</p></div>
    <section className="accountant-card"><h2>{section === 'Invoice Management' ? 'Invoice Creation' : section === 'Product Details' ? 'Final Product Details' : section === 'Journey Entry' ? 'Journey Entry – No Bill' : section}</h2>
      {section === 'Purchase Management' && <h3 className="accountant-subheading">Vendor Details</h3>}
      {section === 'Invoice Management' && <p className="accountant-helper">Create a Proforma Invoice or Tax Invoice and share the WhatsApp message with the customer.</p>}
      {section === 'Invoice Management' && <label className="accountant-generated">Invoice Number <input value={current?.invoiceNumber || generatedId} readOnly /></label>}
      {section === 'Customer Details' && <label className="accountant-generated">Customer ID <input value={current?.customerId || generatedId} readOnly /></label>}
      {section === 'Purchase Management' && <label className="accountant-generated">Vendor ID <input value={current?.vendorId || `VEN-${String(data.purchases.length + 1).padStart(4, '0')}`} readOnly /></label>}
      {section === 'Purchase Management' && <h3 className="accountant-subheading">Purchase Details</h3>}
      {section === 'Product Details' && <label className="accountant-generated">Product ID <input value={current?.productId || generatedId} readOnly /></label>}
      {section === 'Yarn Details' && <label className="accountant-generated">Yarn ID <input value={current?.yarnId || generatedId} readOnly /></label>}
      {section === 'Employee Details' && <label className="accountant-generated">Employee ID <input value={current?.employeeId || generatedId} readOnly /></label>}
      {section === 'Invoice Management' && <h3 className="accountant-subheading">Invoice Details</h3>}
      {section === 'Attendance Management' && <label className="accountant-generated">Employee Name <input value={employees.find((item) => item.employeeId === draft.employeeId)?.employeeName || current?.employeeName || ''} placeholder="Auto Fetch" readOnly /></label>}
      {section === 'Attendance Management' && <label className="accountant-generated">Department <input value={employees.find((item) => item.employeeId === draft.employeeId)?.department || current?.department || ''} placeholder="Auto Fetch" readOnly /></label>}
      {section === 'Salary Management' && <div className="accountant-auto-grid"><label className="accountant-generated">Employee Name<input value={employee?.employeeName || current?.employeeName || ''} placeholder="Auto Fetch" readOnly /></label><label className="accountant-generated">Department<input value={employee?.department || current?.department || ''} placeholder="Auto Fetch" readOnly /></label><label className="accountant-generated">Basic Salary (₹)<input value={basicSalary || ''} placeholder="Auto Fetch" readOnly /></label><label className="accountant-generated">Present Days<input value={presentDays} placeholder="Auto Fetch" readOnly /></label><label className="accountant-generated">Absent Days<input value={absentDays} placeholder="Auto Fetch" readOnly /></label><label className="accountant-generated">Overtime Hours<input value={monthlyOvertime.toFixed(2)} placeholder="Auto Fetch" readOnly /></label></div>}
      {section === 'Journey Entry' && <div className="accountant-no-bill"><strong>Bill Availability</strong><span>No Bill</span></div>}
      <form key={`${section}-${current?.id || 'new'}`} className="accountant-form" onChange={handleFormChange} onSubmit={save}>
        <div className="accountant-fields">
          {section === 'Invoice Management' && <fieldset className="accountant-radio-group full"><legend>Invoice Type *</legend>{selectOptions.invoiceType.map((item) => <label key={item}><input type="radio" name="invoiceType" value={item} defaultChecked={current?.invoiceType ? current.invoiceType === item : item === 'Proforma Invoice'} />{item}</label>)}</fieldset>}
          {section === 'Invoice Management' && <h3 className="accountant-subheading full">Product Details</h3>}
          {fields.map((field) => {
            const [name, label, type, placeholder, required = false] = field;
            const full = type === 'textarea' || ['billingAddress','shippingAddress','vendorAddress','productDescription','remarks'].includes(name);
            return fieldDescriptor(field);
          })}
          {section === 'Invoice Management' && <><label className="accountant-field">Subtotal (₹)<input value={subtotal.toFixed(2)} placeholder="Auto Calculate" readOnly /></label><label className="accountant-field">Discount (₹)<input name="discount" type="number" min="0" step="0.01" placeholder="Enter discount" defaultValue={draft.discount || ''} /></label><label className="accountant-field">GST Rate<select name="gstRate" defaultValue={draft.gstRate || ''}><option value="" disabled>Select GST</option>{selectOptions.gstRate.map((rate) => <option key={rate} value={rate}>{rate}%</option>)}</select></label><label className="accountant-field">Total Amount<input value={invoiceTotal.toFixed(2)} placeholder="Auto Calculate" readOnly /></label><label className="accountant-field">Payment Terms<select name="paymentTerms" defaultValue={draft.paymentTerms || ''}><option value="" disabled>Select Terms</option>{selectOptions.paymentTerms.map((term) => <option key={term}>{term}</option>)}</select></label></>}
          {section === 'Yarn Details' && <label className="accountant-field">Total Yarn Cost (₹)<input value={yarnCost.toFixed(2)} placeholder="Auto Calculate" readOnly /></label>}
          {section === 'Product Details' && <label className="accountant-field">Total Product Value (₹)<input value={(Number(draft.actualProductionQuantity || 0) * Number(draft.unitPrice || 0)).toFixed(2)} placeholder="Auto Calculate" readOnly /></label>}
          {section === 'Attendance Management' && <><label className="accountant-field">Total Working Hours<input value={attendanceHours.toFixed(2)} placeholder="Auto Calculate" readOnly /></label><label className="accountant-field">Overtime Hours<input value={overtimeHours.toFixed(2)} placeholder="Auto Calculate" readOnly /></label></>}
          {section === 'Salary Management' && <div className="accountant-salary-summary full"><h3>Salary Summary</h3><div><span>Gross Salary</span><strong>{money(grossSalary)}</strong></div><div><span>Total Deductions</span><strong>{money(deductionsTotal)}</strong></div><div><span>Net Salary</span><strong>{money(netSalary)}</strong></div></div>}
        </div>
        <button className="accountant-submit" type="submit">{current ? `Update ${section}` : section === 'Daily Expenses' ? 'Save Expense' : section === 'Customer Details' ? 'Save Customer' : section === 'Invoice Management' ? 'Generate Invoice' : section === 'Purchase Management' ? 'Save Purchase' : section === 'Product Details' ? 'Save Product Details' : section === 'Yarn Details' ? 'Save Yarn Details' : section === 'Journey Entry' ? 'Save Journey Entry' : section === 'Employee Details' ? 'Save Employee' : section === 'Attendance Management' ? 'Save Attendance' : 'Generate Salary'}</button>
      </form>
      {notice && <p className="accountant-notice" role="status">{notice}</p>}
    </section>
    {section === 'Invoice Management' && <section className="accountant-card"><h2>Invoice with WhatsApp Integration</h2><p className="accountant-helper">{latestInvoice || data.invoices[0] ? invoiceMessage(latestInvoice || data.invoices[0]) : 'Generate an invoice to prepare a customer message for WhatsApp.'}</p><div className="accountant-invoice-actions"><button type="button" disabled={!latestInvoice && !data.invoices[0]} onClick={() => window.print()}><Printer aria-hidden="true" />Print / Save PDF</button><button type="button" disabled={!latestInvoice && !data.invoices[0]} onClick={() => copyInvoiceMessage(latestInvoice || data.invoices[0])}><Copy aria-hidden="true" />Copy WhatsApp Message</button><button type="button" disabled={!latestInvoice && !data.invoices[0]} onClick={() => openWhatsApp(latestInvoice || data.invoices[0])}><ArrowUpRight aria-hidden="true" />Share via WhatsApp</button></div><p className="accountant-helper">After saving as PDF, attach it in WhatsApp before sending.</p></section>}
    {key && <section className="accountant-card"><h2>{section === 'Invoice Management' ? 'Invoices' : `${section} Records`}</h2><div className="accountant-record-list">{records.length ? records.map((record) => <article className="accountant-record" key={record.id}><div><strong>{recordTitle(record)}</strong><span>{recordMeta(record)}</span></div><b>{recordAmount(record) ? money(recordAmount(record)) : ''}</b><div className="accountant-record-actions"><button type="button" aria-label={`Edit ${recordTitle(record)}`} onClick={() => beginEdit(record)}><Pencil aria-hidden="true" /></button><button type="button" aria-label={`Delete ${recordTitle(record)}`} onClick={() => onDelete(key, record.id)}><Trash2 aria-hidden="true" /></button></div></article>) : <p className="accountant-empty">No records added yet.</p>}</div></section>}
  </div>;
}
