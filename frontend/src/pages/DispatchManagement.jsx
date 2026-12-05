import React, { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Package, PackageCheck, Pencil, Plus, Send, Trash2, Truck, UserRound } from 'lucide-react';
import './dispatch-management.css';

const sections = [
  { id: 'customers', title: 'Customer Details', subtitle: 'Add the order recipient and delivery address.', icon: MapPin, tone: 'blue' },
  { id: 'products', title: 'Product Details', subtitle: 'Record dispatch quantities against packed stock.', icon: PackageCheck, tone: 'pink' },
  { id: 'dispatches', title: 'Dispatch Details', subtitle: 'Save courier, tracking and delivery information.', icon: Truck, tone: 'green' },
];
const transportModes = ['Courier', 'Road Transport', 'Air Cargo', 'Sea Cargo', 'Company Vehicle', 'Other'];
const dispatchStatuses = ['Ready to Dispatch', 'Dispatched', 'In Transit', 'Delivered', 'Delayed', 'Returned'];
const units = ['Pairs', 'Pieces', 'Dozen', 'Boxes', 'Cartons'];

export default function DispatchManagement({ customers, orders, packingRecords, customerRecords, productRecords, dispatchRecords, activeSection = 'Dashboard', onNavigate = () => {}, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [dispatchQuantity, setDispatchQuantity] = useState('');
  const [productQuantity, setProductQuantity] = useState('');
  const [contactDraft, setContactDraft] = useState({ mobileNumber: '', email: '', deliveryAddress: '' });
  const orderIds = useMemo(() => [...new Set(orders.map((item) => item.orderNumber).filter(Boolean))], [orders]);
  const order = orders.find((item) => item.orderNumber === selectedOrderId);
  const customer = customers.find((item) => item.name === (order?.customer || order?.customerName));
  const readyToDispatch = packingRecords.filter((item) => item.orderId === selectedOrderId).reduce((sum, item) => sum + Number(item.readyToDispatchQuantity || 0), 0);
  const currentProductRecord = editing?.type === 'products' ? editing.record : null;
  const previouslyDispatched = productRecords.filter((item) => item.orderId === selectedOrderId && item.id !== currentProductRecord?.id).reduce((sum, item) => sum + Number(item.dispatchQuantity || 0), 0);
  const remainingReady = Math.max(0, readyToDispatch - previouslyDispatched);
  const productOptions = productRecords.filter((item) => item.orderId === selectedOrderId);
  const lists = { customers: customerRecords, products: productRecords, dispatches: dispatchRecords };

  function save(event, type) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (type === 'customers') {
      values.customerName = customer?.name || currentCustomerName;
      values.mobileNumber = customer?.phone || values.mobileNumber;
    }
    if (type === 'products') {
      values.customerName = order?.customer || order?.customerName || '';
      values.readyQuantity = String(readyToDispatch);
      values.balanceQuantity = String(Math.max(0, remainingReady - Number(values.dispatchQuantity || 0)));
    }
    if (type === 'dispatches') {
      values.dispatchId = editing?.type === type ? editing.record.dispatchId : `DSP-${String(dispatchRecords.length + 1).padStart(4, '0')}`;
      values.customerName = order?.customer || order?.customerName || '';
      values.productName = values.productName || '';
    }
    const current = editing?.type === type ? editing.record : null;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    current ? onUpdate(type, record) : onAdd(type, record);
    event.currentTarget.reset();
    setEditing(null);
    setSelectedOrderId('');
    setDispatchQuantity('');
    setProductQuantity('');
    setContactDraft({ mobileNumber: '', email: '', deliveryAddress: '' });
    setNotice(`${sections.find((item) => item.id === type).title} ${current ? 'updated' : 'saved'} successfully.`);
  }

  const currentCustomerName = editing?.type === 'customers' ? editing.record.customerName : order?.customer || order?.customerName || '';
  function beginEdit(type, record) {
    setEditing({ type, record });
    setSelectedOrderId(record.orderId || '');
    if (type === 'customers') setContactDraft({ mobileNumber: record.mobileNumber || '', email: record.email || '', deliveryAddress: record.deliveryAddress || '' });
    if (type === 'products') setProductQuantity(record.dispatchQuantity || '');
    if (type === 'dispatches') setDispatchQuantity(record.dispatchQuantity || '');
    setNotice('');
    requestAnimationFrame(() => document.querySelector(`[data-dispatch-form="${type}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function updateOrder(event) {
    const nextOrderId = event.target.value;
    const nextOrder = orders.find((item) => item.orderNumber === nextOrderId);
    const nextCustomer = customers.find((item) => item.name === (nextOrder?.customer || nextOrder?.customerName));
    setSelectedOrderId(nextOrderId);
    setDispatchQuantity('');
    setProductQuantity('');
    setContactDraft({ mobileNumber: nextCustomer?.phone || '', email: nextCustomer?.email || '', deliveryAddress: nextCustomer?.address || '' });
  }

  function orderSelect(record) { return <label className="dispatch-field">Order ID *<select name="orderId" defaultValue={record?.orderId || ''} required onChange={updateOrder}><option value="" disabled>Select Order ID</option>{orderIds.map((id) => <option key={id}>{id}</option>)}</select></label>; }
  function autoField(label, name, value, fallback = '', full = false) { return <label className={`dispatch-field${full ? ' full' : ''}`}>{label}<input name={name} value={value || fallback || ''} placeholder="Auto Fetch" readOnly /></label>; }

  function renderRecords(type) {
    const records = lists[type];
    return <div className="dispatch-record-list">{records.length ? records.map((record) => <article className="dispatch-record" key={record.id}><div className="dispatch-record-main"><strong>{record.dispatchId || record.orderId} · {record.customerName || 'Order'}</strong><span>{record.productName || record.city || record.courierCompany || sections.find((item) => item.id === type).title}</span></div><div className="dispatch-record-value"><small>{type === 'customers' ? 'Delivery location' : type === 'products' ? 'Dispatch / Balance' : 'Courier tracking'}</small><b>{type === 'customers' ? `${record.city || ''}${record.state ? `, ${record.state}` : ''}` : type === 'products' ? `${record.dispatchQuantity || 0} / ${record.balanceQuantity || 0}` : record.trackingNumber || record.dispatchStatus}</b></div><div className="dispatch-record-actions"><button type="button" aria-label={`Edit ${sections.find((item) => item.id === type).title}`} onClick={() => beginEdit(type, record)}><Pencil aria-hidden="true" /></button><button type="button" aria-label="Delete dispatch record" onClick={() => onDelete(type, record.id)}><Trash2 aria-hidden="true" /></button></div></article>) : <p className="dispatch-empty">Saved records will appear here.</p>}</div>;
  }

  const totalDispatches = dispatchRecords.length;
  const dispatchedOrders = new Set(dispatchRecords.filter((record) => ['Dispatched', 'In Transit', 'Delivered'].includes(record.dispatchStatus)).map((record) => record.orderId)).size;
  const inTransit = dispatchRecords.filter((record) => record.dispatchStatus === 'In Transit').length;
  const delivered = dispatchRecords.filter((record) => record.dispatchStatus === 'Delivered').length;
  const readyOrders = new Set([
    ...productRecords.filter((record) => Number(record.balanceQuantity || 0) > 0).map((record) => record.orderId),
    ...dispatchRecords.filter((record) => record.dispatchStatus === 'Ready to Dispatch').map((record) => record.orderId),
  ].filter(Boolean)).size;
  const statusCount = (status) => dispatchRecords.filter((record) => record.dispatchStatus === status).length;
  const recentActivities = [
    ...customerRecords.map((record) => ({ ...record, title: 'Customer Details', date: '', detail: `${record.city || ''}${record.state ? `, ${record.state}` : ''}`, icon: UserRound })),
    ...productRecords.map((record) => ({ ...record, title: 'Product Details', date: '', detail: `${record.dispatchQuantity || 0} ${record.unit || ''}`, icon: Package })),
    ...dispatchRecords.map((record) => ({ ...record, title: 'Dispatch Details', date: record.dispatchDate, detail: record.dispatchStatus || record.trackingNumber, icon: Truck })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);

  if (activeSection === 'Dashboard') {
    const metrics = [
      { label: 'Total Dispatches', value: totalDispatches, icon: Package, tone: 'pink' },
      { label: 'Dispatched Orders', value: dispatchedOrders, icon: Truck, tone: 'blue' },
      { label: 'In Transit', value: inTransit, icon: Send, tone: 'orange' },
      { label: 'Delivered Orders', value: delivered, icon: CheckCircle2, tone: 'green' },
    ];
    const statusSummary = [
      { label: 'Ready to Dispatch', value: readyOrders },
      { label: 'Dispatched', value: statusCount('Dispatched') },
      { label: 'Delayed', value: statusCount('Delayed') },
      { label: 'Returned', value: statusCount('Returned') },
    ];
    const actions = [
      { label: 'Customer Details', description: 'Add recipient and delivery address', icon: UserRound, section: 'Customer Details' },
      { label: 'Product Details', description: 'Allocate packed stock for dispatch', icon: Package, section: 'Product Details' },
      { label: 'Dispatch Details', description: 'Save courier and tracking details', icon: Truck, section: 'Dispatch Details' },
      { label: 'Track Deliveries', description: 'Monitor delivery status', icon: MapPin, section: 'Dispatch Details' },
    ];
    return <div className="dispatch-page dispatch-dashboard">
      <section className="dispatch-dashboard-panel">
        <header className="dispatch-dashboard-heading"><div><p className="dashboard-eyebrow">DISPATCH WORKSPACE</p><h1>Dispatch Dashboard</h1><p>Monitor customer deliveries, packed products and courier dispatches</p></div></header>
        <div className="dispatch-dashboard-metrics">{metrics.map(({ label, value, icon: Icon, tone }) => <article className={`dispatch-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><span>{label}</span></article>)}</div>
        <section className="dispatch-dashboard-section"><h2>Dispatch Status Overview</h2><div className="dispatch-status-summary">{statusSummary.map(({ label, value }) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div></section>
        <section className="dispatch-dashboard-section"><h2>Quick Actions</h2><div className="dispatch-dashboard-actions">{actions.map(({ label, description, icon: Icon, section }) => <button key={label} type="button" onClick={() => onNavigate(section)}><Icon aria-hidden="true" /><strong>{label}</strong><span>{description}</span></button>)}</div></section>
        <section className="dispatch-dashboard-section"><h2>Recent Dispatch Activities</h2>{recentActivities.length ? <div className="dispatch-activity-list">{recentActivities.map((record) => { const Icon = record.icon; return <article className="dispatch-activity" key={`${record.title}-${record.id}`}><span className="dispatch-activity-icon"><Icon aria-hidden="true" /></span><div><strong>{record.title} · {record.customerName || record.customer || 'Order'}</strong><span>{record.productName || record.courierCompany || record.detail || 'Dispatch activity'}{record.orderId ? ` · Order ${record.orderId}` : ''}</span></div><b>{record.date || record.dispatchStatus || 'Saved'}</b></article>; })}</div> : <div className="dispatch-dashboard-empty"><Truck aria-hidden="true" /><strong>No dispatch records yet</strong><span>Customer, product and courier dispatch records will appear here.</span></div>}</section>
      </section>
    </div>;
  }

  return <div className="dispatch-page">
    <div className="dispatch-page-heading"><div><p className="dashboard-eyebrow">DISPATCH WORKSPACE</p><h1>Dispatch Manager</h1><p className="dashboard-subtitle">Manage customer delivery details, products and courier dispatches.</p></div><div className="dispatch-total"><Truck aria-hidden="true" /><strong>{customerRecords.length + productRecords.length + dispatchRecords.length}</strong> records</div></div>
    {!orderIds.length && <p className="dispatch-hint">Create an order in Production Management → Production Count first. Add Packing Details to make ready-to-dispatch stock available.</p>}
    {sections.filter(({ title }) => title === activeSection).map(({ id, title, subtitle, icon: Icon, tone }) => {
      const record = editing?.type === id ? editing.record : null;
      return <section className="dispatch-card" key={id}><div className="dispatch-section-heading"><span className={`dispatch-icon ${tone}`}><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{subtitle}</p></div></div>
        <form key={`${id}-${record?.id || 'new'}`} data-dispatch-form={id} className="dispatch-form" onSubmit={(event) => save(event, id)}>
          <div className="dispatch-fields">
            {orderSelect(record)}
            {id === 'customers' && <>
              {autoField('Customer Name *', 'customerName', order?.customer || order?.customerName, record?.customerName)}
              <label className="dispatch-field">Mobile Number *<input name="mobileNumber" type="tel" placeholder="Mobile Number" value={contactDraft.mobileNumber} onChange={(event) => setContactDraft((state) => ({ ...state, mobileNumber: event.target.value }))} required /></label>
              <label className="dispatch-field">Email<input name="email" type="email" placeholder="Email Address" value={contactDraft.email} onChange={(event) => setContactDraft((state) => ({ ...state, email: event.target.value }))} /></label>
              <label className="dispatch-field full">Delivery Address *<textarea name="deliveryAddress" rows="3" placeholder="Enter delivery address" value={contactDraft.deliveryAddress} onChange={(event) => setContactDraft((state) => ({ ...state, deliveryAddress: event.target.value }))} required /></label>
              <label className="dispatch-field">City *<input name="city" placeholder="City" defaultValue={record?.city || ''} required /></label>
              <label className="dispatch-field">State *<input name="state" placeholder="State" defaultValue={record?.state || ''} required /></label>
              <label className="dispatch-field">Pincode *<input name="pincode" inputMode="numeric" placeholder="Pincode" defaultValue={record?.pincode || ''} required /></label>
              <label className="dispatch-field">Country *<input name="country" placeholder="Country" defaultValue={record?.country || 'India'} required /></label>
            </>}
            {id === 'products' && <>
              {autoField('Customer Name', 'customerName', order?.customer || order?.customerName, record?.customerName)}
              {autoField('Product Name *', 'productName', order?.productName, record?.productName)}
              <label className="dispatch-field">Product Code<input name="productCode" placeholder="Product Code" defaultValue={record?.productCode || ''} /></label>
              {autoField('Ready to Dispatch Quantity *', 'readyQuantityDisplay', readyToDispatch, record?.readyQuantity)}
              <label className="dispatch-field">Dispatch Quantity *<input name="dispatchQuantity" type="number" min="0.01" max={remainingReady || undefined} step="0.01" value={productQuantity} onChange={(event) => setProductQuantity(event.target.value)} placeholder="Enter quantity" required /></label>
              <label className="dispatch-field">Unit *<select name="unit" defaultValue={record?.unit || ''} required><option value="" disabled>Select Unit</option>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
              <label className="dispatch-field">Balance Quantity<input value={Math.max(0, remainingReady - Number(productQuantity || 0))} placeholder="Auto Calculate" readOnly /></label>
              <label className="dispatch-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter remarks" defaultValue={record?.remarks || ''} /></label>
            </>}
            {id === 'dispatches' && <>
              {autoField('Dispatch ID *', 'dispatchIdDisplay', record?.dispatchId || `DSP-${String(dispatchRecords.length + 1).padStart(4, '0')}`)}
              {autoField('Customer Name', 'customerName', order?.customer || order?.customerName, record?.customerName)}
              <label className="dispatch-field">Dispatch Date *<input name="dispatchDate" type="date" defaultValue={record?.dispatchDate || ''} required /></label>
              <label className="dispatch-field">Courier Company *<input name="courierCompany" placeholder="Courier Company Name" defaultValue={record?.courierCompany || ''} required /></label>
              <label className="dispatch-field">Courier Tracking Number *<input name="trackingNumber" placeholder="Tracking / AWB Number" defaultValue={record?.trackingNumber || ''} required /></label>
              <label className="dispatch-field">Product Name *<select name="productName" defaultValue={record?.productName || ''} required><option value="" disabled>Select Product</option>{productOptions.map((item) => <option key={item.id} value={item.productName}>{item.productName}</option>)}</select></label>
              <label className="dispatch-field">Dispatch Quantity *<input name="dispatchQuantity" type="number" min="0.01" step="0.01" value={dispatchQuantity} onChange={(event) => setDispatchQuantity(event.target.value)} placeholder="Enter quantity" required /></label>
              <label className="dispatch-field">Number of Cartons<input name="numberOfCartons" type="number" min="0" placeholder="Enter carton count" defaultValue={record?.numberOfCartons || ''} /></label>
              <label className="dispatch-field">Transport Mode *<select name="transportMode" defaultValue={record?.transportMode || ''} required><option value="" disabled>Select Mode</option>{transportModes.map((mode) => <option key={mode}>{mode}</option>)}</select></label>
              <label className="dispatch-field">Expected Delivery Date<input name="expectedDeliveryDate" type="date" defaultValue={record?.expectedDeliveryDate || ''} /></label>
              <label className="dispatch-field">Dispatch Status *<select name="dispatchStatus" defaultValue={record?.dispatchStatus || 'Dispatched'} required>{dispatchStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label className="dispatch-field full">Remarks<textarea name="remarks" rows="3" placeholder="Enter dispatch remarks" defaultValue={record?.remarks || ''} /></label>
            </>}
          </div>
          <div className="dispatch-form-actions">{record && <button className="dispatch-cancel" type="button" onClick={() => setEditing(null)}>Cancel</button>}<button className={`dispatch-submit ${tone}`} type="submit" disabled={!orderIds.length || (id === 'dispatches' && !productOptions.length)}><Plus aria-hidden="true" />{record ? `Update ${title}` : id === 'customers' ? 'Save Customer Details' : id === 'products' ? 'Save Product Details' : 'Submit Dispatch Details'}</button></div>
        </form>{renderRecords(id)}
      </section>;
    })}
    {notice && <p className="dispatch-notice" role="status">{notice}</p>}
  </div>;
}
