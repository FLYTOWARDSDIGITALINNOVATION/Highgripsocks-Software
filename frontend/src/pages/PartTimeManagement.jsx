import React, { useState } from 'react';
import { CalendarCheck, Clock3, Pencil, Timer, Trash2, UserCheck, UserPlus, UserRoundX, Users, Wallet } from 'lucide-react';
import './part-time-management.css';

const modules = {
  'Employee Details': { bucket: 'employees', button: 'Save Employee', fields: [
    ['employeeName', 'Employee Name *', 'text', 'Enter name', true], ['mobileNumber', 'Mobile Number *', 'tel', 'Enter mobile number', true],
    ['workType', 'Designation / Work Type', 'text', 'Enter work type'], ['joiningDate', 'Joining Date', 'date'],
    ['salaryType', 'Salary Type', 'select', 'Select type', false, ['Hourly', 'Daily', 'Monthly']], ['salaryRate', 'Salary Rate (₹) *', 'number', 'Enter amount', true],
    ['status', 'Status', 'select', 'Select status', false, ['Active', 'Inactive']], ['address', 'Address', 'textarea', 'Enter address'],
  ] },
  'Working Date & Time': { bucket: 'workingTimes', button: 'Save Working Details', fields: [
    ['employeeId', 'Employee Name *', 'employee', 'Select employee', true], ['workingDate', 'Working Date *', 'date', '', true],
    ['shift', 'Shift', 'select', 'Select shift', false, ['Morning', 'Evening', 'Night', 'General']],
    ['startTime', 'Start Time', 'time'], ['endTime', 'End Time', 'time'], ['breakMinutes', 'Break Duration (Minutes)', 'number', 'e.g. 30'],
    ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
  ] },
  Attendance: { bucket: 'attendance', button: 'Save Attendance', fields: [
    ['employeeId', 'Employee Name *', 'employee', 'Select employee', true], ['attendanceDate', 'Attendance Date *', 'date', '', true],
    ['checkIn', 'Check-in Time', 'time'], ['checkOut', 'Check-out Time', 'time'],
    ['attendanceStatus', 'Attendance Status *', 'select', 'Select status', true, ['Present', 'Absent', 'Half Day', 'Leave']],
    ['remarks', 'Remarks', 'textarea', 'Enter remarks'],
  ] },
  'Salary Calculation': { bucket: 'salaries', button: 'Calculate & Save Salary', fields: [
    ['employeeId', 'Employee Name *', 'employee', 'Select employee', true], ['salaryMonth', 'Salary Month *', 'month', '', true],
    ['overtimeHours', 'Overtime Hours', 'number', 'Enter hours'], ['deduction', 'Deduction (₹)', 'number', 'Enter amount'],
    ['advanceAmount', 'Advance Amount (₹)', 'number', 'Enter advance'], ['paymentDate', 'Payment Date', 'date'],
    ['paymentStatus', 'Payment Status', 'select', 'Select status', false, ['Pending', 'Paid', 'On Hold']],
  ] },
};

function hoursBetween(start, end, breaks = 0) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number); const [eh, em] = end.split(':').map(Number);
  let minutes = eh * 60 + em - sh * 60 - sm;
  if (minutes < 0) minutes += 1440;
  return Math.max(0, Math.round((minutes - Number(breaks || 0)) / 60 * 100) / 100);
}
const rupees = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function PartTimeManagement({ section, data, onNavigate, onAdd, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({});
  const [notice, setNotice] = useState('');
  const config = modules[section];
  const employees = data.employees;
  const selectedEmployee = employees.find((item) => item.employeeId === draft.employeeId);
  const [year, month] = (draft.salaryMonth || '').split('-').map(Number);
  const attendance = data.attendance.filter((item) => item.employeeId === draft.employeeId && (item.attendanceDate || '').startsWith(draft.salaryMonth || ''));
  const monthlyTimes = data.workingTimes.filter((item) => item.employeeId === draft.employeeId && (item.workingDate || '').startsWith(draft.salaryMonth || ''));
  const daysWorked = new Set([...attendance.filter((item) => ['Present', 'Half Day'].includes(item.attendanceStatus)).map((item) => item.attendanceDate), ...monthlyTimes.map((item) => item.workingDate)]).size;
  const totalHours = monthlyTimes.reduce((sum, item) => sum + Number(item.totalWorkingHours || 0), 0);
  const salaryRate = Number(selectedEmployee?.salaryRate || 0);
  const salaryType = selectedEmployee?.salaryType || 'Daily';
  const basePay = salaryType === 'Hourly' ? totalHours * salaryRate : salaryType === 'Monthly' ? salaryRate / (new Date(year || 2000, month || 1, 0).getDate() || 30) * daysWorked : daysWorked * salaryRate;
  const overtimeHours = Number(draft.overtimeHours || 0);
  const netSalary = Math.max(0, basePay + overtimeHours * (salaryType === 'Hourly' ? salaryRate * 1.5 : salaryRate / 8 * 1.5) - Number(draft.deduction || 0) - Number(draft.advanceAmount || 0));
  const workHours = hoursBetween(draft.startTime, draft.endTime, draft.breakMinutes);
  const rows = data[config?.bucket] || [];

  if (section === 'Dashboard') {
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const monthKey = todayKey.slice(0, 7);
    const todayAttendance = data.attendance.filter((item) => item.attendanceDate === todayKey);
    const presentToday = todayAttendance.filter((item) => item.attendanceStatus === 'Present').length;
    const halfDayToday = todayAttendance.filter((item) => item.attendanceStatus === 'Half Day').length;
    const absentToday = todayAttendance.filter((item) => item.attendanceStatus === 'Absent').length;
    const leaveToday = todayAttendance.filter((item) => item.attendanceStatus === 'Leave').length;
    const attendanceTotal = presentToday + halfDayToday + absentToday + leaveToday;
    const attendanceRate = attendanceTotal ? Math.round((presentToday + halfDayToday * 0.5) / attendanceTotal * 100) : 0;
    const todayHours = data.workingTimes.filter((item) => item.workingDate === todayKey).reduce((sum, item) => sum + Number(item.totalWorkingHours || 0), 0);
    const salariesThisMonth = data.salaries.filter((item) => (item.salaryMonth || '').startsWith(monthKey));
    const totalSalary = salariesThisMonth.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
    const pendingSalary = salariesThisMonth.filter((item) => item.paymentStatus !== 'Paid').reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
    const activeEmployees = employees.filter((item) => item.status !== 'Inactive').length;
    const recentAttendance = [...data.attendance].sort((a, b) => (b.attendanceDate || '').localeCompare(a.attendanceDate || '')).slice(0, 5);
    const metrics = [
      { label: 'Total Employees', value: activeEmployees, note: 'Registered employees', icon: Users, tone: 'blue', badge: 'Active' },
      { label: 'Present Today', value: presentToday + halfDayToday, note: "Today's attendance", icon: UserCheck, tone: 'green' },
      { label: 'Absent Today', value: absentToday, note: "Today's absent count", icon: UserRoundX, tone: 'red' },
      { label: 'Working Hours', value: `${todayHours.toFixed(1)} Hrs`, note: "Today's total hours", icon: Clock3, tone: 'purple' },
    ];
    return <div className="parttime-page parttime-dashboard">
      <header className="parttime-heading"><p className="dashboard-eyebrow">WORKFORCE MANAGEMENT</p><h1>Part Time Management</h1><p className="dashboard-subtitle">Manage part-time employees, attendance and salary.</p></header>
      <section className="parttime-card"><div className="parttime-section-title"><h2>Dashboard Overview</h2><span>{today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span></div><div className="parttime-metrics">{metrics.map(({ label, value, note, icon: Icon, tone, badge }) => <article className={`parttime-metric ${tone}`} key={label}><div className="parttime-metric-top"><Icon aria-hidden="true" />{badge && <span>{badge}</span>}</div><strong>{value}</strong><b>{label}</b><small>{note}</small></article>)}</div>
        <div className="parttime-salary-overview"><h2>Salary Overview</h2><div><span>Total Salary</span><strong>{rupees(totalSalary)}</strong></div><div><span>Pending Salary</span><strong>{rupees(pendingSalary)}</strong></div></div>
        <div className="parttime-attendance-overview"><h2>Today's Attendance</h2><div className="parttime-attendance-label"><span>Attendance rate</span><strong>{attendanceRate}%</strong></div><div className="parttime-progress"><span style={{ width: `${attendanceRate}%` }} /></div><div className="parttime-attendance-counts"><span>{presentToday} Present{halfDayToday ? ` · ${halfDayToday} Half day` : ''}</span><span>{absentToday} Absent · {leaveToday} Leave</span></div></div>
        <div className="parttime-quick-actions"><h2>Quick Actions</h2><div className="parttime-action-grid">{[
          ['Employee Details', 'Add Employee', 'Register new employee', UserPlus], ['Attendance', 'Mark Attendance', 'Record daily attendance', CalendarCheck], ['Working Date & Time', 'Working Hours', 'View employee work time', Timer], ['Salary Calculation', 'Process Salary', 'Calculate monthly salary', Wallet],
        ].map(([target, title, description, Icon]) => <button type="button" key={target} onClick={() => onNavigate(target)}><Icon aria-hidden="true" /><strong>{title}</strong><span>{description}</span></button>)}</div></div>
        <div className="parttime-recent"><h2>Recent Attendance</h2>{recentAttendance.length ? recentAttendance.map((item) => <article key={item.id}><div><strong>{item.employeeName || employees.find((employee) => employee.employeeId === item.employeeId)?.employeeName || item.employeeId}</strong><span>{item.checkIn ? new Date(`2000-01-01T${item.checkIn}`).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : item.attendanceDate}</span></div><span className={`parttime-status ${item.attendanceStatus?.toLowerCase().replace(' ', '-')}`}>{item.attendanceStatus}</span></article>) : <p className="parttime-empty">No attendance recorded yet.</p>}</div>
      </section>
    </div>;
  }

  function renderField([name, label, type, placeholder = '', required = false, options = []]) {
    const common = { name, required, defaultValue: draft[name] ?? '' };
    if (type === 'employee') return <label className="parttime-field" key={name}>{label}<select {...common} onChange={(event) => setDraft((old) => ({ ...old, employeeId: event.target.value }))}><option value="" disabled>{placeholder}</option>{employees.map((item) => <option key={item.employeeId} value={item.employeeId}>{item.employeeName} · {item.employeeId}</option>)}</select></label>;
    if (type === 'select') return <label className="parttime-field" key={name}>{label}<select {...common}><option value="" disabled>{placeholder}</option>{options.map((item) => <option key={item}>{item}</option>)}</select></label>;
    if (type === 'textarea') return <label className="parttime-field full" key={name}>{label}<textarea {...common} rows="3" placeholder={placeholder} /></label>;
    return <label className="parttime-field" key={name}>{label}<input {...common} type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.25' : undefined} placeholder={placeholder} /></label>;
  }

  function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const current = editing;
    const record = { ...current, ...values, id: current?.id || crypto.randomUUID() };
    if (section === 'Employee Details') record.employeeId = current?.employeeId || `PT-${String(data.employees.length + 1).padStart(4, '0')}`;
    if (section === 'Working Date & Time') record.totalWorkingHours = hoursBetween(values.startTime, values.endTime, values.breakMinutes).toFixed(2);
    if (section === 'Attendance') {
      record.employeeName = selectedEmployee?.employeeName || '';
      record.totalWorkingHours = ['Absent', 'Leave'].includes(values.attendanceStatus) ? '0' : hoursBetween(values.checkIn, values.checkOut).toFixed(2);
    }
    if (section === 'Salary Calculation') {
      const chosenEmployee = employees.find((item) => item.employeeId === values.employeeId);
      const chosenAttendance = data.attendance.filter((item) => item.employeeId === values.employeeId && (item.attendanceDate || '').startsWith(values.salaryMonth || ''));
      const chosenTimes = data.workingTimes.filter((item) => item.employeeId === values.employeeId && (item.workingDate || '').startsWith(values.salaryMonth || ''));
      const monthDays = new Date(Number(values.salaryMonth.slice(0, 4)), Number(values.salaryMonth.slice(5, 7)), 0).getDate() || 30;
      const workedDays = new Set([...chosenAttendance.filter((item) => ['Present', 'Half Day'].includes(item.attendanceStatus)).map((item) => item.attendanceDate), ...chosenTimes.map((item) => item.workingDate)]).size;
      const workedHours = chosenTimes.reduce((sum, item) => sum + Number(item.totalWorkingHours || 0), 0);
      const rate = Number(chosenEmployee?.salaryRate || 0); const type = chosenEmployee?.salaryType || 'Daily'; const ot = Number(values.overtimeHours || 0);
      const base = type === 'Hourly' ? workedHours * rate : type === 'Monthly' ? rate / monthDays * workedDays : workedDays * rate;
      const otAmount = ot * (type === 'Hourly' ? rate * 1.5 : rate / 8 * 1.5);
      const net = Math.max(0, base + otAmount - Number(values.deduction || 0) - Number(values.advanceAmount || 0));
      record.employeeName = chosenEmployee?.employeeName || '';
      record.salaryType = type; record.salaryRate = String(rate);
      record.totalWorkingDays = String(workedDays); record.totalWorkingHours = workedHours.toFixed(2);
      record.overtimeAmount = otAmount.toFixed(2); record.netSalary = net.toFixed(2);
    }
    current ? onUpdate(config.bucket, record) : onAdd(config.bucket, record);
    event.currentTarget.reset(); setEditing(null); setDraft({}); setNotice(`${section} ${current ? 'updated' : 'saved'} successfully.`);
  }
  function beginEdit(record) { setEditing(record); setDraft({ ...record }); setNotice(''); requestAnimationFrame(() => document.querySelector('.parttime-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })); }
  function handleChange(event) { const values = Object.fromEntries(new FormData(event.currentTarget).entries()); setDraft((old) => ({ ...old, ...values })); }

  return <div className="parttime-page">
    <header className="parttime-heading"><p className="dashboard-eyebrow">WORKFORCE MANAGEMENT</p><h1>{section}</h1><p className="dashboard-subtitle">Manage part-time employee work, attendance and salary.</p></header>
    <section className="parttime-card"><h2>{section}</h2>
      {section === 'Employee Details' && <label className="parttime-id">Employee ID<input value={editing?.employeeId || `PT-${String(data.employees.length + 1).padStart(4, '0')}`} readOnly /></label>}
      {section === 'Attendance' && <div className="parttime-summary"><span>Employee</span><strong>{selectedEmployee?.employeeName || 'Select an employee'}</strong></div>}
      {section === 'Salary Calculation' && <div className="parttime-salary-grid"><div><span>Total Working Days</span><strong>{daysWorked}</strong></div><div><span>Total Working Hours</span><strong>{totalHours.toFixed(2)} hrs</strong></div><div><span>Salary Rate</span><strong>{selectedEmployee ? `${rupees(salaryRate)} / ${salaryType}` : 'Select employee'}</strong></div><div><span>Net Salary</span><strong>{rupees(netSalary)}</strong></div></div>}
      <form key={`${section}-${editing?.id || 'new'}`} className="parttime-form" onChange={handleChange} onSubmit={save}>
        <div className="parttime-fields">{config.fields.map(renderField)}
          {section === 'Working Date & Time' && <label className="parttime-field"><span>Total Working Hours</span><input value={workHours.toFixed(2)} placeholder="Auto Calculate" readOnly /></label>}
          {section === 'Salary Calculation' && <label className="parttime-field"><span>Salary Rate (₹)</span><input value={selectedEmployee ? salaryRate : ''} placeholder="Auto Fetch" readOnly /></label>}
        </div>
        <button className="parttime-submit" type="submit">{editing ? `Update ${section}` : config.button}</button>
      </form>
      {notice && <p className="parttime-notice" role="status">{notice}</p>}
    </section>
    <section className="parttime-card"><h2>{section} Records</h2><div className="parttime-records">{rows.length ? rows.map((item) => <article className="parttime-record" key={item.id}><div><strong>{item.employeeName || item.employeeId || item.workType || 'Part-time employee'}</strong><span>{item.workingDate || item.attendanceDate || item.salaryMonth || item.mobileNumber || ''}</span></div><b>{section === 'Salary Calculation' ? rupees(item.netSalary) : item.totalWorkingHours ? `${item.totalWorkingHours} hrs` : item.attendanceStatus || item.status || item.shift || ''}</b><div className="parttime-actions"><button type="button" aria-label="Edit record" onClick={() => beginEdit(item)}><Pencil /></button><button type="button" aria-label="Delete record" onClick={() => onDelete(config.bucket, item.id)}><Trash2 /></button></div></article>) : <p className="parttime-empty">No records added yet.</p>}</div></section>
  </div>;
}
