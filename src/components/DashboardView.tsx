/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  FolderKanban, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Activity, 
  ArrowLeft,
  ChevronLeft,
  User as UserIcon,
  ListTodo
} from 'lucide-react';
import { DashboardStats, User } from '../types.js';

interface DashboardViewProps {
  user: User;
  token: string;
  onNavigateToProjects: () => void;
}

export default function DashboardView({ user, token, onNavigateToProjects }: DashboardViewProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setError('');
      const response = await fetch('/api/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('خطا در دریافت اطلاعات داشبورد.');
      }
      const data = await response.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'خطا در بارگذاری اطلاعات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3" id="dashboard-loading">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-500 font-medium text-sm">در حال بارگذاری اطلاعات داشبورد...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-r-4 border-red-500 p-4 rounded-md text-sm text-red-700 text-right font-medium" id="dashboard-error">
        {error}
        <button onClick={fetchStats} className="mt-2 block text-xs underline font-bold cursor-pointer">تلاش مجدد</button>
      </div>
    );
  }

  if (!stats) return null;

  const totalTasksCount = stats.totalTasks;
  const completedTasksCount = stats.tasksByStatus.completed || 0;
  const inProgressTasksCount = stats.tasksByStatus.in_progress || 0;
  const notStartedTasksCount = (stats.tasksByStatus.not_started || 0) + (stats.tasksByStatus.undefined || 0);
  const suspendedTasksCount = stats.tasksByStatus.suspended || 0;

  const completedPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  const inProgressPercentage = totalTasksCount > 0 ? Math.round((inProgressTasksCount / totalTasksCount) * 100) : 0;
  const notStartedPercentage = totalTasksCount > 0 ? Math.round((notStartedTasksCount / totalTasksCount) * 100) : 0;

  // Format Persian relative date (approximate helper)
  const formatPersianDate = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'لحظاتی پیش';
    if (diffMins < 60) return `${diffMins} دقیقه پیش`;
    if (diffHours < 24) return `${diffHours} ساعت پیش`;
    if (diffDays === 1) return 'دیروز';
    if (diffDays < 7) return `${diffDays} روز پیش`;
    
    // Fallback to standard Persian formatted date string
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(date);
  };

  const isObserverOrMember = user.role === 'observer' || user.role === 'member';

  return (
    <div className="space-y-8 font-sans" dir="rtl" id="dashboard-view-root">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="welcome-banner">
        <div className="text-right">
          <h1 className="text-2xl font-black text-slate-900">
            خوش آمدید، {user.name} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            امروز {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date())} است. وضعیت پروژه‌های خود را بررسی و مدیریت کنید.
          </p>
        </div>
        <div>
          <button 
            id="dash-quick-projects-btn"
            onClick={onNavigateToProjects}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/10 transition-all cursor-pointer"
          >
            <span>مشاهده لیست پروژه‌ها</span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5" id="stats-grid">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between" id="stat-projects">
          <div className="text-right">
            <span className="text-xs font-bold text-slate-400 block mb-1">کل پروژه‌های تحت مدیریت</span>
            <span className="text-3xl font-black text-slate-900">{stats.totalProjects}</span>
            <span className="text-[11px] text-teal-600 font-medium block mt-1">
              {stats.activeProjects} پروژه فعال
            </span>
          </div>
          <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <FolderKanban className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between" id="stat-active">
          <div className="text-right">
            <span className="text-xs font-bold text-slate-400 block mb-1">پروژه‌های در حال اجرا</span>
            <span className="text-3xl font-black text-slate-900">{stats.activeProjects}</span>
            <span className="text-[11px] text-amber-500 font-medium block mt-1">
              {stats.suspendedProjects} پروژه متوقف‌شده
            </span>
          </div>
          <div className="h-12 w-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between" id="stat-overdue">
          <div className="text-right">
            <span className="text-xs font-bold text-slate-400 block mb-1">پروژه‌های عقب‌افتاده از موعد</span>
            <span className="text-3xl font-black text-red-600">{stats.overdueProjects}</span>
            <span className="text-[11px] text-red-500 font-medium block mt-1">
              نیازمند بازنگری فوری زمان‌بندی
            </span>
          </div>
          <div className="h-12 w-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between" id="stat-tasks">
          {user.role === 'member' ? (
            <div className="text-right">
              <span className="text-xs font-bold text-slate-400 block mb-1">فعالیت‌های واگذار شده به من</span>
              <span className="text-3xl font-black text-slate-900">{stats.myTasksCount}</span>
              <span className="text-[11px] text-blue-600 font-medium block mt-1">
                {stats.myPendingTasksCount} وظیفه تکمیل نشده
              </span>
            </div>
          ) : (
            <div className="text-right">
              <span className="text-xs font-bold text-slate-400 block mb-1">کل فعالیت‌های تعریف شده</span>
              <span className="text-3xl font-black text-slate-900">{stats.totalTasks}</span>
              <span className="text-[11px] text-blue-600 font-medium block mt-1">
                {completedTasksCount} فعالیت تکمیل‌شده
              </span>
            </div>
          )}
          <div className="h-12 w-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Content Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="dashboard-details">
        {/* Task Progress & Breakdown (Left Column/Span 1) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full" id="task-breakdown-card">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 mb-6 text-right">
            <ListTodo className="h-5 w-5 text-blue-600" />
            <span>وضعیت کلی پیشرفت فعالیت‌ها</span>
          </h3>

          {stats.totalTasks === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Activity className="h-12 w-12 text-slate-300 mb-2" />
              <span className="text-sm font-medium">فعالیتی در سیستم تعریف نشده است.</span>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between space-y-6">
              {/* Simple elegant CSS Donut Chart representation */}
              <div className="flex justify-center items-center py-4">
                <div className="relative h-32 w-32 rounded-full border-8 border-slate-100 flex items-center justify-center bg-blue-50/20" id="visual-progress-ring">
                  <div className="text-center">
                    <span className="text-2xl font-black text-blue-600 block">{completedPercentage}٪</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">نرخ موفقیت</span>
                  </div>
                </div>
              </div>

              {/* Progress bars list */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                    <span>تکمیل شده ({completedTasksCount} فعالیت)</span>
                    <span className="font-mono">{completedPercentage}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${completedPercentage}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                    <span>در حال انجام ({inProgressTasksCount} فعالیت)</span>
                    <span className="font-mono">{inProgressPercentage}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${inProgressPercentage}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                    <span>شروع نشده / تعریف نشده ({notStartedTasksCount} فعالیت)</span>
                    <span className="font-mono">{notStartedPercentage}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-300 rounded-full" style={{ width: `${notStartedPercentage}%` }} />
                  </div>
                </div>

                {suspendedTasksCount > 0 && (
                  <div className="pt-2 flex justify-between items-center text-xs text-amber-600 font-bold bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
                    <span>تعداد فعالیت‌های متوقف شده:</span>
                    <span className="font-mono bg-amber-100 px-2 py-0.5 rounded">{suspendedTasksCount}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Change Logs & History Timeline (Right Column/Span 2) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 flex flex-col h-full" id="history-logs-card">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 mb-6 text-right">
            <Activity className="h-5 w-5 text-blue-600" />
            <span>آخرین تغییرات و تاریخچه فعالیت‌ها</span>
          </h3>

          {stats.recentLogs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-400">
              <Clock className="h-12 w-12 text-slate-300 mb-2" />
              <span className="text-sm font-medium">هیچ تغییری در تاریخچه پروژه ثبت نشده است.</span>
            </div>
          ) : (
            <div className="flex-1 flow-root">
              <ul className="-mb-8 overflow-y-auto max-h-[360px] pr-2 scrollbar-thin" id="history-timeline-list">
                {stats.recentLogs.map((log, logIdx) => (
                  <li key={log.id}>
                    <div className="relative pb-8">
                      {logIdx !== stats.recentLogs.length - 1 ? (
                        <span className="absolute top-4 right-4 -mr-px h-full w-0.5 bg-slate-100" aria-hidden="true" />
                      ) : null}
                      <div className="relative flex space-x-3 space-x-reverse items-start text-right">
                        <div>
                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white
                            ${log.field === 'task_status' && log.newValue.startsWith('completed') ? 'bg-teal-50 text-teal-600' : 
                              log.newValue === 'created' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                            <UserIcon className="h-4 w-4" />
                          </span>
                        </div>
                        <div className="flex-1 min-w-0 pr-1.5">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-slate-500 font-mono">
                              {formatPersianDate(log.timestamp)}
                            </span>
                            <span className="text-xs bg-slate-100 px-2.5 py-0.5 rounded-full font-bold text-slate-600">
                              {log.userRole === 'admin' ? 'مدیر ارشد' : log.userRole === 'manager' ? 'مدیر پروژه' : 'توسعه‌دهنده'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed font-medium">
                            {log.description}
                          </p>
                          {log.taskTitle && (
                            <span className="inline-flex mt-1 text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100/30">
                              فعالیت: {log.taskTitle}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
