import React, { useMemo, useState } from 'react';
import { Activity, ArrowDownToLine, Boxes, ClipboardList, PackageCheck, Pencil, Plus, RotateCcw, Scale, Trash2, UserRound, Users } from 'lucide-react';
import './manager-management.css';

const returnConditions = ['Good', 'Damaged', 'Wet', 'Mixed / Other'];

function readForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function customerLabel(customer) {
  return typeof customer === 'string' ? customer : customer.name;
}

export default function ManagerManagement({ customers, assignments, issues, returns, activeSection = 'Dashboard', onNavigate = () => {}, onAddAssignment, onAddIssue, onAddReturn, onUpdateAssignment, onUpdateIssue, onUpdateReturn, onDeleteAssignment, onDeleteIssue, onDeleteReturn }) {
  const [notice, setNotice] = useState('');
  const [returnLookup, setReturnLookup] = useState({ customer: '', orderNumber: '', productName: '', shadeNumber: '' });
  const [usedQuantity, setUsedQuantity] = useState('');
  const [editing, setEditing] = useState(null);

  const previouslyTaken = useMemo(() => {
    const matches = (record) =>
      record.customer === returnLookup.customer &&
      (record.orderNumber || '') === returnLookup.orderNumber &&
      record.productName.toLowerCase() === returnLookup.productName.toLowerCase() &&
      (record.shadeNumber || '').toLowerCase() === returnLookup.shadeNumber.toLowerCase();
    const issued = issues.filter(matches).reduce((sum, record) => sum + Number(record.takenQuantity || 0), 0);
    const returned = returns.filter((record) => record.id !== (editing?.kind === 'return' ? editing.record.id : null) && matches(record)).reduce((sum, record) => sum + Number(record.returnQuantity || 0), 0);
    return Math.max(0, issued - returned);
  }, [issues, returns, returnLookup, editing]);

  function saveRecord(event, onAdd, onUpdate, kind, successText, extra = {}) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = readForm(form);
    const currentEdit = editing?.kind === kind ? editing.record : null;
    const record = { ...currentEdit, id: currentEdit?.id || crypto.randomUUID(), ...values, ...extra };
    if (currentEdit) onUpdate(record);
    else onAdd(record);
    form.reset();
    setEditing(null);
    setNotice(successText);
  }

  function handleReturnChange(event) {
    const values = readForm(event.currentTarget);
    setReturnLookup({
      customer: values.customer || '',
      orderNumber: (values.orderNumber || '').trim(),
      productName: (values.productName || '').trim(),
      shadeNumber: (values.shadeNumber || '').trim(),
    });
    if (event.target.name === 'usedQuantity') setUsedQuantity(event.target.value);
  }

  function handleReturnSubmit(event) {
    saveRecord(event, onAddReturn, onUpdateReturn, 'return', editing?.kind === 'return' ? 'Yarn return updated successfully.' : 'Yarn return saved successfully.', {
      previouslyTaken: String(previouslyTaken),
      availableToReturn: String(Math.max(0, previouslyTaken - Number(usedQuantity || 0))),
    });
    setReturnLookup({ customer: '', orderNumber: '', productName: '', shadeNumber: '' });
    setUsedQuantity('');
  }

  function selectCustomer(value = '') {
    return <select name="customer" defaultValue={value} required>
      <option value="" disabled>Select customer</option>
      {customers.map((customer) => {
        const name = customerLabel(customer);
        return <option value={name} key={typeof customer === 'string' ? customer : customer.id}>{name}</option>;
      })}
    </select>;
  }

  function startEdit(record, kind) {
    setEditing({ kind, record });
    if (kind === 'return') {
      setReturnLookup({ customer: record.customer, orderNumber: record.orderNumber || '', productName: record.productName || '', shadeNumber: record.shadeNumber || '' });
      setUsedQuantity(record.usedQuantity || '');
    }
    setNotice(`Editing ${kind === 'assignment' ? 'customer quantity' : kind === 'issue' ? 'yarn issue' : 'yarn return'}.`);
    requestAnimationFrame(() => document.querySelector(`[data-manager-form="${kind}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  const totalIssued = issues.reduce((sum, record) => sum + Number(record.takenQuantity || 0), 0);
  const totalReturned = returns.reduce((sum, record) => sum + Number(record.returnQuantity || 0), 0);
  const totalUsed = returns.length
    ? returns.reduce((sum, record) => sum + Number(record.usedQuantity || 0), 0)
    : Math.max(0, totalIssued - totalReturned);
  const recentActivities = [
    ...assignments.map((record) => ({ ...record, type: 'Customer Assignment', quantity: record.assignedQuantity, date: record.assignmentDate, icon: ClipboardList })),
    ...issues.map((record) => ({ ...record, type: 'Yarn Issue', quantity: record.takenQuantity, date: record.takenDate, icon: ArrowDownToLine })),
    ...returns.map((record) => ({ ...record, type: 'Yarn Return', quantity: record.returnQuantity, date: record.returnDate, icon: RotateCcw })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Customer Assignments', value: assignments.length, icon: Users, tone: 'pink' },
      { label: 'Total Yarn Issued', value: `${totalIssued.toLocaleString()} KG`, icon: ArrowDownToLine, tone: 'blue' },
      { label: 'Total Yarn Returned', value: `${totalReturned.toLocaleString()} KG`, icon: PackageCheck, tone: 'green' },
      { label: 'Total Yarn Used', value: `${totalUsed.toLocaleString()} KG`, icon: Scale, tone: 'orange' },
    ];
    const actions = [
      { label: 'Customer Wise Quantity', description: 'Assign yarn to customer orders', icon: ClipboardList },
      { label: 'Daily Yarn Issue', description: 'Record daily yarn issues', icon: Boxes },
      { label: 'Yarn Return', description: 'Record unused yarn returns', icon: PackageCheck },
      { label: 'Recent Activities', description: 'View recent transactions', icon: Activity, scroll: true },
    ];
    return <div className="manager-page manager-dashboard">
      <section className="manager-dashboard-panel">
        <header className="manager-dashboard-heading"><div><h1>Manager Dashboard</h1><p>Customer quantity assignment, yarn issue and return tracking</p></div></header>
        <div className="manager-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`manager-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="manager-dashboard-section"><h2>Quick Actions</h2><div className="manager-dashboard-actions">{actions.map(({ label, description, icon: Icon, scroll }) => <button key={label} type="button" onClick={() => scroll ? document.getElementById('manager-recent-activities')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : onNavigate(label)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="manager-dashboard-section" id="manager-recent-activities"><h2>Recent Manager Activities</h2>{recentActivities.length ? <div className="manager-activity-list">{recentActivities.map((record) => { const Icon = record.icon; return <article className="manager-activity" key={`${record.type}-${record.id}`}><span className="manager-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.type} · {record.customer}</strong><span>{record.productName}{record.orderNumber ? ` · Order ${record.orderNumber}` : ''}</span></div><b>{record.quantity || 0} kg</b></article>; })}</div> : <div className="manager-dashboard-empty"><ClipboardList aria-hidden="true" /><strong>No records yet</strong><span>Customer assignments, yarn issues and returns will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  function renderRecordList(records, onDelete, kind) {
    return records.length ? <div className="manager-record-list">
      {records.map((record) => <article className="manager-record" key={record.id}>
        <div><strong>{record.customer}</strong><span>{record.productName}{record.shadeNumber ? ` · ${record.shadeNumber}` : ''}{record.orderNumber ? ` · Order ${record.orderNumber}` : ''}</span></div>
        <div className="manager-record-value"><small>{kind === 'assignment' ? 'Assigned / Required' : kind === 'issue' ? 'Taken quantity' : 'Returned quantity'}</small><b>{kind === 'assignment' ? `${record.assignedQuantity} / ${record.totalRequiredQuantity} kg` : `${kind === 'issue' ? record.takenQuantity : record.returnQuantity} kg`}</b></div>
        <div className="manager-record-actions">
          <button type="button" className="manager-edit-button" aria-label={`Edit ${kind} for ${record.customer}`} onClick={() => startEdit(record, kind)}><Pencil aria-hidden="true" /></button>
          <button type="button" className="manager-delete-button" aria-label={`Remove ${kind} for ${record.customer}`} onClick={() => onDelete(record.id)}><Trash2 aria-hidden="true" /></button>
        </div>
      </article>)}
    </div> : <div className="manager-empty"><span>No records yet</span><small>Saved entries will appear here.</small></div>;
  }

  return (
    <div className="manager-page">
      <div className="manager-page-heading">
        <div><p className="dashboard-eyebrow">PRODUCTION WORKSPACE</p><h1>Manager Module</h1><p className="dashboard-subtitle">Assign customer quantities, track yarn issues and record returns.</p></div>
        <div className="manager-record-count"><ClipboardList aria-hidden="true" /><span><strong>{assignments.length + issues.length + returns.length}</strong> records</span></div>
      </div>

      {!customers.length && <p className="manager-customer-hint" role="status">Add customers in Customer Management before creating assignments, issues or returns.</p>}

      {activeSection === 'Customer Wise Quantity' && <section className="manager-card">
        <div className="manager-section-heading"><span className="manager-icon pink"><UserRound aria-hidden="true" /></span><div><h2>Customer Wise Quantity</h2><p>Assign required yarn quantity to a customer order.</p></div></div>
        <form key={editing?.kind === 'assignment' ? editing.record.id : 'new-assignment'} data-manager-form="assignment" className="manager-form" onSubmit={(event) => saveRecord(event, onAddAssignment, onUpdateAssignment, 'assignment', editing?.kind === 'assignment' ? 'Customer quantity updated successfully.' : 'Customer quantity saved successfully.')}>
          <label>Customer Name *{selectCustomer(editing?.kind === 'assignment' ? editing.record.customer : '')}</label>
          <label>Order Number<input name="orderNumber" defaultValue={editing?.kind === 'assignment' ? editing.record.orderNumber : ''} placeholder="Enter order number" /></label>
          <label>Product Name *<input name="productName" defaultValue={editing?.kind === 'assignment' ? editing.record.productName : ''} placeholder="Enter yarn name" required /></label>
          <label>Shade Number<input name="shadeNumber" defaultValue={editing?.kind === 'assignment' ? editing.record.shadeNumber : ''} placeholder="Enter shade number" /></label>
          <label>Total Required Quantity (KG)<input name="totalRequiredQuantity" type="number" min="0.01" step="0.01" defaultValue={editing?.kind === 'assignment' ? editing.record.totalRequiredQuantity : ''} placeholder="Enter required quantity" required /></label>
          <label>Assigned Quantity (KG)<input name="assignedQuantity" type="number" min="0.01" step="0.01" defaultValue={editing?.kind === 'assignment' ? editing.record.assignedQuantity : ''} placeholder="Enter assigned quantity" required /></label>
          <label>Assignment Date<input name="assignmentDate" type="date" defaultValue={editing?.kind === 'assignment' ? editing.record.assignmentDate : ''} /></label>
          <button className="manager-submit-button" type="submit" disabled={!customers.length}><Plus aria-hidden="true" />{editing?.kind === 'assignment' ? 'Update Customer Quantity' : 'Save Customer Quantity'}</button>
        </form>
        {renderRecordList(assignments, onDeleteAssignment, 'assignment')}
      </section>}

      {activeSection === 'Daily Yarn Issue' && <section className="manager-card">
        <div className="manager-section-heading"><span className="manager-icon blue"><ArrowDownToLine aria-hidden="true" /></span><div><h2>Daily Yarn Issue</h2><p>Record yarn quantity issued to a customer.</p></div></div>
        <form key={editing?.kind === 'issue' ? editing.record.id : 'new-issue'} data-manager-form="issue" className="manager-form" onSubmit={(event) => saveRecord(event, onAddIssue, onUpdateIssue, 'issue', editing?.kind === 'issue' ? 'Yarn issue updated successfully.' : 'Yarn issue saved successfully.')}>
          <label>Customer Name *{selectCustomer(editing?.kind === 'issue' ? editing.record.customer : '')}</label>
          <label>Order Number<input name="orderNumber" defaultValue={editing?.kind === 'issue' ? editing.record.orderNumber : ''} placeholder="Enter order number" /></label>
          <label>Product Name *<input name="productName" defaultValue={editing?.kind === 'issue' ? editing.record.productName : ''} placeholder="Enter yarn name" required /></label>
          <label>Shade Number<input name="shadeNumber" defaultValue={editing?.kind === 'issue' ? editing.record.shadeNumber : ''} placeholder="Enter shade number" /></label>
          <label>Taken Quantity (KG) *<input name="takenQuantity" type="number" min="0.01" step="0.01" defaultValue={editing?.kind === 'issue' ? editing.record.takenQuantity : ''} placeholder="Enter quantity" required /></label>
          <label>Taken Date *<input name="takenDate" type="date" defaultValue={editing?.kind === 'issue' ? editing.record.takenDate : ''} required /></label>
          <label>Taken By<input name="takenBy" defaultValue={editing?.kind === 'issue' ? editing.record.takenBy : ''} placeholder="Enter employee name" /></label>
          <label>Remarks<textarea name="remarks" rows="3" defaultValue={editing?.kind === 'issue' ? editing.record.remarks : ''} placeholder="Enter remarks" /></label>
          <button className="manager-submit-button secondary" type="submit" disabled={!customers.length}><Plus aria-hidden="true" />{editing?.kind === 'issue' ? 'Update Yarn Issue' : 'Submit Yarn Issue'}</button>
        </form>
        {renderRecordList(issues, onDeleteIssue, 'issue')}
      </section>}

      {activeSection === 'Yarn Return' && <section className="manager-card">
        <div className="manager-section-heading"><span className="manager-icon green"><RotateCcw aria-hidden="true" /></span><div><h2>Yarn Return to Store</h2><p>Record unused yarn returned from a customer order.</p></div></div>
        <form key={editing?.kind === 'return' ? editing.record.id : 'new-return'} data-manager-form="return" className="manager-form" onChange={handleReturnChange} onSubmit={handleReturnSubmit}>
          <label>Customer Name *{selectCustomer(editing?.kind === 'return' ? editing.record.customer : '')}</label>
          <label>Order Number<input name="orderNumber" defaultValue={editing?.kind === 'return' ? editing.record.orderNumber : ''} placeholder="Enter order number" /></label>
          <label>Product Name *<input name="productName" defaultValue={editing?.kind === 'return' ? editing.record.productName : ''} placeholder="Enter yarn name" required /></label>
          <label>Shade Number<input name="shadeNumber" defaultValue={editing?.kind === 'return' ? editing.record.shadeNumber : ''} placeholder="Enter shade number" /></label>
          <label>Previously Taken Quantity (KG)<input name="previouslyTaken" value={previouslyTaken ? previouslyTaken.toFixed(2) : ''} placeholder="Auto fetched" readOnly /></label>
          <label>Used Quantity (KG)<input name="usedQuantity" type="number" min="0" step="0.01" value={usedQuantity} placeholder="Enter used quantity" onChange={(event) => setUsedQuantity(event.target.value)} /></label>
          <label>Return Quantity (KG) *<input name="returnQuantity" type="number" min="0.01" max={Math.max(0, previouslyTaken - Number(usedQuantity || 0)) || undefined} step="0.01" defaultValue={editing?.kind === 'return' ? editing.record.returnQuantity : ''} placeholder="Enter return quantity" required /></label>
          <label>Return Date *<input name="returnDate" type="date" defaultValue={editing?.kind === 'return' ? editing.record.returnDate : ''} required /></label>
          <label>Return Condition<select name="returnCondition" defaultValue={editing?.kind === 'return' ? editing.record.returnCondition : ''}><option value="" disabled>Select condition</option>{returnConditions.map((condition) => <option key={condition}>{condition}</option>)}</select></label>
          <label>Remarks<textarea name="remarks" rows="3" defaultValue={editing?.kind === 'return' ? editing.record.remarks : ''} placeholder="Enter remarks" /></label>
          <button className="manager-submit-button green-button" type="submit" disabled={!customers.length}><Plus aria-hidden="true" />{editing?.kind === 'return' ? 'Update Yarn Return' : 'Submit Yarn Return'}</button>
        </form>
        {renderRecordList(returns, onDeleteReturn, 'return')}
      </section>}
      {notice && <p className="manager-global-notice" role="status">{notice}</p>}
    </div>
  );
}
