import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, ClipboardCheck, ClipboardList, Package, PackageCheck, Pencil, Plus, RefreshCw, Truck, Trash2 } from 'lucide-react';
import './packing-management.css';

const sections = [
  { id: 'quality', title: 'Quality Check', subtitle: 'Inspect finished products before packing.', icon: ClipboardCheck, tone: 'blue' },
  { id: 'packing', title: 'Packing Details', subtitle: 'Record packed, damaged and dispatch-ready quantities.', icon: Package, tone: 'pink' },
  { id: 'statuses', title: 'Packing Status Update', subtitle: 'Update the packing progress for an order.', icon: Check, tone: 'green' },
];
const packingTypes = ['Box Packing', 'Poly Bag Packing', 'Carton Packing'];
const qualityStatuses = ['Approved', 'Partially Approved', 'Rejected'];
const packingStatuses = ['Pending', 'In Progress', 'Partially Packed', 'Ready to Dispatch', 'Completed', 'On Hold'];

export default function PackingManagement({ orders, qualityChecks, packingRecords, statusRecords, activeSection = 'Dashboard', onNavigate = () => {}, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [qualityDraft, setQualityDraft] = useState({ receivedQuantity: '', checkedQuantity: '', acceptedQuantity: '', rejectedQuantity: '' });
  const [packingDraft, setPackingDraft] = useState({ packingQuantity: '', damageQuantity: '' });
  const [statusPacked, setStatusPacked] = useState('');
  const orderIds = useMemo(() => [...new Set(orders.map((order) => order.orderNumber).filter(Boolean))], [orders]);
  const order = orders.find((item) => item.orderNumber === selectedOrderId);
  const approvedQuantity = qualityChecks.filter((item) => item.orderId === selectedOrderId && item.qualityStatus !== 'Rejected').reduce((sum, item) => sum + Number(item.acceptedQuantity || 0), 0);
  const packedTotal = packingRecords.filter((item) => item.orderId === selectedOrderId && item.id !== (editing?.type === 'packing' ? editing.record.id : null)).reduce((sum, item) => sum + Number(item.packingQuantity || 0), 0);
  const damageTotal = packingRecords.filter((item) => item.orderId === selectedOrderId && item.id !== (editing?.type === 'packing' ? editing.record.id : null)).reduce((sum, item) => sum + Number(item.damageQuantity || 0), 0);
  const totalOrderQuantity = Number(order?.targetProduction || order?.orderQuantity || 0);
  const lists = { quality: qualityChecks, packing: packingRecords, statuses: statusRecords };

  function save(event, type) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'packing') values.readyToDispatchQuantity = String(Math.max(0, Number(values.packingQuantity || 0) - Number(values.damageQuantity || 0)));
    if (type === 'statuses') {
      values.totalQuantity = String(totalOrderQuantity || editing?.record.totalQuantity || 0);
      values.damageQuantity = String(damageTotal);
      values.pendingPackingQuantity = String(Math.max(0, Number(values.totalQuantity) - Number(values.packedQuantity || 0) - Number(values.damageQuantity || 0)));
    }
    const current = editing?.type === type ? editing.record : null;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    current ? onUpdate(type, record) : onAdd(type, record);
    event.currentTarget.reset();
    setEditing(null);
    setSelectedOrderId('');
    setQualityDraft({ receivedQuantity: '', checkedQuantity: '', acceptedQuantity: '', rejectedQuantity: '' });
    setPackingDraft({ packingQuantity: '', damageQuantity: '' });
    setStatusPacked('');
    setNotice(`${sections.find((item) => item.id === type).title} ${current ? 'updated' : 'saved'} successfully.`);
  }

  function beginEdit(type, record) {
    setEditing({ type, record });
    setSelectedOrderId(record.orderId || '');
    if (type === 'quality') setQualityDraft({ receivedQuantity: record.receivedQuantity || '', checkedQuantity: record.checkedQuantity || '', acceptedQuantity: record.acceptedQuantity || '', rejectedQuantity: record.rejectedQuantity || '' });
    if (type === 'packing') setPackingDraft({ packingQuantity: record.packingQuantity || '', damageQuantity: record.damageQuantity || '' });
    if (type === 'statuses') setStatusPacked(record.packedQuantity || '');
    setNotice('');
    requestAnimationFrame(() => document.querySelector(`[data-packing-form="${type}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function orderSelect(record) { return <label className="packing-field">Order ID *<select name="orderId" defaultValue={record?.orderId || ''} required onChange={(event) => setSelectedOrderId(event.target.value)}><option value="" disabled>Select Order ID</option>{orderIds.map((id) => <option key={id}>{id}</option>)}</select></label>; }
  function autoField(label, name, record, value, full = false) { return <label className={`packing-field${full ? ' full' : ''}`}>{label}<input name={name} value={value || record?.[name] || ''} placeholder="Auto Fetch" readOnly /></label>; }
  function handleDraft(type, event) {
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'quality') setQualityDraft({ receivedQuantity: values.receivedQuantity || '', checkedQuantity: values.checkedQuantity || '', acceptedQuantity: values.acceptedQuantity || '', rejectedQuantity: values.rejectedQuantity || '' });
    if (type === 'packing') setPackingDraft({ packingQuantity: values.packingQuantity || '', damageQuantity: values.damageQuantity || '' });
    if (type === 'statuses') setStatusPacked(values.packedQuantity || '');
  }

  function renderRecords(type) {
    const records = lists[type];
    return <div className="packing-record-list">{records.length ? records.map((record) => <article className="packing-record" key={record.id}><div className="packing-record-main"><strong>{record.orderId} · {record.customerName || 'Order'}</strong><span>{record.productName || record.packingStatus || record.qualityStatus || sections.find((item) => item.id === type).title}</span></div><div className="packing-record-value"><small>{type === 'quality' ? 'Accepted / Rejected' : type === 'packing' ? 'Ready / Damage' : 'Packed / Pending'}</small><b>{type === 'quality' ? `${record.acceptedQuantity || 0} / ${record.rejectedQuantity || 0}` : type === 'packing' ? `${record.readyToDispatchQuantity || 0} / ${record.damageQuantity || 0}` : `${record.packedQuantity || 0} / ${record.pendingPackingQuantity || 0}`}</b></div><div className="packing-record-actions"><button type="button" aria-label="Edit packing record" onClick={() => beginEdit(type, record)}><Pencil aria-hidden="true" /></button><button type="button" aria-label="Delete packing record" onClick={() => onDelete(type, record.id)}><Trash2 aria-hidden="true" /></button></div></article>) : <p className="packing-empty">Saved records will appear here.</p>}</div>;
  }

  const packingOrderCount = new Set([...qualityChecks, ...packingRecords, ...statusRecords].map((record) => record.orderId).filter(Boolean)).size;
  const qualityApproved = qualityChecks.filter((record) => record.qualityStatus !== 'Rejected').reduce((sum, record) => sum + Number(record.acceptedQuantity || 0), 0);
  const packedQuantity = packingRecords.reduce((sum, record) => sum + Number(record.packingQuantity || 0), 0);
  const dispatchReady = packingRecords.reduce((sum, record) => sum + Number(record.readyToDispatchQuantity || 0), 0);
  const statusCount = (status) => statusRecords.filter((record) => record.packingStatus === status).length;
  const recentActivities = [
    ...qualityChecks.map((record) => ({ ...record, title: 'Quality Check', date: record.inspectionDate, detail: `${record.acceptedQuantity || 0} accepted`, icon: ClipboardCheck })),
    ...packingRecords.map((record) => ({ ...record, title: 'Packing Details', date: record.packingDate, detail: `${record.readyToDispatchQuantity || 0} ready · ${record.damageQuantity || 0} damage`, icon: Package })),
    ...statusRecords.map((record) => ({ ...record, title: 'Packing Status', date: record.updatedDate, detail: record.packingStatus || 'Updated', icon: RefreshCw })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Total Packing Orders', value: packingOrderCount, icon: ClipboardList, tone: 'pink' },
      { label: 'Quality Approved', value: qualityApproved.toLocaleString(), icon: CheckCircle2, tone: 'green' },
      { label: 'Packed Quantity', value: packedQuantity.toLocaleString(), icon: Package, tone: 'blue' },
      { label: 'Ready to Dispatch', value: dispatchReady.toLocaleString(), icon: Truck, tone: 'orange' },
    ];
    const statusSummary = [
      { label: 'Pending', value: statusCount('Pending') },
      { label: 'In Progress', value: statusCount('In Progress') },
      { label: 'Partially Packed', value: statusCount('Partially Packed') },
      { label: 'On Hold', value: statusCount('On Hold') },
    ];
    const actions = [
      { label: 'Quality Check', description: 'Inspect finished products', icon: ClipboardCheck, section: 'Quality Check' },
      { label: 'Packing Details', description: 'Record packing and damage', icon: Package, section: 'Packing Details' },
      { label: 'Dispatch Ready', description: 'View ready-to-dispatch orders', icon: PackageCheck, section: 'Packing Details' },
      { label: 'Packing Status', description: 'Update order packing progress', icon: RefreshCw, section: 'Packing Status Update' },
    ];
    return <div className="packing-page packing-dashboard">
      <section className="packing-dashboard-panel">
        <header className="packing-dashboard-heading"><div><p className="dashboard-eyebrow">PACKING WORKSPACE</p><h1>Packing Dashboard</h1><p>Monitor quality inspection, packing progress and dispatch readiness</p></div></header>
        <div className="packing-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`packing-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="packing-dashboard-section"><h2>Packing Status Overview</h2><div className="packing-status-summary">{statusSummary.map(({ label, value }) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div></section>
        <section className="packing-dashboard-section"><h2>Quick Actions</h2><div className="packing-dashboard-actions">{actions.map(({ label, description, icon: Icon, section }) => <button key={label} type="button" onClick={() => onNavigate(section)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="packing-dashboard-section"><h2>Recent Packing Activities</h2>{recentActivities.length ? <div className="packing-activity-list">{recentActivities.map((record) => { const Icon = record.icon; return <article className="packing-activity" key={`${record.title}-${record.id}`}><span className="packing-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.title} · {record.customerName || 'Order'}</strong><span>{record.productName || record.orderId || 'Packing activity'}{record.orderId ? ` · Order ${record.orderId}` : ''}</span></div><b>{record.detail}</b></article>; })}</div> : <div className="packing-dashboard-empty"><PackageCheck aria-hidden="true" /><strong>No packing records yet</strong><span>Quality checks and packing activities will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return <div className="packing-page">
    <div className="packing-page-heading"><div><p className="dashboard-eyebrow">PACKING WORKSPACE</p><h1>Packing Manager</h1><p className="dashboard-subtitle">Check quality, pack orders and prepare goods for dispatch.</p></div><div className="packing-total"><Package aria-hidden="true" /><strong>{qualityChecks.length + packingRecords.length + statusRecords.length}</strong> records</div></div>
    {!orderIds.length && <p className="packing-hint">Create an order in Production Management → Production Count first. Its Order Number will appear here.</p>}
    {sections.filter(({ title }) => title === activeSection).map(({ id, title, subtitle, icon: Icon, tone }) => {
      const current = editing?.type === id ? editing.record : null;
      return <section className="packing-card" key={id}><div className="packing-section-heading"><span className={`packing-icon ${tone}`}><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{subtitle}</p></div></div>
        <form key={`${id}-${current?.id || 'new'}`} data-packing-form={id} className="packing-form" onChange={(event) => { handleDraft(id, event); if (event.target.name === 'orderId') setSelectedOrderId(event.target.value); }} onSubmit={(event) => save(event, id)}>
          <div className="packing-fields">
            {orderSelect(current)}
            {id === 'quality' && <>
              {autoField('Customer Name', 'customerName', current, order?.customer || order?.customerName)}{autoField('Product Name *', 'productName', current, order?.productName)}
              <label className="packing-field">Inspection Date *<input type="date" name="inspectionDate" defaultValue={current?.inspectionDate || ''} required /></label>
              <label className="packing-field">Received Quantity *<input type="number" min="0" name="receivedQuantity" value={qualityDraft.receivedQuantity} onChange={(event) => setQualityDraft((state) => ({ ...state, receivedQuantity: event.target.value }))} placeholder="Enter quantity" required /></label>
              <label className="packing-field">Checked Quantity *<input type="number" min="0" name="checkedQuantity" value={qualityDraft.checkedQuantity} onChange={(event) => setQualityDraft((state) => ({ ...state, checkedQuantity: event.target.value }))} placeholder="Enter quantity" required /></label>
              <label className="packing-field">Accepted Quantity *<input type="number" min="0" name="acceptedQuantity" value={qualityDraft.acceptedQuantity} onChange={(event) => setQualityDraft((state) => ({ ...state, acceptedQuantity: event.target.value }))} placeholder="Enter quantity" required /></label>
              <label className="packing-field">Rejected Quantity<input type="number" min="0" name="rejectedQuantity" value={qualityDraft.rejectedQuantity} onChange={(event) => setQualityDraft((state) => ({ ...state, rejectedQuantity: event.target.value }))} placeholder="Enter quantity" /></label>
              <fieldset className="packing-radio-group full"><legend>Quality Status *</legend>{qualityStatuses.map((status) => <label key={status}><input type="radio" name="qualityStatus" value={status} defaultChecked={current?.qualityStatus ? current.qualityStatus === status : status === 'Approved'} />{status}</label>)}</fieldset>
              <label className="packing-field full">Checked By *<input name="checkedBy" placeholder="Inspector Name" defaultValue={current?.checkedBy || ''} required /></label>
              <label className="packing-field full">Defect Details<textarea name="defectDetails" rows="3" placeholder="Enter defect details" defaultValue={current?.defectDetails || ''} /></label>
            </>}
            {id === 'packing' && <>
              {autoField('Customer Name', 'customerName', current, order?.customer || order?.customerName)}{autoField('Product Name', 'productName', current, order?.productName)}
              <label className="packing-field">Packing Date *<input type="date" name="packingDate" defaultValue={current?.packingDate || ''} required /></label>
              {autoField('Quality Approved Quantity *', 'qualityApprovedQuantity', current, approvedQuantity || current?.qualityApprovedQuantity)}
              <label className="packing-field">Packing Quantity *<input type="number" min="0" name="packingQuantity" value={packingDraft.packingQuantity} onChange={(event) => setPackingDraft((state) => ({ ...state, packingQuantity: event.target.value }))} placeholder="Enter quantity" required /></label>
              <label className="packing-field">Damage Quantity<input type="number" min="0" name="damageQuantity" value={packingDraft.damageQuantity} onChange={(event) => setPackingDraft((state) => ({ ...state, damageQuantity: event.target.value }))} placeholder="Enter quantity" /></label>
              <label className="packing-field">Ready to Dispatch Quantity<input value={Math.max(0, Number(packingDraft.packingQuantity || 0) - Number(packingDraft.damageQuantity || 0))} placeholder="Auto Calculate" readOnly /></label>
              <fieldset className="packing-radio-group full"><legend>Packing Type</legend>{packingTypes.map((type) => <label key={type}><input type="radio" name="packingType" value={type} defaultChecked={current?.packingType ? current.packingType === type : type === 'Box Packing'} />{type}</label>)}</fieldset>
              <label className="packing-field">Number of Boxes<input name="numberOfBoxes" type="number" min="0" placeholder="Enter count" defaultValue={current?.numberOfBoxes || ''} /></label>
              <label className="packing-field">Number of Cartons<input name="numberOfCartons" type="number" min="0" placeholder="Enter count" defaultValue={current?.numberOfCartons || ''} /></label>
              <label className="packing-field full">Packed By *<input name="packedBy" placeholder="Employee Name" defaultValue={current?.packedBy || ''} required /></label>
              <label className="packing-field full">Damage Reason<textarea name="damageReason" rows="3" placeholder="Enter damage reason" defaultValue={current?.damageReason || ''} /></label>
              <label className="packing-field full">Remarks<textarea name="remarks" rows="3" placeholder="Additional remarks" defaultValue={current?.remarks || ''} /></label>
            </>}
            {id === 'statuses' && <>
              {autoField('Customer Name', 'customerName', current, order?.customer || order?.customerName)}
              {autoField('Total Quantity', 'totalQuantity', current, totalOrderQuantity || current?.totalQuantity)}
              <label className="packing-field">Packed Quantity<input type="number" min="0" name="packedQuantity" value={statusPacked} onChange={(event) => setStatusPacked(event.target.value)} placeholder="Auto Fetch" /></label>
              {autoField('Damage Quantity', 'damageQuantity', current, damageTotal || current?.damageQuantity)}
              <label className="packing-field">Pending Packing Quantity<input value={Math.max(0, totalOrderQuantity - Number(statusPacked || 0) - damageTotal)} placeholder="Auto Calculate" readOnly /></label>
              <label className="packing-field full">Packing Status *<select name="packingStatus" defaultValue={current?.packingStatus || ''} required><option value="" disabled>Select Status</option>{packingStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label className="packing-field">Updated Date *<input type="date" name="updatedDate" defaultValue={current?.updatedDate || ''} required /></label>
              <label className="packing-field">Updated By *<input name="updatedBy" placeholder="Employee Name" defaultValue={current?.updatedBy || ''} required /></label>
              <label className="packing-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter status remarks" defaultValue={current?.remarks || ''} /></label>
            </>}
          </div>
          <div className="packing-form-actions">{current && <button className="packing-cancel" type="button" onClick={() => setEditing(null)}>Cancel</button>}<button className={`packing-submit ${tone}`} type="submit" disabled={!orderIds.length}><Plus aria-hidden="true" />{current ? `Update ${title}` : id === 'quality' ? 'Submit Quality Check' : id === 'packing' ? 'Submit Packing Details' : 'Update Packing Status'}</button></div>
        </form>{renderRecords(id)}
      </section>;
    })}
    {notice && <p className="packing-notice" role="status">{notice}</p>}
  </div>;
}
