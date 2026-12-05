import React, { useEffect, useState } from 'react';
import { AlertCircle, CalendarDays, Check, CircleCheck, PackagePlus, Pencil, Plus, ShoppingCart, Trash2, Truck, Wallet } from 'lucide-react';
import './yarn-purchase.css';

const purchaseTypes = ['Cash', 'Credit', 'Bank Transfer', 'UPI', 'Cheque'];

const sections = [
  {
    title: 'Vendor Information',
    fields: [
      { name: 'companyName', label: 'Company Name', placeholder: 'Enter company name', required: true },
      { name: 'location', label: 'Location', placeholder: 'Enter location', required: true },
      { name: 'gstNumber', label: 'GST Number', placeholder: 'Enter GSTIN' },
      { name: 'phone', label: 'Phone Number', placeholder: 'Enter phone', type: 'tel', required: true },
      { name: 'companyEmail', label: 'Company Email', placeholder: 'Enter email', type: 'email', full: true },
    ],
  },
  {
    title: 'Yarn Information',
    fields: [
      { name: 'shadeNumber', label: 'Shade Number', placeholder: 'e.g. SH001', required: true },
      { name: 'productName', label: 'Product Name', placeholder: 'e.g. Cotton Yarn', required: true },
      { name: 'quality', label: 'Quality', placeholder: 'e.g. 30s', required: true },
      { name: 'ratePerKg', label: 'Rate / KG (₹)', placeholder: 'Enter rate', type: 'number', min: '0', step: '0.01', required: true },
      { name: 'cgst', label: 'CGST (%)', placeholder: '0', type: 'number', min: '0', step: '0.01' },
      { name: 'sgst', label: 'SGST (%)', placeholder: '0', type: 'number', min: '0', step: '0.01' },
    ],
  },
  {
    title: 'Purchase Information',
    fields: [
      { name: 'purchaseDate', label: 'Purchase Date', type: 'date', required: true },
      { name: 'purchaseKg', label: 'Purchase KG', placeholder: 'Enter quantity', type: 'number', min: '0.01', step: '0.01', required: true },
      { name: 'purchaseType', label: 'Purchase Type', type: 'select', required: true },
      { name: 'paidAmount', label: 'Paid Amount (₹)', placeholder: 'Enter amount', type: 'number', min: '0', step: '0.01', required: true },
      { name: 'stockCount', label: 'Stock Count (KG)', placeholder: 'Enter stock count', type: 'number', min: '0', step: '0.01', full: true, required: true },
    ],
  },
];

function readForm(form) {
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
}
function money(value) { return `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`; }

export default function YarnPurchase({ purchases, activeSection, onAddPurchase, onUpdatePurchase, onDeletePurchase }) {
  const [notice, setNotice] = useState('');
  const [editingPurchase, setEditingPurchase] = useState(null);

  useEffect(() => {
    if (!activeSection || activeSection === 'Dashboard') return;
    const sectionId = `yarn-section-${activeSection.toLowerCase().replaceAll(' ', '-')}`;
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeSection]);

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = readForm(form);
    if (editingPurchase) {
      onUpdatePurchase({ ...editingPurchase, ...values });
      setNotice('Yarn purchase updated successfully.');
    } else {
      onAddPurchase({ id: crypto.randomUUID(), ...values });
      setNotice('Yarn purchase saved successfully.');
    }
    form.reset();
    setEditingPurchase(null);
  }

  function startEditing(purchase) {
    setEditingPurchase(purchase);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const amountFor = (purchase) => {
    const base = Number(purchase.purchaseKg || 0) * Number(purchase.ratePerKg || 0);
    return base * (1 + (Number(purchase.cgst || 0) + Number(purchase.sgst || 0)) / 100);
  };
  const totalPurchaseAmount = purchases.reduce((sum, purchase) => sum + amountFor(purchase), 0);
  const totalPaidAmount = purchases.reduce((sum, purchase) => sum + Number(purchase.paidAmount || 0), 0);
  const pendingPayment = Math.max(0, totalPurchaseAmount - totalPaidAmount);
  const totalKg = purchases.reduce((sum, purchase) => sum + Number(purchase.purchaseKg || 0), 0);
  const totalVendors = new Set(purchases.map((purchase) => purchase.companyName?.trim()).filter(Boolean)).size;
  const paymentSummary = [
    ['Cash Purchases', 'Cash'], ['Credit Purchases', 'Credit'], ['Bank Transfer', 'Bank Transfer'],
    ['UPI / Cheque', ['UPI', 'Cheque']],
  ].map(([label, types]) => [label, purchases.filter((purchase) => Array.isArray(types) ? types.includes(purchase.purchaseType) : purchase.purchaseType === types).reduce((sum, purchase) => sum + amountFor(purchase), 0)]);

  if (activeSection === 'Dashboard') {
    const recent = [...purchases].sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || '')).slice(0, 5);
    const metrics = [
      ['Total Purchases', purchases.length, 'Saved purchase records', ShoppingCart, 'blue'],
      ['Total Vendors', totalVendors, 'Unique suppliers', Truck, 'green'],
      ['Total Yarn Purchased', `${totalKg.toLocaleString('en-IN')} KG`, 'Across all purchase records', PackagePlus, 'orange'],
      ['Total Purchase Amount', money(totalPurchaseAmount), 'Including CGST and SGST', Wallet, 'purple'],
      ['Total Paid Amount', money(totalPaidAmount), 'Payments recorded', CircleCheck, 'teal'],
      ['Pending Payment', money(pendingPayment), 'Outstanding balance', AlertCircle, 'red'],
    ];
    return <div className="yarn-page yarn-dashboard">
      <div className="yarn-page-heading"><div><p className="dashboard-eyebrow">PURCHASING WORKSPACE</p><h1>Yarn Purchase Dashboard</h1><p className="dashboard-subtitle">Monitor yarn purchases, vendor activity and stock availability.</p></div><span className="yarn-overview-badge">Overview</span></div>
      <section className="yarn-dashboard-card">
        <div className="yarn-dashboard-metrics">{metrics.map(([label, value, note, Icon, tone]) => <article className={`yarn-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><b>{label}</b><small>{note}</small></article>)}</div>
        <section className="yarn-dashboard-section"><h2>Recent Yarn Purchases</h2><div className="yarn-dashboard-table-wrap"><table className="yarn-dashboard-table"><thead><tr><th>Purchase Date</th><th>Vendor / Yarn</th><th>Quantity</th><th>Purchase Amount</th></tr></thead><tbody>{recent.map((purchase) => <tr key={purchase.id}><td>{purchase.purchaseDate}</td><td><strong>{purchase.companyName}</strong><small>{purchase.productName} · {purchase.shadeNumber}</small></td><td>{Number(purchase.purchaseKg || 0).toLocaleString('en-IN')} kg</td><td>{money(amountFor(purchase))}</td></tr>)}</tbody></table>{!recent.length && <div className="yarn-empty"><PackagePlus aria-hidden="true" /><strong>No purchases yet</strong><span>Saved yarn purchases will appear here.</span></div>}</div></section>
        <section className="yarn-dashboard-section"><h2>Purchase Summary</h2><div className="yarn-summary-table"><div className="head"><span>Details</span><span>Value</span></div>{paymentSummary.map(([label, value]) => <div key={label}><span>{label}</span><strong>{money(value)}</strong></div>)}</div></section>
      </section>
    </div>;
  }

  return (
    <div className="yarn-page">
      <div className="yarn-page-heading">
        <div>
          <p className="dashboard-eyebrow">PURCHASING WORKSPACE</p>
          <h1>Yarn Purchase</h1>
          <p className="dashboard-subtitle">Record vendor, yarn, purchase and stock details.</p>
        </div>
        <div className="yarn-record-count"><ShoppingCart aria-hidden="true" /><span><strong>{purchases.length}</strong> purchases</span></div>
      </div>

      <form className="yarn-purchase-form" key={editingPurchase?.id || 'new-purchase'} onSubmit={handleSubmit}>
        {sections.map((section) => <fieldset id={`yarn-section-${section.title.toLowerCase().replaceAll(' ', '-')}`} className="yarn-section" key={section.title}>
          <legend>{section.title}</legend>
          <div className="yarn-fields-grid">
            {section.fields.map((field) => <label className={field.full ? 'full' : ''} key={field.name}>
              <span>{field.label}</span>
              {field.type === 'select' ? (
                <select name={field.name} defaultValue={editingPurchase?.[field.name] || ''} required={field.required}>
                  <option value="" disabled>Select...</option>
                  {purchaseTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              ) : (
                <input
                  name={field.name}
                  type={field.type || 'text'}
                  defaultValue={editingPurchase?.[field.name] || ''}
                  placeholder={field.placeholder}
                  min={field.min}
                  step={field.step}
                  required={field.required}
                />
              )}
            </label>)}
          </div>
        </fieldset>)}
        <div className="yarn-form-footer">
          <p className="yarn-form-notice" role="status">{notice}</p>
          <div className="yarn-form-actions">
            {editingPurchase && <button type="button" className="yarn-cancel-edit" onClick={() => { setEditingPurchase(null); setNotice('Edit cancelled.'); }}>Cancel</button>}
            <button type="submit" className="yarn-save-button">{editingPurchase ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}{editingPurchase ? 'Update Yarn Purchase' : 'Save Yarn Purchase'}</button>
          </div>
        </div>
      </form>

      <section className="yarn-purchase-list">
        <div className="yarn-list-heading"><div><h2>Recent purchases</h2><p>Purchases recorded in this session</p></div><span className="yarn-list-icon"><Truck aria-hidden="true" /></span></div>
        {purchases.length ? <div className="yarn-table-wrap"><table className="yarn-table">
          <thead><tr><th>Vendor / Order</th><th>Yarn</th><th>Purchase date</th><th>Quantity</th><th>Paid amount</th><th aria-label="Actions" /></tr></thead>
          <tbody>{purchases.map((purchase) => <tr key={purchase.id}>
            <td><strong>{purchase.companyName}</strong></td>
            <td><strong>{purchase.productName}</strong><small>{purchase.shadeNumber} · {purchase.quality}</small></td>
            <td><span className="yarn-date"><CalendarDays aria-hidden="true" />{purchase.purchaseDate}</span></td>
            <td>{purchase.purchaseKg} kg</td>
            <td>₹{Number(purchase.paidAmount || 0).toLocaleString('en-IN')}</td>
            <td><div className="yarn-row-actions"><button type="button" className="yarn-edit-button" aria-label={`Edit purchase from ${purchase.companyName}`} onClick={() => startEditing(purchase)}><Pencil aria-hidden="true" /></button><button type="button" className="yarn-delete-button" aria-label={`Delete purchase from ${purchase.companyName}`} onClick={() => onDeletePurchase(purchase.id)}><Trash2 aria-hidden="true" /></button></div></td>
          </tr>)}</tbody>
        </table></div> : <div className="yarn-empty"><PackagePlus aria-hidden="true" /><strong>No yarn purchases yet</strong><span>Saved purchases will appear here.</span></div>}
      </section>
    </div>
  );
}
