import React, { useMemo, useState } from 'react';
import { Check, ClipboardList, Droplets, Pencil, Plus, Printer, Ruler, Trash2 } from 'lucide-react';
import './printing-management.css';

const sections = [
  { id: 'paste', title: 'Print Paste Quantity', icon: Printer, tone: 'pink' },
  { id: 'statuses', title: 'Printing Status Update', icon: Check, tone: 'blue' },
  { id: 'sizes', title: 'Size Wise Allocation', icon: ClipboardList, tone: 'green' },
];
const sizes = ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
const pasteTypes = ['Water Based', 'Plastisol', 'Silicone', 'Puff', 'Glitter', 'Other'];
const printStatuses = ['Pending', 'In Progress', 'On Hold', 'Completed', 'Rejected'];

export default function PrintingManagement({ orders, pastes, statuses, allocations, activeSection = 'Dashboard', onNavigate = () => {}, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [pasteDraft, setPasteDraft] = useState({ requiredPasteQuantity: '', preparedPasteQuantity: '', usedPasteQuantity: '' });
  const [statusDraft, setStatusDraft] = useState({ targetQuantity: '', printedQuantity: '' });
  const [sizeDraft, setSizeDraft] = useState({ totalOrderQuantity: '', ...Object.fromEntries(sizes.map((size) => [`size${size}`, ''])) });
  const orderIds = useMemo(() => [...new Set(orders.map((order) => order.orderNumber).filter(Boolean))], [orders]);
  const order = orders.find((item) => item.orderNumber === selectedOrderId);
  const lists = { paste: pastes, statuses, sizes: allocations };

  function save(event, type) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'paste') values.balancePasteQuantity = String(Math.max(0, Number(values.preparedPasteQuantity || 0) - Number(values.usedPasteQuantity || 0)));
    if (type === 'statuses') values.pendingQuantity = String(Math.max(0, Number(values.targetQuantity || 0) - Number(values.printedQuantity || 0)));
    if (type === 'sizes') {
      values.totalAllocatedQuantity = String(sizes.reduce((sum, size) => sum + Number(values[`size${size}`] || 0), 0));
      values.remainingQuantity = String(Math.max(0, Number(values.totalOrderQuantity || 0) - Number(values.totalAllocatedQuantity)));
    }
    const current = editing?.type === type ? editing.record : null;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    current ? onUpdate(type, record) : onAdd(type, record);
    event.currentTarget.reset();
    setEditing(null);
    setSelectedOrderId('');
    setPasteDraft({ requiredPasteQuantity: '', preparedPasteQuantity: '', usedPasteQuantity: '' });
    setStatusDraft({ targetQuantity: '', printedQuantity: '' });
    setSizeDraft({ totalOrderQuantity: '', ...Object.fromEntries(sizes.map((size) => [`size${size}`, ''])) });
    setNotice(`${sections.find((section) => section.id === type).title} ${current ? 'updated' : 'saved'} successfully.`);
  }

  function beginEdit(type, record) {
    setEditing({ type, record });
    setSelectedOrderId(record.orderId || '');
    if (type === 'paste') setPasteDraft({ requiredPasteQuantity: record.requiredPasteQuantity || '', preparedPasteQuantity: record.preparedPasteQuantity || '', usedPasteQuantity: record.usedPasteQuantity || '' });
    if (type === 'statuses') setStatusDraft({ targetQuantity: record.targetQuantity || '', printedQuantity: record.printedQuantity || '' });
    if (type === 'sizes') setSizeDraft({ totalOrderQuantity: record.totalOrderQuantity || '', ...Object.fromEntries(sizes.map((size) => [`size${size}`, record[`size${size}`] ?? ''])) });
    setNotice('');
    requestAnimationFrame(() => document.querySelector(`[data-print-form="${type}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function updateDraft(type, event) {
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'paste') setPasteDraft({ requiredPasteQuantity: values.requiredPasteQuantity || '', preparedPasteQuantity: values.preparedPasteQuantity || '', usedPasteQuantity: values.usedPasteQuantity || '' });
    if (type === 'statuses') setStatusDraft({ targetQuantity: values.targetQuantity || '', printedQuantity: values.printedQuantity || '' });
    if (type === 'sizes') setSizeDraft({ totalOrderQuantity: values.totalOrderQuantity || '', ...Object.fromEntries(sizes.map((size) => [`size${size}`, values[`size${size}`] || ''])) });
  }

  function orderSelect(record) { return <label className="printing-field">Order ID *<select name="orderId" defaultValue={record?.orderId || ''} required onChange={(event) => setSelectedOrderId(event.target.value)}><option value="" disabled>Select Order ID</option>{orderIds.map((id) => <option key={id}>{id}</option>)}</select></label>; }
  function autoField(label, name, record, source) { return <label className="printing-field">{label}<input name={name} value={source || record?.[name] || ''} placeholder="Auto Fetch" readOnly /></label>; }
  function orderProduct(record) { return autoField('Product Name *', 'productName', record, order?.productName); }
  function customer(record) { return autoField('Customer Name', 'customerName', record, order?.customer || order?.customerName); }

  function renderList(type) {
    const records = lists[type];
    return <div className="printing-record-list">{records.length ? records.map((record) => <article className="printing-record" key={record.id}><div className="printing-record-main"><strong>{record.orderId} · {record.customerName || 'Order'}</strong><span>{record.productName || record.printDesign || record.printStatus || 'Printing record'}</span></div><div className="printing-record-value"><small>{type === 'paste' ? 'Paste balance' : type === 'statuses' ? 'Printed / Pending' : 'Allocated / Remaining'}</small><b>{type === 'paste' ? `${record.balancePasteQuantity || 0} kg` : type === 'statuses' ? `${record.printedQuantity || 0} / ${record.pendingQuantity || 0}` : `${record.totalAllocatedQuantity || 0} / ${record.remainingQuantity || 0}`}</b></div><div className="printing-record-actions"><button type="button" aria-label={`Edit ${sections.find((section) => section.id === type).title}`} onClick={() => beginEdit(type, record)}><Pencil aria-hidden="true" /></button><button type="button" aria-label="Delete printing record" onClick={() => onDelete(type, record.id)}><Trash2 aria-hidden="true" /></button></div></article>) : <p className="printing-empty">Saved records will appear here.</p>}</div>;
  }

  const printingOrderCount = new Set([...pastes, ...statuses, ...allocations].map((record) => record.orderId).filter(Boolean)).size;
  const pastePrepared = pastes.reduce((sum, record) => sum + Number(record.preparedPasteQuantity || 0), 0);
  const printedQuantity = statuses.reduce((sum, record) => sum + Number(record.printedQuantity || 0), 0);
  const statusCount = (status) => statuses.filter((record) => record.printStatus === status).length;
  const recentActivities = [
    ...pastes.map((record) => ({ ...record, title: 'Print Paste Quantity', date: record.preparedDate, detail: `${record.preparedPasteQuantity || 0} kg prepared`, icon: Droplets })),
    ...statuses.map((record) => ({ ...record, title: 'Printing Status', date: record.printingDate, detail: record.printStatus || `${record.printedQuantity || 0} pieces printed`, icon: Printer })),
    ...allocations.map((record) => ({ ...record, title: 'Size Wise Allocation', date: record.allocationDate, detail: `${record.totalAllocatedQuantity || 0} pieces allocated`, icon: Ruler })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Total Printing Orders', value: printingOrderCount, icon: ClipboardList, tone: 'pink' },
      { label: 'Paste Prepared', value: `${pastePrepared.toLocaleString()} KG`, icon: Droplets, tone: 'blue' },
      { label: 'Printed Quantity', value: printedQuantity.toLocaleString(), icon: Printer, tone: 'green' },
      { label: 'Size Allocations', value: allocations.length, icon: Ruler, tone: 'orange' },
    ];
    const statusSummary = [
      { label: 'Pending', value: statusCount('Pending') },
      { label: 'In Progress', value: statusCount('In Progress') },
      { label: 'Completed', value: statusCount('Completed') },
      { label: 'Rejected', value: statusCount('Rejected') },
    ];
    const actions = [
      { label: 'Print Paste Quantity', description: 'Prepare and track paste usage', icon: Droplets },
      { label: 'Printing Status Update', description: 'Track daily printing output', icon: Printer },
      { label: 'Size Wise Allocation', description: 'Allocate order quantity by size', icon: Ruler },
    ];
    return <div className="printing-page printing-dashboard">
      <section className="printing-dashboard-panel">
        <header className="printing-dashboard-heading"><div><p className="dashboard-eyebrow">PRINTING WORKSPACE</p><h1>Printing Dashboard</h1><p>Monitor print paste preparation, printing progress and size allocation</p></div></header>
        <div className="printing-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`printing-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="printing-dashboard-section"><h2>Printing Status Overview</h2><div className="printing-status-summary">{statusSummary.map(({ label, value }) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div></section>
        <section className="printing-dashboard-section"><h2>Quick Actions</h2><div className="printing-dashboard-actions">{actions.map(({ label, description, icon: Icon }) => <button key={label} type="button" onClick={() => onNavigate(label)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="printing-dashboard-section"><h2>Recent Printing Activities</h2>{recentActivities.length ? <div className="printing-activity-list">{recentActivities.map((record) => { const Icon = record.icon; return <article className="printing-activity" key={`${record.title}-${record.id}`}><span className="printing-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.title} · {record.customerName || 'Order'}</strong><span>{record.productName || record.printDesign || 'Printing activity'}{record.orderId ? ` · Order ${record.orderId}` : ''}</span></div><b>{record.detail}</b></article>; })}</div> : <div className="printing-dashboard-empty"><ClipboardList aria-hidden="true" /><strong>No printing records yet</strong><span>Printing activities and size allocations will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return <div className="printing-page">
    <div className="printing-page-heading"><div><p className="dashboard-eyebrow">PRINTING WORKSPACE</p><h1>Printing Manager</h1><p className="dashboard-subtitle">Track print paste, printing progress and size wise quantities.</p></div><div className="printing-record-count"><Printer aria-hidden="true" /><strong>{pastes.length + statuses.length + allocations.length}</strong> records</div></div>
    {!orderIds.length && <p className="printing-hint">Create an order in Production Management → Production Count first. Its Order Number will appear in these forms.</p>}
    {sections.filter(({ title }) => title === activeSection).map(({ id, title, icon: Icon, tone }) => {
      const record = editing?.type === id ? editing.record : null;
      return <section className="printing-card" key={id}><div className="printing-section-heading"><span className={`printing-icon ${tone}`}><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{id === 'paste' ? 'Prepare and track print paste usage.' : id === 'statuses' ? 'Update print completion and current status.' : 'Split the order quantity across sizes.'}</p></div></div>
        <form key={`${id}-${record?.id || 'new'}`} data-print-form={id} className="printing-form" onChange={(event) => { updateDraft(id, event); if (event.target.name === 'orderId') setSelectedOrderId(event.target.value); }} onSubmit={(event) => save(event, id)}>
          <div className="printing-fields">
            {orderSelect(record)}
            {id === 'paste' && <>
              {autoField('Customer Name *', 'customerName', record, order?.customer || order?.customerName)}{orderProduct(record)}
              <label className="printing-field">Print Design *<input name="printDesign" placeholder="Enter design name" defaultValue={record?.printDesign || ''} required /></label>
              <label className="printing-field">Print Paste Type *<select name="pasteType" defaultValue={record?.pasteType || ''} required><option value="" disabled>Select Type</option>{pasteTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
              <label className="printing-field">Required Paste Quantity (KG) *<input name="requiredPasteQuantity" type="number" min="0" step="0.01" placeholder="Enter quantity" value={pasteDraft.requiredPasteQuantity} onChange={(event) => setPasteDraft((state) => ({ ...state, requiredPasteQuantity: event.target.value }))} required /></label>
              <label className="printing-field">Prepared Paste Quantity (KG) *<input name="preparedPasteQuantity" type="number" min="0" step="0.01" placeholder="Enter quantity" value={pasteDraft.preparedPasteQuantity} onChange={(event) => setPasteDraft((state) => ({ ...state, preparedPasteQuantity: event.target.value }))} required /></label>
              <label className="printing-field">Used Paste Quantity (KG)<input name="usedPasteQuantity" type="number" min="0" step="0.01" placeholder="Enter quantity" value={pasteDraft.usedPasteQuantity} onChange={(event) => setPasteDraft((state) => ({ ...state, usedPasteQuantity: event.target.value }))} /></label>
              <label className="printing-field">Balance Paste Quantity (KG)<input value={Math.max(0, Number(pasteDraft.preparedPasteQuantity || 0) - Number(pasteDraft.usedPasteQuantity || 0))} placeholder="Auto Calculate" readOnly /></label>
              <label className="printing-field">Prepared Date *<input name="preparedDate" type="date" defaultValue={record?.preparedDate || ''} required /></label>
              <label className="printing-field full">Prepared By *<input name="preparedBy" placeholder="Employee Name" defaultValue={record?.preparedBy || ''} required /></label>
              <label className="printing-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter remarks" defaultValue={record?.remarks || ''} /></label>
            </>}
            {id === 'statuses' && <>
              {customer(record)}<label className="printing-field">Print Design<input name="printDesign" placeholder="Design Name" defaultValue={record?.printDesign || ''} /></label>
              <label className="printing-field">Target Quantity *<input name="targetQuantity" type="number" min="0" placeholder="Enter quantity" value={statusDraft.targetQuantity} onChange={(event) => setStatusDraft((state) => ({ ...state, targetQuantity: event.target.value }))} required /></label>
              <label className="printing-field">Printed Quantity *<input name="printedQuantity" type="number" min="0" placeholder="Enter quantity" value={statusDraft.printedQuantity} onChange={(event) => setStatusDraft((state) => ({ ...state, printedQuantity: event.target.value }))} required /></label>
              <label className="printing-field">Pending Quantity<input value={Math.max(0, Number(statusDraft.targetQuantity || 0) - Number(statusDraft.printedQuantity || 0))} placeholder="Auto Calculate" readOnly /></label>
              <label className="printing-field">Rejected Quantity<input name="rejectedQuantity" type="number" min="0" placeholder="Enter quantity" defaultValue={record?.rejectedQuantity || ''} /></label>
              <label className="printing-field">Printing Date *<input name="printingDate" type="date" defaultValue={record?.printingDate || ''} required /></label>
              <label className="printing-field">Operator Name *<input name="operatorName" placeholder="Operator Name" defaultValue={record?.operatorName || ''} required /></label>
              <label className="printing-field full">Printing Status *<select name="printStatus" defaultValue={record?.printStatus || ''} required><option value="" disabled>Select Status</option>{printStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label className="printing-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter printing remarks" defaultValue={record?.remarks || ''} /></label>
            </>}
            {id === 'sizes' && <>
              {autoField('Customer Name *', 'customerName', record, order?.customer || order?.customerName)}{orderProduct(record)}
              <label className="printing-field">Total Order Quantity *<input name="totalOrderQuantity" type="number" min="0" placeholder="Enter quantity" value={sizeDraft.totalOrderQuantity} onChange={(event) => setSizeDraft((state) => ({ ...state, totalOrderQuantity: event.target.value }))} required /></label>
              <div className="printing-size-heading full"><strong>Size Wise Quantity</strong><small>Enter the quantity allocated to each size.</small></div>
              {sizes.map((size) => <label className="printing-field" key={size}>{size} Quantity<input name={`size${size}`} type="number" min="0" placeholder="0" value={sizeDraft[`size${size}`]} onChange={(event) => setSizeDraft((state) => ({ ...state, [`size${size}`]: event.target.value }))} /></label>)}
              <div className="printing-quantity-summary full"><div><span>Total Allocated Quantity</span><strong>{sizes.reduce((sum, size) => sum + Number(sizeDraft[`size${size}`] || 0), 0)}</strong></div><div><span>Remaining Quantity</span><strong>{Math.max(0, Number(sizeDraft.totalOrderQuantity || 0) - sizes.reduce((sum, size) => sum + Number(sizeDraft[`size${size}`] || 0), 0))}</strong></div></div>
              <label className="printing-field full">Allocation Date *<input name="allocationDate" type="date" defaultValue={record?.allocationDate || ''} required /></label>
              <label className="printing-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter remarks" defaultValue={record?.remarks || ''} /></label>
            </>}
          </div>
          <div className="printing-form-actions">{record && <button className="printing-cancel" type="button" onClick={() => setEditing(null)}>Cancel</button>}<button className={`printing-submit ${tone}`} type="submit" disabled={!orderIds.length}><Plus aria-hidden="true" />{record ? `Update ${title}` : id === 'paste' ? 'Submit Paste Details' : id === 'statuses' ? 'Update Printing Status' : 'Submit Size Allocation'}</button></div>
        </form>{renderList(id)}
      </section>;
    })}
    {notice && <p className="printing-notice" role="status">{notice}</p>}
  </div>;
}
