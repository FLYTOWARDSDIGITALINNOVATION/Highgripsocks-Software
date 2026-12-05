import React, { useEffect, useState } from 'react';
import { AlertTriangle, Boxes, Check, ClipboardCheck, PackageCheck, Pencil, Plus, Trash2, Truck } from 'lucide-react';
import './store-management.css';

const inspectionStatuses = ['Pending Inspection', 'Approved', 'Partially Accepted', 'Rejected'];

function numberValue(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function StoreManagement({ stocks, checks, activeSection, onNavigate, onAddStock, onUpdateStock, onAddCheck, onUpdateCheck, onDeleteStock, onDeleteCheck }) {
  const [stockQuantities, setStockQuantities] = useState({ previous: '', received: '', issued: '', minimum: '' });
  const [checkQuantities, setCheckQuantities] = useState({ ordered: '', received: '', accepted: '', rejected: '' });
  const [editingStock, setEditingStock] = useState(null);
  const [editingCheck, setEditingCheck] = useState(null);
  const [stockNotice, setStockNotice] = useState('');
  const [checkNotice, setCheckNotice] = useState('');
  const availableStock = Math.max(0, numberValue(stockQuantities.previous) + numberValue(stockQuantities.received) - numberValue(stockQuantities.issued));
  const shortage = Math.max(0, numberValue(checkQuantities.ordered) - numberValue(checkQuantities.received));

  useEffect(() => {
    if (activeSection === 'Dashboard') return;
    const selector = activeSection === 'Load Quantity Check' ? '.store-check-card' : '.store-stock-card';
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeSection]);

  function updateQuantity(setQuantities, key, value) {
    setQuantities((current) => ({ ...current, [key]: value }));
  }

  function handleStockSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const stock = { ...editingStock, id: editingStock?.id || crypto.randomUUID(), ...values, availableStock: String(availableStock) };
    if (editingStock) {
      onUpdateStock(stock);
      setStockNotice('Stock record updated successfully.');
    } else {
      onAddStock(stock);
      setStockNotice('Stock updated successfully.');
    }
    event.currentTarget.reset();
    setStockQuantities({ previous: '', received: '', issued: '', minimum: '' });
    setEditingStock(null);
  }

  function handleCheckSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const check = { ...editingCheck, id: editingCheck?.id || crypto.randomUUID(), ...values, shortage: String(shortage) };
    if (editingCheck) {
      onUpdateCheck(check);
      setCheckNotice('Quantity check updated successfully.');
    } else {
      onAddCheck(check);
      setCheckNotice('Quantity check submitted successfully.');
    }
    event.currentTarget.reset();
    setCheckQuantities({ ordered: '', received: '', accepted: '', rejected: '' });
    setEditingCheck(null);
  }

  function startStockEdit(stock) {
    setEditingStock(stock);
    setEditingCheck(null);
    setStockQuantities({ previous: stock.previousStock || '', received: stock.receivedStock || '', issued: stock.issuedQuantity || '', minimum: stock.minimumStock || '' });
    setStockNotice('');
    document.querySelector('.store-stock-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function startCheckEdit(check) {
    setEditingCheck(check);
    setEditingStock(null);
    setCheckQuantities({ ordered: check.orderedQuantity || '', received: check.receivedQuantity || '', accepted: check.acceptedQuantity || '', rejected: check.rejectedQuantity || '' });
    setCheckNotice('');
    document.querySelector('.store-check-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (activeSection === 'Dashboard') {
    const totalStockItems = new Set(stocks.map((stock) => `${stock.productName}|${stock.shadeNumber}`)).size;
    const pendingReceivings = checks.filter((check) => ['Pending Inspection', 'Partially Accepted'].includes(check.inspectionStatus)).length;
    const lowStockItems = stocks.filter((stock) => Number(stock.minimumStock || 0) > 0 && Number(stock.availableStock || 0) <= Number(stock.minimumStock)).length;
    const recentStocks = stocks.slice(0, 5);
    const recentChecks = checks.slice(0, 5);
    const metrics = [
      ['Total Stock Items', totalStockItems, 'Unique yarn products and shades', Boxes, 'blue'],
      ['Stock Updates', stocks.length, 'Saved stock updates', ClipboardCheck, 'green'],
      ['Pending Receivings', pendingReceivings, 'Waiting for inspection', Truck, 'orange'],
      ['Low Stock Items', lowStockItems, 'At or below minimum stock', AlertTriangle, 'red'],
    ];
    return <div className="store-page store-dashboard-page">
      <div className="store-page-heading"><div><p className="dashboard-eyebrow">STORE MANAGEMENT</p><h1>Store Dashboard</h1><p className="dashboard-subtitle">Yarn stock and receiving overview.</p></div><span className="store-dashboard-badge">Inventory</span></div>
      <section className="store-dashboard-card">
        <div className="store-dashboard-metrics">{metrics.map(([label, value, note, Icon, tone]) => <article className={`store-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><b>{label}</b><small>{note}</small></article>)}</div>
        <section className="store-dashboard-section"><h2>Quick Actions</h2><div className="store-dashboard-actions">
          <button type="button" onClick={() => onNavigate('Yarn Updates')}><Boxes aria-hidden="true" /><strong>Yarn Updates</strong><span>Update available yarn stock</span><small>Open</small></button>
          <button type="button" onClick={() => onNavigate('Load Quantity Check')}><ClipboardCheck aria-hidden="true" /><strong>Load Quantity Check</strong><span>Verify newly received yarn</span><small>Open</small></button>
        </div></section>
        <section className="store-dashboard-section"><h2>Recent Stock Updates</h2>{recentStocks.length ? <div className="store-dashboard-list">{recentStocks.map((stock) => <article key={stock.id}><div><strong>{stock.productName}</strong><span>Shade {stock.shadeNumber}{stock.quality ? ` · ${stock.quality}` : ''}</span></div><b>{Number(stock.availableStock || 0).toLocaleString('en-IN')} kg</b></article>)}</div> : <div className="store-dashboard-empty"><Boxes aria-hidden="true" /><strong>No stock updates yet</strong><span>Updated stock details will appear here.</span></div>}</section>
        <section className="store-dashboard-section"><h2>Recent Receiving Checks</h2>{recentChecks.length ? <div className="store-dashboard-list">{recentChecks.map((check) => <article key={check.id}><div><strong>{check.productName} · {check.vendorName}</strong><span>PO {check.purchaseOrderNumber} · {check.inspectionStatus}</span></div><b>{check.receivedQuantity} / {check.orderedQuantity} kg</b></article>)}</div> : <div className="store-dashboard-empty"><PackageCheck aria-hidden="true" /><strong>No receiving checks yet</strong><span>Submitted receiving checks will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return (
    <div className="store-page">
      <div className="store-page-heading">
        <div><p className="dashboard-eyebrow">INVENTORY WORKSPACE</p><h1>Store Management</h1><p className="dashboard-subtitle">Update yarn stock and check received quantities.</p></div>
        <div className="store-total-count"><Boxes aria-hidden="true" /><span><strong>{stocks.length}</strong> stock updates</span></div>
      </div>

      {activeSection === 'Yarn Updates' && <section className="store-card store-stock-card">
        <div className="store-section-heading"><span className="store-section-icon pink"><Boxes aria-hidden="true" /></span><div><h2>Yarn Updates</h2><p>Available Stock Details</p></div></div>
        <form className="store-form store-stock-form" key={editingStock?.id || 'new-stock'} onSubmit={handleStockSubmit}>
          <div className="store-fields-grid">
            <label className="store-field full">Product Name *<input name="productName" placeholder="Enter product name" defaultValue={editingStock?.productName || ''} required /></label>
            <label className="store-field full">Shade Number *<input name="shadeNumber" placeholder="Enter shade number" defaultValue={editingStock?.shadeNumber || ''} required /></label>
            <label className="store-field full">Quality<input name="quality" placeholder="Enter yarn quality" defaultValue={editingStock?.quality || ''} /></label>
            <label className="store-field">Previous Stock (KG)<input name="previousStock" type="number" min="0" step="0.01" placeholder="0" value={stockQuantities.previous} onChange={(event) => updateQuantity(setStockQuantities, 'previous', event.target.value)} /></label>
            <label className="store-field">Received Stock (KG)<input name="receivedStock" type="number" min="0" step="0.01" placeholder="0" value={stockQuantities.received} onChange={(event) => updateQuantity(setStockQuantities, 'received', event.target.value)} /></label>
            <label className="store-field">Issued Quantity (KG)<input name="issuedQuantity" type="number" min="0" step="0.01" placeholder="0" value={stockQuantities.issued} onChange={(event) => updateQuantity(setStockQuantities, 'issued', event.target.value)} /></label>
            <label className="store-field">Minimum Stock (KG)<input name="minimumStock" type="number" min="0" step="0.01" placeholder="0" value={stockQuantities.minimum} onChange={(event) => updateQuantity(setStockQuantities, 'minimum', event.target.value)} /></label>
            <label className="store-field full">Available Stock (KG)<input name="availableStock" value={availableStock.toFixed(2)} readOnly /></label>
            <label className="store-field full">Last Updated Date<input name="lastUpdated" type="date" defaultValue={editingStock?.lastUpdated || ''} /></label>
          </div>
          {stockNotice && <p className="store-notice" role="status">{stockNotice}</p>}
          <div className="store-form-actions">
            {editingStock && <button className="store-cancel-button" type="button" onClick={() => { setEditingStock(null); setStockQuantities({ previous: '', received: '', issued: '', minimum: '' }); setStockNotice('Edit cancelled.'); }}>Cancel</button>}
            <button className="store-submit-button" type="submit">{editingStock ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}{editingStock ? 'Update Stock' : 'Save Stock'}</button>
          </div>
        </form>
      </section>}

      {activeSection === 'Load Quantity Check' && <section className="store-card store-check-card">
        <div className="store-section-heading"><span className="store-section-icon blue"><PackageCheck aria-hidden="true" /></span><div><h2>Load Quantity Check</h2><p>New Stock Receiving Details</p></div></div>
        <form className="store-form store-check-form" key={editingCheck?.id || 'new-check'} onSubmit={handleCheckSubmit}>
          <div className="store-fields-grid">
            <label className="store-field full">Purchase Order Number *<input name="purchaseOrderNumber" placeholder="Enter PO number" defaultValue={editingCheck?.purchaseOrderNumber || ''} required /></label>
            <label className="store-field full">Vendor Name *<input name="vendorName" placeholder="Enter vendor name" defaultValue={editingCheck?.vendorName || ''} required /></label>
            <label className="store-field full">Product Name *<input name="productName" placeholder="Enter product name" defaultValue={editingCheck?.productName || ''} required /></label>
            <label className="store-field">Shade Number<input name="shadeNumber" placeholder="Enter shade" defaultValue={editingCheck?.shadeNumber || ''} /></label>
            <label className="store-field">Quality<input name="quality" placeholder="Enter quality" defaultValue={editingCheck?.quality || ''} /></label>
            <label className="store-field">Ordered Quantity (KG)<input name="orderedQuantity" type="number" min="0" step="0.01" placeholder="0" value={checkQuantities.ordered} onChange={(event) => updateQuantity(setCheckQuantities, 'ordered', event.target.value)} /></label>
            <label className="store-field">Received Quantity (KG)<input name="receivedQuantity" type="number" min="0" step="0.01" placeholder="0" value={checkQuantities.received} onChange={(event) => updateQuantity(setCheckQuantities, 'received', event.target.value)} /></label>
            <label className="store-field">Accepted Quantity (KG)<input name="acceptedQuantity" type="number" min="0" step="0.01" placeholder="0" value={checkQuantities.accepted} onChange={(event) => updateQuantity(setCheckQuantities, 'accepted', event.target.value)} /></label>
            <label className="store-field">Rejected Quantity (KG)<input name="rejectedQuantity" type="number" min="0" step="0.01" placeholder="0" value={checkQuantities.rejected} onChange={(event) => updateQuantity(setCheckQuantities, 'rejected', event.target.value)} /></label>
            <label className="store-field">Shortage Quantity (KG)<input name="shortage" value={shortage.toFixed(2)} readOnly /></label>
            <label className="store-field">Received Date<input name="receivedDate" type="date" defaultValue={editingCheck?.receivedDate || ''} /></label>
            <label className="store-field full">Inspection Status<select name="inspectionStatus" defaultValue={editingCheck?.inspectionStatus || ''} required><option value="" disabled>Select status</option>{inspectionStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label className="store-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter remarks" defaultValue={editingCheck?.remarks || ''} /></label>
          </div>
          {checkNotice && <p className="store-notice" role="status">{checkNotice}</p>}
          <div className="store-form-actions">
            {editingCheck && <button className="store-cancel-button" type="button" onClick={() => { setEditingCheck(null); setCheckQuantities({ ordered: '', received: '', accepted: '', rejected: '' }); setCheckNotice('Edit cancelled.'); }}>Cancel</button>}
            <button className="store-submit-button secondary" type="submit">{editingCheck ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}{editingCheck ? 'Update Quantity Check' : 'Submit Quantity Check'}</button>
          </div>
        </form>
      </section>}

      {activeSection === 'Yarn Updates' && <section className="store-card store-records">
        <div className="store-section-heading"><span className="store-section-icon green"><PackageCheck aria-hidden="true" /></span><div><h2>Current Stock</h2><p>Stock updates recorded in this session</p></div></div>
        {stocks.length ? <div className="store-record-list">{stocks.map((stock) => <article className="store-record" key={stock.id}>
          <div className="store-record-main"><strong>{stock.productName}</strong><span>Shade {stock.shadeNumber}{stock.quality ? ` · ${stock.quality}` : ''}</span></div>
          <div className="store-record-quantity"><small>Available stock</small><strong>{Number(stock.availableStock).toLocaleString('en-IN')} kg</strong>{Number(stock.availableStock) <= Number(stock.minimumStock) && <span className="low-stock"><AlertTriangle aria-hidden="true" />Low stock</span>}</div>
          <div className="store-record-actions"><button className="store-edit-button" type="button" aria-label={`Edit ${stock.productName} stock update`} onClick={() => startStockEdit(stock)}><Pencil aria-hidden="true" /></button><button className="store-delete-button" type="button" aria-label={`Delete ${stock.productName} stock update`} onClick={() => onDeleteStock(stock.id)}><Trash2 aria-hidden="true" /></button></div>
        </article>)}</div> : <div className="store-empty"><Boxes aria-hidden="true" /><strong>No stock updates yet</strong><span>Saved yarn stock will appear here.</span></div>}
      </section>}

      {activeSection === 'Load Quantity Check' && <section className="store-card store-records">
        <div className="store-section-heading"><span className="store-section-icon orange"><PackageCheck aria-hidden="true" /></span><div><h2>Receiving Checks</h2><p>Load checks recorded in this session</p></div></div>
        {checks.length ? <div className="store-record-list">{checks.map((check) => <article className="store-record" key={check.id}>
          <div className="store-record-main"><strong>{check.productName} · {check.vendorName}</strong><span>PO {check.purchaseOrderNumber} · {check.inspectionStatus}</span></div>
          <div className="store-record-quantity"><small>Received / Ordered</small><strong>{check.receivedQuantity} / {check.orderedQuantity} kg</strong>{Number(check.shortage) > 0 && <span className="low-stock"><AlertTriangle aria-hidden="true" />Short {check.shortage} kg</span>}</div>
          <div className="store-record-actions"><button className="store-edit-button" type="button" aria-label={`Edit quantity check ${check.purchaseOrderNumber}`} onClick={() => startCheckEdit(check)}><Pencil aria-hidden="true" /></button><button className="store-delete-button" type="button" aria-label={`Delete quantity check ${check.purchaseOrderNumber}`} onClick={() => onDeleteCheck(check.id)}><Trash2 aria-hidden="true" /></button></div>
        </article>)}</div> : <div className="store-empty"><PackageCheck aria-hidden="true" /><strong>No receiving checks yet</strong><span>Submitted quantity checks will appear here.</span></div>}
      </section>}
    </div>
  );
}
