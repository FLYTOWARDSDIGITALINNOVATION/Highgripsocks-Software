import React, { useState } from 'react';
import { Camera, ImagePlus, MapPin, Phone, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react';
import './customer-management.css';

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read this image.'));
    reader.readAsDataURL(file);
  });
}

export default function CustomerManagement({ customers, activeSection, onNavigate, onAddCustomer, onDeleteCustomer }) {
  const [search, setSearch] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [notice, setNotice] = useState('');
  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.phone} ${customer.address}`.toLowerCase().includes(search.toLowerCase()));

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const image = data.get('samplePhoto');

    try {
      if (image?.size > 5 * 1024 * 1024) {
        setNotice('Please choose an image smaller than 5 MB.');
        return;
      }
      const samplePhoto = image?.size ? await readImage(image) : '';
      onAddCustomer({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        name: data.get('customerName').toString().trim(),
        phone: data.get('phone').toString().trim(),
        address: data.get('address').toString().trim(),
        details: data.get('details').toString().trim(),
        samplePhoto,
      });
      form.reset();
      setPhotoPreview('');
      setNotice('Customer added successfully.');
    } catch {
      setNotice('Could not add this customer. Please try again.');
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    setNotice('');
    if (!file) {
      setPhotoPreview('');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setNotice('Choose an image file for the product sample.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice('Please choose an image smaller than 5 MB.');
      event.target.value = '';
      return;
    }
    setPhotoPreview(await readImage(file));
  }

  if (activeSection === 'Dashboard') {
    const monthKey = new Date().toISOString().slice(0, 7);
    const newCustomers = customers.filter((customer) => (customer.createdAt || '').startsWith(monthKey)).length;
    const sampleCount = customers.filter((customer) => Boolean(customer.samplePhoto)).length;
    const contactCount = customers.filter((customer) => Boolean(customer.phone && customer.address)).length;
    const recentCustomers = [...customers].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5);
    const metrics = [
      ['Total Customers', customers.length, 'Customer records saved', Users, 'blue'],
      ['New Customers', newCustomers, 'Added this month', UserPlus, 'green'],
      ['Product Samples', sampleCount, 'Customer samples saved', ImagePlus, 'orange'],
      ['Contact Details Saved', contactCount, 'Phone and address available', Camera, 'purple'],
    ];
    return <div className="customer-page customer-dashboard">
      <div className="customer-heading"><div><p className="dashboard-eyebrow">CUSTOMER DIRECTORY</p><h1>Customer Dashboard</h1><p className="dashboard-subtitle">Manage customer information, contact details and product samples.</p></div><span className="customer-overview-badge">Overview</span></div>
      <section className="customer-dashboard-card">
        <div className="customer-dashboard-metrics">{metrics.map(([label, value, note, Icon, tone]) => <article className={`customer-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><b>{label}</b><small>{note}</small></article>)}</div>
        <section className="customer-dashboard-section"><div className="customer-dashboard-section-heading"><div><h2>Recent Customers</h2><p>Recently saved customer records.</p></div><button type="button" onClick={() => onNavigate('Customer Details')}><Plus aria-hidden="true" />Add Customer</button></div>
          {recentCustomers.length ? <div className="customer-dashboard-table-wrap"><table className="customer-dashboard-table"><thead><tr><th>Customer Name</th><th>Phone</th><th>Sample</th></tr></thead><tbody>{recentCustomers.map((customer) => <tr key={customer.id}><td>{customer.name}</td><td>{customer.phone || '—'}</td><td>{customer.samplePhoto ? <img src={customer.samplePhoto} alt={`${customer.name} sample`} /> : '—'}</td></tr>)}</tbody></table></div> : <div className="customer-empty customer-dashboard-empty"><Users aria-hidden="true" /><strong>No customers added yet</strong><span>New customer records will appear here.</span></div>}
        </section>
        <section className="customer-info-summary"><h2>Customer Information Summary</h2><div><span>Customers with phone numbers</span><strong>{customers.filter((customer) => Boolean(customer.phone)).length}</strong></div><div><span>Customers with addresses</span><strong>{customers.filter((customer) => Boolean(customer.address)).length}</strong></div><div><span>Customers with sample photos</span><strong>{sampleCount}</strong></div></section>
      </section>
    </div>;
  }

  return (
    <div className="customer-page">
      <div className="customer-heading">
        <div>
          <p className="dashboard-eyebrow">CUSTOMER DIRECTORY</p>
          <h1>Customer Management</h1>
          <p className="dashboard-subtitle">Add customer contact details and keep product samples together.</p>
        </div>
        <div className="customer-count"><Users aria-hidden="true" /><span><strong>{customers.length}</strong> customers</span></div>
      </div>

      <div className="customer-layout">
        <section className="customer-form-card">
          <div className="customer-card-heading"><span className="customer-heading-icon"><Plus aria-hidden="true" /></span><div><h2>Add customer</h2><p>Enter the customer details below.</p></div></div>
          <form className="customer-form" onSubmit={handleSubmit}>
            <label>Customer name<input name="customerName" type="text" placeholder="Enter full name" autoComplete="name" required /></label>
            <label>Customer phone number<input name="phone" type="tel" placeholder="Enter phone number" autoComplete="tel" required /></label>
            <label>Customer address<textarea name="address" rows="3" placeholder="Street, city, state and postal code" autoComplete="street-address" required /></label>
            <label>Other details<textarea name="details" rows="3" placeholder="Notes, preferences or additional details" /></label>
            <label className="sample-photo-label">Product sample photo
              <span className="photo-upload-box">
                {photoPreview ? <img src={photoPreview} alt="Selected product sample preview" /> : <><ImagePlus aria-hidden="true" /><span>Choose a product sample image</span><small>PNG, JPG or WEBP · up to 5 MB</small></>}
                <input name="samplePhoto" type="file" accept="image/*" onChange={handlePhotoChange} />
              </span>
            </label>
            {notice && <p className="customer-notice" role="status">{notice}</p>}
            <button className="customer-submit" type="submit"><Plus aria-hidden="true" />Add customer</button>
          </form>
        </section>

        <section className="customer-list-card">
          <div className="customer-list-heading"><div><h2>Customers</h2><p>Customer records added in this session</p></div><label className="customer-search"><Search aria-hidden="true" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customers" /></label></div>
          {filteredCustomers.length ? (
            <div className="customer-record-list">
              {filteredCustomers.map((customer) => <article className="customer-record" key={customer.id}>
                {customer.samplePhoto ? <img className="customer-sample-thumb" src={customer.samplePhoto} alt={`${customer.name} product sample`} /> : <div className="customer-sample-thumb empty"><ImagePlus aria-hidden="true" /></div>}
                <div className="customer-record-main"><h3>{customer.name}</h3><p><Phone aria-hidden="true" />{customer.phone}</p><p><MapPin aria-hidden="true" />{customer.address}</p>{customer.details && <small>{customer.details}</small>}</div>
                <button className="customer-delete" type="button" aria-label={`Remove ${customer.name}`} onClick={() => onDeleteCustomer(customer.id)}><Trash2 aria-hidden="true" /></button>
              </article>)}
            </div>
          ) : (
            <div className="customer-empty"><Users aria-hidden="true" /><strong>{search ? 'No matching customers' : 'No customers added yet'}</strong><span>{search ? 'Try a different name, phone number or address.' : 'Add the first customer using the form.'}</span></div>
          )}
        </section>
      </div>
    </div>
  );
}
