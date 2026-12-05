import React, { useState } from 'react';
import { Check, CircleCheck, CircleX, Clock3, ImagePlus, Pencil, PencilRuler, Plus, Shirt, ThumbsUp, Trash2 } from 'lucide-react';
import './designer-management.css';

const designStatuses = ['Pending', 'In Progress', 'Completed', 'Client Approved', 'Rejected'];

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read image.'));
    reader.readAsDataURL(file);
  });
}

export default function DesignerManagement({ designs, activeSection, onNavigate, onAddDesign, onUpdateDesign, onDeleteDesign }) {
  const [clientSample, setClientSample] = useState('');
  const [modelDesign, setModelDesign] = useState('');
  const [editingDesign, setEditingDesign] = useState(null);
  const [notice, setNotice] = useState('');

  async function handleImageChange(event, setImage) {
    const file = event.target.files?.[0];
    setNotice('');
    if (!file) {
      setImage('');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setNotice('Please choose an image file.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice('Please choose an image smaller than 5 MB.');
      event.target.value = '';
      return;
    }
    try {
      setImage(await readImage(file));
    } catch {
      setNotice('Could not load the selected image. Please try again.');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const design = {
      id: editingDesign?.id || crypto.randomUUID(),
      clientName: values.clientName.trim(),
      orderNumber: values.orderNumber.trim(),
      clientSample: clientSample || editingDesign?.clientSample || '',
      modelDesign: modelDesign || editingDesign?.modelDesign || '',
      description: values.description.trim(),
      status: values.status,
      createdAt: editingDesign?.createdAt || new Date().toISOString(),
    };
    if (editingDesign) {
      onUpdateDesign(design);
      setNotice('Design updated successfully.');
    } else {
      onAddDesign(design);
      setNotice('Design saved successfully.');
    }
    form.reset();
    setClientSample('');
    setModelDesign('');
    setEditingDesign(null);
  }

  function startEditing(design) {
    setEditingDesign(design);
    setClientSample(design.clientSample || '');
    setModelDesign(design.modelDesign || '');
    setNotice('');
    document.querySelector('.designer-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function uploadBox({ title, subtitle, icon: Icon, image, onChange, name }) {
    return (
      <label className="design-upload-label">
        <span>{title}</span>
        <span className={`design-upload-box${image ? ' has-image' : ''}`}>
          {image ? <img src={image} alt={`${title} preview`} /> : <>
            <Icon aria-hidden="true" />
            <strong>{subtitle}</strong>
            <small>PNG, JPG or WEBP · up to 5 MB</small>
          </>}
          <input name={name} type="file" accept="image/*" onChange={onChange} />
        </span>
      </label>
    );
  }

  if (activeSection === 'Dashboard') {
    const count = (status) => designs.filter((design) => design.status === status).length;
    const metrics = [
      ['Total Designs', designs.length, 'Customer design requests', PencilRuler, 'blue'],
      ['Pending Designs', count('Pending'), 'Waiting to be started', Clock3, 'orange'],
      ['In Progress', count('In Progress'), 'Currently being designed', Clock3, 'purple'],
      ['Completed Designs', count('Completed'), 'Design work completed', CircleCheck, 'green'],
      ['Client Approved', count('Client Approved'), 'Approved by the customer', ThumbsUp, 'teal'],
      ['Rejected Designs', count('Rejected'), 'Revisions may be needed', CircleX, 'red'],
    ];
    const recent = [...designs].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5);
    const sampleImages = designs.filter((design) => Boolean(design.clientSample)).length;
    const modelImages = designs.filter((design) => Boolean(design.modelDesign)).length;
    return <div className="designer-page designer-dashboard">
      <div className="designer-page-heading"><div><p className="dashboard-eyebrow">DESIGN WORKSPACE</p><h1>Design Workspace</h1><p className="dashboard-subtitle">Monitor customer design requests and design progress.</p></div><span className="designer-dashboard-badge">Dashboard</span></div>
      <section className="designer-dashboard-card">
        <div className="designer-dashboard-metrics">{metrics.map(([label, value, note, Icon, tone]) => <article className={`designer-dashboard-metric ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><b>{label}</b><small>{note}</small></article>)}</div>
        <section className="designer-dashboard-summary"><h2>Design Activity Summary</h2><div><span>Client Sample Images</span><strong>{sampleImages}</strong></div><div><span>Model Designs Uploaded</span><strong>{modelImages}</strong></div></section>
        <section className="designer-dashboard-recent"><div className="designer-dashboard-section-heading"><div><h2>Recent Design Requests</h2><p>Latest customer design activity.</p></div><button type="button" onClick={() => onNavigate('Design Details')}><Plus aria-hidden="true" />New Design</button></div>
          {recent.length ? <div className="designer-dashboard-table-wrap"><table className="designer-dashboard-table"><thead><tr><th>Client Name</th><th>Order No.</th><th>Status</th></tr></thead><tbody>{recent.map((design) => <tr key={design.id}><td>{design.clientName}</td><td>#{design.orderNumber}</td><td><span className={`design-status status-${design.status.toLowerCase().replaceAll(' ', '-')}`}>{design.status}</span></td></tr>)}</tbody></table></div> : <div className="designer-empty designer-dashboard-empty"><PencilRuler aria-hidden="true" /><strong>No designs saved yet</strong><span>New design requests will appear here.</span></div>}
        </section>
      </section>
    </div>;
  }

  return (
    <div className="designer-page">
      <div className="designer-page-heading">
        <div>
          <p className="dashboard-eyebrow">DESIGN WORKSPACE</p>
          <h1>Designer</h1>
          <p className="dashboard-subtitle">Create and track customer design requests and samples.</p>
        </div>
        <div className="designer-count"><PencilRuler aria-hidden="true" /><span><strong>{designs.length}</strong> designs</span></div>
      </div>

      <form className="designer-form" key={editingDesign?.id || 'new-design'} onSubmit={handleSubmit}>
        <section className="designer-section">
          <h2>Client Details</h2>
          <div className="designer-fields-grid">
            <label>Client Name<input name="clientName" type="text" placeholder="Enter client name" autoComplete="name" defaultValue={editingDesign?.clientName || ''} required /></label>
            <label>Order Number<input name="orderNumber" type="text" placeholder="Enter order number" defaultValue={editingDesign?.orderNumber || ''} required /></label>
          </div>
        </section>

        <section className="designer-section designer-upload-section">
          <div className="designer-fields-grid">
            {uploadBox({
              title: 'Client Sample Image', subtitle: 'Upload Client Sample Image', icon: ImagePlus,
              image: clientSample, name: 'clientSample', onChange: (event) => handleImageChange(event, setClientSample),
            })}
            {uploadBox({
              title: 'Model Design Upload', subtitle: 'Upload Model Design', icon: Shirt,
              image: modelDesign, name: 'modelDesign', onChange: (event) => handleImageChange(event, setModelDesign),
            })}
          </div>
        </section>

        <section className="designer-section designer-description-section">
          <label>Design Description<textarea name="description" rows="4" placeholder="Enter design details..." defaultValue={editingDesign?.description || ''} /></label>
          <label>Design Status
            <select name="status" defaultValue={editingDesign?.status || ''} required>
              <option value="" disabled>Select status</option>
              {designStatuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </section>

        <div className="designer-form-footer">
          <p role="status">{notice}</p>
          <div className="designer-form-actions">
            {editingDesign && <button className="designer-cancel-button" type="button" onClick={() => { setEditingDesign(null); setClientSample(''); setModelDesign(''); setNotice('Edit cancelled.'); }}>Cancel</button>}
            <button className="designer-save-button" type="submit">{editingDesign ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}{editingDesign ? 'Update Design' : 'Save Design'}</button>
          </div>
        </div>
      </form>

      <section className="designer-records">
        <div className="designer-records-heading"><div><h2>Design records</h2><p>Designs saved in this session</p></div><span>{designs.length}</span></div>
        {designs.length ? <div className="designer-record-grid">
          {designs.map((design) => <article className="designer-record" key={design.id}>
            <div className="designer-record-images">
              {design.clientSample ? <img src={design.clientSample} alt={`${design.clientName} client sample`} /> : <div className="design-image-empty"><ImagePlus aria-hidden="true" /></div>}
              {design.modelDesign ? <img src={design.modelDesign} alt={`${design.clientName} model design`} /> : <div className="design-image-empty"><Shirt aria-hidden="true" /></div>}
            </div>
            <div className="designer-record-info"><div><h3>{design.clientName}</h3><small>Order #{design.orderNumber}</small></div><span className={`design-status status-${design.status.toLowerCase().replaceAll(' ', '-')}`}>{design.status}</span></div>
            {design.description && <p className="designer-record-description">{design.description}</p>}
            <div className="designer-record-actions">
              <button className="designer-edit-button" type="button" onClick={() => startEditing(design)}><Pencil aria-hidden="true" />Edit</button>
              <button className="designer-delete-button" type="button" aria-label={`Delete design ${design.orderNumber}`} onClick={() => onDeleteDesign(design.id)}><Trash2 aria-hidden="true" />Remove</button>
            </div>
          </article>)}
        </div> : <div className="designer-empty"><PencilRuler aria-hidden="true" /><strong>No designs saved yet</strong><span>Saved client designs will appear here.</span></div>}
      </section>
    </div>
  );
}
