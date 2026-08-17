import { useLocation, Link } from 'react-router-dom';
import { useMemo } from 'react';
import {
  Home,
  LayoutDashboard,
  Warehouse,
  Stethoscope,
  CalendarCheck,
  Wrench,
  Building2,
  Store,
  UserRound,
  ScrollText,
  BarChart3,
  Shield,
  Lock,
  Users,
  Bell,
  Settings,
  Terminal,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';


const segmentMap: Record<string, { label: string; icon: LucideIcon }> = {
  dashboard: { label: 'Dashboard', icon: LayoutDashboard },
  inventory: { label: 'Inventory', icon: Warehouse },
  equipment: { label: 'Equipment', icon: Stethoscope },
  rentals: { label: 'Rentals', icon: CalendarCheck },
  maintenance: { label: 'Maintenance', icon: Wrench },
  hospital: { label: 'Hospital Portal', icon: Building2 },
  vendor: { label: 'Vendor Portal', icon: Store },
  patient: { label: 'Patient Portal', icon: UserRound },
  audits: { label: 'Audit Logs', icon: ScrollText },
  analytics: { label: 'Analytics', icon: BarChart3 },
  security: { label: 'Security Center', icon: Shield },
  privacy: { label: 'Privacy Lab', icon: Lock },
  roles: { label: 'Role Matrix', icon: Users },
  notifications: { label: 'Notifications', icon: Bell },
  settings: { label: 'Settings', icon: Settings },
  developer: { label: 'Developer Tools', icon: Terminal },
};

export function Breadcrumbs() {
  const { pathname } = useLocation();

  const segments = useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((part, i) => {
      const key = part.toLowerCase();
      const cfg = segmentMap[key];
      const href = '/' + parts.slice(0, i + 1).join('/');
      return {
        label: cfg?.label ?? part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' '),
        Icon: cfg?.icon,
        href,
        isLast: i === parts.length - 1,
      };
    });
  }, [pathname]);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      <Link
        to="/"
        className="flex items-center justify-center w-7 h-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
      >
        <Home className="w-4 h-4" />
      </Link>
      {segments.map((s) => (
        <div key={s.href} className="flex items-center gap-1">
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40" />
          {s.isLast ? (
            <span className="flex items-center gap-1.5 font-semibold text-foreground px-1.5 py-0.5">
              {s.Icon && <s.Icon className="w-3.5 h-3.5" />}
              {s.label}
            </span>
          ) : (
            <Link
              to={s.href}
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
            >
              {s.Icon && <s.Icon className="w-3.5 h-3.5" />}
              {s.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
