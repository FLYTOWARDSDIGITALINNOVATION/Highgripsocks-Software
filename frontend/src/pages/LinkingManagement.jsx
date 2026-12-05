import React, { useMemo, useState } from 'react';
import { Activity, Boxes, Check, CheckCircle2, ClipboardCheck, ClipboardList, Cog, Link as LinkIcon, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import './linking-management.css';

const modules = [
  { id: 'quantities', title: 'Order Quantity', subtitle: 'Record received and allocated order quantities.', icon: ClipboardList, tone: 'pink' },
  { id: 'quality', title: 'Quantity & Quality Check', subtitle: 'Inspect received quantities and record quality results.', icon: Check, tone: 'blue' },
  { id: 'processes', title: 'Linking Process', subtitle: 'Track machine linking progress for each order.', icon: LinkIcon, tone: 'green' },
  { id: 'statuses', title: 'Linking Status Update', subtitle: 'Update the current linking status.', icon: Check, tone: 'orange' },
];

const schema = {
  quantities: [
    ['customer', 'Customer Name *', 'customer', 'Customer Name', true], ['productName', 'Product Name *', 'text', 'Product Name', true], ['orderDate', 'Order Date *', 'date', 'Select date...', true],
    ['orderedQuantity', 'Ordered Quantity (KG) *', 'number', 'Enter quantity', true], ['receivedQuantity', 'Received Quantity (KG) *', 'number', 'Enter quantity', true], ['allocatedQuantity', 'Allocated Quantity (KG)', 'number', 'Enter quantity'], ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
  ],
  quality: [
    ['receivedQuantity', 'Received Quantity (KG) *', 'number', 'Enter quantity', true], ['checkedQuantity', 'Checked Quantity (KG) *', 'number', 'Enter quantity', true], ['acceptedQuantity', 'Accepted Quantity (KG) *', 'number', 'Enter quantity', true], ['rejectedQuantity', 'Rejected Quantity (KG)', 'number', 'Enter quantity'],
    ['qualityCheckDate', 'Quality Check Date *', 'date', 'Select date...', true], ['checkedBy', 'Checked By *', 'text', 'Inspector Name', true], ['qualityRemarks', 'Quality Remarks', 'textarea', 'Enter quality issues or remarks'],
  ],
  processes: [
    ['productName', 'Product Name *', 'text', 'Product Name', true], ['linkingMachine', 'Linking Machine *', 'machine', 'Select Machine', true], ['operatorName', 'Operator Name *', 'text', 'Operator Name', true], ['linkingDate', 'Linking Date *', 'date', 'Select date...', true],
    ['completedQuantity', 'Completed Quantity (KG) *', 'number', 'Enter quantity', true], ['rejectedQuantity', 'Rejected Quantity (KG)', 'number', 'Enter quantity'], ['startTime', 'Start Time', 'time', '09:00'], ['endTime', 'End Time', 'time', '18:00'], ['remarks', 'Remarks', 'textarea', 'Enter linking process remarks'],
  ],
  statuses: [
    ['customerName', 'Customer Name', 'readonly', 'Auto Fetch'], ['linkingStatus', 'Linking Status *', 'status', 'Select Status', true], ['completedQuantity', 'Completed Quantity (KG)', 'number', 'Completed Qty'], ['pendingQuantity', 'Pending Quantity (KG)', 'number', 'Pending Qty'],
    ['updatedDate', 'Updated Date *', 'date', 'Select date...', true], ['updatedBy', 'Updated By *', 'text', 'Employee Name', true], ['remarks', 'Remarks', 'textarea', 'Enter status remarks'],
  ],
};
const choices = {
  machine: ['Linking Machine 1', 'Linking Machine 2', 'Linking Machine 3', 'Other'],
  status: ['Pending', 'In Progress', 'On Hold', 'Completed', 'Rejected'],
};

export default function LinkingManagement({ customers, orders, quantities, quality, processes, statuses, activeSection = 'Dashboard', onNavigate = () => {}, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [processDraft, setProcessDraft] = useState({ allocatedQuantity: '', completedQuantity: '' });
  const [quantityDraft, setQuantityDraft] = useState({ receivedQuantity: '', allocatedQuantity: '' });
  const customerNames = customers.map((customer) => typeof customer === 'string' ? customer : customer.name);
  const orderIds = useMemo(() => [...new Set(orders.map((order) => order.orderNumber).filter(Boolean))], [orders]);
  const order = orders.find((item) => item.orderNumber === selectedOrderId);
  const orderQty = quantities.find((item) => item.orderId === selectedOrderId);
  const lists = { quantities, quality, processes, statuses };

  function save(event, type) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'quantities') values.balanceQuantity = String(Math.max(0, Number(values.receivedQuantity || 0) - Number(values.allocatedQuantity || 0)));
    if (type === 'processes') {
      values.allocatedQuantity = String(quantities.find((item) => item.orderId === values.orderId)?.allocatedQuantity || 0);
      values.pendingQuantity = String(Math.max(0, Number(values.allocatedQuantity) - Number(values.completedQuantity || 0)));
    }
    const current = editing?.type === type ? editing.record : null;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    current ? onUpdate(type, record) : onAdd(type, record);
    event.currentTarget.reset();
    setEditing(null);
    setSelectedOrderId('');
    setQuantityDraft({ receivedQuantity: '', allocatedQuantity: '' });
    setProcessDraft({ allocatedQuantity: '', completedQuantity: '' });
    setNotice(`${modules.find((item) => item.id === type).title} ${current ? 'updated' : 'saved'} successfully.`);
  }

  function beginEdit(type, record) {
    setEditing({ type, record });
    setSelectedOrderId(record.orderId || '');
    setProcessDraft({ allocatedQuantity: record.allocatedQuantity || '', completedQuantity: record.completedQuantity || '' });
    setQuantityDraft({ receivedQuantity: record.receivedQuantity || '', allocatedQuantity: record.allocatedQuantity || '' });
    setNotice('');
    requestAnimationFrame(() => document.querySelector(`[data-linking-form="${type}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function renderField(type, [name, label, control, placeholder, required = false], current) {
    const value = current?.[name] ?? '';
    const full = control === 'textarea' || name === 'remarks' || name === 'qualityRemarks' || name === 'orderId';
    if (control === 'order') return <label className="linking-field full" key={name}>{label}<select name={name} defaultValue={value} required onChange={(event) => setSelectedOrderId(event.target.value)}><option value="" disabled>Select Order ID</option>{orderIds.map((id) => <option key={id}>{id}</option>)}</select></label>;
    if (control === 'customer') return <label className="linking-field" key={name}>{label}<select name={name} defaultValue={value} required><option value="" disabled>Select customer</option>{customerNames.map((customer) => <option key={customer}>{customer}</option>)}</select></label>;
    if (control === 'machine' || control === 'status') return <label className="linking-field" key={name}>{label}<select name={name} defaultValue={value} required={required}><option value="" disabled>{placeholder}</option>{(control === 'machine' ? choices.machine : choices.status).map((item) => <option key={item}>{item}</option>)}</select></label>;
    if (control === 'readonly') return <label className="linking-field" key={name}>{label}<input value={order?.customer || order?.customerName || current?.customerName || ''} placeholder={placeholder} readOnly /></label>;
    if (control === 'textarea') return <label className="linking-field full" key={name}>{label}<textarea name={name} rows="3" placeholder={placeholder} defaultValue={value} /></label>;
    return <label className={`linking-field${full ? ' full' : ''}`} key={name}>{label}<input name={name} type={control} min={control === 'number' ? '0' : undefined} step={control === 'number' ? '0.01' : undefined} placeholder={placeholder} defaultValue={value} required={required} /></label>;
  }

  function renderRecords(type, title) {
    const records = lists[type];
    return <div className="linking-record-list">{records.length ? records.map((item) => <article className="linking-record" key={item.id}><div className="linking-record-main"><strong>{item.orderId} · {item.customer || item.customerName || 'Order'}</strong><span>{item.productName || item.qualityStatus || item.linkingStatus || item.linkingMachine || title}</span></div><div className="linking-record-value"><small>{type === 'quantities' ? 'Allocated / Balance' : type === 'quality' ? 'Accepted / Rejected' : type === 'processes' ? 'Completed / Pending' : 'Linking status'}</small><b>{type === 'quantities' ? `${item.allocatedQuantity || 0} / ${item.balanceQuantity || 0} kg` : type === 'quality' ? `${item.acceptedQuantity || 0} / ${item.rejectedQuantity || 0} kg` : type === 'processes' ? `${item.completedQuantity || 0} / ${item.pendingQuantity || 0} kg` : item.linkingStatus}</b></div><div className="linking-record-actions"><button type="button" aria-label={`Edit ${title}`} onClick={() => beginEdit(type, item)}><Pencil aria-hidden="true" /></button><button type="button" aria-label={`Delete ${title}`} onClick={() => onDelete(type, item.id)}><Trash2 aria-hidden="true" /></button></div></article>) : <p className="linking-empty">Saved {title.toLowerCase()} records will appear here.</p>}</div>;
  }

  const orderCount = new Set([...orders.map((item) => item.orderNumber), ...quantities.map((item) => item.orderId)].filter(Boolean)).size;
  const receivedTotal = quantities.reduce((sum, item) => sum + Number(item.receivedQuantity || 0), 0);
  const acceptedTotal = quality.reduce((sum, item) => sum + Number(item.acceptedQuantity || 0), 0);
  const linkingTotal = processes.reduce((sum, item) => sum + Number(item.completedQuantity || 0), 0);
  const statusCount = (status) => statuses.filter((item) => item.linkingStatus === status).length;
  const recentActivities = [
    ...quantities.map((record) => ({ ...record, title: 'Order Quantity', date: record.orderDate, amount: `${record.receivedQuantity || 0} kg received`, icon: ClipboardList })),
    ...quality.map((record) => ({ ...record, title: 'Quality Check', date: record.qualityCheckDate, amount: record.qualityStatus || 'Checked', icon: ClipboardCheck })),
    ...processes.map((record) => ({ ...record, title: 'Linking Process', date: record.linkingDate, amount: `${record.completedQuantity || 0} kg completed`, icon: Cog })),
    ...statuses.map((record) => ({ ...record, title: 'Linking Status', date: record.updatedDate, amount: record.linkingStatus || 'Updated', icon: RefreshCw })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Total Orders', value: orderCount, icon: ClipboardList, tone: 'pink' },
      { label: 'Received Quantity', value: `${receivedTotal.toLocaleString()} KG`, icon: Boxes, tone: 'blue' },
      { label: 'Accepted Quantity', value: `${acceptedTotal.toLocaleString()} KG`, icon: CheckCircle2, tone: 'green' },
      { label: 'Linking Completed', value: `${linkingTotal.toLocaleString()} KG`, icon: Activity, tone: 'orange' },
    ];
    const statusSummary = [
      { label: 'Pending', value: statusCount('Pending') },
      { label: 'In Progress', value: statusCount('In Progress') },
      { label: 'On Hold', value: statusCount('On Hold') },
      { label: 'Rejected', value: statusCount('Rejected') },
    ];
    const actions = [
      { label: 'Order Quantity', description: 'Record received and allocated quantities', icon: Boxes },
      { label: 'Quantity & Quality Check', description: 'Inspect and approve quantities', icon: ClipboardCheck },
      { label: 'Linking Process', description: 'Track machine and operator output', icon: Cog },
      { label: 'Linking Status Update', description: 'Update linking progress', icon: RefreshCw },
    ];
    return <div className="linking-page linking-dashboard">
      <section className="linking-dashboard-panel">
        <header className="linking-dashboard-heading"><div><p className="dashboard-eyebrow">PRODUCTION WORKSPACE</p><h1>Linking Manager Dashboard</h1><p>Monitor order quantities, quality inspection and linking progress</p></div></header>
        <div className="linking-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`linking-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="linking-dashboard-section"><h2>Linking Status Overview</h2><div className="linking-status-summary">{statusSummary.map(({ label, value }) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div></section>
        <section className="linking-dashboard-section"><h2>Quick Actions</h2><div className="linking-dashboard-actions">{actions.map(({ label, description, icon: Icon }) => <button key={label} type="button" onClick={() => onNavigate(label)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="linking-dashboard-section"><h2>Recent Linking Activities</h2>{recentActivities.length ? <div className="linking-activity-list">{recentActivities.map((record) => { const Icon = record.icon; return <article className="linking-activity" key={`${record.title}-${record.id}`}><span className="linking-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.title} · {record.customer || record.customerName || 'Order'}</strong><span>{record.productName || record.linkingMachine || record.orderId || 'Linking activity'}{record.orderId ? ` · Order ${record.orderId}` : ''}</span></div><b>{record.amount}</b></article>; })}</div> : <div className="linking-dashboard-empty"><ClipboardList aria-hidden="true" /><strong>No linking records yet</strong><span>Order quantity, quality and linking updates will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return <div className="linking-page">
    <div className="linking-page-heading"><div><p className="dashboard-eyebrow">PRODUCTION WORKSPACE</p><h1>Linking Manager</h1><p className="dashboard-subtitle">Manage linking quantities, quality checks, process and status.</p></div><div className="linking-total"><LinkIcon aria-hidden="true" /><strong>{quantities.length + quality.length + processes.length + statuses.length}</strong> records</div></div>
    {!orderIds.length && <p className="linking-hint">Create an order in Production Management → Production Count first. Its Order Number will appear in these forms.</p>}
    {modules.filter(({ title }) => title === activeSection).map(({ id, title, subtitle, icon: Icon, tone }) => {
      const current = editing?.type === id ? editing.record : null;
      const orderBound = true;
      const fields = [['orderId', 'Order ID *', 'order', 'Select Order ID', true], ...schema[id]];
      const titleFor = title;
      return <section className="linking-card" key={id}><div className="linking-section-heading"><span className={`linking-icon ${tone}`}><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{subtitle}</p></div></div>
        <form key={`${id}-${current?.id || 'new'}`} data-linking-form={id} className="linking-form" onChange={(event) => {
          if (id === 'quantities') {
            const vals = Object.fromEntries(new FormData(event.currentTarget).entries());
            setQuantityDraft({ receivedQuantity: vals.receivedQuantity || '', allocatedQuantity: vals.allocatedQuantity || '' });
          }
          if (id === 'processes') {
            const vals = Object.fromEntries(new FormData(event.currentTarget).entries());
            setProcessDraft({ allocatedQuantity: orderQty?.allocatedQuantity || '', completedQuantity: vals.completedQuantity || '' });
          }
          if (id === 'statuses') setSelectedOrderId(new FormData(event.currentTarget).get('orderId') || '');
        }} onSubmit={(event) => save(event, id)}>
          <div className="linking-fields">
            {fields.map((field) => renderField(id, field, current))}
            {id === 'quantities' && <label className="linking-field">Balance Quantity (KG)<input value={Math.max(0, Number(quantityDraft.receivedQuantity || 0) - Number(quantityDraft.allocatedQuantity || 0))} placeholder="Auto calculate" readOnly /></label>}
            {id === 'quality' && <fieldset className="linking-radio-group full"><legend>Quality Status *</legend>{['Approved', 'Partially Approved', 'Rejected'].map((status) => <label key={status}><input type="radio" name="qualityStatus" value={status} defaultChecked={current?.qualityStatus ? current.qualityStatus === status : status === 'Approved'} />{status}</label>)}</fieldset>}
            {id === 'processes' && <><label className="linking-field">Customer Name<input value={order?.customer || order?.customerName || current?.customerName || ''} placeholder="Auto Fetch" readOnly /></label><label className="linking-field">Allocated Quantity (KG)<input value={orderQty?.allocatedQuantity || current?.allocatedQuantity || ''} placeholder="Auto Fetch" readOnly /></label><label className="linking-field">Pending Quantity (KG)<input value={Math.max(0, Number(orderQty?.allocatedQuantity || current?.allocatedQuantity || 0) - Number(processDraft.completedQuantity || 0))} placeholder="Auto Calculate" readOnly /></label></>}
            {id === 'statuses' && <label className="linking-field">Customer Name<input value={order?.customer || order?.customerName || current?.customerName || ''} placeholder="Auto Fetch" readOnly /></label>}
          </div>
          <div className="linking-form-actions">{current && <button className="linking-cancel" type="button" onClick={() => setEditing(null)}>Cancel</button>}<button className={`linking-submit ${tone}`} type="submit" disabled={!customerNames.length || (orderBound && !orderIds.length)}><Plus aria-hidden="true" />{current ? `Update ${title}` : id === 'quantities' ? 'Submit Order Quantity' : id === 'quality' ? 'Submit Quality Check' : id === 'processes' ? 'Submit Linking Details' : 'Update Status'}</button></div>
        </form>{renderRecords(id, titleFor)}
      </section>;
    })}
    {notice && <p className="linking-notice" role="status">{notice}</p>}
  </div>;
}
