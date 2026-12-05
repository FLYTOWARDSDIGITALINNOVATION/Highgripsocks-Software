import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardCheck, ClipboardList, Clock3, Pencil, Plus, Trash2 } from 'lucide-react';
import './daily-work-management.css';

const definitions = {
  Planning: {
    bucket: 'plans', title: 'Daily Work Planning', subtitle: 'Plan the day’s work by department, target and priority.', button: 'Save Planning',
    fields: [
      ['planningDate', 'Planning Date *', 'date', '', true],
      ['department', 'Department *', 'select', 'Select department', true, ['Yarn Store', 'Knitting', 'Linking', 'Printing', 'Packing', 'Quality', 'Dispatch', 'Accounts', 'Other']],
      ['workName', 'Work Name *', 'text', 'Enter work name', true],
      ['workDescription', 'Work Description', 'textarea', 'Enter work details'],
      ['targetQuantity', 'Target Quantity', 'number', 'Enter quantity'],
      ['unit', 'Unit', 'select', 'Select unit', false, ['Pairs', 'Pieces', 'Kg', 'Rolls', 'Boxes', 'Tasks']],
      ['startTime', 'Start Time', 'time'], ['endTime', 'End Time', 'time'],
      ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
    ],
  },
  'Task Allocation': {
    bucket: 'tasks', title: 'Task Allocation', subtitle: 'Assign planned work to an employee and track its due time and status.', button: 'Assign Task',
    fields: [
      ['allocationDate', 'Allocation Date *', 'date', '', true],
      ['planningId', 'Planning Reference *', 'plan', 'Select planned work', true],
      ['taskName', 'Task Name *', 'text', 'Enter task name', true],
      ['employeeId', 'Assigned Employee *', 'employee', 'Select employee', true],
      ['assignedQuantity', 'Assigned Quantity', 'number', 'Enter quantity'],
      ['completedQuantity', 'Completed Quantity', 'number', 'Enter completed quantity'],
      ['unit', 'Unit', 'select', 'Select unit', false, ['Pairs', 'Pieces', 'Kg', 'Rolls', 'Boxes', 'Tasks']],
      ['startTime', 'Start Time', 'time'], ['dueTime', 'Due Time', 'time'],
      ['taskStatus', 'Task Status', 'select', 'Select status', false, ['Not Started', 'In Progress', 'Completed', 'On Hold']],
      ['instructions', 'Instructions', 'textarea', 'Enter task instructions'],
    ],
  },
};

export default function DailyWorkManagement({ section, data, employees, onNavigate, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ priority: 'Medium' });
  const [notice, setNotice] = useState('');
  const definition = definitions[section] || definitions.Planning;
  const records = data[definition.bucket] || [];
  const plans = data.plans || [];

  function renderField([name, label, type, placeholder = '', required = false, options = []]) {
    const common = { name, required, defaultValue: draft[name] ?? '' };
    if (type === 'select') return <label className="daily-work-field" key={name}>{label}<select {...common}><option value="" disabled>{placeholder}</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
    if (type === 'plan') return <label className="daily-work-field" key={name}>{label}<select {...common} onChange={(event) => { const item = plans.find((plan) => plan.id === event.target.value); setDraft((old) => ({ ...old, planningId: event.target.value, taskName: item?.workName || old.taskName, department: item?.department || old.department, unit: item?.unit || old.unit })); }}><option value="" disabled>{placeholder}</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.workName} · {plan.planningDate}</option>)}</select></label>;
    if (type === 'employee') return <label className="daily-work-field" key={name}>{label}<select {...common} onChange={(event) => setDraft((old) => ({ ...old, employeeId: event.target.value }))}><option value="" disabled>{placeholder}</option>{employees.map((employee) => <option key={employee.employeeId} value={employee.employeeId}>{employee.employeeName} · {employee.employeeId}</option>)}</select></label>;
    if (type === 'textarea') return <label className="daily-work-field full" key={name}>{label}<textarea {...common} rows="3" placeholder={placeholder} /></label>;
    return <label className="daily-work-field" key={name}>{label}<input {...common} type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.01' : undefined} placeholder={placeholder} /></label>;
  }

  function handleChange(event) {
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    setDraft((old) => ({ ...old, ...values }));
  }

  function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const current = editing;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    if (section === 'Planning') record.priority = draft.priority || 'Medium';
    if (section === 'Task Allocation') {
      const employee = employees.find((item) => item.employeeId === values.employeeId);
      const plan = plans.find((item) => item.id === values.planningId);
      record.employeeName = employee?.employeeName || '';
      record.planningReference = plan?.workName || '';
      record.department = plan?.department || '';
    }
    current ? onUpdate(definition.bucket, record) : onAdd(definition.bucket, record);
    event.currentTarget.reset();
    setEditing(null); setDraft({ priority: 'Medium' });
    setNotice(`${definition.title} ${current ? 'updated' : 'saved'} successfully.`);
  }

  function edit(record) {
    setEditing(record); setDraft({ priority: 'Medium', ...record }); setNotice('');
    requestAnimationFrame(() => document.querySelector('.daily-work-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  if (section === 'Dashboard') {
    const today = new Date();
    const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const todayPlans = plans.filter((item) => item.planningDate === dateKey);
    const tasks = data.tasks || [];
    const todayTasks = tasks.filter((item) => item.allocationDate === dateKey);
    const completed = tasks.filter((item) => item.taskStatus === 'Completed').length;
    const inProgress = tasks.filter((item) => item.taskStatus === 'In Progress').length;
    const onHold = tasks.filter((item) => item.taskStatus === 'On Hold').length;
    const pending = Math.max(0, tasks.length - completed - inProgress - onHold);
    const completionRate = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    const departmentRows = [...new Set([...plans.map((item) => item.department), ...tasks.map((item) => item.department)].filter(Boolean))].map((department) => ({
      department,
      planned: plans.filter((item) => item.department === department).length,
      completed: tasks.filter((item) => item.department === department && item.taskStatus === 'Completed').length,
    }));
    const stats = [
      ['Total Planned Works', plans.length, `${todayPlans.length} planned today`, CalendarDays, 'pink'],
      ['Allocated Tasks', tasks.length, 'Tasks assigned to employees', ClipboardList, 'blue'],
      ['In Progress', inProgress, 'Currently working tasks', Clock3, 'orange'],
      ['Completed Tasks', completed, 'Successfully completed', CheckCircle2, 'green'],
    ];
    return <div className="daily-work-page daily-work-dashboard">
      <header className="daily-work-heading"><p className="dashboard-eyebrow">WORKSPACE</p><h1>Daily Work Management</h1><p className="dashboard-subtitle">Plan, allocate and monitor daily activities.</p></header>
      <section className="daily-work-card">
        <div className="daily-work-dashboard-title"><span className="daily-work-today-badge">{today.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · Today</span><span className="daily-work-overview-badge">Overview</span></div>
        <div className="daily-work-stats">{stats.map(([label, value, caption, Icon, tone]) => <article className={`daily-work-stat ${tone}`} key={label}><Icon aria-hidden="true" /><strong>{value}</strong><b>{label}</b><small>{caption}</small></article>)}</div>
        <div className="daily-work-status-overview" id="daily-work-status"><h2>Task Status Overview</h2><div className="daily-work-status-caption"><span>Overall task completion</span><strong>{completionRate}%</strong></div><div className="daily-work-status-track"><span style={{ width: `${completionRate}%` }} /></div><div className="daily-work-status-legend"><span className="completed">Completed: {completed}</span><span className="progress">In Progress: {inProgress}</span><span className="pending">Pending: {pending}</span><span className="hold">On Hold: {onHold}</span></div></div>
        <div className="daily-work-dashboard-actions"><h2>Quick Actions</h2><div className="daily-work-action-cards">
          <button type="button" onClick={() => onNavigate('Planning')}><CalendarDays aria-hidden="true" /><strong>Create Planning</strong><span>Add daily work plan</span><Plus aria-hidden="true" className="daily-work-action-plus" /></button>
          <button type="button" onClick={() => onNavigate('Task Allocation')}><ClipboardCheck aria-hidden="true" /><strong>Allocate Task</strong><span>Assign work to employees</span><Plus aria-hidden="true" className="daily-work-action-plus" /></button>
          <button type="button" onClick={() => document.getElementById('daily-work-status')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><Clock3 aria-hidden="true" /><strong>Work Progress</strong><span>Track task progress</span><Plus aria-hidden="true" className="daily-work-action-plus" /></button>
          <button type="button" onClick={() => document.getElementById('daily-work-departments')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><ClipboardList aria-hidden="true" /><strong>Daily Work Report</strong><span>View daily work report</span><Plus aria-hidden="true" className="daily-work-action-plus" /></button>
        </div></div>
        <div className="daily-work-dashboard-recent"><div className="daily-work-dashboard-title"><div><h2>Today’s Task Allocation</h2><p>Assigned work and completion progress for today.</p></div></div>
          {todayTasks.length ? <div className="daily-work-today-tasks">{todayTasks.map((item) => { const target = Number(item.assignedQuantity || 0); const done = Math.min(target, Number(item.completedQuantity || (item.taskStatus === 'Completed' ? target : 0))); const rate = target ? Math.round(done / target * 100) : (item.taskStatus === 'Completed' ? 100 : 0); return <article key={item.id}><div className="daily-work-task-top"><div><strong>{item.taskName}</strong><small>{item.employeeName || 'Unassigned'}{target ? ` · Target ${target} ${item.unit || ''}` : ''}</small></div><span className={`daily-work-tag ${(item.taskStatus || 'Pending').toLowerCase().replaceAll(' ', '-')}`}>{item.taskStatus || 'Pending'}</span></div><div className="daily-work-task-completion"><span>Completed: {done}{target ? ` / ${target}` : ''}</span><strong>{rate}%</strong></div><div className={`daily-work-task-track ${rate === 100 ? 'done' : item.taskStatus === 'In Progress' ? 'in-progress' : ''}`}><span style={{ width: `${rate}%` }} /></div></article>; })}</div> : <p className="daily-work-empty">No tasks allocated for today.</p>}
        </div>
        <div className="daily-work-departments" id="daily-work-departments"><h2>Department-wise Work Summary</h2>{departmentRows.length ? <div className="daily-work-department-table"><div className="head"><span>Department</span><span>Planned</span><span>Completed</span></div>{departmentRows.map((row) => <div key={row.department}><span>{row.department}</span><span>{row.planned}</span><span>{row.completed}</span></div>)}</div> : <p className="daily-work-empty">No department plans or tasks yet.</p>}
        </div>
      </section>
    </div>;
  }

  return <div className="daily-work-page">
    <header className="daily-work-heading"><p className="dashboard-eyebrow">WORKSPACE</p><h1>Daily Work Management</h1><p className="dashboard-subtitle">Plan daily work and assign tasks across your factory teams.</p></header>
    <section className="daily-work-card">
      <div className="daily-work-title"><div className="daily-work-title-icon">{section === 'Planning' ? <CalendarDays /> : <ClipboardCheck />}</div><div><h2>{definition.title}</h2><p>{definition.subtitle}</p></div></div>
      <form key={`${section}-${editing?.id || 'new'}`} className="daily-work-form" onChange={handleChange} onSubmit={save}>
        <div className="daily-work-fields">
          {definition.fields.map(renderField)}
          {section === 'Planning' && <fieldset className="daily-work-priority full"><legend>Priority</legend>{['Low', 'Medium', 'High'].map((priority) => <label key={priority}><input type="radio" name="priorityChoice" checked={draft.priority === priority} onChange={() => setDraft((old) => ({ ...old, priority }))} />{priority}</label>)}</fieldset>}
        </div>
        <button className="daily-work-submit" type="submit">{editing ? `Update ${definition.title}` : definition.button}</button>
      </form>
      {notice && <p className="daily-work-notice" role="status">{notice}</p>}
    </section>
    <section className="daily-work-card">
      <div className="daily-work-title"><div className="daily-work-title-icon">{section === 'Planning' ? <CalendarDays /> : <ClipboardCheck />}</div><div><h2>{section} Records</h2><p>{section === 'Planning' ? 'Saved daily work plans for your departments.' : 'Tasks assigned to part-time employees.'}</p></div></div>
      <div className="daily-work-records">{records.length ? records.map((record) => <article className="daily-work-record" key={record.id}><div><strong>{record.workName || record.taskName}</strong><span>{record.planningDate || record.allocationDate}{record.department ? ` · ${record.department}` : ''}{record.employeeName ? ` · ${record.employeeName}` : ''}</span></div><span className={`daily-work-tag ${(record.priority || record.taskStatus || 'Medium').toLowerCase().replaceAll(' ', '-')}`}>{record.priority || record.taskStatus || 'Medium'}</span><div className="daily-work-actions"><button type="button" aria-label={`Edit ${record.workName || record.taskName}`} onClick={() => edit(record)}><Pencil /></button><button type="button" aria-label={`Delete ${record.workName || record.taskName}`} onClick={() => onDelete(definition.bucket, record.id)}><Trash2 /></button></div></article>) : <p className="daily-work-empty">No {section.toLowerCase()} records yet.</p>}</div>
    </section>
  </div>;
}
