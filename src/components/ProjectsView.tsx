/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FolderKanban, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  User as UserIcon, 
  TrendingUp, 
  ArrowRight,
  ClipboardList,
  Filter,
  CheckCircle,
  MoreVertical,
  Activity,
  History,
  CornerDownLeft
} from 'lucide-react';
import { Project, ProjectStatus, User, Task, TaskStatus, TaskPriority, HistoryLog } from '../types.js';

interface ProjectsViewProps {
  user: User;
  token: string;
}

export default function ProjectsView({ user, token }: ProjectsViewProps) {
  // Projects List State
  const [projects, setProjects] = useState<Project[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Active Selected Project (for Cockpit)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);
  const [projectHistory, setProjectHistory] = useState<HistoryLog[]>([]);
  const [loadingCockpit, setLoadingCockpit] = useState(false);

  // Filters State
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Project Modals/Forms State
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectStart, setProjectStart] = useState('');
  const [projectEnd, setProjectEnd] = useState('');
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>('not_started');
  const [projectAssignedMembers, setProjectAssignedMembers] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  // Task Modals/Forms State
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskStart, setTaskStart] = useState('');
  const [taskEnd, setTaskEnd] = useState('');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('not_started');
  const [taskProgress, setTaskProgress] = useState(0);
  const [taskComment, setTaskComment] = useState('');
  const [taskFormError, setTaskFormError] = useState('');

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/projects', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('خطا در دریافت لیست پروژه‌ها.');
      const data = await response.json();
      setProjects(data);
    } catch (err: any) {
      setError(err.message || 'خطا در بارگذاری اطلاعات.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAllUsers(data);
      }
    } catch (err) {
      console.error('Error fetching users for assignment:', err);
    }
  };

  const fetchProjectCockpitData = async (projectId: string) => {
    try {
      setLoadingCockpit(true);
      // Fetch Tasks
      const tasksRes = await fetch(`/api/projects/${projectId}/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const tasksData = await tasksRes.ok ? await tasksRes.json() : [];
      setProjectTasks(tasksData);

      // Fetch History logs
      const historyRes = await fetch(`/api/projects/${projectId}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const historyData = await historyRes.ok ? await historyRes.json() : [];
      setProjectHistory(historyData);
    } catch (err) {
      console.error('Error fetching cockpit data:', err);
    } finally {
      setLoadingCockpit(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchAllUsers();
  }, [token]);

  useEffect(() => {
    if (selectedProject) {
      fetchProjectCockpitData(selectedProject.id);
    }
  }, [selectedProject]);

  // Handle Select Project
  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
  };

  // Close Cockpit and go back to list
  const handleBackToList = () => {
    setSelectedProject(null);
    setProjectTasks([]);
    setProjectHistory([]);
    fetchProjects(); // Refresh projects to get updated progress calculations
  };

  // Open Project Creator/Editor
  const handleOpenProjectModal = (proj?: Project) => {
    setFormError('');
    if (proj) {
      setEditingProject(proj);
      setProjectName(proj.name);
      setProjectDesc(proj.description);
      setProjectStart(proj.startDate);
      setProjectEnd(proj.endDate);
      setProjectStatus(proj.status);
      setProjectAssignedMembers(proj.memberIds);
    } else {
      setEditingProject(null);
      setProjectName('');
      setProjectDesc('');
      setProjectStart(new Date().toISOString().split('T')[0]);
      setProjectEnd('');
      setProjectStatus('not_started');
      setProjectAssignedMembers([]);
    }
    setShowProjectModal(true);
  };

  // Save Project
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!projectName || !projectStart || !projectEnd) {
      setFormError('لطفاً نام پروژه، تاریخ شروع و پایان را وارد کنید.');
      return;
    }

    const payload = {
      name: projectName,
      description: projectDesc,
      startDate: projectStart,
      endDate: projectEnd,
      status: projectStatus,
      memberIds: projectAssignedMembers,
      managerId: editingProject ? editingProject.managerId : user.id
    };

    try {
      const url = editingProject ? `/api/projects/${editingProject.id}` : '/api/projects';
      const method = editingProject ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'خطا در ذخیره پروژه.');

      setShowProjectModal(false);
      fetchProjects();
      
      // Update local selectedProject state if we edited it in cockpit
      if (selectedProject && editingProject && selectedProject.id === editingProject.id) {
        setSelectedProject(data);
      }
    } catch (err: any) {
      setFormError(err.message || 'خطا در ذخیره اطلاعات پروژه.');
    }
  };

  // Delete Project
  const handleDeleteProject = async (projId: string) => {
    if (!window.confirm('آیا از حذف کامل این پروژه به همراه تمام فعالیت‌ها و تاریخچه آن اطمینان دارید؟ این عمل غیرقابل بازگشت است.')) {
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'خطا در حذف پروژه.');
      }
      if (selectedProject?.id === projId) {
        setSelectedProject(null);
      }
      fetchProjects();
    } catch (err: any) {
      alert(err.message || 'خطا در حذف پروژه.');
    }
  };

  // Open Task Creator/Editor
  const handleOpenTaskModal = (task?: Task) => {
    setTaskFormError('');
    setTaskComment('');
    if (task) {
      setEditingTask(task);
      setTaskTitle(task.title);
      setTaskDesc(task.description);
      setTaskAssignee(task.assigneeId);
      setTaskPriority(task.priority);
      setTaskStart(task.startDate);
      setTaskEnd(task.endDate);
      setTaskStatus(task.status);
      setTaskProgress(task.progress);
    } else {
      setEditingTask(null);
      setTaskTitle('');
      setTaskDesc('');
      setTaskAssignee(user.role === 'member' ? user.id : (selectedProject?.memberIds[0] || ''));
      setTaskPriority('medium');
      setTaskStart(new Date().toISOString().split('T')[0]);
      setTaskEnd('');
      setTaskStatus('not_started');
      setTaskProgress(0);
    }
    setShowTaskModal(true);
  };

  // Save Task
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setTaskFormError('');

    if (!taskTitle || !taskAssignee || !taskStart || !taskEnd) {
      setTaskFormError('پر کردن عنوان وظیفه، مسئول، تاریخ شروع و پایان الزامی است.');
      return;
    }

    // Assignees must provide comments when updating their progress/status
    const isOnlyAssignee = user.role === 'member' && editingTask?.assigneeId === user.id;
    if (isOnlyAssignee && !taskComment.trim()) {
      setTaskFormError('ثبت توضیح (توضیحات تغییر وضعیت) الزامی است.');
      return;
    }

    const payload = {
      title: taskTitle,
      description: taskDesc,
      assigneeId: taskAssignee,
      priority: taskPriority,
      startDate: taskStart,
      endDate: taskEnd,
      status: taskStatus,
      progress: taskProgress,
      comment: taskComment
    };

    try {
      const url = editingTask 
        ? `/api/projects/${selectedProject?.id}/tasks/${editingTask.id}` 
        : `/api/projects/${selectedProject?.id}/tasks`;
      const method = editingTask ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'خطا در ثبت فعالیت.');

      setShowTaskModal(false);
      if (selectedProject) {
        fetchProjectCockpitData(selectedProject.id);
      }
    } catch (err: any) {
      setTaskFormError(err.message || 'خطا در فرآیند ثبت فعالیت.');
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('آیا از حذف این فعالیت اطمینان دارید؟')) return;
    try {
      const response = await fetch(`/api/projects/${selectedProject?.id}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'خطا در حذف فعالیت.');
      }
      if (selectedProject) {
        fetchProjectCockpitData(selectedProject.id);
      }
    } catch (err: any) {
      alert(err.message || 'خطا در حذف فعالیت.');
    }
  };

  // Quick Status Change directly from the table dropdown
  const handleQuickStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const task = projectTasks.find(t => t.id === taskId);
      if (!task) return;

      // Auto progress based on status if not manual
      let newProgress = task.progress;
      if (newStatus === 'completed') {
        newProgress = 100;
      } else if (newStatus === 'not_started') {
        newProgress = 0;
      }

      const payload = {
        title: task.title,
        description: task.description,
        assigneeId: task.assigneeId,
        priority: task.priority,
        startDate: task.startDate,
        endDate: task.endDate,
        status: newStatus,
        progress: newProgress,
        comment: 'تغییر وضعیت سریع از جدول اصلی فعالیت‌ها'
      };

      const response = await fetch(`/api/projects/${selectedProject?.id}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'خطا در تغییر وضعیت فعالیت.');

      if (selectedProject) {
        fetchProjectCockpitData(selectedProject.id);
      }
    } catch (err: any) {
      alert(err.message || 'خطا در به‌روزرسانی وضعیت فعالیت.');
    }
  };

  // Toggle Project Member selection in Form
  const handleToggleMemberSelection = (membId: string) => {
    if (projectAssignedMembers.includes(membId)) {
      setProjectAssignedMembers(projectAssignedMembers.filter(id => id !== membId));
    } else {
      setProjectAssignedMembers([...projectAssignedMembers, membId]);
    }
  };

  // Project Lists Filtering
  const filteredProjects = projects.filter(p => {
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const projectStatusLabels: Record<ProjectStatus, { text: string; css: string }> = {
    not_started: { text: 'تعریف شده/شروع نشده', css: 'bg-slate-100 text-slate-700' },
    active: { text: 'در حال اجرا/فعال', css: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    suspended: { text: 'متوقف شده/تعلیق', css: 'bg-amber-50 text-amber-700 border-amber-100' },
    completed: { text: 'تکمیل شده', css: 'bg-blue-50 text-blue-700 border-blue-100' }
  };

  const taskStatusLabels: Record<TaskStatus, { text: string; css: string }> = {
    undefined: { text: 'تعریف نشده', css: 'bg-slate-100 text-slate-600' },
    not_started: { text: 'شروع نشده', css: 'bg-slate-200 text-slate-700' },
    in_progress: { text: 'در حال انجام', css: 'bg-blue-50 text-blue-700 border border-blue-100' },
    suspended: { text: 'متوقف شده', css: 'bg-amber-50 text-amber-700 border border-amber-100' },
    completed: { text: 'تکمیل شده', css: 'bg-emerald-50 text-emerald-700 border border-emerald-100' }
  };

  const priorityLabels: Record<TaskPriority, { text: string; css: string }> = {
    low: { text: 'اولویت پایین', css: 'bg-slate-100 text-slate-600' },
    medium: { text: 'اولویت متوسط', css: 'bg-amber-100 text-amber-800' },
    high: { text: 'اولویت بالا/فوری', css: 'bg-rose-100 text-rose-800' }
  };

  const canCreateProject = user.role === 'admin' || user.role === 'manager';

  // MAIN COCKPIT VIEW
  if (selectedProject) {
    const isManagerOfThisProject = user.role === 'admin' || (user.role === 'manager' && selectedProject.managerId === user.id);
    const progressColor = selectedProject.progress >= 75 ? 'text-blue-600' : selectedProject.progress >= 40 ? 'text-emerald-600' : 'text-amber-500';

    return (
      <div className="space-y-6 font-sans text-right" dir="rtl" id="project-cockpit-root">
        {/* Cockpit Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="cockpit-header">
          <div className="flex items-center gap-4">
            <button 
              id="cockpit-back-btn"
              onClick={handleBackToList}
              className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              title="بازگشت به پروژه‌ها"
            >
              <ArrowRight className="h-5 w-5 text-slate-600" />
            </button>
            <div>
              <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${projectStatusLabels[selectedProject.status].css}`}>
                  {projectStatusLabels[selectedProject.status].text}
                </span>
                <span className="text-xs text-slate-400 font-bold font-mono">شناسه: {selectedProject.id}</span>
              </div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900">{selectedProject.name}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isManagerOfThisProject && (
              <button
                id="cockpit-edit-proj-btn"
                onClick={() => handleOpenProjectModal(selectedProject)}
                className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                <Edit className="h-4 w-4" />
                <span>ویرایش اطلاعات پروژه</span>
              </button>
            )}
            <button
              id="cockpit-refresh-btn"
              onClick={() => fetchProjectCockpitData(selectedProject.id)}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
            >
              <Activity className="h-4 w-4" />
              <span>به‌روزرسانی داده‌ها</span>
            </button>
          </div>
        </div>

        {/* Cockpit Stats Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="cockpit-stats-panel">
          {/* Project Details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4" id="cockpit-panel-details">
            <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
              <ClipboardList className="h-4.5 w-4.5 text-blue-600" />
              <span>درباره پروژه و زمان‌بندی</span>
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed min-h-[50px]">{selectedProject.description || 'توضیحاتی برای این پروژه ثبت نشده است.'}</p>
            <div className="space-y-3 pt-2 text-xs">
              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 font-bold">تاریخ شروع:</span>
                <span className="font-bold text-slate-800 font-mono flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {selectedProject.startDate}
                </span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 font-bold">موعد تحویل:</span>
                <span className="font-bold text-slate-800 font-mono flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {selectedProject.endDate}
                </span>
              </div>
            </div>
          </div>

          {/* Project Members / Team */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4" id="cockpit-panel-team">
            <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-blue-600" />
              <span>تیم اجرایی پروژه</span>
            </h3>
            
            <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1">
              <div className="flex items-center gap-2 bg-rose-50/50 p-2 rounded-lg border border-rose-100/30">
                <div className="h-8 w-8 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center text-xs font-bold font-mono">PM</div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800">مدیر پروژه:</span>
                  <span className="text-xs text-slate-600 font-medium">
                    {allUsers.find(u => u.id === selectedProject.managerId)?.name || 'در حال بارگذاری...'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-slate-400 block mb-1">اعضای همکار:</span>
                {selectedProject.memberIds.length === 0 ? (
                  <span className="text-xs text-slate-400">هیچ کاربری به این پروژه واگذار نشده است.</span>
                ) : (
                  selectedProject.memberIds.map(membId => {
                    const foundUser = allUsers.find(u => u.id === membId);
                    return (
                      <div key={membId} className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg text-xs">
                        <div className="h-6 w-6 bg-slate-200 text-slate-600 rounded-full flex items-center justify-center text-[10px] font-bold">
                          {foundUser?.name ? foundUser.name.substring(0,2) : 'U'}
                        </div>
                        <span className="font-medium text-slate-700">{foundUser?.name || 'کاربر همکار'}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Project Progress Gauge */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between" id="cockpit-panel-progress">
            <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-blue-600" />
              <span>پیشرفت تجمعی پروژه</span>
            </h3>
            
            <div className="py-2 flex items-center justify-center flex-1">
              <div className="text-center">
                <span className={`text-4xl font-black ${progressColor} block font-mono`}>{selectedProject.progress}٪</span>
                <span className="text-[11px] font-bold text-slate-400 mt-1 block">پیشرفت بر اساس تکمیل کل فعالیت‌ها</span>
              </div>
            </div>

            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${selectedProject.progress}%` }} />
            </div>
          </div>
        </div>

        {/* Cockpit Tasks Board (Large Card) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="cockpit-tasks-section">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5 mb-6" id="tasks-sec-header">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-600" />
              <h2 className="font-black text-slate-900 text-base">لیست فعالیت‌های پروژه ({projectTasks.length} فعالیت)</h2>
            </div>
            {isManagerOfThisProject && (
              <button
                id="cockpit-add-task-btn"
                onClick={() => handleOpenTaskModal()}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Plus className="h-4 w-4" />
                <span>تعریف فعالیت جدید</span>
              </button>
            )}
          </div>

          {loadingCockpit ? (
            <div className="text-center py-12 text-slate-500 font-medium text-xs">در حال بارگذاری اطلاعات فعالیت‌ها...</div>
          ) : projectTasks.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-medium text-sm flex flex-col items-center gap-2">
              <ClipboardList className="h-12 w-12 text-slate-200" />
              <span>هیچ فعالیتی برای این پروژه ثبت نشده است.</span>
              {isManagerOfThisProject && <span className="text-xs">جهت شروع پروژه، دکمه «تعریف فعالیت جدید» را بزنید.</span>}
            </div>
          ) : (
            <div className="overflow-x-auto" id="tasks-table-wrapper">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-black border-b border-slate-100">
                    <th className="py-3 px-4 rounded-r-lg">عنوان فعالیت</th>
                    <th className="py-3 px-4">مسئول انجام</th>
                    <th className="py-3 px-4">اولویت</th>
                    <th className="py-3 px-4">تاریخ شروع و پایان</th>
                    <th className="py-3 px-4">وضعیت</th>
                    <th className="py-3 px-4">پیشرفت</th>
                    <th className="py-3 px-4 rounded-l-lg text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium">
                  {projectTasks.map((task) => {
                    const taskAssigneeUser = allUsers.find(u => u.id === task.assigneeId);
                    const isAssigneeOfThisTask = user.role === 'member' && task.assigneeId === user.id;
                    const canEditThisTask = isManagerOfThisProject || isAssigneeOfThisTask;

                    return (
                      <tr key={task.id} className="hover:bg-slate-50/50 transition-colors" id={`task-row-${task.id}`}>
                        <td className="py-4 px-4">
                          <div className="flex flex-col text-right">
                            <span className="font-extrabold text-slate-950 text-sm">{task.title}</span>
                            <span className="text-slate-400 text-[11px] mt-0.5 leading-relaxed max-w-sm overflow-hidden text-ellipsis whitespace-nowrap">
                              {task.description || 'توضیحی ثبت نشده'}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-700">
                          {taskAssigneeUser?.name || 'در حال بارگذاری...'}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${priorityLabels[task.priority].css}`}>
                            {priorityLabels[task.priority].text}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-500 font-mono text-[11px]">
                          <div>شروع: {task.startDate}</div>
                          <div className="mt-0.5 text-slate-400">پایان: {task.endDate}</div>
                        </td>
                        <td className="py-4 px-4">
                          {canEditThisTask ? (
                            <select
                              value={task.status}
                              onChange={(e) => handleQuickStatusChange(task.id, e.target.value as TaskStatus)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all ${taskStatusLabels[task.status].css}`}
                              id={`task-status-select-${task.id}`}
                            >
                              <option value="not_started">شروع نشده</option>
                              <option value="in_progress">در حال انجام</option>
                              <option value="suspended">متوقف شده</option>
                              <option value="completed">تکمیل شده</option>
                            </select>
                          ) : (
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${taskStatusLabels[task.status].css}`}>
                              {taskStatusLabels[task.status].text}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-slate-800">{task.progress}٪</span>
                            <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="h-full bg-teal-500" style={{ width: `${task.progress}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {canEditThisTask ? (
                              <button
                                id={`task-edit-btn-${task.id}`}
                                onClick={() => handleOpenTaskModal(task)}
                                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer
                                  ${isAssigneeOfThisTask 
                                    ? 'bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-200' 
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'}`}
                              >
                                <Edit className="h-3.5 w-3.5" />
                                <span>{isAssigneeOfThisTask ? 'به‌روزرسانی من' : 'ویرایش'}</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400">غیرمجاز</span>
                            )}
                            {isManagerOfThisProject && (
                              <button
                                id={`task-del-btn-${task.id}`}
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="حذف فعالیت"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cockpit Timeline/History (Large Card) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="cockpit-history-section">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-5">
            <History className="h-5 w-5 text-blue-600" />
            <h2 className="font-black text-slate-900 text-base">تاریخچه کامل و گزارش تغییرات این پروژه</h2>
          </div>

          {loadingCockpit ? (
            <div className="text-center py-6 text-slate-500 text-xs">در حال بارگذاری تغییرات...</div>
          ) : projectHistory.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs font-medium">هیچ تغییری تاکنون برای این پروژه ثبت نشده است.</div>
          ) : (
            <div className="space-y-4 max-h-[280px] overflow-y-auto pr-2" id="cockpit-history-logs">
              {projectHistory.map((log) => (
                <div key={log.id} className="flex gap-3 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100" id={`cockpit-log-item-${log.id}`}>
                  <div className="h-8 w-8 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center shrink-0">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 text-xs">
                    <div className="flex justify-between items-center mb-1.5 flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">{log.userName}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white text-[10px] text-slate-500 border border-slate-100 font-bold">
                          {log.userRole === 'admin' ? 'مدیر سیستم' : log.userRole === 'manager' ? 'مدیر پروژه' : 'عضو تیم'}
                        </span>
                      </div>
                      <span className="text-slate-400 font-semibold font-mono">
                        {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(log.timestamp))}
                      </span>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-semibold text-sm">
                      {log.description}
                    </p>
                    {log.taskTitle && (
                      <div className="mt-1.5 text-blue-600 bg-blue-50 inline-block px-2 py-0.5 rounded font-bold">
                        مربوط به فعالیت: {log.taskTitle}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RENDER TASK MODAL (Add/Edit Task) */}
        {showTaskModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 text-right" id="task-form-modal">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
              <div className="bg-slate-900 px-6 py-4 text-white flex justify-between items-center">
                <span className="font-black text-sm">
                  {editingTask ? `ویرایش فعالیت: ${editingTask.title}` : 'تعریف فعالیت پروژه جدید'}
                </span>
                <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer">×</button>
              </div>

              <form onSubmit={handleSaveTask} className="p-6 space-y-4 overflow-y-auto max-h-[80vh]">
                {taskFormError && (
                  <div className="bg-red-50 border-r-4 border-red-500 p-3.5 rounded-l text-xs text-red-700 font-bold">
                    {taskFormError}
                  </div>
                )}

                {/* If standard member assignee is editing, hide core fields */}
                {user.role === 'member' && editingTask?.assigneeId === user.id ? (
                  <>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1 text-slate-700 mb-2">
                      <span className="text-[11px] text-slate-400 block font-bold">نام فعالیت غیرقابل ویرایش:</span>
                      <span className="font-extrabold text-sm block text-blue-900">{taskTitle}</span>
                      <p className="text-xs text-slate-500 pt-1 leading-relaxed">{taskDesc || 'توضیحی ندارد.'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">وضعیت فعالیت</label>
                        <select
                          value={taskStatus}
                          onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                        >
                          <option value="not_started">شروع نشده</option>
                          <option value="in_progress">در حال انجام</option>
                          <option value="suspended">متوقف شده</option>
                          <option value="completed">تکمیل شده</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">درصد پیشرفت فعلی (۰ تا ۱۰۰)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={taskProgress}
                          onChange={(e) => setTaskProgress(Number(e.target.value))}
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">توضیحات و گزارش کار (الزامی)</label>
                      <textarea
                        value={taskComment}
                        required
                        onChange={(e) => setTaskComment(e.target.value)}
                        placeholder="علت تغییر وضعیت یا پیشرفت کار را به همراه توضیحات فنی بنویسید..."
                        rows={3}
                        className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                      />
                    </div>
                  </>
                ) : (
                  // Full manager fields
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">عنوان فعالیت *</label>
                      <input
                        type="text"
                        required
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="مثال: طراحی پروتوتایپ صفحات کاربری"
                        className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">توضیحات فعالیت</label>
                      <textarea
                        value={taskDesc}
                        onChange={(e) => setTaskDesc(e.target.value)}
                        placeholder="توضیح کامل وظایف مورد نیاز در این فعالیت..."
                        rows={3}
                        className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">مسئول انجام فعالیت *</label>
                        <select
                          value={taskAssignee}
                          onChange={(e) => setTaskAssignee(e.target.value)}
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                        >
                          {selectedProject.memberIds.map(membId => {
                            const membUser = allUsers.find(u => u.id === membId);
                            return (
                              <option key={membId} value={membId}>
                                {membUser ? membUser.name : membId}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">اولویت وظیفه</label>
                        <select
                          value={taskPriority}
                          onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                        >
                          <option value="low">پایین</option>
                          <option value="medium">متوسط</option>
                          <option value="high">بالا / فوری</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">تاریخ شروع *</label>
                        <input
                          type="date"
                          required
                          value={taskStart}
                          onChange={(e) => setTaskStart(e.target.value)}
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">تاریخ پایان (موعد) *</label>
                        <input
                          type="date"
                          required
                          value={taskEnd}
                          onChange={(e) => setTaskEnd(e.target.value)}
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                      </div>
                    </div>

                    {editingTask && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">وضعیت کنونی</label>
                          <select
                            value={taskStatus}
                            onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                            className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                          >
                            <option value="not_started">شروع نشده</option>
                            <option value="in_progress">در حال انجام</option>
                            <option value="suspended">متوقف شده</option>
                            <option value="completed">تکمیل شده</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">درصد پیشرفت (۰ تا ۱۰۰)</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={taskProgress}
                            onChange={(e) => setTaskProgress(Number(e.target.value))}
                            className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {editingTask && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">توضیح بابت تغییر (اختیاری برای مدیر)</label>
                        <input
                          type="text"
                          value={taskComment}
                          onChange={(e) => setTaskComment(e.target.value)}
                          placeholder="توضیحی بابت این ویرایش فنی مکتوب کنید..."
                          className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </>
                )}

                <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
                  >
                    {editingTask ? 'به‌روزرسانی فعالیت' : 'ایجاد فعالیت'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PROJECTS LIST VIEW
  return (
    <div className="space-y-6 font-sans text-right" dir="rtl" id="projects-list-view-root">
      {/* Top action header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="projects-header-bar">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <FolderKanban className="h-6 w-6 text-blue-600" />
            <span>مدیریت و کنترل پروژه‌ها</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {user.role === 'member' ? 'لیست پروژه‌های همکار شما' : 'لیست پروژه‌ها، وضعیت پیشرفت و تخصیص تیم‌های کاری.'}
          </p>
        </div>
        {canCreateProject && (
          <button
            id="create-new-project-btn"
            onClick={() => handleOpenProjectModal()}
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-sm shadow-blue-600/10 transition-colors cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>تعریف پروژه جدید</span>
          </button>
        )}
      </div>

      {/* Filters bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center" id="filters-bar">
        {/* Search */}
        <div className="w-full sm:max-w-xs relative">
          <input
            type="text"
            placeholder="جستجوی پروژه..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs text-right text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status filtering badges */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto" id="filters-list">
          <span className="text-slate-400 text-xs font-bold flex items-center gap-1.5 ml-2">
            <Filter className="h-4 w-4" />
            <span>فیلتر وضعیت:</span>
          </span>
          {[
            { id: 'all', label: 'همه پروژه‌ها' },
            { id: 'not_started', label: 'شروع نشده' },
            { id: 'active', label: 'فعال / فعال‌سازی' },
            { id: 'suspended', label: 'متوقف شده' },
            { id: 'completed', label: 'تکمیل شده' }
          ].map(badge => (
            <button
              key={badge.id}
              id={`filter-proj-btn-${badge.id}`}
              onClick={() => setStatusFilter(badge.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer
                ${statusFilter === badge.id 
                  ? 'bg-blue-600 text-white border-blue-600 font-extrabold shadow-sm' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'}`}
            >
              {badge.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading & Errors */}
      {loading ? (
        <div className="text-center py-24 text-slate-500 font-medium text-xs">در حال بارگذاری پروژه‌ها...</div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-100 shadow-sm text-center text-slate-400 flex flex-col items-center gap-3">
          <FolderKanban className="h-14 w-14 text-slate-200" />
          <span className="font-semibold text-base">هیچ پروژه‌ای یافت نشد.</span>
          <span className="text-xs">پروژه‌ای با معیارهای جستجوی شما مطابقت ندارد.</span>
        </div>
      ) : (
        /* Projects List Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="projects-cards-grid">
          {filteredProjects.map((proj) => {
            const isManagerOfProj = user.role === 'admin' || (user.role === 'manager' && proj.managerId === user.id);
            const statusConfig = projectStatusLabels[proj.status];
            const progressColor = proj.progress >= 75 ? 'text-blue-600 bg-blue-50' : proj.progress >= 45 ? 'text-emerald-600 bg-emerald-50' : 'text-amber-500 bg-amber-50';

            return (
              <div 
                key={proj.id} 
                id={`project-card-${proj.id}`}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between h-full relative overflow-hidden group"
              >
                {/* Visual Accent Top Bar */}
                <div className={`absolute top-0 right-0 left-0 h-1.5 ${proj.status === 'completed' ? 'bg-blue-600' : proj.status === 'active' ? 'bg-emerald-500' : proj.status === 'suspended' ? 'bg-amber-500' : 'bg-slate-300'}`} />

                {/* Card Title & Actions */}
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusConfig.css}`}>
                      {statusConfig.text}
                    </span>
                    {user.role === 'admin' && (
                      <button
                        id={`delete-proj-btn-${proj.id}`}
                        onClick={() => handleDeleteProject(proj.id)}
                        className="p-1 text-rose-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        title="حذف پروژه"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base leading-snug tracking-tight group-hover:text-blue-600 transition-colors">
                    {proj.name}
                  </h3>

                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 min-h-[36px]">
                    {proj.description || 'توضیحاتی برای این پروژه ثبت نشده است.'}
                  </p>
                </div>

                {/* Team Info & Dates */}
                <div className="my-5 pt-4 border-t border-slate-50 space-y-3 text-xs">
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="font-bold flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span>اعضای تیم:</span>
                    </span>
                    <span className="font-bold bg-slate-50 border border-slate-100 px-2 py-0.5 rounded font-mono text-[11px]">
                      {proj.memberIds.length} نفر
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-600">
                    <span className="font-bold flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>موعد تحویل:</span>
                    </span>
                    <span className="font-bold font-mono text-slate-800 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                      {proj.endDate}
                    </span>
                  </div>
                </div>

                {/* Progress bar and View button */}
                <div className="space-y-4 pt-4 border-t border-slate-50">
                  <div>
                    <div className="flex justify-between items-center mb-1 text-[11px] font-bold">
                      <span className="text-slate-400">میزان پیشرفت پروژه:</span>
                      <span className={`px-1.5 py-0.5 rounded-md font-mono ${progressColor}`}>{proj.progress}٪</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${proj.progress}%` }} />
                    </div>
                  </div>

                  <button
                    id={`view-cockpit-btn-${proj.id}`}
                    onClick={() => handleSelectProject(proj)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 border border-blue-100 hover:bg-blue-50 text-blue-600 hover:text-blue-700 font-bold text-xs rounded-xl transition-all cursor-pointer bg-blue-50/20"
                  >
                    <span>مرکز کنترل و فعالیت‌ها</span>
                    <CornerDownLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE/EDIT PROJECT FORM MODAL */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 text-right" id="project-form-modal">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="bg-slate-900 px-6 py-4 text-white flex justify-between items-center">
              <span className="font-black text-sm">
                {editingProject ? `ویرایش پروژه: ${editingProject.name}` : 'تعریف پروژه جدید'}
              </span>
              <button onClick={() => setShowProjectModal(false)} className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer">×</button>
            </div>

            <form onSubmit={handleSaveProject} className="p-6 space-y-4 overflow-y-auto max-h-[80vh]">
              {formError && (
                <div className="bg-red-50 border-r-4 border-red-500 p-3.5 rounded-l text-xs text-red-700 font-bold">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">نام پروژه *</label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="مثال: طراحی مجدد پرتال سازمانی"
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">توضیحات پروژه</label>
                <textarea
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="شرح اهداف پروژه و ملزومات کلیدی..."
                  rows={3}
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاریخ شروع *</label>
                  <input
                    type="date"
                    required
                    value={projectStart}
                    onChange={(e) => setProjectStart(e.target.value)}
                    className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاریخ پایان (موعد تحویل) *</label>
                  <input
                    type="date"
                    required
                    value={projectEnd}
                    onChange={(e) => setProjectEnd(e.target.value)}
                    className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">وضعیت پروژه</label>
                <select
                  value={projectStatus}
                  onChange={(e) => setProjectStatus(e.target.value as ProjectStatus)}
                  className="block w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                >
                  <option value="not_started">تعریف شده/شروع نشده</option>
                  <option value="active">در حال اجرا/فعال</option>
                  <option value="suspended">متوقف شده/تعلیق</option>
                  <option value="completed">تکمیل شده</option>
                </select>
              </div>

              {/* Members team Multi-select assignment */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">انتخاب تیم همکاران پروژه (کلیک برای تخصیص)</label>
                <div className="border border-slate-200 rounded-xl bg-slate-50 p-3 max-h-[140px] overflow-y-auto space-y-1.5">
                  {allUsers.filter(u => u.role === 'member').length === 0 ? (
                    <span className="text-xs text-slate-400">هیچ کاربر عضوی در دیتابیس ثبت نشده است.</span>
                  ) : (
                    allUsers.filter(u => u.role === 'member').map(u => {
                      const isSelected = projectAssignedMembers.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          id={`memb-select-btn-${u.id}`}
                          type="button"
                          onClick={() => handleToggleMemberSelection(u.id)}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors cursor-pointer text-right
                            ${isSelected 
                              ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold' 
                              : 'bg-white text-slate-700 border border-slate-100 hover:bg-slate-50'}`}
                        >
                          <span>{u.name} (@{u.username})</span>
                          {isSelected && <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-mono">تخصیص یافته</span>}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
                >
                  {editingProject ? 'ذخیره تغییرات' : 'ایجاد پروژه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
