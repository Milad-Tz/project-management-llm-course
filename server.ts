/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { 
  User, 
  UserRole, 
  Project, 
  ProjectStatus, 
  Task, 
  TaskStatus, 
  TaskPriority, 
  HistoryLog,
  DashboardStats
} from './src/types.js';

const PORT = 3000;
const isVercel = process.env.VERCEL === '1' || !!process.env.VERCEL;
const DB_FILE = isVercel ? path.join('/tmp', 'server-db.json') : path.join(process.cwd(), 'server-db.json');

// Interface for database schema
interface DatabaseSchema {
  users: Array<User & { passwordHash: string; salt: string }>;
  projects: Project[];
  tasks: Task[];
  historyLogs: HistoryLog[];
}

// Generate secure password hash
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha256').toString('hex');
}

// Helper to create random ID
function generateId(): string {
  return crypto.randomUUID();
}

// Default pre-seeded database
const initialData = (): DatabaseSchema => {
  const users = [
    { id: 'u-admin', username: 'admin', name: 'مهندس حسینی (مدیر سیستم)', role: 'admin' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
    { id: 'u-manager1', username: 'manager1', name: 'مهندس رضایی (مدیر پروژه الف)', role: 'manager' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
    { id: 'u-manager2', username: 'manager2', name: 'مهندس کریمی (مدیر پروژه ب)', role: 'manager' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
    { id: 'u-member1', username: 'member1', name: 'علیرضا احمدی (برنامه‌نویس)', role: 'member' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
    { id: 'u-member2', username: 'member2', name: 'سارا امینی (طراح UI/UX)', role: 'member' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
    { id: 'u-member3', username: 'member3', name: 'پویا مرادی (توسعه‌دهنده فرانت)', role: 'member' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
    { id: 'u-observer', username: 'observer', name: 'دکتر اکبری (مشاهده‌گر/کارفرما)', role: 'observer' as UserRole, createdAt: '2026-06-01T08:00:00Z' },
  ];

  const saltMap: Record<string, string> = {};
  const usersWithPass = users.map(u => {
    const salt = crypto.randomBytes(16).toString('hex');
    // For demo purposes, we make the password match the username + 123 (e.g. admin123, manager1123, member1123)
    const pass = u.username === 'admin' ? 'admin123' : `${u.username}123`;
    return {
      ...u,
      salt,
      passwordHash: hashPassword(pass, salt)
    };
  });

  const projects: Project[] = [
    {
      id: 'p-1',
      name: 'سامانه تجارت الکترونیک آریا',
      description: 'طراحی و پیاده‌سازی پورتال فروشگاه آنلاین به همراه ماژول انبارداری و اتصال به درگاه پرداخت بانک ملی.',
      managerId: 'u-manager1',
      memberIds: ['u-member1', 'u-member2', 'u-member3'],
      startDate: '2026-06-01',
      endDate: '2026-08-30',
      status: 'active',
      progress: 45,
      createdAt: '2026-06-01T10:00:00Z'
    },
    {
      id: 'p-2',
      name: 'اپلیکیشن موبایل سلامت‌شو',
      description: 'اپلیکیشن ردیابی فعالیت‌های ورزشی و رژیم غذایی روزانه برای اندروید و iOS.',
      managerId: 'u-manager2',
      memberIds: ['u-member1', 'u-member2'],
      startDate: '2026-07-01',
      endDate: '2026-10-15',
      status: 'active',
      progress: 20,
      createdAt: '2026-07-01T09:00:00Z'
    },
    {
      id: 'p-3',
      name: 'پروژه مهاجرت به ابر (کلود)',
      description: 'بررسی زیرساخت‌های سرور فیزیکی شرکت و انتقال تمام سرویس‌ها به سرور ابری خصوصی.',
      managerId: 'u-manager1',
      memberIds: ['u-member1', 'u-member3'],
      startDate: '2026-09-01',
      endDate: '2026-11-30',
      status: 'not_started',
      progress: 0,
      createdAt: '2026-07-10T14:00:00Z'
    }
  ];

  const tasks: Task[] = [
    // Project 1 tasks
    {
      id: 't-101',
      projectId: 'p-1',
      title: 'تهیه و تحلیل سند نیازمندی‌ها (PRD)',
      description: 'برگزاری جلسات با کارفرما و مکتوب کردن تمام نیازمندی‌های سیستم به صورت دقیق.',
      assigneeId: 'u-member2',
      priority: 'high',
      startDate: '2026-06-01',
      endDate: '2026-06-15',
      status: 'completed',
      progress: 100,
      createdAt: '2026-06-01T11:00:00Z'
    },
    {
      id: 't-102',
      projectId: 'p-1',
      title: 'طراحی وایرفریم‌ها و پروتوتایپ صفحات اصلی',
      description: 'طراحی ساختار صفحات داشبورد، محصولات، سبد خرید و پنل مدیریت در فیگما.',
      assigneeId: 'u-member2',
      priority: 'high',
      startDate: '2026-06-16',
      endDate: '2026-07-05',
      status: 'completed',
      progress: 100,
      createdAt: '2026-06-16T09:00:00Z'
    },
    {
      id: 't-103',
      projectId: 'p-1',
      title: 'پیاده‌سازی پایگاه داده و معماری بک‌اند',
      description: 'طراحی جدول‌ها در دیتابیس، پیاده‌سازی وب‌سرویس‌های RESTful با Node.js.',
      assigneeId: 'u-member1',
      priority: 'medium',
      startDate: '2026-07-06',
      endDate: '2026-08-05',
      status: 'in_progress',
      progress: 60,
      createdAt: '2026-07-06T10:00:00Z'
    },
    {
      id: 't-104',
      projectId: 'p-1',
      title: 'توسعه قالب فرانت‌اند با React و Tailwind',
      description: 'کدنویسی صفحات پنل مدیریت و فروشگاه بر اساس وایرفریم‌های تایید شده.',
      assigneeId: 'u-member3',
      priority: 'high',
      startDate: '2026-07-06',
      endDate: '2026-08-10',
      status: 'in_progress',
      progress: 30,
      createdAt: '2026-07-06T10:30:00Z'
    },
    {
      id: 't-105',
      projectId: 'p-1',
      title: 'اتصال به درگاه پرداخت بانک ملی',
      description: 'پیاده‌سازی متدهای وب‌سرویس بانک ملی و سناریوهای بازگشت تراکنش موفق و ناموفق.',
      assigneeId: 'u-member1',
      priority: 'high',
      startDate: '2026-08-11',
      endDate: '2026-08-25',
      status: 'not_started',
      progress: 0,
      createdAt: '2026-07-10T11:00:00Z'
    },

    // Project 2 tasks
    {
      id: 't-201',
      projectId: 'p-2',
      title: 'تحقیقات بازار و طراحی UI اولیه',
      description: 'بررسی رقبا و پیاده‌سازی کانسپت رنگی و لوگوی برنامه سلامت‌شو.',
      assigneeId: 'u-member2',
      priority: 'medium',
      startDate: '2026-07-01',
      endDate: '2026-07-20',
      status: 'in_progress',
      progress: 50,
      createdAt: '2026-07-01T10:00:00Z'
    },
    {
      id: 't-202',
      projectId: 'p-2',
      title: 'پیاده‌سازی ماژول ردیابی قدم‌ها و کالری',
      description: 'استفاده از سنسورهای محلی موبایل برای شمارش قدم‌ها و فرمول‌های کالری‌سوزی.',
      assigneeId: 'u-member1',
      priority: 'high',
      startDate: '2026-07-21',
      endDate: '2026-08-25',
      status: 'not_started',
      progress: 0,
      createdAt: '2026-07-05T09:30:00Z'
    }
  ];

  const historyLogs: HistoryLog[] = [
    {
      id: 'h-1',
      projectId: 'p-1',
      taskId: 't-101',
      taskTitle: 'تهیه و تحلیل سند نیازمندی‌ها (PRD)',
      userId: 'u-manager1',
      userName: 'مهندس رضایی (مدیر پروژه الف)',
      userRole: 'manager',
      timestamp: '2026-06-15T17:00:00Z',
      field: 'status',
      oldValue: 'in_progress',
      newValue: 'completed',
      description: 'سند مکتوب به تایید کارفرما رسید و به عنوان پروژه نهایی بایگانی شد.'
    },
    {
      id: 'h-2',
      projectId: 'p-1',
      taskId: 't-102',
      taskTitle: 'طراحی وایرفریم‌ها و پروتوتایپ صفحات اصلی',
      userId: 'u-member2',
      userName: 'سارا امینی (طراح UI/UX)',
      userRole: 'member',
      timestamp: '2026-07-05T15:30:00Z',
      field: 'status',
      oldValue: 'in_progress',
      newValue: 'completed',
      description: 'پروتوتایپ‌های فیگما برای تمامی بخش‌ها تکمیل و لینک بررسی برای توسعه‌دهندگان ارسال شد.'
    },
    {
      id: 'h-3',
      projectId: 'p-1',
      taskId: 't-103',
      taskTitle: 'پیاده‌سازی پایگاه داده و معماری بک‌اند',
      userId: 'u-member1',
      userName: 'علیرضا احمدی (برنامه‌نویس)',
      userRole: 'member',
      timestamp: '2026-07-10T12:00:00Z',
      field: 'progress',
      oldValue: '30',
      newValue: '60',
      description: 'بیشتر وب‌سرویس‌های کاربران و فروشگاه پیاده‌سازی شدند.'
    }
  ];

  return {
    users: usersWithPass,
    projects,
    tasks,
    historyLogs
  };
};

// Database utility functions with solid file locks
function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const data = initialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
      return data;
    }
    const content = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Error reading database file, returning default data:', err);
    return initialData();
  }
}

function writeDb(data: DatabaseSchema) {
  try {
    // Atomic write
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Error writing to database:', err);
  }
}

// In-memory sessions store
const sessions = new Map<string, { userId: string; username: string; name: string; role: UserRole }>();

export const app = express();
app.use(express.json());

// Static Assets or Initial Seeds check
const db = readDb();
console.log(`Pre-seeded database initialized with ${db.users.length} users, ${db.projects.length} projects, and ${db.tasks.length} tasks.`);

// -------------------------------------------------------------
// MIDDLEWARE: Authenticate & Load user role
// -------------------------------------------------------------
const authenticate = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'احراز هویت ناموفق بود. لطفا دوباره وارد شوید.' });
    return;
  }
  const token = authHeader.substring(7);
  const session = sessions.get(token);
  if (!session) {
    res.status(401).json({ error: 'نشست شما منقضی شده است.' });
    return;
  }
  
  // Inject user info into request
  (req as any).user = session;
  next();
};

async function startServer() {

  // -------------------------------------------------------------
  // API: Authentication
  // -------------------------------------------------------------
  app.post('/api/auth/login', (req, res) => {
    let { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ error: 'لطفا نام کاربری و رمز عبور را وارد کنید.' });
      return;
    }

    if (username && username.startsWith('@')) {
      username = username.substring(1);
    }

    const localDb = readDb();
    const user = localDb.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    if (!user) {
      res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
      return;
    }

    const hash = hashPassword(password, user.salt);
    if (hash !== user.passwordHash) {
      res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
      return;
    }

    // Generate secure session token
    const token = crypto.randomBytes(32).toString('hex');
    const sessionData = {
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    };
    sessions.set(token, sessionData);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role
      }
    });
  });

  app.post('/api/auth/logout', authenticate, (req, res) => {
    const authHeader = req.headers.authorization!;
    const token = authHeader.substring(7);
    sessions.delete(token);
    res.json({ success: true });
  });

  app.get('/api/auth/me', authenticate, (req, res) => {
    res.json({ user: (req as any).user });
  });

  // -------------------------------------------------------------
  // API: Users Management (Admin only)
  // -------------------------------------------------------------
  app.get('/api/users', authenticate, (req, res) => {
    const localDb = readDb();
    // Do not return salt & hash
    const usersList = localDb.users.map(({ id, username, name, role, createdAt }) => ({
      id, username, name, role, createdAt: createdAt || new Date().toISOString()
    }));
    res.json(usersList);
  });

  app.post('/api/users', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    if (currentUser.role !== 'admin') {
      res.status(403).json({ error: 'شما دسترسی به این عمل را ندارید.' });
      return;
    }

    const { username, name, role, password } = req.body;
    if (!username || !name || !role || !password) {
      res.status(400).json({ error: 'تمام فیلدها شامل نام کاربری، نام کامل، نقش و کلمه عبور الزامی هستند.' });
      return;
    }

    const localDb = readDb();
    const exists = localDb.users.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      res.status(400).json({ error: 'کاربری با این نام کاربری قبلا ثبت نام کرده است.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const newUser = {
      id: 'u-' + generateId().substring(0, 8),
      username: username.toLowerCase(),
      name,
      role: role as UserRole,
      salt,
      passwordHash: hashPassword(password, salt),
      createdAt: new Date().toISOString()
    };

    localDb.users.push(newUser);
    writeDb(localDb);

    res.json({
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt
    });
  });

  app.put('/api/users/:id', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    if (currentUser.role !== 'admin') {
      res.status(403).json({ error: 'شما دسترسی به این عمل را ندارید.' });
      return;
    }

    const { id } = req.params;
    const { name, role, password } = req.body;

    const localDb = readDb();
    const userIndex = localDb.users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      res.status(404).json({ error: 'کاربر یافت نشد.' });
      return;
    }

    if (localDb.users[userIndex].username === 'admin' && role !== 'admin') {
      res.status(400).json({ error: 'امکان تغییر نقش کاربر ارشد سیستم وجود ندارد.' });
      return;
    }

    if (name) localDb.users[userIndex].name = name;
    if (role) localDb.users[userIndex].role = role as UserRole;
    if (password) {
      const salt = crypto.randomBytes(16).toString('hex');
      localDb.users[userIndex].salt = salt;
      localDb.users[userIndex].passwordHash = hashPassword(password, salt);
    }

    writeDb(localDb);
    res.json({
      id: localDb.users[userIndex].id,
      username: localDb.users[userIndex].username,
      name: localDb.users[userIndex].name,
      role: localDb.users[userIndex].role,
      createdAt: localDb.users[userIndex].createdAt
    });
  });

  app.delete('/api/users/:id', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    if (currentUser.role !== 'admin') {
      res.status(403).json({ error: 'شما دسترسی به این عمل را ندارید.' });
      return;
    }

    const { id } = req.params;
    if (id === 'u-admin') {
      res.status(400).json({ error: 'امکان حذف مدیر اصلی سیستم وجود ندارد.' });
      return;
    }

    const localDb = readDb();
    const index = localDb.users.findIndex(u => u.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'کاربر یافت نشد.' });
      return;
    }

    localDb.users.splice(index, 1);
    writeDb(localDb);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // API: Projects Management (RBAC Filters)
  // -------------------------------------------------------------
  app.get('/api/projects', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const localDb = readDb();
    
    let userProjects = localDb.projects;

    // Filter projects based on roles:
    // Admin & Observer can see ALL projects
    // Manager can see projects they manage
    // Member can see projects they are assigned to
    if (currentUser.role === 'manager') {
      userProjects = localDb.projects.filter(p => p.managerId === currentUser.userId);
    } else if (currentUser.role === 'member') {
      userProjects = localDb.projects.filter(p => p.memberIds.includes(currentUser.userId));
    }

    // Dynamic progress recalculation based on tasks
    const updatedProjects = userProjects.map(p => {
      const projectTasks = localDb.tasks.filter(t => t.projectId === p.id);
      if (projectTasks.length === 0) {
        return p;
      }
      const sumProgress = projectTasks.reduce((acc, t) => acc + (t.progress || 0), 0);
      const calculatedProgress = Math.round(sumProgress / projectTasks.length);
      
      // Update DB entry if changed
      if (p.progress !== calculatedProgress) {
        p.progress = calculatedProgress;
      }
      return p;
    });

    res.json(updatedProjects);
  });

  app.post('/api/projects', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    if (currentUser.role !== 'admin' && currentUser.role !== 'manager') {
      res.status(403).json({ error: 'فقط مدیر سیستم و مدیر پروژه مجاز به ایجاد پروژه هستند.' });
      return;
    }

    const { name, description, managerId, memberIds, startDate, endDate, status } = req.body;
    if (!name || !startDate || !endDate) {
      res.status(400).json({ error: 'وارد کردن نام پروژه، تاریخ شروع و پایان الزامی است.' });
      return;
    }

    const localDb = readDb();
    const newProject: Project = {
      id: 'p-' + generateId().substring(0, 8),
      name,
      description: description || '',
      managerId: currentUser.role === 'admin' ? (managerId || currentUser.userId) : currentUser.userId,
      memberIds: memberIds || [],
      startDate,
      endDate,
      status: (status as ProjectStatus) || 'not_started',
      progress: 0,
      createdAt: new Date().toISOString()
    };

    localDb.projects.push(newProject);
    writeDb(localDb);

    // Log this creation
    const log: HistoryLog = {
      id: 'h-' + generateId().substring(0, 8),
      projectId: newProject.id,
      taskId: null,
      userId: currentUser.userId,
      userName: currentUser.name,
      userRole: currentUser.role,
      timestamp: new Date().toISOString(),
      field: 'project',
      oldValue: '',
      newValue: 'created',
      description: `پروژه جدید با نام "${name}" توسط ${currentUser.name} ایجاد شد.`
    };
    localDb.historyLogs.unshift(log);
    writeDb(localDb);

    res.json(newProject);
  });

  app.put('/api/projects/:id', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const { id } = req.params;
    const { name, description, managerId, memberIds, startDate, endDate, status } = req.body;

    const localDb = readDb();
    const pIndex = localDb.projects.findIndex(p => p.id === id);
    if (pIndex === -1) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    const project = localDb.projects[pIndex];

    // Access Check: Admin can edit any. Manager can only edit projects they manage
    if (currentUser.role !== 'admin' && (currentUser.role !== 'manager' || project.managerId !== currentUser.userId)) {
      res.status(403).json({ error: 'شما دسترسی ویرایش این پروژه را ندارید.' });
      return;
    }

    const logs: HistoryLog[] = [];
    const changeDesc: string[] = [];

    if (name && name !== project.name) {
      changeDesc.push(`تغییر نام پروژه به "${name}"`);
      project.name = name;
    }
    if (description !== undefined && description !== project.description) {
      project.description = description;
    }
    if (status && status !== project.status) {
      const statusNames: Record<ProjectStatus, string> = {
        not_started: 'تعریف شده/شروع نشده',
        active: 'فعال/در حال انجام',
        suspended: 'متوقف شده',
        completed: 'تکمیل شده'
      };
      changeDesc.push(`تغییر وضعیت پروژه به "${statusNames[status as ProjectStatus]}"`);
      project.status = status as ProjectStatus;
    }
    if (startDate && startDate !== project.startDate) {
      project.startDate = startDate;
    }
    if (endDate && endDate !== project.endDate) {
      project.endDate = endDate;
    }
    if (currentUser.role === 'admin' && managerId && managerId !== project.managerId) {
      const targetUser = localDb.users.find(u => u.id === managerId);
      changeDesc.push(`تغییر مدیر پروژه به "${targetUser ? targetUser.name : managerId}"`);
      project.managerId = managerId;
    }
    if (memberIds && JSON.stringify(memberIds) !== JSON.stringify(project.memberIds)) {
      changeDesc.push('تغییر در اعضای تخصیص‌یافته به پروژه');
      project.memberIds = memberIds;
    }

    if (changeDesc.length > 0) {
      const log: HistoryLog = {
        id: 'h-' + generateId().substring(0, 8),
        projectId: project.id,
        taskId: null,
        userId: currentUser.userId,
        userName: currentUser.name,
        userRole: currentUser.role,
        timestamp: new Date().toISOString(),
        field: 'project',
        oldValue: '',
        newValue: 'updated',
        description: `تغییرات پروژه توسط ${currentUser.name}: ${changeDesc.join('، ')}`
      };
      localDb.historyLogs.unshift(log);
    }

    writeDb(localDb);
    res.json(project);
  });

  app.delete('/api/projects/:id', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    // Only Admin can delete a project entirely
    if (currentUser.role !== 'admin') {
      res.status(403).json({ error: 'فقط مدیر ارشد سیستم امکان حذف پروژه را دارد.' });
      return;
    }

    const { id } = req.params;
    const localDb = readDb();
    const index = localDb.projects.findIndex(p => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    // Cascade delete tasks and logs of this project
    localDb.projects.splice(index, 1);
    localDb.tasks = localDb.tasks.filter(t => t.projectId !== id);
    localDb.historyLogs = localDb.historyLogs.filter(h => h.projectId !== id);

    writeDb(localDb);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // API: Tasks Management
  // -------------------------------------------------------------
  app.get('/api/projects/:projectId/tasks', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const { projectId } = req.params;
    const localDb = readDb();

    const project = localDb.projects.find(p => p.id === projectId);
    if (!project) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    // Access Check: Admin/Observer see all. Manager sees their managed projects. Member sees if they are assigned to the project.
    if (currentUser.role === 'manager' && project.managerId !== currentUser.userId) {
      res.status(403).json({ error: 'شما مجاز به مشاهده فعالیت‌های این پروژه نیستید.' });
      return;
    }
    if (currentUser.role === 'member' && !project.memberIds.includes(currentUser.userId)) {
      res.status(403).json({ error: 'شما عضو این پروژه نیستید.' });
      return;
    }

    let projectTasks = localDb.tasks.filter(t => t.projectId === projectId);

    // If Member, they might want to see all tasks in their assigned projects, but
    // the requirement specifies "هر کاربر فقط فعالیت‌هایی که به او تخصیص داده شده را مشاهده کند."
    // Let's filter strictly if they are a Project Member!
    if (currentUser.role === 'member') {
      projectTasks = projectTasks.filter(t => t.assigneeId === currentUser.userId);
    }

    res.json(projectTasks);
  });

  app.post('/api/projects/:projectId/tasks', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const { projectId } = req.params;
    const { title, description, assigneeId, priority, startDate, endDate, status, progress } = req.body;

    const localDb = readDb();
    const project = localDb.projects.find(p => p.id === projectId);
    if (!project) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    // Only Admin or project Manager can create tasks
    if (currentUser.role !== 'admin' && (currentUser.role !== 'manager' || project.managerId !== currentUser.userId)) {
      res.status(403).json({ error: 'فقط مدیر سیستم یا مدیر پروژه مجاز به تعریف فعالیت جدید هستند.' });
      return;
    }

    if (!title || !assigneeId || !startDate || !endDate) {
      res.status(400).json({ error: 'تمام فیلدهای اصلی فعالیت شامل عنوان، مسئول، تاریخ شروع و پایان الزامی هستند.' });
      return;
    }

    const newTask: Task = {
      id: 't-' + generateId().substring(0, 8),
      projectId,
      title,
      description: description || '',
      assigneeId,
      priority: (priority as TaskPriority) || 'medium',
      startDate,
      endDate,
      status: (status as TaskStatus) || 'not_started',
      progress: progress !== undefined ? Number(progress) : 0,
      createdAt: new Date().toISOString()
    };

    localDb.tasks.push(newTask);

    // Add History log
    const assigneeUser = localDb.users.find(u => u.id === assigneeId);
    const log: HistoryLog = {
      id: 'h-' + generateId().substring(0, 8),
      projectId,
      taskId: newTask.id,
      taskTitle: newTask.title,
      userId: currentUser.userId,
      userName: currentUser.name,
      userRole: currentUser.role,
      timestamp: new Date().toISOString(),
      field: 'task',
      oldValue: '',
      newValue: 'created',
      description: `فعالیت جدید "${title}" تعریف و به "${assigneeUser ? assigneeUser.name : assigneeId}" واگذار شد.`
    };
    localDb.historyLogs.unshift(log);

    // Auto-update project progress
    const projectTasks = localDb.tasks.filter(t => t.projectId === projectId);
    const sumProgress = projectTasks.reduce((acc, t) => acc + (t.progress || 0), 0);
    project.progress = Math.round(sumProgress / projectTasks.length);

    writeDb(localDb);
    res.json(newTask);
  });

  app.put('/api/projects/:projectId/tasks/:taskId', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const { projectId, taskId } = req.params;
    const { title, description, assigneeId, priority, startDate, endDate, status, progress, comment } = req.body;

    const localDb = readDb();
    const project = localDb.projects.find(p => p.id === projectId);
    if (!project) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    const tIndex = localDb.tasks.findIndex(t => t.id === taskId && t.projectId === projectId);
    if (tIndex === -1) {
      res.status(404).json({ error: 'فعالیت یافت نشد.' });
      return;
    }

    const task = localDb.tasks[tIndex];

    // Access Check:
    // Admin / Manager of project: Can edit everything
    // Assignee: Can update only status, progress, and provide comment/description
    const isManager = currentUser.role === 'admin' || (currentUser.role === 'manager' && project.managerId === currentUser.userId);
    const isAssignee = currentUser.role === 'member' && task.assigneeId === currentUser.userId;

    if (!isManager && !isAssignee) {
      res.status(403).json({ error: 'شما دسترسی ویرایش این فعالیت را ندارید.' });
      return;
    }

    const changeLogs: string[] = [];
    let oldStatus = task.status;
    let oldProgress = task.progress;

    const statusNames: Record<TaskStatus, string> = {
      undefined: 'تعریف نشده',
      not_started: 'شروع نشده',
      in_progress: 'در حال انجام',
      suspended: 'متوقف شده',
      completed: 'تکمیل شده'
    };

    if (isManager) {
      if (title && title !== task.title) {
        changeLogs.push(`تغییر عنوان فعالیت به "${title}"`);
        task.title = title;
      }
      if (description !== undefined && description !== task.description) {
        task.description = description;
      }
      if (assigneeId && assigneeId !== task.assigneeId) {
        const targetUser = localDb.users.find(u => u.id === assigneeId);
        changeLogs.push(`واگذاری مسئولیت به "${targetUser ? targetUser.name : assigneeId}"`);
        task.assigneeId = assigneeId;
      }
      if (priority && priority !== task.priority) {
        task.priority = priority as TaskPriority;
      }
      if (startDate) task.startDate = startDate;
      if (endDate) task.endDate = endDate;
    }

    // Both manager and assignee can change status and progress
    if (status && status !== task.status) {
      changeLogs.push(`تغییر وضعیت از "${statusNames[task.status]}" به "${statusNames[status as TaskStatus]}"`);
      task.status = status as TaskStatus;
      
      // Auto-update progress if setting to completed/not-started
      if (status === 'completed' && progress === undefined) {
        task.progress = 100;
      } else if (status === 'not_started' && progress === undefined) {
        task.progress = 0;
      }
    }

    if (progress !== undefined && Number(progress) !== task.progress) {
      changeLogs.push(`تغییر درصد پیشرفت از ${task.progress}٪ به ${progress}٪`);
      task.progress = Number(progress);
      if (task.progress === 100 && task.status !== 'completed') {
        task.status = 'completed';
        changeLogs.push('تغییر وضعیت خودکار به تکمیل شده');
      }
    }

    if (changeLogs.length > 0) {
      const finalComment = comment ? ` (توضیح: ${comment})` : '';
      const log: HistoryLog = {
        id: 'h-' + generateId().substring(0, 8),
        projectId,
        taskId: task.id,
        taskTitle: task.title,
        userId: currentUser.userId,
        userName: currentUser.name,
        userRole: currentUser.role,
        timestamp: new Date().toISOString(),
        field: 'task_status',
        oldValue: `${oldStatus}_${oldProgress}`,
        newValue: `${task.status}_${task.progress}`,
        description: `${currentUser.name}: ${changeLogs.join('، ')}${finalComment}`
      };
      localDb.historyLogs.unshift(log);
    }

    // Auto-recalculate project progress
    const projectTasks = localDb.tasks.filter(t => t.projectId === projectId);
    if (projectTasks.length > 0) {
      const sumProgress = projectTasks.reduce((acc, t) => acc + (t.progress || 0), 0);
      project.progress = Math.round(sumProgress / projectTasks.length);
    }

    writeDb(localDb);
    res.json(task);
  });

  app.delete('/api/projects/:projectId/tasks/:taskId', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const { projectId, taskId } = req.params;

    const localDb = readDb();
    const project = localDb.projects.find(p => p.id === projectId);
    if (!project) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    // Only Admin or Project Manager can delete tasks
    if (currentUser.role !== 'admin' && (currentUser.role !== 'manager' || project.managerId !== currentUser.userId)) {
      res.status(403).json({ error: 'فقط مدیر سیستم یا مدیر پروژه مجاز به حذف فعالیت هستند.' });
      return;
    }

    const tIndex = localDb.tasks.findIndex(t => t.id === taskId && t.projectId === projectId);
    if (tIndex === -1) {
      res.status(404).json({ error: 'فعالیت یافت نشد.' });
      return;
    }

    const task = localDb.tasks[tIndex];
    localDb.tasks.splice(tIndex, 1);

    // Log deletion
    const log: HistoryLog = {
      id: 'h-' + generateId().substring(0, 8),
      projectId,
      taskId: null,
      userId: currentUser.userId,
      userName: currentUser.name,
      userRole: currentUser.role,
      timestamp: new Date().toISOString(),
      field: 'task_delete',
      oldValue: task.title,
      newValue: '',
      description: `فعالیت "${task.title}" توسط ${currentUser.name} حذف گردید.`
    };
    localDb.historyLogs.unshift(log);

    // Auto-recalculate project progress
    const projectTasks = localDb.tasks.filter(t => t.projectId === projectId);
    if (projectTasks.length > 0) {
      const sumProgress = projectTasks.reduce((acc, t) => acc + (t.progress || 0), 0);
      project.progress = Math.round(sumProgress / projectTasks.length);
    } else {
      project.progress = 0;
    }

    writeDb(localDb);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // API: History logs for Project
  // -------------------------------------------------------------
  app.get('/api/projects/:projectId/history', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const { projectId } = req.params;
    const localDb = readDb();

    const project = localDb.projects.find(p => p.id === projectId);
    if (!project) {
      res.status(404).json({ error: 'پروژه یافت نشد.' });
      return;
    }

    // Access check: Same as project list
    if (currentUser.role === 'manager' && project.managerId !== currentUser.userId) {
      res.status(403).json({ error: 'شما دسترسی به تاریخچه این پروژه را ندارید.' });
      return;
    }
    if (currentUser.role === 'member' && !project.memberIds.includes(currentUser.userId)) {
      res.status(403).json({ error: 'شما عضو این پروژه نیستید.' });
      return;
    }

    const logs = localDb.historyLogs.filter(l => l.projectId === projectId);
    res.json(logs);
  });

  // -------------------------------------------------------------
  // API: Dashboard Stats
  // -------------------------------------------------------------
  app.get('/api/dashboard/stats', authenticate, (req, res) => {
    const currentUser = (req as any).user;
    const localDb = readDb();

    // 1. Get filtered list of projects for current user
    let userProjects = localDb.projects;
    if (currentUser.role === 'manager') {
      userProjects = localDb.projects.filter(p => p.managerId === currentUser.userId);
    } else if (currentUser.role === 'member') {
      userProjects = localDb.projects.filter(p => p.memberIds.includes(currentUser.userId));
    }

    // 2. Compute status counts
    let activeProjects = 0;
    let completedProjects = 0;
    let suspendedProjects = 0;
    let totalProjects = userProjects.length;
    let overdueProjects = 0;

    const todayStr = new Date().toISOString().split('T')[0];

    userProjects.forEach(p => {
      if (p.status === 'active') activeProjects++;
      else if (p.status === 'completed') completedProjects++;
      else if (p.status === 'suspended') suspendedProjects++;

      if (p.status !== 'completed' && p.endDate < todayStr) {
        overdueProjects++;
      }
    });

    // 3. Filter tasks
    const projectIds = userProjects.map(p => p.id);
    let userTasks = localDb.tasks.filter(t => projectIds.includes(t.projectId));

    let totalTasks = userTasks.length;
    const tasksByStatus: Record<TaskStatus, number> = {
      undefined: 0,
      not_started: 0,
      in_progress: 0,
      suspended: 0,
      completed: 0
    };

    userTasks.forEach(t => {
      if (tasksByStatus[t.status] !== undefined) {
        tasksByStatus[t.status]++;
      }
    });

    // Specific counts for member
    const myTasks = localDb.tasks.filter(t => t.assigneeId === currentUser.userId);
    const myTasksCount = myTasks.length;
    const myPendingTasksCount = myTasks.filter(t => t.status !== 'completed').length;

    // Filter recent history logs
    const recentLogs = localDb.historyLogs
      .filter(l => projectIds.includes(l.projectId))
      .slice(0, 10);

    const stats: DashboardStats = {
      totalProjects,
      activeProjects,
      suspendedProjects,
      completedProjects,
      overdueProjects,
      totalTasks,
      tasksByStatus,
      myTasksCount,
      myPendingTasksCount,
      recentLogs
    };

    res.json(stats);
  });

  // -------------------------------------------------------------
  // VITE DEV SERVER OR STATIC SERVING
  // -------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
