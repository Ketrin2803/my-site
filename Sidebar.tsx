import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Monitor,
  AlertTriangle,
  Clock,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  onToggle?: () => void;
}

const navigation = [
  { name: 'Главная', href: '/', icon: LayoutDashboard },
  { name: 'Оборудование', href: '/equipment', icon: Monitor },
  { name: 'Обращения', href: '/requests', icon: AlertTriangle },
  { name: 'История', href: '/history', icon: Clock },
  { name: 'Справка', href: '/help', icon: HelpCircle },
];

export function Sidebar({ onToggle }: SidebarProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        fixed left-0 top-0 h-full bg-white border-r border-gray-200
        transition-all duration-300 z-40
        ${collapsed ? 'w-20' : 'w-64'}
      `}
      aria-label="Main navigation"
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className={`
          flex items-center justify-between h-16 px-4 border-b border-gray-200
          ${collapsed ? 'justify-center' : ''}
        `}>
          {!collapsed && (
            <NavLink to="/" className="flex items-center gap-2" aria-label="Go to dashboard">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Monitor className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-lg text-gray-900">IT Inventory</span>
            </NavLink>
          )}
          {collapsed && (
            <NavLink to="/" className="flex items-center justify-center" aria-label="Go to dashboard">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Monitor className="w-5 h-5 text-white" />
              </div>
            </NavLink>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`
              p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100
              transition-colors ${collapsed ? 'ml-auto' : 'ml-2'}
            `}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 overflow-y-auto" aria-label="Main navigation">
          <ul className="space-y-1" role="list">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || 
                (item.href !== '/' && location.pathname.startsWith(item.href));
              const Icon = item.icon;
              
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    className={({ isActive: active }) => `
                      flex items-center gap-3 px-3 py-2.5 rounded-lg
                      transition-all duration-200
                      ${active
                        ? 'bg-primary/10 text-primary'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }
                      ${collapsed ? 'justify-center' : ''}
                    `}
                    title={collapsed ? item.name : undefined}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="font-medium">{item.name}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className={`
          p-4 border-t border-gray-200
          ${collapsed ? 'hidden' : 'block'}
        `}>
          <div className="text-xs text-gray-500 text-center">
            v1.0.0 | Учебная практика
          </div>
        </div>
      </div>
    </aside>
  );
}