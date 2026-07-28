import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useRBAC } from '../../hooks/useRBAC';
import { Badge } from '../ui/Badge';
import { USER_ROLES } from '../../constants/roles';

export const Header: React.FC = () => {
  const { user, role, logout, login } = useAuth();
  const { isAdmin, isCustomer } = useRBAC();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center text-sm shadow-xs">
          DX
        </div>
        <div>
          <h1 className="font-bold text-slate-900 text-sm tracking-tight leading-none">DriveX Enterprise</h1>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Fleet Platform</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Badge variant={role === USER_ROLES.ADMIN ? 'purple' : role === USER_ROLES.CUSTOMER ? 'blue' : 'gray'}>
          Role: {role}
        </Badge>

        {user ? (
          <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
            <span className="text-xs font-semibold text-slate-700">{user.email}</span>
            <button
              onClick={logout}
              className="text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md transition-colors"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => login(USER_ROLES.CUSTOMER)}
              className="text-xs font-medium text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Customer Switch
            </button>
            <button
              onClick={() => login(USER_ROLES.ADMIN)}
              className="text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-lg shadow-xs transition-colors"
            >
              Admin Switch
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
