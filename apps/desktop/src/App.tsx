import { Activity, Barcode, Bell, Boxes, ClipboardList, LayoutDashboard, Users } from 'lucide-react';

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Service tickets', icon: ClipboardList },
  { label: 'Scan barcode', icon: Barcode },
  { label: 'Customers', icon: Users },
  { label: 'Products', icon: Boxes },
  { label: 'Notifications', icon: Bell },
];

export function App() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">T</span><span>TrackServe</span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navigation.map(({ label, icon: Icon, active }) => (
            <button className={`nav-item ${active ? 'active' : ''}`} key={label}>
              <Icon size={18} strokeWidth={1.8} /> <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">SERVICE MANAGEMENT <span>v0.1.0</span></div>
      </aside>
      <main className="main">
        <header className="topbar"><div><span className="eyebrow">OVERVIEW</span><h1>Dashboard</h1></div><div className="profile"><span className="status-dot"/> Development workspace</div></header>
        <section className="welcome"><div><div className="eyebrow">TRACKSERVE WORKSPACE</div><h2>Good work starts with a clear view.</h2><p>Your service operations will appear here as your business gets set up.</p></div><Activity size={34} className="welcome-icon" /></section>
        <section className="metrics">
          {['Active tickets', 'Received today', 'Ready for collection', 'Overdue tickets'].map((name) => <article className="metric" key={name}><span>{name}</span><strong>—</strong><small>Connect your workspace to begin</small></article>)}
        </section>
        <section className="empty-state"><div className="empty-icon"><ClipboardList size={24}/></div><h3>Your service activity will show here</h3><p>Next, we'll connect the desktop app to the TrackServe API and build your first service-ticket workflow.</p><span className="tag">FOUNDATION SETUP</span></section>
      </main>
    </div>
  );
}
