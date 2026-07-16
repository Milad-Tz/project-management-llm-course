/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Users, 
  FileBarChart2, 
  LogOut, 
  User as UserIcon,
  ShieldCheck,
  Briefcase,
  Layers,
  Menu,
  X
} from 'lucide-react';
import { User } from '../types.js';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: User;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ currentTab, setTab, user, onLogout, isOpen, setIsOpen }: SidebarProps) {
  const roleNames: Record<User['role'], string> = {
    admin: 'مدیر ارشد سیستم',
    manager: 'مدیر پروژه',
    member: 'عضو تیم فنی',
    observer: 'ناظر و کارفرما'
  };

  const roleColors: Record<User['role'], string> = {
    admin: 'bg-rose-50 text-rose-700 border-rose-200',
    manager: 'bg-amber-50 text-amber-700 border-amber-200',
    member: 'bg-teal-50 text-teal-700 border-teal-200',
    observer: 'bg-sky-50 text-sky-700 border-sky-200'
  };

  const menuItems = [
    { id: 'dashboard', label: 'داشبورد مدیریتی', icon: LayoutDashboard, roles: ['admin', 'manager', 'member', 'observer'] },
    { id: 'projects', label: 'مدیریت پروژه‌ها', icon: FolderKanban, roles: ['admin', 'manager', 'member', 'observer'] },
    { id: 'users', label: 'کاربران و دسترسی‌ها', icon: Users, roles: ['admin'] },
    { id: 'reports', label: 'گزارش‌گیری کنترل پروژه', icon: FileBarChart2, roles: ['admin', 'manager', 'member', 'observer'] },
  ];

  const allowedItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <>
      {/* Mobile Menu Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        id="app-sidebar"
        className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-white text-slate-700 transition-transform duration-300 border-l border-slate-200
          lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200" id="sidebar-header">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm shadow-blue-600/10">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <span className="font-black text-lg tracking-tight text-slate-900">
              کنترل پروژه
            </span>
          </div>
          <button 
            onClick={() => setIsOpen(false)} 
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 lg:hidden cursor-pointer"
            title="بستن منو"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="px-6 py-6 border-b border-slate-200 bg-slate-50/50" id="sidebar-profile">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-blue-600">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="flex flex-col text-right">
              <span className="font-extrabold text-sm text-slate-900">{user.name}</span>
              <span className="text-xs text-slate-500 font-mono mt-0.5">@{user.username}</span>
            </div>
          </div>
          
          <div className="mt-4 flex items-center gap-1.5" id="user-role-badge-container">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
            <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${roleColors[user.role]}`}>
              {roleNames[user.role]}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-3 py-6" id="sidebar-nav">
          {allowedItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                onClick={() => {
                  setTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer text-right
                  ${isActive 
                    ? 'bg-blue-50/70 text-blue-600 border-r-4 border-blue-600 font-bold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <IconComponent className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200" id="sidebar-footer">
          <button
            id="sidebar-logout-button"
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer text-right"
          >
            <LogOut className="h-5 w-5 rotate-180" />
            <span>خروج از حساب</span>
          </button>
        </div>
      </aside>
    </>
  );
}
