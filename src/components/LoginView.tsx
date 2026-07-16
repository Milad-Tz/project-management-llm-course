/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Key, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import { User as UserType } from '../types.js';

interface LoginViewProps {
  onLoginSuccess: (token: string, user: UserType) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e?: React.FormEvent, customUser?: string, customPass?: string) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    let u = customUser || username;
    const p = customPass || password;

    if (u && u.startsWith('@')) {
      u = u.substring(1);
    }

    if (!u || !p) {
      setError('لطفاً نام کاربری و رمز عبور خود را وارد کنید.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'خطا در برقراری ارتباط با سرور.');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'نام کاربری یا کلمه عبور نادرست است.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (roleUser: string, rolePass: string) => {
    setUsername(roleUser);
    setPassword(rolePass);
    handleLogin(undefined, roleUser, rolePass);
  };

  const demoAccounts = [
    {
      title: 'مدیر ارشد سیستم',
      desc: 'دسترسی کامل، تعریف کاربر، ویرایش همه پروژهها',
      user: 'admin',
      pass: 'admin123',
      color: 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100',
      badge: 'مدیر سیستم'
    },
    {
      title: 'مدیر پروژه',
      desc: 'تعریف پروژه، واگذاری وظایف، تایید پیشرفت',
      user: 'manager1',
      pass: 'manager1123',
      color: 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100',
      badge: 'مدیر پروژه الف'
    },
    {
      title: 'عضو تیم پروژه',
      desc: 'مشاهده وظایف خود، به‌روزرسانی درصد پیشرفت',
      user: 'member1',
      pass: 'member1123',
      color: 'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100',
      badge: 'برنامه‌نویس'
    },
    {
      title: 'مشاهده‌گر / کارفرما',
      desc: 'گزارش‌گیری کامل، مشاهده پیشرفت بدون حق تغییر',
      user: 'observer',
      pass: 'observer123',
      color: 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100',
      badge: 'ناظر بیرونی'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased" dir="rtl" id="login-view-root">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="h-14 w-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-md shadow-blue-600/10" id="brand-logo-container">
            <Shield className="h-8 w-8 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight" id="login-title">
          سامانه مدیریت و کنترل پروژه
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600" id="login-subtitle">
          لطفاً جهت ورود به پنل کاربری اطلاعات خود را وارد نمایید.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm sm:rounded-2xl sm:px-10 border border-slate-200" id="login-card">
          {error && (
            <div className="mb-4 bg-red-50 border-r-4 border-red-500 p-4 rounded-l-md text-sm text-red-700 text-right font-bold" id="login-error-alert">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={(e) => handleLogin(e)} id="login-form">
            <div>
              <label htmlFor="username-input" className="block text-sm font-medium text-slate-700 text-right">
                نام کاربری
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="username-input"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pr-10 pl-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-right font-medium"
                  placeholder="مثال: admin"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password-input" className="block text-sm font-medium text-slate-700 text-right">
                کلمه عبور
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Key className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password-input"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pr-10 pl-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-right font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                id="login-submit-button"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 cursor-pointer transition-colors"
              >
                {loading ? 'در حال ورود...' : 'ورود به سیستم'}
              </button>
            </div>
          </form>

          <div className="mt-8" id="demo-divider-container">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-white text-slate-500 font-medium">ورود سریع با اکانت‌های آزمایشی (RBAC)</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2" id="demo-grid">
              {demoAccounts.map((account) => (
                <button
                  key={account.user}
                  id={`demo-btn-${account.user}`}
                  type="button"
                  onClick={() => handleDemoLogin(account.user, account.pass)}
                  className={`flex flex-col text-right p-3 border rounded-xl transition-all cursor-pointer text-xs ${account.color}`}
                >
                  <div className="flex justify-between items-center w-full mb-1">
                    <span className="font-bold text-sm text-slate-950">{account.title}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-white/80 border border-current/10">
                      {account.badge}
                    </span>
                  </div>
                  <span className="text-slate-600 leading-relaxed mb-2 text-[11px]">{account.desc}</span>
                  <div className="flex items-center gap-1 mt-auto font-mono text-[11px] bg-white/50 px-2 py-0.5 rounded border border-current/5 self-start">
                    <span>{account.user}</span>
                    <span className="text-slate-300">|</span>
                    <span>{account.pass}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
