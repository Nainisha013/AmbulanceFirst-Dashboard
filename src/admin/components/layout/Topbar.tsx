import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Search, RotateCw, Bell, User, Settings, LogOut, ChevronRight, Activity } from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import { getActor } from '../../lib/session';

export const Topbar: React.FC<{
  isSidebarCollapsed: boolean;
}> = ({ isSidebarCollapsed }) => {
  const { config, lastUpdatedText, refreshData, unreadNotificationCount, logout } = usePrototype();
  const location = useLocation();
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  // Gap X6: identity comes from the session, never from a string typed here.
  const actor = getActor();

  const isDashboard = location.pathname === '/admin/dashboard' || location.pathname === '/admin';

  // Breadcrumbs generation
  const pathSegments = location.pathname
    .replace('/admin/', '')
    .split('/')
    .filter(Boolean);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Route to bookings search by default
      navigate(`/admin/bookings?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-[62px] bg-white border-b border-[#ECEEF3] px-7 flex items-center justify-between sticky top-0 z-20">
      {/* Left Area: Search on Dashboard / Breadcrumbs on Subpages */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {isDashboard ? (
          config.features.globalSearch ? (
            <form onSubmit={handleSearchSubmit} className="relative w-[307px]">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.5]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bookings, staff, fleet…"
                className="w-full pl-9 pr-3 py-2 text-[13px] rounded-[10px] bg-[#F1F5FD] text-[#111827] placeholder:text-[#9CA3AF] border-none focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 transition-all"
              />
            </form>
          ) : (
            <div className="text-[13px] text-[#6B7280]">
              Operational Oversight Workspace
            </div>
          )
        ) : (
          <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-[13px] text-[#6B7280] truncate">
            <Link to="/admin/dashboard" className="hover:text-[#111827] transition-colors">
              Home
            </Link>
            {pathSegments.map((segment, idx) => {
              const isLast = idx === pathSegments.length - 1;
              const formatted = segment
                .replace(/-/g, ' ')
                .replace(/\b\w/g, (c) => c.toUpperCase());

              return (
                <React.Fragment key={segment}>
                  <ChevronRight className="w-3.5 h-3.5 text-[#D1D5DB] shrink-0" />
                  {isLast ? (
                    <span className="font-semibold text-[#111827] truncate">{formatted}</span>
                  ) : (
                    <span className="hover:text-[#111827] transition-colors capitalize">
                      {formatted}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}
      </div>

      {/* Right Area: Freshness, Notifications, Avatar */}
      <div className="flex items-center gap-4 shrink-0">
        {/* Refresh / Freshness */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1.5 text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] rounded-[8px] transition-colors"
            title="Refresh operations data"
          >
            <RotateCw className={`w-4 h-4 stroke-[1.5] ${isRefreshing ? 'animate-spin text-[#1565F0]' : ''}`} />
          </button>
          <span className="text-[12px] text-[#6B7280] hidden md:inline">
            {lastUpdatedText}
          </span>
        </div>

        {/* Notifications Bell */}
        {config.features.notificationsSource && (
          <Link
            to="/admin/notifications"
            className="relative p-2 text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] rounded-[8px] transition-colors"
            title="Notifications"
          >
            <Bell className="w-[18px] h-[18px] stroke-[1.5]" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2ED88A] ring-2 ring-white" />
            )}
          </Link>
        )}

        {/* User Avatar & Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-[34px] h-[34px] rounded-full bg-[#111318] text-white flex items-center justify-center font-medium text-[13px] hover:ring-2 hover:ring-[#2563EB] transition-all shadow-xs"
            aria-label="User profile menu"
          >
            {actor.initials}
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-[12px] shadow-[0_8px_24px_rgba(17,24,39,0.12)] border border-[#ECEEF3] py-2 z-50 text-[13px] animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3.5 py-2 border-b border-[#ECEEF3]">
                <div className="font-semibold text-[#111827]">{actor.name}</div>
                <div className="text-[11px] text-[#6B7280] mt-0.5">Role: {actor.role}</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5 font-mono">ID: {actor.id}</div>
              </div>

              <div className="py-1">
                <Link
                  to="/admin/settings/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827]"
                >
                  <User className="w-4 h-4 text-[#6B7280]" />
                  <span>Profile & Preferences</span>
                </Link>
                <Link
                  to="/admin/settings/system-status"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827]"
                >
                  <Activity className="w-4 h-4 text-[#6B7280]" />
                  <span>System Status</span>
                </Link>
              </div>

              <div className="pt-1 border-t border-[#ECEEF3]">
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    logout();
                    navigate('/admin/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[#B91C1C] hover:bg-[#FEF2F2] text-left"
                >
                  <LogOut className="w-4 h-4 text-[#E5393B]" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
