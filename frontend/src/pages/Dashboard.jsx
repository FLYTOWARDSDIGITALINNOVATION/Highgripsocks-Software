import React, { useMemo, useState } from 'react';
import {
  Bell, Boxes, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, FileDown,
  Briefcase, Calculator, CalendarDays, ClipboardList, Factory, LayoutDashboard,
  Link, Menu, Package, PackageCheck, Palette, PencilRuler, Plus, Printer, Search, ShieldAlert, ShoppingCart,
  Timer, Truck, Users, Warehouse, X,
} from 'lucide-react';
import './dashboard.css';
import CustomerManagement from './CustomerManagement.jsx';
import YarnPurchase from './YarnPurchase.jsx';
import DesignerManagement from './DesignerManagement.jsx';
import StoreManagement from './StoreManagement.jsx';
import ManagerManagement from './ManagerManagement.jsx';
import ProductionManagement from './ProductionManagement.jsx';
import OrderManagement from './OrderManagement.jsx';
import LinkingManagement from './LinkingManagement.jsx';
import PrintingManagement from './PrintingManagement.jsx';
import PackingManagement from './PackingManagement.jsx';
import DispatchManagement from './DispatchManagement.jsx';
import AccountantManagement from './AccountantManagement.jsx';
import PartTimeManagement from './PartTimeManagement.jsx';
import DailyWorkManagement from './DailyWorkManagement.jsx';

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Customer Management', icon: Users, children: [
    { label: 'Customer Details', icon: Users },
  ] },
  { label: 'Yarn Purchase', icon: ShoppingCart, children: [
    { label: 'Vendor Information', icon: Truck },
    { label: 'Yarn Information', icon: Boxes },
    { label: 'Purchase Information', icon: ShoppingCart },
  ] },
  { label: 'Designer', icon: Palette, children: [
    { label: 'Design Details', icon: PencilRuler },
  ] },
  { label: 'Store Management', icon: Warehouse, children: [
    { label: 'Yarn Updates', icon: Boxes },
    { label: 'Load Quantity Check', icon: PackageCheck },
  ] },
  { label: 'Manager', icon: Briefcase, children: [
    { label: 'Customer Wise Quantity', icon: ClipboardList },
    { label: 'Daily Yarn Issue', icon: Boxes },
    { label: 'Yarn Return', icon: PackageCheck },
  ] },
  { label: 'Production Management', icon: Factory, children: [
    { label: 'Production Count', icon: ClipboardCheck },
    { label: 'Yarn Requirement', icon: Boxes },
    { label: 'Yarn Return to Store', icon: PackageCheck },
    { label: 'Production Update', icon: Factory },
  ] },
  { label: 'Order Management', icon: ClipboardList, children: [
    { label: 'Machine Allocation', icon: Briefcase },
    { label: 'Work Tracking', icon: Factory },
    { label: 'Order Status Update', icon: Check },
  ] },
  { label: 'Linking Manager', icon: Link, children: [
    { label: 'Order Quantity', icon: ClipboardList },
    { label: 'Quantity & Quality Check', icon: ClipboardCheck },
    { label: 'Linking Process', icon: Link },
    { label: 'Linking Status Update', icon: Check },
  ] },
  { label: 'Printing Manager', icon: Printer, children: [
    { label: 'Print Paste Quantity', icon: Boxes },
    { label: 'Printing Status Update', icon: Printer },
    { label: 'Size Wise Allocation', icon: ClipboardList },
  ] },
  { label: 'Packing Manager', icon: Package, children: [
    { label: 'Quality Check', icon: ClipboardCheck },
    { label: 'Packing Details', icon: Package },
    { label: 'Packing Status Update', icon: Check },
  ] },
  { label: 'Dispatch Manager', icon: Truck, children: [
    { label: 'Customer Details', icon: Users },
    { label: 'Product Details', icon: Package },
    { label: 'Dispatch Details', icon: Truck },
  ] },
  { label: 'Accountant', icon: Calculator, children: [
    { label: 'Daily Expenses', icon: Calculator },
    { label: 'Customer Details', icon: Users },
    { label: 'Invoice Management', icon: ClipboardList },
    { label: 'Purchase Management', icon: ShoppingCart },
    { label: 'Product Details', icon: Package },
    { label: 'Yarn Details', icon: Boxes },
    { label: 'Journey Entry', icon: Truck },
    { label: 'Employee Details', icon: Users },
    { label: 'Attendance Management', icon: CalendarDays },
    { label: 'Salary Management', icon: Briefcase },
    { label: 'Report Analysis', icon: FileDown },
  ] },
  { label: 'Part Time Management', icon: Timer, children: [
    { label: 'Employee Details', icon: Users },
    { label: 'Working Date & Time', icon: Timer },
    { label: 'Attendance', icon: CalendarDays },
    { label: 'Salary Calculation', icon: Calculator },
  ] },
  { label: 'Daily Work Management', icon: CalendarDays, children: [
    { label: 'Planning', icon: CalendarDays },
    { label: 'Task Allocation', icon: ClipboardCheck },
  ] },
];
const accountantQuickLinks = navigation.find((item) => item.label === 'Accountant')?.children || [];

const metrics = [
  { label: 'Active Users', value: '108', note: '+8.4% from last period', icon: Users, tone: 'pink' },
  { label: 'System Modules', value: '16', note: '+8.4% from last period', icon: Boxes, tone: 'blue' },
  { label: 'Pending Approvals', value: '12', note: 'Requires attention', icon: ClipboardCheck, tone: 'green' },
  { label: 'Security Alerts', value: '2', note: '+8.4% from last period', icon: ShieldAlert, tone: 'orange' },
];

const priorities = [
  { title: 'Review pending user access requests', meta: '4 requests · Due today', tag: 'High', tone: 'red' },
  { title: 'Approve production workspace updates', meta: '3 updates · Due today', tag: 'Review', tone: 'blue' },
  { title: 'Check inventory permissions', meta: 'Warehouse team · Due tomorrow', tag: 'Normal', tone: 'green' },
];

const performance = [
  { day: 'Mon', actual: 64, target: 78 },
  { day: 'Tue', actual: 75, target: 82 },
  { day: 'Wed', actual: 58, target: 76 },
  { day: 'Thu', actual: 86, target: 84 },
  { day: 'Fri', actual: 72, target: 80 },
  { day: 'Sat', actual: 91, target: 87 },
  { day: 'Sun', actual: 67, target: 78 },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard({ user, onSignOut }) {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [expandedNav, setExpandedNav] = useState(null);
  const [accountantSection, setAccountantSection] = useState('Dashboard');
  const [partTimeSection, setPartTimeSection] = useState('Dashboard');
  const [partTimeData, setPartTimeData] = useState({ employees: [], workingTimes: [], attendance: [], salaries: [] });
  const [dailyWorkSection, setDailyWorkSection] = useState('Dashboard');
  const [dailyWorkData, setDailyWorkData] = useState({ plans: [], tasks: [] });
  const [yarnSection, setYarnSection] = useState('Dashboard');
  const [customerSection, setCustomerSection] = useState('Dashboard');
  const [designerSection, setDesignerSection] = useState('Dashboard');
  const [storeSection, setStoreSection] = useState('Dashboard');
  const [managerSection, setManagerSection] = useState('Dashboard');
  const [productionSection, setProductionSection] = useState('Dashboard');
  const [orderSection, setOrderSection] = useState('Dashboard');
  const [linkingSection, setLinkingSection] = useState('Dashboard');
  const [printingSection, setPrintingSection] = useState('Dashboard');
  const [packingSection, setPackingSection] = useState('Dashboard');
  const [dispatchSection, setDispatchSection] = useState('Dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [yarnPurchases, setYarnPurchases] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [stockUpdates, setStockUpdates] = useState([]);
  const [quantityChecks, setQuantityChecks] = useState([]);
  const [customerQuantities, setCustomerQuantities] = useState([]);
  const [yarnIssues, setYarnIssues] = useState([]);
  const [yarnReturns, setYarnReturns] = useState([]);
  const [productionCounts, setProductionCounts] = useState([]);
  const [yarnRequirements, setYarnRequirements] = useState([]);
  const [productionReturns, setProductionReturns] = useState([]);
  const [productionUpdates, setProductionUpdates] = useState([]);
  const [machineAllocations, setMachineAllocations] = useState([]);
  const [workTracking, setWorkTracking] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState([]);
  const [linkingQuantities, setLinkingQuantities] = useState([]);
  const [linkingQualityChecks, setLinkingQualityChecks] = useState([]);
  const [linkingProcesses, setLinkingProcesses] = useState([]);
  const [linkingStatuses, setLinkingStatuses] = useState([]);
  const [printPasteRecords, setPrintPasteRecords] = useState([]);
  const [printingStatusRecords, setPrintingStatusRecords] = useState([]);
  const [sizeAllocations, setSizeAllocations] = useState([]);
  const [packingQualityChecks, setPackingQualityChecks] = useState([]);
  const [packingDetails, setPackingDetails] = useState([]);
  const [packingStatuses, setPackingStatuses] = useState([]);
  const [dispatchCustomers, setDispatchCustomers] = useState([]);
  const [dispatchProducts, setDispatchProducts] = useState([]);
  const [dispatchShipments, setDispatchShipments] = useState([]);
  const [accountantData, setAccountantData] = useState({ expenses: [], customers: [], invoices: [], purchases: [], products: [], yarns: [], journeys: [], employees: [], attendance: [], salaries: [] });
  const [period, setPeriod] = useState('This Week');
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const name = user.name || user.email.split('@')[0];
  const initials = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const filteredPriorities = useMemo(() => priorities.filter((item) =>
    `${item.title} ${item.meta}`.toLowerCase().includes(search.toLowerCase())), [search]);
  const uniqueOrders = new Set(productionCounts.map((record) => record.orderNumber).filter(Boolean)).size;
  const productionCompleted = productionCounts.reduce((sum, record) => sum + Number(record.completedQuantity || 0), 0);
  const yarnOnHand = stockUpdates.reduce((sum, record) => sum + Number(record.availableStock || 0), 0);
  const readyToDispatch = packingDetails.reduce((sum, record) => sum + Number(record.readyToDispatchQuantity || 0), 0);
  const totalPendingOrders = orderStatuses.filter((record) => ['Pending', 'In Progress', 'On Hold'].includes(record.currentStatus)).length;
  const workspaceCards = navigation.filter((item) => item.label !== 'Dashboard').map((item) => {
    const countsByModule = {
      'Customer Management': customers.length,
      'Yarn Purchase': yarnPurchases.length,
      Designer: designs.length,
      'Store Management': stockUpdates.length + quantityChecks.length,
      Manager: customerQuantities.length + yarnIssues.length + yarnReturns.length,
      'Production Management': productionCounts.length + yarnRequirements.length + productionReturns.length + productionUpdates.length,
      'Order Management': machineAllocations.length + workTracking.length + orderStatuses.length,
      'Linking Manager': linkingQuantities.length + linkingQualityChecks.length + linkingProcesses.length + linkingStatuses.length,
      'Printing Manager': printPasteRecords.length + printingStatusRecords.length + sizeAllocations.length,
      'Packing Manager': packingQualityChecks.length + packingDetails.length + packingStatuses.length,
      'Dispatch Manager': dispatchCustomers.length + dispatchProducts.length + dispatchShipments.length,
      Accountant: Object.values(accountantData).reduce((sum, entries) => sum + entries.length, 0),
      'Part Time Management': Object.values(partTimeData).reduce((sum, entries) => sum + entries.length, 0),
      'Daily Work Management': dailyWorkData.plans.length + dailyWorkData.tasks.length,
    };
    return { ...item, count: countsByModule[item.label] ?? 0 };
  });
  const overviewMetrics = [
    { label: 'Total Orders', value: uniqueOrders, note: `${totalPendingOrders} need progress updates`, icon: ClipboardList, tone: 'pink' },
    { label: 'Production Completed', value: productionCompleted.toLocaleString(), note: 'Pairs / pieces recorded', icon: Factory, tone: 'blue' },
    { label: 'Available Yarn', value: `${yarnOnHand.toLocaleString()} kg`, note: `${stockUpdates.length} stock records`, icon: Boxes, tone: 'green' },
    { label: 'Ready to Dispatch', value: readyToDispatch.toLocaleString(), note: `${dispatchShipments.length} dispatches recorded`, icon: Truck, tone: 'orange' },
  ];

  function showToast(text) {
    setToast(text);
    window.setTimeout(() => setToast(''), 2600);
  }

  return (
    <main className={`erp-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      <aside className={`erp-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="erp-brand">
          <div className="erp-brand-mark">HS</div>
          <div><strong>HIGHGRIPSOCKS</strong><span>Stay Grounded. Move Freely.</span></div>
          <button className="sidebar-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X /></button>
        </div>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="erp-nav" aria-label="Workspace">
          {navigation.map(({ label, icon: Icon, children }) => (
            <div key={label}>
              <button className={`nav-item${activeNav === label ? ' active' : ''}`} title={sidebarCollapsed ? label : undefined} onClick={() => { setActiveNav(label); setSidebarOpen(false); if (children) { setExpandedNav((current) => current === label ? null : label); if (label === 'Accountant') setAccountantSection('Dashboard'); if (label === 'Part Time Management') setPartTimeSection('Dashboard'); if (label === 'Daily Work Management') setDailyWorkSection('Dashboard'); if (label === 'Yarn Purchase') setYarnSection('Dashboard'); if (label === 'Customer Management') setCustomerSection('Dashboard'); if (label === 'Designer') setDesignerSection('Dashboard'); if (label === 'Store Management') setStoreSection('Dashboard'); if (label === 'Manager') setManagerSection('Dashboard'); if (label === 'Production Management') setProductionSection('Dashboard'); if (label === 'Order Management') setOrderSection('Dashboard'); if (label === 'Linking Manager') setLinkingSection('Dashboard'); if (label === 'Printing Manager') setPrintingSection('Dashboard'); if (label === 'Packing Manager') setPackingSection('Dashboard'); if (label === 'Dispatch Manager') setDispatchSection('Dashboard'); } if (!['Dashboard', 'Customer Management', 'Yarn Purchase', 'Designer', 'Store Management', 'Manager', 'Production Management', 'Order Management', 'Linking Manager', 'Printing Manager', 'Packing Manager', 'Dispatch Manager', 'Accountant', 'Part Time Management', 'Daily Work Management'].includes(label)) showToast(`${label} page is coming soon.`); }}>
                <Icon aria-hidden="true" /><span>{label}</span>{label !== 'Dashboard' && <ChevronRight className="nav-chevron" aria-hidden="true" />}
              </button>
              {children && expandedNav === label && (
                <div className="nav-children">{children.map(({ label: childLabel, icon: ChildIcon }) => <button key={childLabel} className={(label === 'Accountant' ? accountantSection : label === 'Part Time Management' ? partTimeSection : label === 'Daily Work Management' ? dailyWorkSection : label === 'Yarn Purchase' ? yarnSection : label === 'Customer Management' ? customerSection : label === 'Designer' ? designerSection : label === 'Manager' ? managerSection : label === 'Production Management' ? productionSection : label === 'Order Management' ? orderSection : label === 'Linking Manager' ? linkingSection : label === 'Printing Manager' ? printingSection : label === 'Packing Manager' ? packingSection : label === 'Dispatch Manager' ? dispatchSection : storeSection) === childLabel ? 'selected' : ''} onClick={() => { setActiveNav(label); if (label === 'Accountant') setAccountantSection(childLabel); else if (label === 'Part Time Management') setPartTimeSection(childLabel); else if (label === 'Daily Work Management') setDailyWorkSection(childLabel); else if (label === 'Yarn Purchase') setYarnSection(childLabel); else if (label === 'Customer Management') setCustomerSection(childLabel); else if (label === 'Designer') setDesignerSection(childLabel); else if (label === 'Manager') setManagerSection(childLabel); else if (label === 'Production Management') setProductionSection(childLabel); else if (label === 'Order Management') setOrderSection(childLabel); else if (label === 'Linking Manager') setLinkingSection(childLabel); else if (label === 'Printing Manager') setPrintingSection(childLabel); else if (label === 'Packing Manager') setPackingSection(childLabel); else if (label === 'Dispatch Manager') setDispatchSection(childLabel); else if (label === 'Store Management') setStoreSection(childLabel); setSidebarOpen(false); }}><ChildIcon aria-hidden="true" /><span>{childLabel}</span></button>)}</div>
              )}
            </div>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="user-initials small">{initials}</div>
          <div><strong>{user.role}</strong><span>System Administration</span></div>
          <button className="sidebar-toggle" type="button" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            {sidebarCollapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
          </button>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}

      <section className="erp-main">
        <header className="erp-topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu /></button>
          <div className="breadcrumbs"><span>HIGHGRIPSOCKS ERP</span><ChevronRight aria-hidden="true" /><strong>{activeNav}</strong></div>
          <label className="global-search"><Search aria-hidden="true" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders, SKUs, batches..." /><kbd>⌘ K</kbd></label>
          <div className="topbar-actions">
            <div className="popover-wrap">
              <button className="icon-action notification-button" aria-label="Notifications" onClick={() => { setNotificationsOpen(!notificationsOpen); setMenuOpen(false); }}>
                <Bell aria-hidden="true" /><span className="notification-count">4</span>
              </button>
              {notificationsOpen && <div className="top-popover notification-popover"><strong>Notifications</strong><p>4 items need your attention.</p><button onClick={() => { setNotificationsOpen(false); showToast('You are all caught up.'); }}>Mark all as read</button></div>}
            </div>
            <div className="popover-wrap profile-wrap">
              <button className="profile-button" onClick={() => { setMenuOpen(!menuOpen); setNotificationsOpen(false); }}>
                <span className="user-initials">{initials}</span><span className="profile-details"><strong>{name}</strong><small>{user.role}</small></span><ChevronDown aria-hidden="true" />
              </button>
              {menuOpen && <div className="top-popover profile-popover"><strong>{name}</strong><p>{user.role}</p><button onClick={() => showToast('Profile preferences are coming soon.')}>Profile & preferences</button><button onClick={onSignOut}>Sign out</button></div>}
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {activeNav === 'Dashboard' ? (
            <div className="factory-overview">
              <div className="factory-overview-heading"><div><p className="dashboard-eyebrow">HIGHGRIPSOCKS ERP · FACTORY OVERVIEW</p><h1>{getGreeting()}, {name.split(' ')[0]}</h1><p className="dashboard-subtitle">A live snapshot of orders, production, stock and delivery across your workspaces.</p></div><span className="factory-overview-date">{new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</span></div>
              <section className="factory-overview-metrics" aria-label="Factory overview metrics">{overviewMetrics.map(({ label, value, note, icon: Icon, tone }) => <article className="factory-overview-metric" key={label}><span className={`factory-overview-icon ${tone}`}><Icon aria-hidden="true" /></span><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
              <section className="factory-overview-section"><div className="factory-overview-section-heading"><div><h2>Workspaces</h2><p>Open a module to manage its records and activity.</p></div><span>{workspaceCards.length} modules</span></div><div className="factory-workspace-grid">{workspaceCards.map(({ label, icon: Icon, count, children }) => <button type="button" className="factory-workspace-card" key={label} onClick={() => { setActiveNav(label); setSidebarOpen(false); if (children) { setExpandedNav(label); const resetSections = { 'Customer Management': setCustomerSection, 'Yarn Purchase': setYarnSection, Designer: setDesignerSection, 'Store Management': setStoreSection, Manager: setManagerSection, 'Production Management': setProductionSection, 'Order Management': setOrderSection, 'Linking Manager': setLinkingSection, 'Printing Manager': setPrintingSection, 'Packing Manager': setPackingSection, 'Dispatch Manager': setDispatchSection, Accountant: setAccountantSection, 'Part Time Management': setPartTimeSection, 'Daily Work Management': setDailyWorkSection }; resetSections[label]?.('Dashboard'); } }}><span className="factory-workspace-icon"><Icon aria-hidden="true" /></span><span className="factory-workspace-copy"><strong>{label}</strong><small>{count} records</small></span><ChevronRight aria-hidden="true" /></button>)}</div></section>
              <section className="factory-overview-bottom"><article className="factory-overview-panel"><div className="factory-overview-section-heading"><div><h2>Production Progress</h2><p>Completed output against recorded production targets.</p></div><Factory aria-hidden="true" /></div><div className="factory-progress-track"><i style={{ width: `${productionCounts.reduce((sum, record) => sum + Number(record.targetProduction || record.orderQuantity || 0), 0) ? Math.min(100, Math.round((productionCompleted / productionCounts.reduce((sum, record) => sum + Number(record.targetProduction || record.orderQuantity || 0), 0)) * 100)) : 0}%` }} /></div><div className="factory-overview-stats"><span>{productionCompleted.toLocaleString()} completed</span><span>{Math.max(0, productionCounts.reduce((sum, record) => sum + Number(record.targetProduction || record.orderQuantity || 0), 0) - productionCompleted).toLocaleString()} pending</span></div></article><article className="factory-overview-panel"><div className="factory-overview-section-heading"><div><h2>Dispatch Readiness</h2><p>Finished quantity ready to leave the factory.</p></div><Truck aria-hidden="true" /></div><strong className="factory-overview-large-value">{readyToDispatch.toLocaleString()} <small>units ready</small></strong><button className="factory-overview-link" type="button" onClick={() => { setActiveNav('Dispatch Manager'); setExpandedNav('Dispatch Manager'); setDispatchSection('Dashboard'); }}>Open Dispatch Manager <ChevronRight aria-hidden="true" /></button></article></section>
            </div>
          ) : activeNav === 'Customer Management' ? (
            <CustomerManagement
              customers={customers}
              activeSection={customerSection}
              onNavigate={setCustomerSection}
              onAddCustomer={(customer) => setCustomers((current) => [customer, ...current])}
              onDeleteCustomer={(id) => setCustomers((current) => current.filter((customer) => customer.id !== id))}
            />
          ) : activeNav === 'Yarn Purchase' ? (
            <YarnPurchase
              purchases={yarnPurchases}
              activeSection={yarnSection}
              onAddPurchase={(purchase) => setYarnPurchases((current) => [purchase, ...current])}
              onUpdatePurchase={(purchase) => setYarnPurchases((current) => current.map((item) => item.id === purchase.id ? purchase : item))}
              onDeletePurchase={(id) => setYarnPurchases((current) => current.filter((purchase) => purchase.id !== id))}
            />
          ) : activeNav === 'Designer' ? (
            <DesignerManagement
              designs={designs}
              activeSection={designerSection}
              onNavigate={setDesignerSection}
              onAddDesign={(design) => setDesigns((current) => [design, ...current])}
              onUpdateDesign={(design) => setDesigns((current) => current.map((item) => item.id === design.id ? design : item))}
              onDeleteDesign={(id) => setDesigns((current) => current.filter((design) => design.id !== id))}
            />
          ) : activeNav === 'Store Management' ? (
            <StoreManagement
              stocks={stockUpdates}
              checks={quantityChecks}
              activeSection={storeSection}
              onNavigate={setStoreSection}
              onAddStock={(stock) => setStockUpdates((current) => [stock, ...current])}
              onUpdateStock={(stock) => setStockUpdates((current) => current.map((item) => item.id === stock.id ? stock : item))}
              onAddCheck={(check) => setQuantityChecks((current) => [check, ...current])}
              onUpdateCheck={(check) => setQuantityChecks((current) => current.map((item) => item.id === check.id ? check : item))}
              onDeleteStock={(id) => setStockUpdates((current) => current.filter((stock) => stock.id !== id))}
              onDeleteCheck={(id) => setQuantityChecks((current) => current.filter((check) => check.id !== id))}
            />
          ) : activeNav === 'Manager' ? (
            <ManagerManagement
              customers={customers}
              activeSection={managerSection}
              onNavigate={setManagerSection}
              assignments={customerQuantities}
              issues={yarnIssues}
              returns={yarnReturns}
              onAddAssignment={(record) => setCustomerQuantities((current) => [record, ...current])}
              onAddIssue={(record) => setYarnIssues((current) => [record, ...current])}
              onAddReturn={(record) => setYarnReturns((current) => [record, ...current])}
              onUpdateAssignment={(record) => setCustomerQuantities((current) => current.map((item) => item.id === record.id ? record : item))}
              onUpdateIssue={(record) => setYarnIssues((current) => current.map((item) => item.id === record.id ? record : item))}
              onUpdateReturn={(record) => setYarnReturns((current) => current.map((item) => item.id === record.id ? record : item))}
              onDeleteAssignment={(id) => setCustomerQuantities((current) => current.filter((record) => record.id !== id))}
              onDeleteIssue={(id) => setYarnIssues((current) => current.filter((record) => record.id !== id))}
              onDeleteReturn={(id) => setYarnReturns((current) => current.filter((record) => record.id !== id))}
            />
          ) : activeNav === 'Production Management' ? (
            <ProductionManagement
              customers={customers}
              activeSection={productionSection}
              onNavigate={setProductionSection}
              stocks={stockUpdates}
              issues={yarnIssues}
              counts={productionCounts}
              requirements={yarnRequirements}
              returns={productionReturns}
              updates={productionUpdates}
              onAdd={(section, record) => {
                const setters = { counts: setProductionCounts, requirements: setYarnRequirements, returns: setProductionReturns, updates: setProductionUpdates };
                setters[section]((current) => [record, ...current]);
              }}
              onUpdate={(section, record) => {
                const setters = { counts: setProductionCounts, requirements: setYarnRequirements, returns: setProductionReturns, updates: setProductionUpdates };
                setters[section]((current) => current.map((item) => item.id === record.id ? record : item));
              }}
              onDelete={(section, id) => {
                const setters = { counts: setProductionCounts, requirements: setYarnRequirements, returns: setProductionReturns, updates: setProductionUpdates };
                setters[section]((current) => current.filter((item) => item.id !== id));
              }}
            />
          ) : activeNav === 'Order Management' ? (
            <OrderManagement
              customers={customers}
              orders={productionCounts}
              activeSection={orderSection}
              onNavigate={setOrderSection}
              allocations={machineAllocations}
              tracking={workTracking}
              statuses={orderStatuses}
              onAdd={(type, record) => {
                const setters = { allocations: setMachineAllocations, tracking: setWorkTracking, statuses: setOrderStatuses };
                setters[type]((current) => [record, ...current]);
              }}
              onUpdate={(type, record) => {
                const setters = { allocations: setMachineAllocations, tracking: setWorkTracking, statuses: setOrderStatuses };
                setters[type]((current) => current.map((item) => item.id === record.id ? record : item));
              }}
              onDelete={(type, id) => {
                const setters = { allocations: setMachineAllocations, tracking: setWorkTracking, statuses: setOrderStatuses };
                setters[type]((current) => current.filter((item) => item.id !== id));
              }}
            />
          ) : activeNav === 'Linking Manager' ? (
            <LinkingManagement
              customers={customers}
              orders={productionCounts}
              activeSection={linkingSection}
              onNavigate={setLinkingSection}
              quantities={linkingQuantities}
              quality={linkingQualityChecks}
              processes={linkingProcesses}
              statuses={linkingStatuses}
              onAdd={(type, record) => {
                const setters = { quantities: setLinkingQuantities, quality: setLinkingQualityChecks, processes: setLinkingProcesses, statuses: setLinkingStatuses };
                setters[type]((current) => [record, ...current]);
              }}
              onUpdate={(type, record) => {
                const setters = { quantities: setLinkingQuantities, quality: setLinkingQualityChecks, processes: setLinkingProcesses, statuses: setLinkingStatuses };
                setters[type]((current) => current.map((item) => item.id === record.id ? record : item));
              }}
              onDelete={(type, id) => {
                const setters = { quantities: setLinkingQuantities, quality: setLinkingQualityChecks, processes: setLinkingProcesses, statuses: setLinkingStatuses };
                setters[type]((current) => current.filter((item) => item.id !== id));
              }}
            />
          ) : activeNav === 'Printing Manager' ? (
            <PrintingManagement
              orders={productionCounts}
              pastes={printPasteRecords}
              statuses={printingStatusRecords}
              allocations={sizeAllocations}
              activeSection={printingSection}
              onNavigate={setPrintingSection}
              onAdd={(type, record) => {
                const setters = { paste: setPrintPasteRecords, statuses: setPrintingStatusRecords, sizes: setSizeAllocations };
                setters[type]((current) => [record, ...current]);
              }}
              onUpdate={(type, record) => {
                const setters = { paste: setPrintPasteRecords, statuses: setPrintingStatusRecords, sizes: setSizeAllocations };
                setters[type]((current) => current.map((item) => item.id === record.id ? record : item));
              }}
              onDelete={(type, id) => {
                const setters = { paste: setPrintPasteRecords, statuses: setPrintingStatusRecords, sizes: setSizeAllocations };
                setters[type]((current) => current.filter((item) => item.id !== id));
              }}
            />
          ) : activeNav === 'Packing Manager' ? (
            <PackingManagement
              orders={productionCounts}
              qualityChecks={packingQualityChecks}
              packingRecords={packingDetails}
              statusRecords={packingStatuses}
              activeSection={packingSection}
              onNavigate={setPackingSection}
              onAdd={(type, record) => {
                const setters = { quality: setPackingQualityChecks, packing: setPackingDetails, statuses: setPackingStatuses };
                setters[type]((current) => [record, ...current]);
              }}
              onUpdate={(type, record) => {
                const setters = { quality: setPackingQualityChecks, packing: setPackingDetails, statuses: setPackingStatuses };
                setters[type]((current) => current.map((item) => item.id === record.id ? record : item));
              }}
              onDelete={(type, id) => {
                const setters = { quality: setPackingQualityChecks, packing: setPackingDetails, statuses: setPackingStatuses };
                setters[type]((current) => current.filter((item) => item.id !== id));
              }}
            />
          ) : activeNav === 'Dispatch Manager' ? (
            <DispatchManagement
              customers={customers}
              orders={productionCounts}
              packingRecords={packingDetails}
              customerRecords={dispatchCustomers}
              productRecords={dispatchProducts}
              dispatchRecords={dispatchShipments}
              activeSection={dispatchSection}
              onNavigate={setDispatchSection}
              onAdd={(type, record) => {
                const setters = { customers: setDispatchCustomers, products: setDispatchProducts, dispatches: setDispatchShipments };
                setters[type]((current) => [record, ...current]);
              }}
              onUpdate={(type, record) => {
                const setters = { customers: setDispatchCustomers, products: setDispatchProducts, dispatches: setDispatchShipments };
                setters[type]((current) => current.map((item) => item.id === record.id ? record : item));
              }}
              onDelete={(type, id) => {
                const setters = { customers: setDispatchCustomers, products: setDispatchProducts, dispatches: setDispatchShipments };
                setters[type]((current) => current.filter((item) => item.id !== id));
              }}
            />
          ) : activeNav === 'Accountant' ? (
            <AccountantManagement
              section={accountantSection}
              data={accountantData}
              orders={productionCounts}
              onNavigate={setAccountantSection}
              onAdd={(key, record) => setAccountantData((current) => ({ ...current, [key]: [record, ...current[key]] }))}
              onUpdate={(key, record) => setAccountantData((current) => ({ ...current, [key]: current[key].map((item) => item.id === record.id ? record : item) }))}
              onDelete={(key, id) => setAccountantData((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) }))}
            />
          ) : activeNav === 'Part Time Management' ? (
            <PartTimeManagement
              section={partTimeSection}
              data={partTimeData}
              onNavigate={setPartTimeSection}
              onAdd={(key, record) => setPartTimeData((current) => ({ ...current, [key]: [record, ...current[key]] }))}
              onUpdate={(key, record) => setPartTimeData((current) => ({ ...current, [key]: current[key].map((item) => item.id === record.id ? record : item) }))}
              onDelete={(key, id) => setPartTimeData((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) }))}
            />
          ) : activeNav === 'Daily Work Management' ? (
            <DailyWorkManagement
              section={dailyWorkSection}
              data={dailyWorkData}
              employees={partTimeData.employees}
              onNavigate={setDailyWorkSection}
              onAdd={(key, record) => setDailyWorkData((current) => ({ ...current, [key]: [record, ...current[key]] }))}
              onUpdate={(key, record) => setDailyWorkData((current) => ({ ...current, [key]: current[key].map((item) => item.id === record.id ? record : item) }))}
              onDelete={(key, id) => setDailyWorkData((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) }))}
            />
          ) : <>
          <div className="dashboard-heading-row">
            <div>
              <p className="dashboard-eyebrow">{user.role} DASHBOARD</p>
              <h1>{getGreeting()}, {name.split(' ')[0]}</h1>
              <p className="dashboard-subtitle">Your role-specific priorities and factory updates for {new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}.</p>
            </div>
            <div className="period-tabs" role="group" aria-label="Dashboard time period">
              {['Today', 'This Week', 'This Month'].map((item) => <button key={item} className={period === item ? 'selected' : ''} onClick={() => setPeriod(item)}>{item}</button>)}
            </div>
          </div>

          <section className="role-banner">
            <div className="role-banner-copy"><span className="role-badge">{initials}</span><div><strong>{user.role}</strong><span>System Administration · Authorized workspace</span></div></div>
            <div className="role-actions">
              <button className="primary-action" onClick={() => showToast('Create record is coming soon.')}><Plus aria-hidden="true" />Create record</button>
              <button onClick={() => showToast('No pending approval queue is connected yet.')}><Check aria-hidden="true" />Review approvals</button>
              <button onClick={() => showToast('Reports will be available when ERP data is connected.')}><FileDown aria-hidden="true" />Export report</button>
            </div>
          </section>

          <section className="metric-grid" aria-label="System overview">
            {metrics.map(({ label, value, note, icon: Icon, tone }) => (
              <article className="metric-card" key={label}>
                <span className={`metric-icon ${tone}`}><Icon aria-hidden="true" /></span>
                <div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
                <ChevronRight className="metric-arrow" aria-hidden="true" />
              </article>
            ))}
          </section>

          <div className="dashboard-lower-grid">
            <section className="dashboard-card performance-card">
              <div className="card-heading"><div><h2>System Administration performance</h2><p>Actual versus target · {period.toLowerCase()}</p></div><button className="subtle-button" onClick={() => showToast('Performance details are coming soon.')}>View report <ChevronRight aria-hidden="true" /></button></div>
              <div className="chart-legend"><span><i className="legend-actual" />Actual</span><span><i className="legend-target" />Target</span></div>
              <div className="bar-chart" role="img" aria-label="Weekly actual versus target performance">
                {performance.map(({ day, actual, target }) => <div className="chart-column" key={day}>
                  <div className="bar-pair"><span className="bar target-bar" style={{ height: `${target}%` }} /><span className="bar actual-bar" style={{ height: `${actual}%` }} /></div>
                  <small>{day}</small>
                </div>)}
              </div>
            </section>

            <section className="dashboard-card priority-card">
              <div className="card-heading"><div><h2>Priority tasks</h2><p>Assigned to your role</p></div><button className="subtle-button" onClick={() => showToast('You are viewing all current priorities.')}>View all <ChevronRight aria-hidden="true" /></button></div>
              <div className="priority-list">
                {filteredPriorities.length ? filteredPriorities.map((item) => <article className="priority-item" key={item.title}>
                  <span className={`priority-dot ${item.tone}`} />
                  <div><strong>{item.title}</strong><small>{item.meta}</small></div>
                  <span className={`priority-tag ${item.tone}`}>{item.tag}</span>
                </article>) : <p className="empty-search">No matching tasks.</p>}
              </div>
            </section>
          </div>
          </>}
        </div>
      </section>
      {toast && <div className="dashboard-toast" role="status">{toast}</div>}
    </main>
  );
}
