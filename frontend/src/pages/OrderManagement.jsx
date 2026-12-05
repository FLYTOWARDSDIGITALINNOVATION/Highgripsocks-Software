import React, { useMemo, useState } from 'react';
import { Activity, Check, CheckCircle2, ClipboardList, Cog, Factory, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import './order-management.css';

const modules = [
  { id: 'allocations', title: 'Machine Allocation', subtitle: 'Assign a machine to a customer order.', icon: Cog, tone: 'pink' },
  { id: 'tracking', title: 'Work Tracking', subtitle: 'Track daily production progress.', icon: ClipboardList, tone: 'blue' },
  { id: 'statuses', title: 'Order Status Update', subtitle: 'Update the current order progress.', icon: Check, tone: 'green' },
];
const schemas = {
  allocations: [
    ['customer', 'Customer Name *', 'customer', '', true], ['productName', 'Product Name *', 'text', 'Product Name', true],
    ['machineName', 'Machine Name *', 'select', 'Select Machine', true], ['machineNumber', 'Machine Number *', 'text', 'Machine Number', true],
    ['operatorName', 'Operator Name *', 'text', 'Operator Name', true], ['assignedDate', 'Assigned Date *', 'date', 'Select date...', true],
    ['shift', 'Shift *', 'select', 'Select Shift', true], ['plannedQuantity', 'Planned Quantity *', 'number', 'Enter quantity', true],
    ['unit', 'Unit', 'select', 'Select Unit'], ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
  ],
  tracking: [
    ['machineName', 'Machine Name *', 'text', 'Machine Name', true], ['operatorName', 'Operator Name *', 'text', 'Operator Name', true],
    ['workDate', 'Work Date *', 'date', 'Select date...', true], ['targetQuantity', 'Target Quantity *', 'number', 'Target Qty', true],
    ['completedQuantity', 'Completed Quantity *', 'number', 'Completed Qty', true], ['rejectedQuantity', 'Rejected Quantity', 'number', 'Rejected Qty'],
    ['startTime', 'Start Time', 'time', '09:00'], ['endTime', 'End Time', 'time', '18:00'], ['remarks', 'Remarks', 'textarea', 'Enter work details'],
  ],
  statuses: [
    ['customerName', 'Customer Name', 'readonly', 'Auto Fetch Customer Name'], ['completedQuantity', 'Completed Quantity', 'number', 'Completed Qty'],
    ['pendingQuantity', 'Pending Quantity', 'number', 'Pending Qty'], ['currentStatus', 'Current Status *', 'status', 'Select Status', true],
    ['updatedDate', 'Updated Date *', 'date', 'Select date...', true], ['updatedBy', 'Updated By *', 'text', 'Employee Name', true], ['remarks', 'Remarks', 'textarea', 'Enter status remarks'],
  ],
};
const optionSets = {
  machineName: ['Knitting Machine', 'Linking Machine', 'Overlock Machine', 'Printing Machine', 'Boarding Machine', 'Other'],
  shift: ['Morning', 'Evening', 'Night'],
  unit: ['Pairs', 'Pieces', 'Dozen', 'Kilograms'],
  currentStatus: ['Pending', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
};

export default function OrderManagement({ customers, orders, allocations, tracking, statuses, activeSection = 'Dashboard', onNavigate = () => {}, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [workDraft, setWorkDraft] = useState({ targetQuantity: '', completedQuantity: '' });
  const [statusOrderId, setStatusOrderId] = useState('');
  const orderOptions = useMemo(() => [...new Set(orders.map((order) => order.orderNumber).filter(Boolean))], [orders]);
  const customerNames = customers.map((customer) => typeof customer === 'string' ? customer : customer.name);
  const orderFor = (orderId) => orders.find((order) => order.orderNumber === orderId);

  function save(event, type) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'tracking') values.pendingQuantity = String(Math.max(0, Number(values.targetQuantity || 0) - Number(values.completedQuantity || 0)));
    const current = editing?.type === type ? editing.record : null;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    current ? onUpdate(type, record) : onAdd(type, record);
    event.currentTarget.reset();
    setEditing(null);
    setNotice(`${modules.find((module) => module.id === type).title} ${current ? 'updated' : 'saved'} successfully.`);
  }

  function beginEdit(type, record) {
    setEditing({ type, record });
    setWorkDraft({ targetQuantity: record.targetQuantity || '', completedQuantity: record.completedQuantity || '' });
    if (type === 'statuses') setStatusOrderId(record.orderId || '');
    setNotice('');
    requestAnimationFrame(() => document.querySelector(`[data-order-form="${type}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function renderField(type, [name, label, control, placeholder, required = false], record) {
    const value = record?.[name] ?? '';
    const isFull = control === 'textarea' || ['orderId', 'remarks'].includes(name);
    if (control === 'order') return <label className={`order-field${isFull ? ' full' : ''}`} key={name}>{label}<select name={name} defaultValue={value} required><option value="" disabled>Select Order ID</option>{orderOptions.map((id) => <option key={id}>{id}</option>)}</select></label>;
    if (control === 'customer') return <label className="order-field" key={name}>{label}<select name={name} defaultValue={value} required><option value="" disabled>Select customer</option>{customerNames.map((customer) => <option key={customer}>{customer}</option>)}</select></label>;
    if (control === 'select' || control === 'status') {
      const options = name === 'machineName' ? optionSets.machineName : name === 'shift' ? optionSets.shift : name === 'unit' ? optionSets.unit : optionSets.currentStatus;
      return <label className="order-field" key={name}>{label}<select name={name} defaultValue={value} required={required}><option value="" disabled>{placeholder}</option>{options.map((item) => <option key={item}>{item}</option>)}</select></label>;
    }
    if (control === 'readonly') return <label className="order-field" key={name}>{label}<input value={orderFor(record?.orderId || statusOrderId)?.customerName || orderFor(record?.orderId || statusOrderId)?.customer || ''} placeholder={placeholder} readOnly /></label>;
    if (control === 'textarea') return <label className="order-field full" key={name}>{label}<textarea name={name} rows="3" placeholder={placeholder} defaultValue={value} /></label>;
    return <label className={`order-field${isFull ? ' full' : ''}`} key={name}>{label}<input name={name} type={control} min={control === 'number' ? '0' : undefined} step={control === 'number' ? '0.01' : undefined} placeholder={placeholder} defaultValue={value} required={required} /></label>;
  }

  function renderRecords(type, records, title) {
    return <div className="order-record-list">{records.length ? records.map((record) => <article className="order-record" key={record.id}>
      <div className="order-record-main"><strong>{record.orderId} · {record.customer || record.customerName || orderFor(record.orderId)?.customerName || orderFor(record.orderId)?.customer || 'Order'}</strong><span>{record.productName || record.machineName || record.currentStatus || 'Order record'}{record.machineName && record.productName ? ` · ${record.machineName}` : ''}</span></div>
      <div className="order-record-value"><small>{type === 'allocations' ? 'Planned quantity' : type === 'tracking' ? 'Completed / Target' : 'Current status'}</small><b>{type === 'allocations' ? `${record.plannedQuantity || 0} ${record.unit || ''}` : type === 'tracking' ? `${record.completedQuantity || 0} / ${record.targetQuantity || 0}` : record.currentStatus}</b></div>
      <div className="order-record-actions"><button type="button" aria-label={`Edit ${title}`} onClick={() => beginEdit(type, record)}><Pencil aria-hidden="true" /></button><button type="button" aria-label={`Delete ${title}`} onClick={() => onDelete(type, record.id)}><Trash2 aria-hidden="true" /></button></div>
    </article>) : <p className="order-empty">Saved {title.toLowerCase()} records will appear here.</p>}</div>;
  }

  const lists = { allocations, tracking, statuses };
  const statusCount = (status) => statuses.filter((record) => record.currentStatus === status).length;
  const uniqueOrders = [...new Set(orders.map((order) => order.orderNumber).filter(Boolean))];
  const completedOrders = statusCount('Completed');
  const recentActivities = [
    ...allocations.map((record) => ({ ...record, title: 'Machine Allocation', date: record.assignedDate, icon: Cog, detail: record.machineName })),
    ...tracking.map((record) => ({ ...record, title: 'Work Tracking', date: record.workDate, icon: Factory, detail: `${record.completedQuantity || 0} / ${record.targetQuantity || 0} completed` })),
    ...statuses.map((record) => ({ ...record, title: 'Order Status', date: record.updatedDate, icon: RefreshCw, detail: record.currentStatus })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Total Orders', value: uniqueOrders.length, icon: ClipboardList, tone: 'pink' },
      { label: 'Machines Allocated', value: allocations.length, icon: Cog, tone: 'blue' },
      { label: 'Orders In Progress', value: statusCount('In Progress'), icon: Activity, tone: 'orange' },
      { label: 'Completed Orders', value: completedOrders, icon: CheckCircle2, tone: 'green' },
    ];
    const statusSummary = [
      { label: 'Pending', value: statusCount('Pending') },
      { label: 'In Progress', value: statusCount('In Progress') },
      { label: 'On Hold', value: statusCount('On Hold') },
      { label: 'Cancelled', value: statusCount('Cancelled') },
    ];
    const actions = [
      { label: 'Machine Allocation', description: 'Assign machines and operators', icon: Cog },
      { label: 'Work Tracking', description: 'Track daily production output', icon: Factory },
      { label: 'Order Status Update', description: 'Update order progress', icon: RefreshCw },
    ];
    return <div className="order-page order-dashboard">
      <section className="order-dashboard-panel">
        <header className="order-dashboard-heading"><div><p className="dashboard-eyebrow">ORDER WORKSPACE</p><h1>Order Dashboard</h1><p>Manage machine allocation, daily work and order progress</p></div></header>
        <div className="order-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`order-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="order-dashboard-section"><h2>Order Status Overview</h2><div className="order-status-summary">{statusSummary.map(({ label, value }) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div></section>
        <section className="order-dashboard-section"><h2>Quick Actions</h2><div className="order-dashboard-actions">{actions.map(({ label, description, icon: Icon }) => <button key={label} type="button" onClick={() => onNavigate(label)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="order-dashboard-section"><h2>Recent Order Activities</h2>{recentActivities.length ? <div className="order-activity-list">{recentActivities.map((record) => { const Icon = record.icon; const order = orderFor(record.orderId); return <article className="order-activity" key={`${record.title}-${record.id}`}><span className="order-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.title} · {record.customer || record.customerName || order?.customerName || order?.customer || record.orderId}</strong><span>{record.productName || record.detail || record.currentStatus}{record.orderId ? ` · Order ${record.orderId}` : ''}</span></div><b>{record.date || '—'}</b></article>; })}</div> : <div className="order-dashboard-empty"><ClipboardList aria-hidden="true" /><strong>No order records yet</strong><span>Machine allocations and work updates will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return <div className="order-page">
    <div className="order-page-heading"><div><p className="dashboard-eyebrow">ORDER WORKSPACE</p><h1>Order Management</h1><p className="dashboard-subtitle">Allocate machines, track production work and update order status.</p></div><div className="order-record-count"><ClipboardList aria-hidden="true" /><strong>{allocations.length + tracking.length + statuses.length}</strong> records</div></div>
    {!orderOptions.length && <p className="order-hint">Create an order in Production Management → Production Count first. Its Order Number will appear in these forms.</p>}
    {modules.filter(({ title }) => title === activeSection).map(({ id, title, subtitle, icon: Icon, tone }) => {
      const record = editing?.type === id ? editing.record : null;
      const schema = id === 'allocations' ? [['orderId', 'Order ID *', 'order', 'Select Order ID', true], ...schemas[id]] : id === 'tracking' ? [['orderId', 'Order ID *', 'order', 'Select Order ID', true], ...schemas[id]] : [['orderId', 'Order ID *', 'order', 'Select Order ID', true], ...schemas[id]];
      return <section className="order-card" key={id}>
        <div className="order-section-heading"><span className={`order-icon ${tone}`}><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{subtitle}</p></div></div>
        <form key={`${id}-${record?.id || 'new'}`} data-order-form={id} className="order-form" onChange={(event) => {
          if (id === 'tracking') { const value = Object.fromEntries(new FormData(event.currentTarget).entries()); setWorkDraft({ targetQuantity: value.targetQuantity || '', completedQuantity: value.completedQuantity || '' }); }
          if (id === 'statuses') setStatusOrderId(new FormData(event.currentTarget).get('orderId') || '');
        }} onSubmit={(event) => save(event, id)}>
          <div className="order-fields">{schema.map((field) => renderField(id, field, record))}{id === 'tracking' && <label className="order-field">Pending Quantity<input value={Math.max(0, Number(workDraft.targetQuantity || 0) - Number(workDraft.completedQuantity || 0))} placeholder="Auto Calculate" readOnly /></label>}</div>
          <div className="order-form-actions">{record && <button className="order-cancel" type="button" onClick={() => setEditing(null)}>Cancel</button>}<button className={`order-submit ${tone}`} type="submit" disabled={!orderOptions.length || (id === 'allocations' && !customerNames.length)}><Plus aria-hidden="true" />{record ? `Update ${title}` : id === 'allocations' ? 'Assign Machine' : id === 'tracking' ? 'Update Work' : 'Update Status'}</button></div>
        </form>
        {renderRecords(id, lists[id], title)}
      </section>;
    })}
    {notice && <p className="order-notice" role="status">{notice}</p>}
  </div>;
}
