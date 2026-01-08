import { X, Home, Users, Calendar, TrendingUp, Bot, FileText, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Link, useLocation } from 'react-router-dom';
import auroraLogo from '@/assets/aurora-logo.jpg';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home, adminOnly: false },
  { name: 'Clientes', href: '/clients', icon: Users, adminOnly: true },
  { name: 'Calendário de Conteúdo', href: '/calendar', icon: Calendar, adminOnly: true },
  { name: 'Tendências & Descobertas', href: '/tendencias-descobertas', icon: TrendingUp, adminOnly: false },
  { name: 'Assistente IA', href: '/ai-assistant', icon: Bot, adminOnly: false },
  { name: 'Propostas de Conteúdo', href: '/proposals', icon: FileText, adminOnly: false },
  { name: 'Configurações', href: '/settings', icon: Settings, adminOnly: false },
];

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { userProfile } = useAuth();
  const location = useLocation();
  const isAdmin = userProfile?.role === 'admin';

  const filteredNavigation = navigation.filter(item => 
    !item.adminOnly || isAdmin
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full lg:-translate-x-0"
      )}>
        <div className="flex h-full flex-col glass-card border-r border-border/50">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-6 border-b border-border/50">
            <div className="flex items-center space-x-3">
              <img 
                src={auroraLogo} 
                alt="Aurora" 
                className="w-8 h-8 rounded shadow-aurora"
              />
              <span className="text-xl font-bold text-aurora">Aurora</span>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 p-4">
            {filteredNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  )}
                  onClick={onClose}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile Card */}
          <div className="p-4 border-t border-border/50">
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-secondary/30">
              <div className="w-8 h-8 rounded-full bg-gradient-aurora flex items-center justify-center text-primary-foreground font-medium">
                {userProfile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {userProfile?.full_name || 'User'}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {userProfile?.role || 'client'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};