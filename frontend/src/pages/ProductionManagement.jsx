import React, { useMemo, useState } from 'react';
import { Activity, Boxes, Check, ClipboardCheck, ClipboardList, Factory, Package, PackageCheck, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import './production-management.css';

const sections = [
  { id: 'counts', title: 'Production Count', hint: 'Track order targets and completed production.', icon: Factory, tone: 'pink' },
  { id: 'requirements', title: 'Yarn Requirement', hint: 'Plan yarn needs against available store stock.', icon: Package, tone: 'blue' },
  { id: 'returns', title: 'Yarn Return to Store', hint: 'Record used, returned and damaged yarn.', icon: RotateCcw, tone: 'green' },
  { id: 'updates', title: 'Production Update', hint: 'Record a daily production floor update.', icon: Check, tone: 'orange' },
];

const fields = {
  counts: [
    ['orderNumber', 'Order Number *', 'text', 'Enter order number', true], ['productName', 'Product Name *', 'text', 'Enter product name', true],
    ['orderQuantity', 'Order Quantity', 'number', '0'], ['targetProduction', 'Target Production', 'number', '0'],
    ['completedQuantity', 'Completed Quantity', 'number', '0'], ['productionStartDate', 'Production Start Date', 'date', 'Select date...'],
  ],
  requirements: [
    ['orderNumber', 'Order Number *', 'text', 'Enter order number', true], ['productName', 'Product Name *', 'text', 'Enter product name', true],
    ['yarnName', 'Yarn Name *', 'text', 'Enter yarn name', true], ['shadeNumber', 'Shade Number', 'text', 'Enter shade number'],
    ['requiredQuantity', 'Required Quantity (KG)', 'number', '0', true], ['requiredDate', 'Required Date', 'date', 'Select date...'],
  ],
  returns: [
    ['orderNumber', 'Order Number *', 'text', 'Enter order number', true], ['yarnName', 'Yarn Name *', 'text', 'Enter yarn name', true],
    ['shadeNumber', 'Shade Number', 'text', 'Enter shade number'], ['usedQuantity', 'Used Quantity (KG)', 'number', 'Enter quantity'],
    ['returnQuantity', 'Return Quantity (KG)', 'number', 'Enter quantity'], ['damagedQuantity', 'Damaged Quantity (KG)', 'number', 'Enter quantity'],
    ['returnDate', 'Return Date', 'date', 'Select date...'], ['returnCondition', 'Return Condition', 'select', 'Select condition'],
    ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
  ],
  updates: [
    ['orderNumber', 'Order Number *', 'text', 'Enter order number', true], ['productName', 'Product Name *', 'text', 'Enter product name', true],
    ['productionDate', 'Production Date *', 'date', 'Select date...', true], ['shift', 'Shift', 'select', 'Select shift'],
    ['producedQuantity', 'Produced Quantity', 'number', 'Enter quantity'], ['rejectedQuantity', 'Rejected Quantity', 'number', 'Enter quantity'],
    ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
  ],
};

export default function ProductionManagement({ customers, stocks, issues, counts, requirements, returns, updates, activeSection = 'Dashboard', onNavigate = () => {}, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [returnLookup, setReturnLookup] = useState({ customer: '', orderNumber: '', yarnName: '', shadeNumber: '' });
  const [countDraft, setCountDraft] = useState({ orderQuantity: '', targetProduction: '', completedQuantity: '' });
  const customerNames = customers.map((customer) => typeof customer === 'string' ? customer : customer.name);
  const datasets = { counts, requirements, returns, updates };
  const previousIssued = useMemo(() => issues.filter((item) => item.customer === returnLookup.customer && (item.orderNumber || '') === returnLookup.orderNumber && item.productName.toLowerCase() === returnLookup.yarnName.toLowerCase() && (item.shadeNumber || '').toLowerCase() === returnLookup.shadeNumber.toLowerCase()).reduce((sum, item) => sum + Number(item.takenQuantity || 0), 0), [issues, returnLookup]);
  const availableStock = useMemo(() => stocks.filter((item) => item.productName.toLowerCase() === returnLookup.yarnName.toLowerCase() && (item.shadeNumber || '').toLowerCase() === returnLookup.shadeNumber.toLowerCase()).reduce((sum, item) => sum + Number(item.availableStock || 0), 0), [stocks, returnLookup]);

  function submit(event, id) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (id === 'counts') values.pendingQuantity = String(Math.max(0, Number(values.targetProduction || values.orderQuantity || 0) - Number(values.completedQuantity || 0)));
    if (id === 'requirements') values.availableStock = String(availableStock);
    if (id === 'returns') values.issuedQuantity = String(previousIssued);
    const old = editing?.section === id ? editing.record : null;
    const record = { ...old, ...values, id: old?.id || crypto.randomUUID() };
    old ? onUpdate(id, record) : onAdd(id, record);
    event.currentTarget.reset();
    setEditing(null);
    setReturnLookup({ customer: '', orderNumber: '', yarnName: '', shadeNumber: '' });
    setNotice(`${sections.find((section) => section.id === id).title} ${old ? 'updated' : 'saved'} successfully.`);
  }

  function startEdit(id, record) {
    setEditing({ section: id, record });
    if (id === 'counts') setCountDraft({ orderQuantity: record.orderQuantity || '', targetProduction: record.targetProduction || '', completedQuantity: record.completedQuantity || '' });
    if (id === 'returns') setReturnLookup({ customer: record.customer, orderNumber: record.orderNumber || '', yarnName: record.yarnName || '', shadeNumber: record.shadeNumber || '' });
    setNotice('');
    requestAnimationFrame(() => document.querySelector(`[data-production-form="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function changeReturnLookup(event) {
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setReturnLookup({ customer: values.customer || '', orderNumber: (values.orderNumber || '').trim(), yarnName: (values.yarnName || '').trim(), shadeNumber: (values.shadeNumber || '').trim() });
  }

  function renderField(id, [name, label, type, placeholder, required = false]) {
    const value = editing?.section === id ? editing.record[name] : undefined;
    if (name === 'customer') return <label className="production-field" key={name}>{label}<select name={name} defaultValue={value || ''} required={required}><option value="" disabled>Select customer</option>{customerNames.map((customer) => <option key={customer}>{customer}</option>)}</select></label>;
    if (name === 'returnCondition' || name === 'shift') {
      const options = name === 'returnCondition' ? ['Good', 'Damaged', 'Wet', 'Mixed / Other'] : ['Morning', 'Evening', 'Night'];
      return <label className="production-field" key={name}>{label}<select name={name} defaultValue={value || ''}><option value="" disabled>{placeholder}</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
    }
    if (type === 'textarea') return <label className="production-field full" key={name}>{label}<textarea name={name} rows="3" placeholder={placeholder} defaultValue={value || ''} /></label>;
    const lookup = id === 'returns' && ['customer', 'orderNumber', 'yarnName', 'shadeNumber'].includes(name);
    return <label className={`production-field${['orderNumber','productName','yarnName','remarks'].includes(name) ? ' full' : ''}`} key={name}>{label}<input name={name} type={type} min={type === 'number' ? '0' : undefined} step={type === 'number' ? '0.01' : undefined} placeholder={placeholder} defaultValue={value ?? ''} required={required} onChange={lookup ? changeReturnLookup : undefined} /></label>;
  }

  const completedQuantity = counts.reduce((sum, record) => sum + Number(record.completedQuantity || 0), 0);
  const targetQuantity = counts.reduce((sum, record) => sum + Number(record.targetProduction || record.orderQuantity || 0), 0);
  const requiredYarn = requirements.reduce((sum, record) => sum + Number(record.requiredQuantity || 0), 0);
  const returnedYarn = returns.reduce((sum, record) => sum + Number(record.returnQuantity || 0), 0);
  const progress = targetQuantity ? Math.min(100, Math.round((completedQuantity / targetQuantity) * 100)) : 0;
  const recentActivities = [
    ...counts.map((record) => ({ ...record, title: 'Production Count', amount: `${record.completedQuantity || 0} / ${record.targetProduction || record.orderQuantity || 0}`, date: record.productionStartDate, icon: ClipboardCheck })),
    ...requirements.map((record) => ({ ...record, title: 'Yarn Requirement', amount: `${record.requiredQuantity || 0} kg`, date: record.requiredDate, icon: Boxes })),
    ...returns.map((record) => ({ ...record, title: 'Yarn Return', amount: `${record.returnQuantity || 0} kg`, date: record.returnDate, icon: RotateCcw })),
    ...updates.map((record) => ({ ...record, title: 'Production Update', amount: `${record.producedQuantity || 0}`, date: record.productionDate, icon: Factory })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Total Production Orders', value: counts.length, icon: ClipboardList, tone: 'pink' },
      { label: 'Completed Quantity', value: completedQuantity.toLocaleString(), icon: PackageCheck, tone: 'blue' },
      { label: 'Yarn Required', value: `${requiredYarn.toLocaleString()} KG`, icon: Package, tone: 'orange' },
      { label: 'Yarn Returned', value: `${returnedYarn.toLocaleString()} KG`, icon: RotateCcw, tone: 'green' },
    ];
    const actions = [
      { label: 'Production Count', description: 'Track target and completed quantity', icon: ClipboardCheck },
      { label: 'Yarn Requirement', description: 'Plan yarn requirements', icon: Boxes },
      { label: 'Yarn Return to Store', description: 'Track used and damaged yarn', icon: PackageCheck },
      { label: 'Production Update', description: 'Record daily factory output', icon: Factory },
    ];
    return <div className="production-page production-dashboard">
      <section className="production-dashboard-panel">
        <header className="production-dashboard-heading"><div><h1>Production Dashboard</h1><p>Monitor production output, yarn requirements and returns</p></div></header>
        <div className="production-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`production-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="production-dashboard-section"><h2>Production Overview</h2><div className="production-progress-card"><div><strong>Production Progress</strong><span>{progress}%</span></div><div className="production-progress-track"><i style={{ width: `${progress}%` }} /></div><footer><span>Completed: {completedQuantity}</span><span>Pending: {Math.max(0, targetQuantity - completedQuantity)}</span></footer></div></section>
        <section className="production-dashboard-section"><h2>Quick Actions</h2><div className="production-dashboard-actions">{actions.map(({ label, description, icon: Icon }) => <button key={label} type="button" onClick={() => onNavigate(label)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="production-dashboard-section"><h2>Recent Production Activities</h2>{recentActivities.length ? <div className="production-activity-list">{recentActivities.map((record) => { const Icon = record.icon; return <article className="production-activity" key={`${record.title}-${record.id}`}><span className="production-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.title} · {record.customer || 'Production'}</strong><span>{record.productName || record.yarnName || 'Factory activity'}{record.orderNumber ? ` · Order ${record.orderNumber}` : ''}</span></div><b>{record.amount}</b></article>; })}</div> : <div className="production-dashboard-empty"><ClipboardList aria-hidden="true" /><strong>No production records yet</strong><span>Your production activities will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return <div className="production-page">
    <div className="production-page-heading"><div><p className="dashboard-eyebrow">FACTORY WORKSPACE</p><h1>Production Management</h1><p className="dashboard-subtitle">Count output, plan yarn and record returns and production updates.</p></div><div className="production-count-badge"><Factory aria-hidden="true" /><strong>{counts.length + requirements.length + returns.length + updates.length}</strong> records</div></div>
    {!customers.length && <p className="production-hint">Add customers in Customer Management before entering production records.</p>}
    {sections.filter(({ title }) => title === activeSection).map(({ id, title, hint, icon: Icon, tone }) => {
      const recordList = datasets[id];
      const currentEdit = editing?.section === id ? editing.record : null;
      const schema = id === 'counts' || id === 'requirements' ? [['customer', 'Customer Name *', 'select', 'Select customer', true], ...fields[id]] : id === 'returns' ? [['customer', 'Customer Name *', 'select', 'Select customer', true], ...fields[id]] : [['customer', 'Customer Name *', 'select', 'Select customer', true], ...fields[id]];
      return <section className="production-card" key={id}>
        <div className="production-section-heading"><span className={`production-icon ${tone}`}><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{hint}</p></div></div>
        <form key={`${id}-${currentEdit?.id || 'new'}`} data-production-form={id} className="production-form" onChange={(event) => {
          if (id === 'returns' || id === 'requirements') changeReturnLookup(event);
          if (id === 'counts') {
            const values = Object.fromEntries(new FormData(event.currentTarget).entries());
            setCountDraft({ orderQuantity: values.orderQuantity || '', targetProduction: values.targetProduction || '', completedQuantity: values.completedQuantity || '' });
          }
        }} onSubmit={(event) => submit(event, id)}>
          <div className="production-fields">{schema.map((field) => renderField(id, field))}
            {id === 'counts' && <label className="production-field">Pending Quantity<input value={Math.max(0, Number(countDraft.targetProduction || countDraft.orderQuantity || 0) - Number(countDraft.completedQuantity || 0))} placeholder="Auto calculated" readOnly /></label>}
            {id === 'requirements' && <label className="production-field">Available Stock (KG)<input value={availableStock || (currentEdit ? currentEdit.availableStock : '')} placeholder="Auto fetched from store" readOnly /></label>}
            {id === 'returns' && <><label className="production-field">Issued Quantity (KG)<input value={previousIssued || (currentEdit ? currentEdit.issuedQuantity : '')} placeholder="Auto fetched" readOnly /></label><label className="production-field">Previously Returned (KG)<input value={returns.filter((item) => item.id !== currentEdit?.id && item.customer === returnLookup.customer && item.orderNumber === returnLookup.orderNumber && item.yarnName === returnLookup.yarnName).reduce((sum, item) => sum + Number(item.returnQuantity || 0), 0) || ''} placeholder="Auto fetched" readOnly /></label></>}
          </div>
          <div className="production-form-actions">{currentEdit && <button className="production-cancel" type="button" onClick={() => setEditing(null)}>Cancel</button>}<button className={`production-submit ${tone}`} type="submit" disabled={!customers.length}><Plus aria-hidden="true" />{currentEdit ? `Update ${title}` : id === 'counts' ? 'Save Production Count' : id === 'requirements' ? 'Save Yarn Requirement' : id === 'returns' ? 'Submit Yarn Return' : 'Save Production Update'}</button></div>
        </form>
        <div className="production-records">{recordList.length ? recordList.map((record) => <article className="production-record" key={record.id}><div><strong>{record.customer}</strong><span>{record.productName || record.yarnName || 'Production update'}{record.orderNumber ? ` · Order ${record.orderNumber}` : ''}</span></div><div className="production-record-value"><small>{id === 'counts' ? 'Completed / Target' : id === 'requirements' ? 'Required / Available' : id === 'returns' ? 'Returned / Damaged' : 'Produced quantity'}</small><b>{id === 'counts' ? `${record.completedQuantity || 0} / ${record.targetProduction || record.orderQuantity || 0}` : id === 'requirements' ? `${record.requiredQuantity || 0} / ${record.availableStock || 0} kg` : id === 'returns' ? `${record.returnQuantity || 0} / ${record.damagedQuantity || 0} kg` : `${record.producedQuantity || 0}`}</b></div><div className="production-record-actions"><button type="button" aria-label={`Edit ${title} record`} onClick={() => startEdit(id, record)}><Pencil aria-hidden="true" /></button><button type="button" aria-label={`Delete ${title} record`} onClick={() => onDelete(id, record.id)}><Trash2 aria-hidden="true" /></button></div></article>) : <div className="production-empty">Saved {title.toLowerCase()} records will appear here.</div>}</div>
      </section>;
    })}
    {notice && <p className="production-notice" role="status">{notice}</p>}
  </div>;
}
