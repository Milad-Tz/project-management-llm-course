/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Shield, UserX, UserCheck, Key, RefreshCw } from 'lucide-react';
import { User, UserRole } from '../types.js';

interface UsersViewProps {
  token: string;
}

export default function UsersView({ token }: UsersViewProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('member');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('خطا در دریافت لیست کاربران. دسترسی غیرمجاز.');
      }
      const data = await response.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'خطا در بارگذاری کاربران.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleOpenModal = (userItem?: User) => {
    setFormError('');
    if (userItem) {
      setEditingUser(userItem);
      setUsername(userItem.username);
      setName(userItem.name);
      setRole(userItem.role);
      setPassword(''); // Password empty during edit unless reset
    } else {
      setEditingUser(null);
      setUsername('');
      setName('');
      setRole('member');
      setPassword('');
    }
    setShowModal(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!username || !name || (!editingUser && !password)) {
      setFormError('لطفاً تمام فیلدهای ستاره‌دار را تکمیل کنید.');
      return;
    }

    const payload: any = {
      username: username.toLowerCase().trim(),
      name: name.trim(),
      role
    };
    if (password) {
      payload.password = password;
    }

    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
      const method = editingUser ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'خطا در ذخیره‌سازی اطلاعات کاربر.');
      }

      setShowModal(false);
      fetchUsers();
    } catch (err: any) {
      setFormError(err.message || 'خطا در فرآیند ذخیره‌سازی.');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (userId === 'u-admin') {
      alert('کاربر ارشد سیستم غیرقابل حذف است.');
      return;
    }

    if (!window.confirm('آیا از حذف این کاربر اطمینان دارید؟ تمام نقش‌ها و دسترسی‌های او لغو خواهند شد.')) {
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'خطا در حذف کاربر.');
      }
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'خطا در فرآیند حذف کاربر.');
    }
  };

  const roleLabels: Record<UserRole, { text: string; css: string }> = {
    admin: { text: 'مدیر ارشد سیستم', css: 'bg-rose-50 text-rose-700 border-rose-200' },
    manager: { text: 'مدیر پروژه', css: 'bg-amber-50 text-amber-700 border-amber-200' },
    member: { text: 'عضو تیم پروژه', css: 'bg-teal-50 text-teal-700 border-teal-200' },
    observer: { text: 'مشاهده‌گر / کارفرما', css: 'bg-sky-50 text-sky-700 border-sky-200' }
  };

  return (
    <div className="space-y-6 font-sans text-right" dir="rtl" id="users-view-root">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="users-header-bar">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-600" />
            <span>مدیریت کاربران و سطوح دسترسی</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            تعریف حساب‌های کاربری جدید، تخصیص نقش‌های سیستمی و مدیریت دسترسی‌های کارمندان (RBAC).
          </p>
        </div>
        <button
          id="add-new-user-btn"
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-sm shadow-blue-600/10 transition-colors cursor-pointer self-start md:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>تعریف کاربر جدید</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-24 text-slate-500 font-medium text-xs">در حال بارگذاری لیست کاربران...</div>
      ) : error ? (
        <div className="bg-red-50 border-r-4 border-red-500 p-4 rounded-md text-sm text-red-700 font-medium">
          {error}
        </div>
      ) : (
        /* Users List Table */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="users-table-card">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-black border-b border-slate-100">
                  <th className="py-4 px-6 rounded-r-lg">نام کامل</th>
                  <th className="py-4 px-6">نام کاربری (مورد استفاده در لاگین)</th>
                  <th className="py-4 px-6">نقش کاربری / سطح دسترسی</th>
                  <th className="py-4 px-6 rounded-l-lg text-center">عملیات مدیریت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium">
                {users.map((userItem) => (
                  <tr key={userItem.id} className="hover:bg-slate-50/40 transition-colors" id={`user-row-${userItem.id}`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-blue-600 text-xs font-bold font-mono">
                          {userItem.name.substring(0, 2)}
                        </div>
                        <span className="font-extrabold text-slate-950 text-sm">{userItem.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-mono text-xs">
                      @{userItem.username}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${roleLabels[userItem.role].css}`}>
                        {roleLabels[userItem.role].text}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          id={`edit-user-btn-${userItem.id}`}
                          onClick={() => handleOpenModal(userItem)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          <span>ویرایش نقش</span>
                        </button>
                        {userItem.id !== 'u-admin' ? (
                          <button
                            id={`del-user-btn-${userItem.id}`}
                            onClick={() => handleDeleteUser(userItem.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="حذف حساب کاربر"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-300 font-bold px-2">غیرقابل حذف</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER USER FORM MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 text-right" id="user-form-modal">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="bg-slate-900 px-6 py-4 text-white flex justify-between items-center">
              <span className="font-black text-sm">
                {editingUser ? `ویرایش کاربر: ${editingUser.name}` : 'تعریف کاربر سیستم جدید'}
              </span>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer">×</button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 border-r-4 border-red-500 p-3 text-xs text-red-700 font-bold">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">نام و نام خانوادگی کاربر *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: مهرداد قاسمی"
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">نام کاربری (مورد استفاده در لاگین) *</label>
                <input
                  type="text"
                  required
                  disabled={!!editingUser}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="مثال: m_ghasemi"
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">نقش سیستمی (RBAC) *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                >
                  <option value="admin">مدیر ارشد سیستم</option>
                  <option value="manager">مدیر پروژه</option>
                  <option value="member">عضو فنی پروژه (برنامه‌نویس/طراح)</option>
                  <option value="observer">مشاهده‌گر / کارفرمای ناظر</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {editingUser ? 'کلمه عبور جدید (فقط در صورت نیاز به تغییر وارد کنید)' : 'کلمه عبور ورود به سیستم *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={editingUser ? 'بدون تغییر رها کنید' : 'حداقل ۶ کاراکتر'}
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
                >
                  {editingUser ? 'ذخیره تغییرات' : 'ایجاد حساب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
