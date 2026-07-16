/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileBarChart2, 
  Printer, 
  Download, 
  Calendar, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle, 
  Users, 
  Clock, 
  ChevronDown,
  ArrowLeft,
  FileText
} from 'lucide-react';
import { Project, Task, HistoryLog, User } from '../types.js';

interface ReportViewProps {
  token: string;
  user: User;
}

export default function ReportView({ token, user }: ReportViewProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [projectDetail, setProjectDetail] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [history, setHistory] = useState<HistoryLog[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  const fetchProjectsList = async () => {
    try {
      setLoadingList(true);
      setError('');
      // Fetch Projects
      const response = await fetch('/api/projects', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('خطا در دریافت لیست پروژه‌ها.');
      const data = await response.json();
      setProjects(data);

      if (data.length > 0) {
        setSelectedProjectId(data[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'خطا در برقراری ارتباط با سرور.');
    } finally {
      setLoadingList(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAllUsers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReportData = async (projId: string) => {
    if (!projId) return;
    try {
      setLoadingData(true);
      
      // Load current project details
      const currentProj = projects.find(p => p.id === projId);
      if (currentProj) setProjectDetail(currentProj);

      // Fetch Tasks
      const tasksRes = await fetch(`/api/projects/${projId}/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const tasksData = tasksRes.ok ? await tasksRes.json() : [];
      setTasks(tasksData);

      // Fetch History
      const historyRes = await fetch(`/api/projects/${projId}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const historyData = historyRes.ok ? await historyRes.json() : [];
      setHistory(historyData);

    } catch (err) {
      console.error('Error fetching report details:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchProjectsList();
    fetchUsers();
  }, [token]);

  useEffect(() => {
    if (selectedProjectId) {
      fetchReportData(selectedProjectId);
    }
  }, [selectedProjectId, projects]);

  const handlePrint = () => {
    window.print();
  };

  if (loadingList) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-2" id="report-loading">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-500 text-xs font-semibold">در حال دریافت لیست پروژه‌ها...</span>
      </div>
    );
  }

  // Count Tasks metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const pendingTasks = tasks.filter(t => t.status === 'not_started' || t.status === 'undefined').length;
  const suspendedTasks = tasks.filter(t => t.status === 'suspended').length;

  const managerUser = allUsers.find(u => u.id === projectDetail?.managerId);

  const statusMap: Record<string, string> = {
    not_started: 'تعریف شده/شروع نشده',
    active: 'فعال/در حال اجرا',
    suspended: 'متوقف شده/تعلیق',
    completed: 'تکمیل شده'
  };

  const taskStatusMap: Record<string, string> = {
    undefined: 'تعریف نشده',
    not_started: 'شروع نشده',
    in_progress: 'در حال انجام',
    suspended: 'متوقف شده',
    completed: 'تکمیل شده'
  };

  return (
    <div className="space-y-6 font-sans text-right" dir="rtl" id="report-view-root">
      {/* Selector and Actions Bar (Hidden on print) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm print:hidden" id="report-toolbar">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-sm font-black text-slate-800 shrink-0">انتخاب پروژه هدف جهت گزارش‌گیری:</label>
          <div className="relative w-full md:w-72">
            <select
              value={selectedProjectId}
              id="report-project-selector"
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full p-2.5 pr-3 pl-10 border border-slate-300 rounded-xl bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none text-right"
            >
              {projects.length === 0 ? (
                <option value="">پروژه‌ای یافت نشد</option>
              ) : (
                projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))
              )}
            </select>
            <ChevronDown className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={handlePrint}
            id="print-report-btn"
            disabled={!projectDetail}
            className="flex items-center gap-2 px-4.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer shadow-sm transition-all disabled:opacity-55"
          >
            <Printer className="h-4 w-4" />
            <span>چاپ گزارش وضعیت (PDF)</span>
          </button>
        </div>
      </div>

      {loadingData ? (
        <div className="text-center py-20 text-slate-500 text-xs font-bold">در حال پردازش و استخراج آمار گزارش...</div>
      ) : !projectDetail ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-100 shadow-sm text-center text-slate-400 flex flex-col items-center gap-2">
          <FileBarChart2 className="h-12 w-12 text-slate-200" />
          <span className="font-semibold text-sm">پروژه‌ای جهت تولید گزارش یافت نشد.</span>
        </div>
      ) : (
        /* PRINTABLE REPORT DOCUMENT BODY */
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 max-w-4xl mx-auto space-y-8 print:border-0 print:shadow-none print:p-0" id="printable-report-document">
          {/* Document Header */}
          <div className="border-b-4 border-blue-600 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="report-doc-header">
            <div className="text-right">
              <span className="text-[10px] font-black tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase">گزارش رسمی کنترل و پیشرفت پروژه</span>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-2.5">{projectDetail.name}</h2>
              <p className="text-slate-400 text-xs font-bold font-mono mt-1">شناسه یکتای سیستمی: {projectDetail.id}</p>
            </div>
            
            <div className="flex flex-col text-right sm:text-left text-xs text-slate-500 font-bold space-y-1">
              <div>تاریخ صدور: <span className="font-mono text-slate-800">{new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long' }).format(new Date())}</span></div>
              <div>ساعت صدور: <span className="font-mono text-slate-800">{new Intl.DateTimeFormat('fa-IR', { timeStyle: 'short' }).format(new Date())}</span></div>
              <div>تهیه کننده: <span className="text-slate-800">{user.name}</span></div>
            </div>
          </div>

          {/* Block 1: Overview Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5" id="report-doc-grid-meta">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-right">
              <span className="text-[10px] font-bold text-slate-400 block mb-1">مدیر پروژه</span>
              <span className="text-sm font-black text-slate-800">{managerUser?.name || 'بارگذاری...'}</span>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-right">
              <span className="text-[10px] font-bold text-slate-400 block mb-1">تعداد نیروهای تخصیص یافته</span>
              <span className="text-sm font-black text-slate-800 font-mono">{projectDetail.memberIds.length} نفر همکار</span>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-right">
              <span className="text-[10px] font-bold text-slate-400 block mb-1">بازه زمانی پیمان</span>
              <span className="text-xs font-black text-slate-800 font-mono leading-relaxed block">
                از {projectDetail.startDate} <br /> تا {projectDetail.endDate}
              </span>
            </div>

            <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/50 text-right">
              <span className="text-[10px] font-bold text-blue-500 block mb-1">وضعیت کنونی پروژه</span>
              <span className="text-sm font-black text-blue-950 font-bold">{statusMap[projectDetail.status]}</span>
            </div>
          </div>

          {/* Block 2: Progress & Core Metrics */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-center" id="report-doc-core-metrics">
            <div className="space-y-2 text-right">
              <span className="text-xs font-bold text-slate-400">درصد واقعی پیشرفت فیزیکی پروژه</span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-blue-600 font-mono">{projectDetail.progress}٪</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600" style={{ width: `${projectDetail.progress}%` }} />
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4" id="report-tasks-grid">
              <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">کل فعالیت‌ها</span>
                <span className="text-lg font-black text-slate-800 font-mono">{totalTasks}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                <span className="text-[10px] font-bold text-teal-600 block mb-1">تکمیل شده</span>
                <span className="text-lg font-black text-teal-700 font-mono">{completedTasks}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                <span className="text-[10px] font-bold text-blue-600 block mb-1">در حال انجام</span>
                <span className="text-lg font-black text-blue-700 font-mono">{inProgressTasks}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                <span className="text-[10px] font-bold text-amber-600 block mb-1">معلق / متوقف</span>
                <span className="text-lg font-black text-amber-700 font-mono">{suspendedTasks}</span>
              </div>
            </div>
          </div>

          {/* Block 3: Tasks List Table */}
          <div className="space-y-4" id="report-tasks-table-section">
            <div className="flex items-center gap-2 border-r-4 border-blue-600 pr-3">
              <FileText className="h-5 w-5 text-blue-600" />
              <h3 className="font-extrabold text-slate-900 text-base">خلاصه وضعیت فعالیت‌های اجرایی</h3>
            </div>

            {tasks.length === 0 ? (
              <p className="text-xs text-slate-400 italic">هیچ فعالیتی برای این پروژه ثبت نگردیده است.</p>
            ) : (
              <div className="border border-slate-100 rounded-2xl overflow-hidden" id="report-tasks-table-wrapper">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-black border-b border-slate-100">
                      <th className="py-3 px-4">عنوان فعالیت</th>
                      <th className="py-3 px-4">مسئول اجرایی</th>
                      <th className="py-3 px-4">بازه زمانی فعالیت</th>
                      <th className="py-3 px-4">وضعیت فیزیکی</th>
                      <th className="py-3 px-4 text-center">درصد پیشرفت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-medium">
                    {tasks.map((task) => {
                      const taskUser = allUsers.find(u => u.id === task.assigneeId);
                      return (
                        <tr key={task.id} className="hover:bg-slate-50/20" id={`report-task-row-${task.id}`}>
                          <td className="py-3 px-4 font-extrabold text-slate-950 text-sm">{task.title}</td>
                          <td className="py-3 px-4 text-slate-700">{taskUser?.name || 'همکار'}</td>
                          <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                            {task.startDate} الی {task.endDate}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[11px] font-bold text-slate-800">{taskStatusMap[task.status]}</span>
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                            {task.progress}٪
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Block 4: Audit Timeline Logs */}
          <div className="space-y-4" id="report-logs-section">
            <div className="flex items-center gap-2 border-r-4 border-blue-600 pr-3">
              <Clock className="h-5 w-5 text-blue-600" />
              <h3 className="font-extrabold text-slate-900 text-base">تاریخچه رویدادها و تغییرات وضعیت فیزیکی</h3>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-400 italic">هیچ سابقه تغییری ثبت نشده است.</p>
            ) : (
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-2" id="report-logs-timeline">
                {history.map((log) => (
                  <div key={log.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs flex gap-3">
                    <div className="text-slate-400 shrink-0 font-bold font-mono">
                      {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(log.timestamp))}
                    </div>
                    <div className="flex-1">
                      <span className="font-black text-slate-900">{log.userName}</span>: {log.description}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Document Sign-off Footer */}
          <div className="border-t border-slate-200 pt-12 mt-12 grid grid-cols-2 text-center text-xs font-bold text-slate-500" id="report-signatures">
            <div>
              <span>محل امضاء مدیر پروژه</span>
              <div className="h-20" />
              <span className="text-slate-900 font-extrabold">{managerUser?.name || 'مدیر فنی'}</span>
            </div>
            <div>
              <span>محل امضاء ناظر ارشد سیستم</span>
              <div className="h-20" />
              <span className="text-slate-900 font-extrabold">{user.name}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
