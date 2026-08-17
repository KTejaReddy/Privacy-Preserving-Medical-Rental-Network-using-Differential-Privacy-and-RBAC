import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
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
  Lock,
  Users,
  Bell,
  Settings,
  Terminal,
  ChevronLeft,
  type LucideIcon,
} from 'lucide-react';
import { useSidebar } from '../hooks/useSidebar';
import { cn } from '../utils/cn';
import { APP_VERSION } from '../constants';

interface NavItem {
  label: string;
  icon: LucideIcon;
  href: string;
  badge?: string | number;
}

const primaryNav: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Inventory', icon: Warehouse, href: '/inventory' },
  { label: 'Equipment', icon: Stethoscope, href: '/equipment' },
  { label: 'Rentals', icon: CalendarCheck, href: '/rentals' },
  { label: 'Maintenance', icon: Wrench, href: '/maintenance' },
  { label: 'Hospital Portal', icon: Building2, href: '/hospital' },
  { label: 'Vendor Portal', icon: Store, href: '/vendor' },
  { label: 'Patient Portal', icon: UserRound, href: '/patient' },
];

const secondaryNav: NavItem[] = [
  { label: 'Audit Logs', icon: ScrollText, href: '/audits' },
  { label: 'Analytics', icon: BarChart3, href: '/analytics' },
  { label: 'Security Center', icon: Shield, href: '/security' },
  { label: 'Privacy Lab', icon: Lock, href: '/privacy' },
  { label: 'Role Matrix', icon: Users, href: '/roles' },
];

const tertiaryNav: NavItem[] = [
  { label: 'Notifications', icon: Bell, href: '/notifications' },
  { label: 'Settings', icon: Settings, href: '/settings' },
  { label: 'Developer Tools', icon: Terminal, href: '/developer' },
];

interface SidebarNavSectionProps {
  items: NavItem[];
  collapsed: boolean;
  currentPath: string;
}

function SidebarNavSection({ items, collapsed, currentPath }: SidebarNavSectionProps) {
  return (
    <div className="space-y-0.5 px-2">
      {items.map((item) => {
        const isActive =
          currentPath === item.href || currentPath.startsWith(item.href + '/');
        return (
          <TooltipWrapper key={item.href} content={item.label} show={collapsed}>
            <Link
              to={item.href}
              className={cn(
                'group relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary/10 text-primary shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
              )}
            >
              <div className="flex items-center justify-center w-5 h-5 shrink-0">
                <item.icon className="w-4 h-4" />
              </div>
              {!collapsed && (
                <>
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-auto px-1.5 py-0.5 rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {isActive && !collapsed && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-primary"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          </TooltipWrapper>
        );
      })}
    </div>
  );
}

function TooltipWrapper({
  children,
  content,
  show,
}: {
  children: React.ReactNode;
  content: string;
  show: boolean;
}) {
  return (
    <div className="relative group/tooltip">
      {children}
      {show && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 rounded-md bg-popover border border-border text-xs text-popover-foreground shadow-lg whitespace-nowrap opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-150 z-50 pointer-events-none">
          {content}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { isOpen, toggle } = useSidebar();
  const { pathname } = useLocation();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 240 : 64 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="relative flex flex-col bg-sidebar border-r border-sidebar-border h-screen overflow-hidden shrink-0"
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-sidebar-border shrink-0">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-sm">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <span className="text-sm font-bold text-foreground whitespace-nowrap">
                MediShare
              </span>
            </motion.div>
          )}
        </Link>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="ml-2"
          >
            <div className="text-sm font-bold text-foreground leading-tight">MediShare</div>
            <div className="text-[9px] text-muted-foreground/60 leading-tight">Secure</div>
          </motion.div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 space-y-4">
        <SidebarNavSection items={primaryNav} collapsed={!isOpen} currentPath={pathname} />

        {isOpen && (
          <div className="px-6">
            <div className="h-px bg-sidebar-border" />
          </div>
        )}
        {!isOpen && <div className="mx-3 h-px bg-sidebar-border" />}

        <SidebarNavSection items={secondaryNav} collapsed={!isOpen} currentPath={pathname} />

        {isOpen && (
          <div className="px-6">
            <div className="h-px bg-sidebar-border" />
          </div>
        )}
        {!isOpen && <div className="mx-3 h-px bg-sidebar-border" />}

        <SidebarNavSection items={tertiaryNav} collapsed={!isOpen} currentPath={pathname} />
      </div>

      {/* Bottom section */}
      <div className="border-t border-sidebar-border shrink-0">
        <div className="px-4 py-3">
          {isOpen ? (
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground/50">v{APP_VERSION}</span>
              <button
                onClick={toggle}
                className="w-6 h-6 flex items-center justify-center rounded-md text-muted-foreground/50 hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={toggle}
                className="w-6 h-6 flex items-center justify-center rounded-md text-muted-foreground/50 hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5 rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
