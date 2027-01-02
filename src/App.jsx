import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard, FolderKanban, Receipt, FileSpreadsheet, Wallet,
  ShoppingCart, Package, Users, ShieldCheck, BookOpen, BarChart3,
  Building2, Plus, Search, Filter, CheckCircle2, XCircle, Clock,
  AlertTriangle, Printer, Download, Upload, RefreshCw, ArrowUpRight,
  ArrowDownRight, ChevronRight, Eye, Edit3, Trash2, Check, X,
  Database, Cloud, Terminal, Copy, FileText, CreditCard, Landmark,
  TrendingUp, Briefcase, Layers, SlidersHorizontal, Menu, FileSignature,
  Building, Phone, Mail, MapPin, HandCoins, Percent, PieChart, BadgeDollarSign,
  Palette
} from 'lucide-react';

// ============================================================================
// UTILITY FUNCTIONS (FORMAT RUPIAH, TANGGAL, TERBILANG INDONESIA)
// ============================================================================

const formatIDR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};
// Helper format angka dengan titik ribuan (contoh: 50000000 -> "50.000.000")
const formatDot = (val) => {
  const raw = String(val ?? '').replace(/\D/g, '');
  return raw ? Number(raw).toLocaleString('id-ID') : '';
};

const parseDot = (val) => String(val ?? '').replace(/\D/g, '');
const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

function terbilang(angka) {
  const bil = Math.abs(Math.floor(Number(angka) || 0));
  if (bil === 0) return 'Nol Rupiah';
  const huruf = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
  const convert = (n) => {
    if (n < 12) return ' ' + huruf[n];
    if (n < 20) return convert(n - 10) + ' Belas';
    if (n < 100) return convert(Math.floor(n / 10)) + ' Puluh' + convert(n % 10);
    if (n < 200) return ' Seratus' + convert(n - 100);
    if (n < 1000) return convert(Math.floor(n / 100)) + ' Ratus' + convert(n % 100);
    if (n < 2000) return ' Seribu' + convert(n - 1000);
    if (n < 1000000) return convert(Math.floor(n / 1000)) + ' Ribu' + convert(n % 1000);
    if (n < 1000000000) return convert(Math.floor(n / 1000000)) + ' Juta' + convert(n % 1000000);
    if (n < 1000000000000) return convert(Math.floor(n / 1000000000)) + ' Miliar' + convert(n % 1000000000);
    return '';
  };
  return (convert(bil) + ' Rupiah').replace(/\s+/g, ' ').trim();
}

// ============================================================================
// INITIAL REALISTIC MOCK DATA (PERUSAHAAN INTERIOR DESIGN & BUILD)
// ============================================================================

const COMPANY_PROFILE = {
  name: 'PT Arae Inovasi Indonesia',
  tagline: 'Interior Design & Build',
  npwp: '96.313.958.9-452.000',
  address: 'JL. Raya Siliwangi KM 3.1 Blok A No.4 Pasar Kemis, Tangerang 15133',
  phone: '021-5989 2222',
  email: 'finance@arsitektura-ruang.co.id',
  bankName: 'Bank Mandiri - KCP Tangerang Taman Borobudur',
  bankAccount: '176-00-0198255-0',
  bankHolder: 'PT Arae Inovasi Indonesia',
  directorName: 'Teguh Prabowo',
  financeManager: 'Ferdian Agil Denny'
};

const MODULES_LIST = [
  { id: 'dashboard', label: 'Dashboard Eksekutif' },
  { id: 'clients', label: 'Client List & Database' },
  { id: 'projects', label: 'Proyek & RAB vs Realisasi' },
  { id: 'invoices', label: 'Invoice Tracker & Cetak A4' },
  { id: 'spk', label: 'SPK Vendor & Cetak A4' },
  { id: 'po', label: ' & Termin Vendor' },
  { id: 'expenses', label: 'Pengeluaran Operasional, Proyek & Aset' },
  { id: 'petty_cash', label: 'Petty Cash Kantor & Proyek' },
  { id: 'inventory', label: 'Stok Gudang Material' },
  { id: 'company_loans', label: 'Pinjaman & Pendanaan Perusahaan' },
  { id: 'hr_loans', label: 'Kasbon / Hutang Karyawan' },
  { id: 'accounting', label: 'COA, Jurnal & Rekonsiliasi Bank' },
  { id: 'reports', label: 'Laporan Keuangan & SPT 1771' },
  { id: 'rbac', label: 'Manajemen Role & Hak Akses' },
];

const INITIAL_ROLES = [
  {
    id: 'direksi',
    name: 'Direksi',
    description: 'Akses penuh seluruh modul, persetujuan strategis, SPK, pendanaan, dan laporan keuangan.',
    permissions: Object.fromEntries(MODULES_LIST.map(m => [m.id, { view: true, create: true, edit: true, delete: true, approve: true }]))
  },
  {
    id: 'finance',
    name: 'Finance',
    description: 'Pengelolaan jurnal, rekonsiliasi bank, invoice, pembayaran PO/SPK, pinjaman perusahaan, SPT, dan approval petty cash.',
    permissions: {
      dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
      clients: { view: true, create: true, edit: true, delete: false, approve: false },
      projects: { view: true, create: false, edit: true, delete: false, approve: true },
      invoices: { view: true, create: true, edit: true, delete: false, approve: true },
      spk: { view: true, create: false, edit: true, delete: false, approve: true },
      po: { view: true, create: false, edit: true, delete: false, approve: true },
      petty_cash: { view: true, create: true, edit: true, delete: false, approve: true },
      inventory: { view: true, create: false, edit: false, delete: false, approve: false },
      company_loans: { view: true, create: true, edit: true, delete: false, approve: true },
      hr_loans: { view: true, create: true, edit: true, delete: false, approve: true },
      accounting: { view: true, create: true, edit: true, delete: true, approve: true },
      reports: { view: true, create: true, edit: false, delete: false, approve: true },
      rbac: { view: false, create: false, edit: false, delete: false, approve: false },
    }
  },
  {
    id: 'sales',
    name: 'Sales',
    description: 'Pengelolaan database klien, pembuatan proyek baru, RAB penawaran klien, dan monitoring penagihan termin.',
    permissions: {
      dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
      clients: { view: true, create: true, edit: true, delete: false, approve: false },
      projects: { view: true, create: true, edit: true, delete: false, approve: false },
      invoices: { view: true, create: true, edit: false, delete: false, approve: false },
      spk: { view: false, create: false, edit: false, delete: false, approve: false },
      po: { view: false, create: false, edit: false, delete: false, approve: false },
      petty_cash: { view: false, create: false, edit: false, delete: false, approve: false },
      inventory: { view: true, create: false, edit: false, delete: false, approve: false },
      company_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      hr_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      accounting: { view: false, create: false, edit: false, delete: false, approve: false },
      reports: { view: false, create: false, edit: false, delete: false, approve: false },
      rbac: { view: false, create: false, edit: false, delete: false, approve: false },
    }
  },
  {
    id: 'purchasing',
    name: 'Purchasing',
    description: 'Pembuatan PO & SPK ke supplier/subkontraktor, negosiasi termin vendor, dan monitoring pengiriman.',
    permissions: {
      dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
      clients: { view: true, create: false, edit: false, delete: false, approve: false },
      projects: { view: true, create: false, edit: false, delete: false, approve: false },
      invoices: { view: false, create: false, edit: false, delete: false, approve: false },
      spk: { view: true, create: true, edit: true, delete: false, approve: false },
      po: { view: true, create: true, edit: true, delete: false, approve: false },
      petty_cash: { view: true, create: true, edit: false, delete: false, approve: false },
      inventory: { view: true, create: true, edit: true, delete: false, approve: false },
      company_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      hr_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      accounting: { view: false, create: false, edit: false, delete: false, approve: false },
      reports: { view: false, create: false, edit: false, delete: false, approve: false },
      rbac: { view: false, create: false, edit: false, delete: false, approve: false },
    }
  },
  {
    id: 'gudang',
    name: 'Gudang',
    description: 'Penerimaan barang PO, pengeluaran material ke proyek, dan stok opname.',
    permissions: {
      dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
      clients: { view: false, create: false, edit: false, delete: false, approve: false },
      projects: { view: true, create: false, edit: false, delete: false, approve: false },
      invoices: { view: false, create: false, edit: false, delete: false, approve: false },
      spk: { view: false, create: false, edit: false, delete: false, approve: false },
      po: { view: true, create: false, edit: true, delete: false, approve: false },
      petty_cash: { view: false, create: false, edit: false, delete: false, approve: false },
      inventory: { view: true, create: true, edit: true, delete: false, approve: true },
      company_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      hr_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      accounting: { view: false, create: false, edit: false, delete: false, approve: false },
      reports: { view: false, create: false, edit: false, delete: false, approve: false },
      rbac: { view: false, create: false, edit: false, delete: false, approve: false },
    }
  },
  {
    id: 'hr',
    name: 'HR',
    description: 'Pengelolaan kasbon karyawan, skema cicilan potong gaji, dan administrasi SDM.',
    permissions: {
      dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
      clients: { view: false, create: false, edit: false, delete: false, approve: false },
      projects: { view: false, create: false, edit: false, delete: false, approve: false },
      invoices: { view: false, create: false, edit: false, delete: false, approve: false },
      spk: { view: false, create: false, edit: false, delete: false, approve: false },
      po: { view: false, create: false, edit: false, delete: false, approve: false },
      petty_cash: { view: true, create: true, edit: false, delete: false, approve: false },
      inventory: { view: false, create: false, edit: false, delete: false, approve: false },
      company_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      hr_loans: { view: true, create: true, edit: true, delete: false, approve: true },
      accounting: { view: false, create: false, edit: false, delete: false, approve: false },
      reports: { view: false, create: false, edit: false, delete: false, approve: false },
      rbac: { view: false, create: false, edit: false, delete: false, approve: false },
    }
  },
  {
    id: 'admin_lapangan',
    name: 'Admin Lapangan',
    description: 'Input pengeluaran petty cash proyek lapangan, permintaan material gudang, SPK lapangan, dan progres kerja.',
    permissions: {
      dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
      clients: { view: true, create: false, edit: false, delete: false, approve: false },
      projects: { view: true, create: false, edit: true, delete: false, approve: false },
      invoices: { view: false, create: false, edit: false, delete: false, approve: false },
      spk: { view: true, create: false, edit: false, delete: false, approve: false },
      po: { view: true, create: false, edit: false, delete: false, approve: false },
      petty_cash: { view: true, create: true, edit: true, delete: false, approve: false },
      inventory: { view: true, create: true, edit: false, delete: false, approve: false },
      company_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      hr_loans: { view: false, create: false, edit: false, delete: false, approve: false },
      accounting: { view: false, create: false, edit: false, delete: false, approve: false },
      reports: { view: false, create: false, edit: false, delete: false, approve: false },
      rbac: { view: false, create: false, edit: false, delete: false, approve: false },
    }
  }
];

const INITIAL_COA = [];

const INITIAL_CLIENTS = [];

const INITIAL_PROJECTS = [];

const INITIAL_SPKS = [];

const INITIAL_COMPANY_LOANS = [];

const INITIAL_INVOICES = [];

const INITIAL_PETTY_CASH_WALLETS = [];

const INITIAL_PETTY_CASH_TX = [];

const INITIAL_POS = [];

const INITIAL_INVENTORY = [];

const INITIAL_EMPLOYEE_LOANS = [];

const INITIAL_JOURNALS = [];

const INITIAL_BANK_STATEMENTS = [];

const SUPABASE_SQL_SCHEMA = [];

// ============================================================================
// MAIN APPLICATION SHELL (ARAE CORE - INTERIOR DESIGN & BUILD FINANCE ERP)
// ============================================================================

export default function App() {
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [showCloudModal, setShowCloudModal] = useState(false);

  // Studio UI Theme Switcher State
  const [uiTheme, setUiTheme] = useState(() => {
    try {
      return localStorage.getItem('arae_core_theme') || 'alabaster';
    } catch (_) {
      return 'alabaster';
    }
  });

  const [companyLogo, setCompanyLogo] = useState(() => {
    try { return localStorage.getItem('arae_core_logo') || ''; } catch (_) { return ''; }
  });
  const handleUploadLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl === 'string') {
        setCompanyLogo(dataUrl);
        try { localStorage.setItem('arae_core_logo', dataUrl); } catch (_) {}
        showToast('Logo perusahaan berhasil diperbarui!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleThemeChange = (nextTheme) => {
    setUiTheme(nextTheme);
    try {
      localStorage.setItem('arae_core_theme', nextTheme);
    } catch (_) {
      // Ignore storage restrictions
    }
    const labels = {
      alabaster: 'Warm Alabaster (Minimalis Terang)',
      blueprint: 'Architectural Blueprint (Crisp White & Navy)',
      obsidian: 'Dark Studio Obsidian (Elegant Dark Mode)',
      nordic: 'Nordic Sage & Sand (Soft Earthy)'
    };
    showToast(`Tema tampilan diubah ke: ${labels[nextTheme]}`);
  };

  const THEME_CONFIG = {
    alabaster: {
      label: 'Warm Alabaster',
      dot: 'bg-[#E6C79C]',
      shellBg: 'bg-[#FAF9F6] text-stone-800',
      sidebarBg: 'bg-white text-stone-700 border-stone-200/80',
      sidebarSubBg: 'bg-stone-50/60 border-stone-100',
      brandBadge: 'bg-stone-900 text-[#E6C79C]',
      brandText: 'text-stone-900',
      navActive: 'bg-stone-900 text-white font-medium shadow-sm',
      navActiveIcon: 'text-[#E6C79C]',
      navIdle: 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-900',
      headerBg: 'bg-white/90 border-stone-200/80',
      headerTitle: 'text-stone-900',
      headerSub: 'text-stone-400',
      controlBg: 'bg-stone-50 border-stone-200/90 text-stone-900',
    },
    blueprint: {
      label: 'Architectural Blueprint',
      dot: 'bg-blue-600',
      shellBg: 'bg-[#F4F7FA] text-slate-800',
      sidebarBg: 'bg-[#0F1E36] text-slate-200 border-slate-800',
      sidebarSubBg: 'bg-slate-900/60 border-slate-800',
      brandBadge: 'bg-blue-500 text-white',
      brandText: 'text-white',
      navActive: 'bg-blue-600 text-white font-medium shadow-sm',
      navActiveIcon: 'text-white',
      navIdle: 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
      headerBg: 'bg-white/95 border-slate-200',
      headerTitle: 'text-[#0F1E36]',
      headerSub: 'text-slate-400',
      controlBg: 'bg-slate-50 border-slate-200 text-slate-900',
    },
    obsidian: {
      label: 'Dark Studio Obsidian',
      dot: 'bg-amber-400',
      shellBg: 'bg-[#111113] text-zinc-200',
      sidebarBg: 'bg-[#18181B] text-zinc-300 border-zinc-800',
      sidebarSubBg: 'bg-zinc-900/90 border-zinc-800',
      brandBadge: 'bg-[#D4AF37] text-zinc-950',
      brandText: 'text-zinc-100',
      navActive: 'bg-zinc-800 text-[#F3D999] font-medium border border-zinc-700/80 shadow-sm',
      navActiveIcon: 'text-[#F3D999]',
      navIdle: 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100',
      headerBg: 'bg-[#18181B]/90 border-zinc-800',
      headerTitle: 'text-zinc-100',
      headerSub: 'text-zinc-500',
      controlBg: 'bg-zinc-900 border-zinc-700 text-zinc-100',
    },
    nordic: {
      label: 'Nordic Sage & Sand',
      dot: 'bg-[#4A6B5D]',
      shellBg: 'bg-[#F3F1EC] text-stone-800',
      sidebarBg: 'bg-[#EAE6DD] text-stone-700 border-[#DCD6C8]',
      sidebarSubBg: 'bg-[#E2DDD2] border-[#D5CEBF]',
      brandBadge: 'bg-[#2F483E] text-[#E6E2D6]',
      brandText: 'text-[#23372F]',
      navActive: 'bg-[#2F483E] text-white font-medium shadow-sm',
      navActiveIcon: 'text-[#C8D9CE]',
      navIdle: 'text-stone-700 hover:bg-[#DFD9CC] hover:text-[#23372F]',
      headerBg: 'bg-[#F7F5F0]/90 border-[#DCD6C8]',
      headerTitle: 'text-[#23372F]',
      headerSub: 'text-stone-500',
      controlBg: 'bg-[#EAE6DD] border-[#D5CEBF] text-[#23372F]',
    }
  };

  const activeTheme = THEME_CONFIG[uiTheme] || THEME_CONFIG.alabaster;

  // Supabase Connection Config State (Aman untuk ES2015 & Vercel Env)
 const getSafeEnv = (key) => {
    try {
      if (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__[key]) {
        return window.__ENV__[key];
      }
      if (typeof process !== 'undefined' && process.env && process.env[key]) {
        return process.env[key];
      }
      if (key === 'VITE_SUPABASE_URL' && import.meta.env && import.meta.env.VITE_SUPABASE_URL) {
        return import.meta.env.VITE_SUPABASE_URL;
      }
      if (key === 'VITE_SUPABASE_ANON_KEY' && import.meta.env && import.meta.env.VITE_SUPABASE_ANON_KEY) {
        return import.meta.env.VITE_SUPABASE_ANON_KEY;
      }
    } catch (_) {
      // Ignore if environment object is unavailable
    }
    return '';
  };

  const envSupabaseUrl = getSafeEnv('VITE_SUPABASE_URL');
  const envSupabaseKey = getSafeEnv('VITE_SUPABASE_ANON_KEY');

  const [supabaseConfig, setSupabaseConfig] = useState({
    url: envSupabaseUrl || '',
    anonKey: envSupabaseKey || '',
    isConnected: Boolean(envSupabaseUrl && envSupabaseKey),
    mode: envSupabaseUrl && envSupabaseKey ? 'Supabase Cloud Live' : 'Demo / Offline Mode'
  });
// Supabase Auth State (Email & Password)
  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = localStorage.getItem('arae_supabase_session');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Login using Supabase REST Auth API (works with Option 1 RLS)
  const handleSupabaseLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${supabaseConfig.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          apikey: supabaseConfig.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: authEmail.trim(),
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error_description || data.msg || 'Email atau password salah.');
      }
      localStorage.setItem('arae_supabase_session', JSON.stringify(data));
      setAuthSession(data);
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout & clear session
  const handleSupabaseLogout = async () => {
    try {
      if (authSession?.access_token) {
        await fetch(`${supabaseConfig.url}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            apikey: supabaseConfig.anonKey,
            Authorization: `Bearer ${authSession.access_token}`,
          },
        });
      }
    } catch (_) {
      // ignore network error on logout
    } finally {
      localStorage.removeItem('arae_supabase_session');
      setAuthSession(null);
    }
  };
  // RBAC State (Customizable Roles & Permissions)
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [currentRoleId, setCurrentRoleId] = useState('direksi');
const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('arae_core_users');
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });
  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('arae_core_session');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const u = loginUsername.trim().toLowerCase();
    const p = loginPassword;

    // 1. Default Admin Account (Direksi)
    if (u === 'admin' && p === 'admin123') {
      const adminUser = { id: 'ADMIN-001', name: 'Administrator (Direksi)', email: 'admin', roleId: 'direksi' };
      setLoggedInUser(adminUser);
      setCurrentRoleId('direksi');
      try { sessionStorage.setItem('arae_core_session', JSON.stringify(adminUser)); } catch (_) {}
      setLoginError('');
      setLoginPassword('');
      return;
    }

    // 2. Match against staff created in Role & Hak Akses
    const found = users.find(
      (usr) =>
        (usr.name.toLowerCase() === u || (usr.email && usr.email.toLowerCase() === u)) &&
        usr.password === p
    );

    if (found) {
      setLoggedInUser(found);
      setCurrentRoleId(found.roleId || 'direksi');
      try { sessionStorage.setItem('arae_core_session', JSON.stringify(found)); } catch (_) {}
      setLoginError('');
      setLoginPassword('');
    } else {
      setLoginError('Username atau password salah. Default admin: admin / admin123');
    }
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    try { sessionStorage.removeItem('arae_core_session'); } catch (_) {}
    setLoginUsername('');
    setLoginPassword('');
  };
 // Sync Client List from Supabase Cloud on startup
  useEffect(() => {
    const sbUrl = supabaseConfig?.url || '';
    const sbKey = supabaseConfig?.anonKey || '';
    if (!sbUrl || !sbKey) return;
    fetch(`${sbUrl}/rest/v1/clients?select=*&order=created_at.desc`, {
      headers: {
        apikey: sbKey,
        Authorization: `Bearer ${authSession?.access_token || sbKey}`
      }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setClients(data.map((c) => ({
            ...c,
            picName: c.pic_name || c.picName || '',
            pic: c.pic_name || c.pic || ''
          })));
        }
      })
      .catch(() => {});
  }, [supabaseConfig?.url, supabaseConfig?.anonKey, authSession?.access_token]);
 useEffect(() => {
    if (!supabaseConfig?.url || !supabaseConfig?.anonKey || !authSession?.access_token) return;

    supabaseRest('projects', 'GET', null, '?select=*&order=created_at.desc')
      .then((data) => {
        if (Array.isArray(data) && typeof setProjects === 'function') {
          setProjects(data.map((row) => ({
            ...row,
            id: row.id,
            name: row.name || row.project_name || '',
            client: row.client || row.client_name || '',
            fieldAdmin: row.fieldAdmin || row.field_admin || row.admin_lapangan || '',
            startDate: row.startDate || row.start_date || '',
            endDate: row.endDate || row.end_date || '',
            contractValue: Number(row.contractValue ?? row.contract_value ?? 0),
            progress: Number(row.progress ?? 0),
            rabCategories: Array.isArray(row.rabCategories ?? row.rab_categories)
              ? (row.rabCategories ?? row.rab_categories)
              : []
          })));
        }
      });

    supabaseRest('invoices', 'GET', null, '?select=*&order=created_at.desc')
        .then((data) => {
          if (Array.isArray(data) && typeof setInvoices === 'function') {
            setInvoices(data.map((inv) => ({
              ...inv,
              projectId: inv.projectId || inv.project_id || '',
              terminName: inv.terminName || inv.termin_name || '',
              terminPercentage: inv.terminPercentage ?? inv.termin_percentage ?? 0,
              issueDate: inv.issueDate || inv.issue_date || '',
              dueDate: inv.dueDate || inv.due_date || '',
              amount: Number(inv.amount) || 0,
              paidAmount: Number(inv.paidAmount ?? inv.paid_amount ?? 0),
              paidDate: inv.paidDate || inv.paid_date || null,
              paymentMethod: inv.paymentMethod || inv.payment_method || '-',
              status: inv.status || 'Unpaid',
              notes: inv.notes || ''
            })));
          }
        });

      supabaseRest('journal_entries', 'GET', null, '?select=*&order=entry_date.desc')
      .then((data) => {
        console.log('Loaded journal_entries from Supabase:', data);
        if (Array.isArray(data)) {
          const mapped = data.map((row) => ({
            id: row.id,
            date: row.entry_date || row.date || '',
            ref: row.ref_code || row.ref || '-',
            description: row.description || '',
            source: row.source_module || row.source || 'System',
            lines: Array.isArray(row.lines) ? row.lines : []
          }));

          if (typeof setJournalEntries === 'function') {
            setJournalEntries(mapped);
          } else if (typeof setJournals === 'function') {
            setJournals(mapped);
          }

          // Recalculate COA balances from all loaded journal entries on refresh
          if (typeof setCoa === 'function') {
            setCoa((prevCoa) =>
              prevCoa.map((acc) => {
                let delta = 0;
                mapped.forEach((entry) => {
                  (entry.lines || []).forEach((l) => {
                    if (l.accountCode !== acc.code) return;
                    if (acc.normalBalance === 'Debit') {
                      delta += (Number(l.debit) || 0) - (Number(l.credit) || 0);
                    } else {
                      delta += (Number(l.credit) || 0) - (Number(l.debit) || 0);
                    }
                  });
                });
                return { ...acc, balance: delta };
              })
            );
          }
        }
      })
      .catch((err) => {
        console.error('Supabase GET journal_entries error:', err);
      });
               

    supabaseRest('spk_vendors', 'GET', null, '?select=*&order=created_at.desc')
      .then((data) => {
        if (Array.isArray(data) && typeof setSpks === 'function') setSpks(data);
      });

    supabaseRest('purchase_orders', 'GET', null, '?select=*&order=created_at.desc')
      .then((data) => {
        if (Array.isArray(data) && typeof setPurchaseOrders === 'function') {
          setPurchaseOrders(data.map((row) => ({
            id: row.id,
            vendor: row.vendor || '',
            projectId: row.project_id ?? row.projectId ?? null,
            targetType: row.target_type ?? row.targetType ?? 'Project',
            date: row.po_date ?? row.date ?? '',
            itemsSummary: row.items_summary ?? row.itemsSummary ?? '',
            totalAmount: Number(row.total_amount ?? row.totalAmount ?? 0),
            deliveryStatus: row.delivery_status ?? row.deliveryStatus ?? 'Pending',
            installments: Array.isArray(row.installments) ? row.installments : []
          })));
        }
      });
   supabaseRest('staff_users', 'GET', null, '?select=*&order=created_at.desc')
      .then((data) => {
        if (Array.isArray(data) && typeof setUsers === 'function') {
          const mappedUsers = data.map((u) => ({
            ...u,
            roleId: u.role_id || u.roleId || 'direksi',
            createdAt: u.created_at ? u.created_at.split('T')[0] : (u.createdAt || '-'),
          }));
          setUsers(mappedUsers);

          // Automatically switch active role to match logged-in user's email
          const currentEmail = (authSession?.user?.email || '').toLowerCase();
          const matchedUser = mappedUsers.find(
            (u) => (u.email || '').toLowerCase() === currentEmail
          );
          if (matchedUser && typeof setCurrentRoleId === 'function') {
            setCurrentRoleId(matchedUser.roleId);
          }
        }
      });
 supabaseRest('chart_of_accounts', 'GET', null, '?select=*&order=code.asc')
        .then((data) => {
          if (Array.isArray(data) && typeof setCoa === 'function') {
            setCoa((prev) => {
              const prevMap = new Map(prev.map((p) => [p.code, p.balance]));
              return data.map((a) => ({
                ...a,
                subCategory: a.sub_category || a.subCategory || '',
                normalBalance: a.normal_balance || a.normalBalance || 'Debit',
                balance: prevMap.get(a.code) ? prevMap.get(a.code) : Number(a.balance || 0),
              }));
            });
          }
        });
   supabaseRest('spk_vendors', 'GET', null, '?select=*&order=created_at.desc')
        .then((data) => {
          if (Array.isArray(data) && typeof setSpks === 'function') {
            setSpks(
              data.map((s) => ({
                ...s,
                id: s.id,
                vendorName: s.vendorName || s.vendor_name || '',
                projectId: s.projectId || s.project_id || '',
                projectName: s.projectName || s.project_name || '',
                picVendor: s.picVendor || s.pic_vendor || s.pic_name || '',
                startDate: s.startDate || s.start_date || '',
                endDate: s.endDate || s.end_date || '',
                retentionPercent: Number(s.retentionPercent ?? s.retention_percent ?? 0),
                contractValue: Number(s.contractValue ?? s.contract_value ?? s.total_value ?? 0),
                totalValue: Number(s.totalValue ?? s.total_value ?? s.contract_value ?? 0),
                terms: Array.isArray(s.terms) ? s.terms : (Array.isArray(s.termins) ? s.termins : []),
              }))
            );
          }
        });
      supabaseRest('company_loans', 'GET', null, '?select=*&order=created_at.desc')
        .then((data) => {
          if (Array.isArray(data) && typeof setCompanyLoans === 'function') {
            setCompanyLoans(
              data.map((l) => ({
                id: l.id,
                sourceType: l.source_type || l.sourceType || 'Owner',
                lenderName: l.lender_name || l.lenderName || '',
                purpose: l.purpose || '',
                collateral: l.collateral || 'Tanpa Agunan',
                disbursementDate: l.disbursement_date || l.disbursementDate || '',
                dueDate: l.due_date || l.dueDate || '',
                principalAmount: Number(l.principal_amount ?? l.principalAmount ?? 0),
                paidPrincipal: Number(l.paid_principal ?? l.paidPrincipal ?? 0),
                interestRatePercent: Number(l.interest_rate_percent ?? l.interestRatePercent ?? 0),
                totalInterestPaid: Number(l.total_interest_paid ?? l.totalInterestPaid ?? 0),
                coaCode: l.coa_code || l.coaCode || '2-2101',
                status: l.status || 'Active',
                payments: Array.isArray(l.payments) ? l.payments : [],
              }))
            );
          }
        });
   supabaseRest('employee_loans', 'GET', null, '?select=*')
        .then((data) => {
          if (Array.isArray(data) && typeof setEmployeeLoans === 'function') {
            setEmployeeLoans(
              data.map((l) => ({
                ...l,
                id: l.id,
                employeeName: l.employee_name || l.employeeName || '',
                position: l.position || '',
                department: l.department || '',
                loanDate: l.loan_date || l.loanDate || '',
                totalLoan: Number(l.total_loan ?? l.totalLoan ?? 0),
                tenorMonths: Number(l.tenor_months ?? l.tenorMonths ?? 1),
                monthlyInstallment: Number(l.monthly_installment ?? l.monthlyInstallment ?? 0),
                paidInstallments: Number(l.paid_installments ?? l.paidInstallments ?? 0),
                reason: l.reason || '',
                status: l.status || 'Active',
                history: Array.isArray(l.history) ? l.history : [],
              }))
            );
          }
        });
  }, [supabaseConfig?.url, supabaseConfig?.anonKey, authSession?.access_token]);


  // Helper to push client list changes to Supabase Cloud
  const syncClientToSupabase = async (clientObj, isDelete = false) => {
    const sbUrl = supabaseConfig?.url || '';
    const sbKey = supabaseConfig?.anonKey || '';
    if (!sbUrl || !sbKey) {
      console.warn('Supabase URL/Key kosong — hanya tersimpan di localStorage.');
      return;
    }
    const headers = {
      apikey: sbKey,
      Authorization: `Bearer ${authSession?.access_token || sbKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    };
    try {
      const res = isDelete
        ? await fetch(`${sbUrl}/rest/v1/clients?id=eq.${encodeURIComponent(clientObj.id)}`, {
            method: 'DELETE',
            headers
          })
        : await fetch(`${sbUrl}/rest/v1/clients`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              id: clientObj.id,
              name: clientObj.name,
              category: clientObj.category || 'Residential',
              pic_name: clientObj.picName || clientObj.pic || '-',
              phone: clientObj.phone || '-',
              email: clientObj.email || '-',
              address: clientObj.address || '-',
              npwp: clientObj.npwp || '-'
            })
          });

      if (!res.ok) {
        const errText = await res.text();
        console.error('Supabase sync failed:', res.status, errText);
        if (showToast) showToast(`Gagal sync Supabase (${res.status})`, 'error');
      }
    } catch (err) {
      console.error('Supabase network error:', err);
      if (showToast) showToast('Gagal terhubung ke Supabase', 'error');
    }
  };
  // Reusable authenticated Supabase REST helper
  const supabaseRest = async (table, method = 'GET', body = null, query = '') => {
    const sbUrl = supabaseConfig?.url || '';
    const sbKey = supabaseConfig?.anonKey || '';
    if (!sbUrl || !sbKey) return null;

    const headers = {
      apikey: sbKey,
      Authorization: `Bearer ${authSession?.access_token || sbKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    };

    const res = await fetch(`${sbUrl}/rest/v1/${table}${query}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
    const errText = await res.text();
    console.error(`Supabase [${table}] ${method} error:`, errText);
    if (res.status === 401 || /jwt|expired|invalid.*token/i.test(errText)) {
      if (showToast) {
        showToast('Sesi login berakhir! Silakan logout & login kembali agar transaksi tersimpan.', 'error');
      }
    }
    return null;
  }

  return method === 'GET' ? await res.json() : true;
  };
  // Core ERP & Financial States
  const [coa, setCoa] = useState(INITIAL_COA.map(acc => ({ ...acc, balance: 0 })));
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [spks, setSpks] = useState([]);
  const [companyLoans, setCompanyLoans] = useState([]);
  const [pcWallets, setPcWallets] = useState([]);
  const [pcTransactions, setPcTransactions] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [employeeLoans, setEmployeeLoans] = useState([]);
  const [journals, setJournals] = useState([]);
  const [bankStatements, setBankStatements] = useState([]);
// Always recalculate COA balances whenever journals or chart_of_accounts finish loading
useEffect(() => {
  if (!Array.isArray(journals) || journals.length === 0) return;
  setCoa((prev) =>
    prev.map((acc) => {
      let delta = 0;
      journals.forEach((j) => {
        const lines = j.lines || j.entries || [];
        lines.forEach((l) => {
          if (l.accountCode !== acc.code) return;
          if (acc.normalBalance === 'Debit') {
            delta += (Number(l.debit) || 0) - (Number(l.credit) || 0);
          } else {
            delta += (Number(l.credit) || 0) - (Number(l.debit) || 0);
          }
        });
      });
      return { ...acc, balance: delta };
    })
  );
}, [journals]);
    // Load Petty Cash Wallets & Transactions from Supabase on mount
  useEffect(() => {
    const loadPettyCash = async () => {
      try {
        // 1. Load Petty Cash Wallets from Supabase
        const walletsRes = await supabaseRest('petty_cash_wallets?select=*');
        if (Array.isArray(walletsRes)) {
          setPcWallets(
            walletsRes.map(w => ({
              id: w.id,
              name: w.name,
              projectId: w.project_id || null,
              holder: w.holder || 'Finance',
              balance: Number(w.balance) || 0,
              limit: Number(w.wallet_limit) || 5000000
            }))
          );
        }

        // 2. Load Petty Cash Transactions from Supabase
        const txRes = await supabaseRest('petty_cash_transactions?select=*&order=created_at.desc');
        if (Array.isArray(txRes)) {
          setPcTransactions(
            txRes.map(t => ({
              id: t.id,
              walletId: t.wallet_id,
              date: t.tx_date,
              type: t.tx_type,
              category: t.category,
              amount: Number(t.amount) || 0,
              description: t.description,
              status: t.status,
              requestedBy: t.requested_by
            }))
          );
        }
          // 3. Load Inventory Items from Supabase
      const invRes = await supabaseRest('inventory_items?select=*');
      if (Array.isArray(invRes)) {
        setInventory(
          invRes.map(item => ({
            id: item.id,
            sku: item.sku,
            name: item.name,
            category: item.category,
            unit: item.unit,
            stock: Number(item.stock) || 0,
            minStock: Number(item.min_stock) || 0,
            unitCost: Number(item.unit_cost) || 0
          }))
        );
      }
      } catch (err) {
        console.error('Failed to load Petty Cash from Supabase:', err);
      }
    };

    loadPettyCash();
  }, [authSession?.access_token])

 
  
  // Print Modal State for A4 Invoice, Kwitansi & SPK Vendor
  const [printPreviewData, setPrintPreviewData] = useState(null); // { type: 'invoice' | 'kwitansi' | 'spk', invoice?, spk? }

  // Notification Helper (Replaces alert/confirm)
  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Current Active Role Object & Permission Checker
  const currentRole = useMemo(() => {
    return roles.find(r => r.id === currentRoleId) || roles[0];
  }, [roles, currentRoleId]);

  const can = (moduleId, action = 'view') => {
    return Boolean(currentRole?.permissions?.[moduleId]?.[action]);
  };

  // Auto-redirect if user switches role to one without access to current tab
  useEffect(() => {
    if (!can(activeTab, 'view')) {
      const firstAllowed = MODULES_LIST.find(m => can(m.id, 'view'));
      if (firstAllowed) setActiveTab(firstAllowed.id);
    }
  }, [currentRoleId, roles]);

  // Helper to append automated Journal Entry + Update COA Balances
  // 1. Inside recordJournalEntry in App (so every payment/PO/invoice saves to Supabase):
 const recordJournalEntry = async ({ date, ref, description, source, lines }) => {
    const newEntry = {
      id: `JRN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: date || new Date().toISOString().split('T')[0],
      ref: ref || '-',
      description: description || '',
      source: source || 'System',
      lines: Array.isArray(lines) ? lines : []
    };

    // Use the exact state setter defined in your App component (e.g. setJournals)
    if (typeof setJournalEntries === 'function') {
      setJournalEntries(prev => [newEntry, ...prev]);
    } else if (typeof setJournals === 'function') {
      setJournals(prev => [newEntry, ...prev]);
    }

    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest('journal_entries', 'POST', {
          id: newEntry.id,
          entry_date: newEntry.date,
          ref_code: newEntry.ref,
          description: newEntry.description,
          source_module: newEntry.source,
          lines: newEntry.lines
        });
      } catch (err) {
        console.error('Supabase POST journal_entries error:', err);
      }
    }

    setCoa(prevCoa => prevCoa.map(acc => {
      const matchingLines = newEntry.lines.filter(l => l.accountCode === acc.code);
      if (matchingLines.length === 0) return acc;
      let delta = 0;
      matchingLines.forEach(l => {
        if (acc.normalBalance === 'Debit') {
          delta += (Number(l.debit) || 0) - (Number(l.credit) || 0);
        } else {
          delta += (Number(l.credit) || 0) - (Number(l.debit) || 0);
        }
      });
      return { ...acc, balance: (Number(acc.balance) || 0) + delta };
    }));
  };

  // Aggregated Financial KPIs
  const kpis = useMemo(() => {
    const totalContract = projects.reduce((s, p) => s + p.contractValue, 0);
    const totalInvoiced = invoices.reduce((s, i) => s + i.amount, 0);
    const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const totalReceivable = totalInvoiced - totalCollected;
    const totalRevenueCOA = coa
      .filter(c => c.category === 'Pendapatan')
      .reduce((s, c) => s + c.balance, 0);
    const totalCostCOA = coa
      .filter(c => c.category === 'HPP' || c.category === 'Beban Operasional')
      .reduce((s, c) => s + c.balance, 0);
    const bankBalanceFromJournals = journals.reduce((sum, j) => {
      const lines = Array.isArray(j.lines) ? j.lines : [];
      return sum + lines.reduce((lSum, l) => {
        if ((l.accountCode || l.account_code) !== '1-1002') return lSum;
        return lSum + (Number(l.debit) || 0) - (Number(l.credit) || 0);
      }, 0);
    }, 0);
    const bankBalance = bankBalanceFromJournals || (coa.find(c => c.code === '1-1002')?.balance || 0);
    // Automatically find all Cash & Bank accounts (1-10xx) from COA
    const bankAccountsSummary = (coa || [])
      .filter(a => {
        const code = String(a.code || '');
        return code.startsWith('1-10') && !a.isHeader;
      })
      .map(acc => {
        const bal = (journals || []).reduce((sum, j) => {
          const lines = Array.isArray(j.lines) ? j.lines : [];
          const net = lines.reduce((lSum, l) => {
            if (String(l.accountCode || l.account_code) !== String(acc.code)) return lSum;
            return lSum + (Number(l.debit) || 0) - (Number(l.credit) || 0);
          }, 0);
          return sum + net;
        }, 0);
        return {
          code: acc.code,
          name: acc.name,
          balance: bal || (Number(acc.balance) || 0),
        };
      });
    const totalBankBalance = bankAccountsSummary.reduce((sum, b) => sum + b.balance, 0);
    const total = pcWallets.reduce((s, w) => s + Number(w.balance || w.current_balance || 0), 0);
    const vendorPayable = purchaseOrders.reduce((sum, po) => {
      const unpaid = po.installments.filter(t => t.status !== 'Paid').reduce((a, b) => a + b.amount, 0);
      return sum + unpaid;
    }, 0) + spks.reduce((sum, spk) => {
      const unpaidSpk = spk.terms.filter(t => t.status !== 'Paid').reduce((a, b) => a + b.amount, 0);
      return sum + unpaidSpk;
    }, 0);
    const employeeReceivable = employeeLoans.reduce((sum, l) => {
      const paid = l.paidInstallments * l.monthlyInstallment;
      return sum + Math.max(0, l.totalLoan - paid);
    }, 0);
    const companyDebtRemaining = companyLoans.reduce((sum, l) => {
      return sum + Math.max(0, l.principalAmount - l.paidPrincipal);
    }, 0);

      return {
      totalContract,
      totalInvoiced,
      totalCollected,
      totalReceivable,
      totalRevenueCOA,
      totalCostCOA,
      bankBalance,
      bankAccountsSummary,
      totalBankBalance,
      total,
      totalPettyCash: total,
      vendorPayable,
      employeeReceivable,
      companyDebtRemaining
    };
  }, [projects, invoices, coa, journals, pcWallets, purchaseOrders, spks, employeeLoans, companyLoans]);
  // Menu Items filtered by active role permissions
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Client List', icon: Building },
    { id: 'projects', label: 'Proyek & RAB', icon: FolderKanban },
    { id: 'invoices', label: 'Invoice & Termin', icon: Receipt },
    { id: 'spk', label: 'SPK Vendor', icon: FileSignature },
    { id: 'po', label: 'Purchase Order', icon: ShoppingCart },
    { id: 'expenses', label: 'Pengeluaran', icon: Wallet },
    { id: 'petty_cash', label: 'Petty Cash', icon: Receipt },
    { id: 'inventory', label: 'Stok Gudang', icon: Package },
    { id: 'company_loans', label: 'Pinjaman Perusahaan', icon: HandCoins },
    { id: 'hr_loans', label: 'Kasbon Karyawan', icon: Users },
    { id: 'accounting', label: 'COA, Jurnal & Bank', icon: BookOpen },
    { id: 'reports', label: 'Laporan & SPT 1771', icon: BarChart3 },
    { id: 'rbac', label: 'Role & Hak Akses', icon: ShieldCheck },
  ].filter(item => can(item.id, 'view'));

  if (!authSession) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl shadow-xl p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <img
  src={companyLogo || '/logo.png'}
  alt="ARAE Logo"
  className="w-16 h-16 rounded-xl object-contain bg-white border border-stone-200 p-1 shadow-sm"
/>
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">CORE</h1>
            <p className="text-xs text-stone-500">{COMPANY_PROFILE.name}</p>
          </div>

          <form onSubmit={handleSupabaseLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Username / Email</label>
              <input
                required
                type="email"
                placeholder="Masukkan username atau email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Password</label>
              <input
                required
                type="password"
                placeholder="Masukkan password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm transition shadow-sm"
            >
              Masuk ke Dashboard
            </button>
          </form>

          <p className="text-center text-[11px] text-stone-400">
            Sistem Keuangan Terintegrasi • Hubungi Direksi jika lupa password
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`min-h-screen ${activeTheme.shellBg} theme-${uiTheme} flex flex-col md:flex-row font-sans antialiased transition-colors duration-200 selection:bg-stone-900 selection:text-white`}>
      {/* PRINT STYLES & THEME SURFACE OVERRIDES */}
      <style>{`

      /* Global Typography Readability Boost */
        body {
          font-feature-settings: "cv02", "cv03", "cv04", "cv11";
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
        .text-xs {
          font-size: 0.8125rem !important; /* 13px instead of 12px */
          line-height: 1.35 !important;
        }
        .text-\[11px\] {
          font-size: 0.75rem !important; /* 12px instead of 11px */
        }
        .text-stone-400, .text-slate-400 {
          color: #57534E !important;
        }
        .text-stone-500, .text-slate-500 {
          color: #44403C !important;
        }
        .font-medium {
          font-weight: 600 !important;
        }
        .theme-obsidian .text-stone-400,
        .theme-obsidian .text-slate-400,
        .theme-obsidian .text-stone-500,
        .theme-obsidian .text-slate-500 {
          color: #D4D4D8 !important;
        }
        /* Dark Studio Obsidian Surface Adaptation */
        .theme-obsidian .bg-white {
          background-color: #18181B !important;
          color: #F4F4F5 !important;
        }
        .theme-obsidian .bg-slate-50,
        .theme-obsidian .bg-slate-50\\/60,
        .theme-obsidian .bg-slate-50\\/70,
        .theme-obsidian .bg-slate-50\\/80,
        .theme-obsidian .bg-stone-50,
        .theme-obsidian .bg-stone-50\\/40,
        .theme-obsidian .bg-stone-50\\/60,
        .theme-obsidian .bg-stone-50\\/70,
        .theme-obsidian .bg-slate-100,
        .theme-obsidian .bg-stone-100 {
          background-color: #202024 !important;
        }
        .theme-obsidian .hover\\:bg-slate-50:hover,
        .theme-obsidian .hover\\:bg-slate-50\\/60:hover,
        .theme-obsidian .hover\\:bg-slate-50\\/80:hover,
        .theme-obsidian .hover\\:bg-stone-50:hover,
        .theme-obsidian .hover\\:bg-slate-100:hover {
          background-color: #27272A !important;
        }
        .theme-obsidian .border-slate-200,
        .theme-obsidian .border-slate-100,
        .theme-obsidian .border-stone-200,
        .theme-obsidian .border-stone-200\\/80,
        .theme-obsidian .border-stone-200\\/70,
        .theme-obsidian .border-stone-100 {
          border-color: #2E2E34 !important;
        }
        .theme-obsidian .text-slate-900,
        .theme-obsidian .text-stone-900,
        .theme-obsidian .text-slate-800,
        .theme-obsidian .text-stone-800 {
          color: #F4F4F5 !important;
        }
        .theme-obsidian .text-slate-700,
        .theme-obsidian .text-stone-700,
        .theme-obsidian .text-slate-600,
        .theme-obsidian .text-stone-600 {
          color: #D4D4D8 !important;
        }
        .theme-obsidian .text-slate-500,
        .theme-obsidian .text-stone-500,
        .theme-obsidian .text-slate-400,
        .theme-obsidian .text-stone-400 {
          color: #A1A1AA !important;
        }
        .theme-obsidian .text-emerald-700 {
          color: #34D399 !important;
        }
        .theme-obsidian .text-rose-600,
        .theme-obsidian .text-rose-700 {
          color: #FB7185 !important;
        }
        .theme-obsidian .text-blue-700 {
          color: #60A5FA !important;
        }
        .theme-obsidian input,
        .theme-obsidian select,
        .theme-obsidian textarea {
          background-color: #121215 !important;
          color: #F4F4F5 !important;
          border-color: #3F3F46 !important;
        }
        .theme-obsidian header select {
          background-color: transparent !important;
          color: #F4F4F5 !important;
        }
        .theme-obsidian option {
          background-color: #18181B !important;
          color: #F4F4F5 !important;
        }
        /* Keep Printable A4 Document Always Crisp White Paper */
        .theme-obsidian #a4-print-area,
        .theme-obsidian #a4-print-area .bg-white {
          background-color: #FFFFFF !important;
          color: #0F172A !important;
        }
        .theme-obsidian #a4-print-area .text-slate-900,
        .theme-obsidian #a4-print-area .text-slate-800,
        .theme-obsidian #a4-print-area .text-slate-700,
        .theme-obsidian #a4-print-area .text-slate-600 {
          color: #0F172A !important;
        }

        /* Architectural Blueprint Subtle Grid Canvas */
        .theme-blueprint main {
          background-image: radial-gradient(#CBD5E1 0.75px, transparent 0.75px);
          background-size: 20px 20px;
        }

        /* Nordic Sage & Sand Warm Card Tint */
        .theme-nordic .bg-white {
          background-color: #FAF8F4 !important;
        }

        @media print {
          body * {
            visibility: hidden;
          }
          #a4-print-area, #a4-print-area * {
            visibility: visible;
          }
          #a4-print-area {
            position: fixed;
            left: 0;
            top: 0;
            width: 210mm;
            min-height: 297mm;
            padding: 14mm;
            margin: 0;
            background: white !important;
            box-shadow: none !important;
            z-index: 99999;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-stone-900 text-white px-4 py-3 rounded-xl shadow-xl border border-stone-700 text-xs sm:text-sm animate-bounce">
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${toastMessage.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`} />
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {/* SIDEBAR NAVIGATION (DYNAMIC STUDIO THEME) */}
      <aside className={`hidden md:flex md:w-64 md:flex-col ${activeTheme.sidebarBg} border-r shrink-0 transition-colors duration-200`}>
        <div className="px-6 py-5 border-b border-current/10 flex items-center gap-3">
        <img
     src="/logo.png"
     alt="ARAE Logo"
     className="w-10 h-10 rounded-xl object-contain bg-white border border-stone-200 p-1 shrink-0"
   />
          <div>
            <h1 className={`font-semibold ${activeTheme.brandText} tracking-wide text-sm leading-tight`}>CORE</h1>
            <p className="text-[11px] opacity-60 tracking-tight">Interior Design & Build</p>
          </div>
        </div>

        <div className={`px-6 py-3.5 border-b ${activeTheme.sidebarSubBg}`}>
          <div className="text-[10px] uppercase tracking-widest opacity-50 font-semibold mb-0.5">Entitas Bisnis</div>
          <div className="text-xs font-medium truncate">{COMPANY_PROFILE.name}</div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] transition-all ${
                  isActive ? activeTheme.navActive : activeTheme.navIdle
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? activeTheme.navActiveIcon : 'opacity-60'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR WITH THEME SWITCHER & DYNAMIC ROLE SWITCHER */}
        <header className={`${activeTheme.headerBg} backdrop-blur-md border-b px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2.5 sticky top-0 z-30 transition-colors duration-200`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg border shrink-0 ${activeTheme.controlBg}`}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className={`text-sm sm:text-lg font-semibold tracking-tight truncate ${activeTheme.headerTitle}`}>
                {MODULES_LIST.find(m => m.id === activeTab)?.label || 'Dashboard'}
              </h2>
              <p className={`text-xs ${activeTheme.headerSub} hidden sm:block`}>
                ARAE CORE • Sistem Keuangan Terintegrasi 2026
              </p>
            </div>
          </div>

          {/* THEME SWITCHER, ROLE SIMULATION SWITCHER & DB STATUS */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* THEME SWITCHER SELECTOR */}
            <div className={`flex items-center gap-1.5 sm:gap-2 border rounded-lg px-2 sm:px-2.5 py-1.5 ${activeTheme.controlBg}`} title="Ganti Tema Tampilan UI">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${activeTheme.dot}`}></span>
              <Palette className="w-3.5 h-3.5 opacity-70 hidden sm:inline shrink-0" />
              <select
                value={uiTheme}
                onChange={(e) => handleThemeChange(e.target.value)}
                aria-label="Pilih Tema Tampilan"
                className="bg-transparent text-[11px] sm:text-xs font-medium focus:outline-none cursor-pointer max-w-[110px] sm:max-w-none truncate"
              >
                <option value="alabaster">Warm Alabaster</option>
                <option value="blueprint">Architectural Blueprint</option>
                <option value="obsidian">Dark Studio Obsidian</option>
                <option value="nordic">Nordic Sage & Sand</option>
              </select>
            </div>

          <div
              className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${activeTheme.controlBg}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>{supabaseConfig.isConnected ? 'Supabase Live' : 'Cloud SQL Ready'}</span>
            </div>

            {(() => {
              const currentEmail = (authSession?.user?.email || '').toLowerCase();
              const activeStaff = users.find((u) => (u.email || '').toLowerCase() === currentEmail);
              const displayName = activeStaff?.name || authSession?.user?.email || 'User';
              const activeRoleObj = roles.find((r) => r.id === currentRoleId);
              const isDirector = activeStaff
  ? (activeStaff.roleId === 'direksi' || activeStaff.role_id === 'direksi')
  : currentRoleId === 'direksi';

              return (
                <>
                  {/* Active User Name Badge */}
                  <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${activeTheme.controlBg}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span className="truncate max-w-[140px]">{displayName}</span>
                  </div>

                  {/* Role Badge (Fixed / Read-only for all roles) */}
<div className={`flex items-center gap-1.5 sm:gap-2 border rounded-lg px-2 sm:px-2.5 py-1.5 ${activeTheme.controlBg}`}>
  <ShieldCheck className="w-3.5 h-3.5 opacity-70 shrink-0" />
  <span className="text-xs opacity-60 hidden md:inline">Role:</span>
  <span className="text-[11px] sm:text-xs font-semibold truncate">
    {activeRoleObj?.name || currentRoleId}
  </span>
</div>
                </>
              );
            })()}
            <button
              onClick={handleSupabaseLogout}
              title={`Logout (${loggedInUser?.name})`}
              className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold shrink-0"
            >
              Logout
            </button>
          </div>
        </header>

        {/* MOBILE DRAWER MENU */}
        {mobileMenuOpen && (
          <div className={`md:hidden ${activeTheme.sidebarBg} p-4 space-y-1 border-b shadow-sm`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                    activeTab === item.id ? activeTheme.navActive : activeTheme.navIdle
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* DYNAMIC MODULE WORKSPACE */}
        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto space-y-7">
          {activeTab === 'dashboard' && (
<DashboardModule
  kpis={kpis}
  projects={projects}
  invoices={invoices}
  journals={journals}
  pcWallets={pcWallets}
  purchaseOrders={purchaseOrders}
  spks={spks}
  inventory={inventory}
  companyLoans={companyLoans}
  employeeLoans={employeeLoans}
  onNavigate={setActiveTab}
/>
          )}

          {activeTab === 'clients' && (
            <ClientsModule
              clients={clients}
              setClients={setClients}
              projects={projects}
              syncClientToSupabase={syncClientToSupabase}
              canCreate={can('clients', 'create')}
              canEdit={can('clients', 'edit')}
              canDelete={can('clients', 'delete')}
              showToast={showToast}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsModule
              projects={projects}
              setProjects={setProjects}
              spks={spks}
              purchaseOrders={purchaseOrders}
              journalEntries={journals}
              clients={clients}
              canCreate={can('projects', 'create')}
              canEdit={can('projects', 'edit')}
              canDelete={can('projects', 'delete')}
              showToast={showToast}
              users={users}
              supabaseRest={supabaseRest}
            />
          )}

         {activeTab === 'invoices' && (
          <InvoicesModule
            invoices={invoices}
            setInvoices={setInvoices}
            projects={projects}
            coa={coa}
            canCreate={can('invoices', 'create')}
            canApprove={can('invoices', 'approve')}
            recordJournalEntry={recordJournalEntry}
            onOpenPrint={setPrintPreviewData}
            showToast={showToast}
            supabaseRest={supabaseRest}
          />
        )}

         {activeTab === 'spk' && (
          <SpkVendorModule
            spks={spks}
            setSpks={setSpks}
            projects={projects}
            setProjects={setProjects}
            coa={coa}
              canCreate={can('spk', 'create')}
              canApprove={can('spk', 'approve')}
              recordJournalEntry={recordJournalEntry}
              onPrintSpk={(spk) => setPrintPreviewData({ type: 'spk', spk })}
              showToast={showToast}
              supabaseRest={supabaseRest}
            />
          )}

          {activeTab === 'petty_cash' && (
            <PettyCashModule
              wallets={pcWallets}
              setWallets={setPcWallets}
              transactions={pcTransactions}
              setTransactions={setPcTransactions}
              projects={projects}
              setProjects={setProjects}
              canCreate={can('petty_cash', 'create')}
              canApprove={can('petty_cash', 'approve')}
              recordJournalEntry={recordJournalEntry}
              showToast={showToast}
              supabaseRest={supabaseRest}
            />
          )}

       {activeTab === 'po' && (
          <PurchaseOrderModule
            purchaseOrders={purchaseOrders}
            setPurchaseOrders={setPurchaseOrders}
            projects={projects}
            setProjects={setProjects}
            inventory={inventory}
            setInventory={setInventory}
            coa={coa}
            canCreate={can('po', 'create')}
            canApprove={can('po', 'approve')}
            recordJournalEntry={recordJournalEntry}
            journals={journals}
            setJournals={setJournals}
            showToast={showToast}
            supabaseRest={supabaseRest}
          />
        )}
{activeTab === 'expenses' && (
          <ExpensesModule
            projects={projects}
            setProjects={setProjects}
            coa={coa}
            journals={journals}
            setJournals={setJournals}
            canCreate={can('po', 'create')}
            recordJournalEntry={recordJournalEntry}
            showToast={showToast}
            supabaseRest={supabaseRest}
          />
        )}
          {activeTab === 'inventory' && (
            <InventoryModule
            inventory={inventory}
            setInventory={setInventory}
            projects={projects}
            setProjects={setProjects}
            canCreate={can('inventory', 'create')}
            canEdit={can('inventory', 'edit')}
            recordJournalEntry={recordJournalEntry}
            showToast={showToast}
            supabaseRest={supabaseRest}
          />
          )}

           {activeTab === 'company_loans' && (
          <CompanyLoansModule
            loans={companyLoans}
            setLoans={setCompanyLoans}
            canCreate={can('company_loans', 'create')}
            canApprove={can('company_loans', 'approve')}
            recordJournalEntry={recordJournalEntry}
            showToast={showToast}
            supabaseRest={supabaseRest}
          />
        )}

         {activeTab === 'hr_loans' && (
        <EmployeeLoansModule
          loans={employeeLoans}
          setLoans={setEmployeeLoans}
          canCreate={can('hr_loans', 'create')}
          canApprove={can('hr_loans', 'approve')}
          recordJournalEntry={recordJournalEntry}
          showToast={showToast}
          supabaseRest={supabaseRest}
        />
      )}

          {activeTab === 'accounting' && (
            <AccountingModule
              coa={coa}
              setCoa={setCoa}
              journals={journals}
              setJournals={setJournals}
              recordJournalEntry={recordJournalEntry}
              bankStatements={bankStatements}
              setBankStatements={setBankStatements}
              canCreate={true}
              canApprove={true}
              showToast={showToast}
              supabaseRest={supabaseRest}
            />
          )}

         {activeTab === 'reports' && (
  <FinancialReportsModule
    coa={coa}
    journals={journals}
    projects={projects}
    invoices={invoices}
  />
)}

          {activeTab === 'rbac' && (
            <RBACModule
              roles={roles}
              setRoles={setRoles}
              users={users}
              setUsers={setUsers}
              currentRoleId={currentRoleId}
              canEdit={can('rbac', 'edit')}
              showToast={showToast}
              supabaseConfig={supabaseConfig}
              supabaseRest={supabaseRest}
            />
          )}
        </main>
      </div>

      {/* A4 INVOICE & KWITANSI PRINT PREVIEW MODAL */}
      {printPreviewData && printPreviewData.type !== 'spk' && (
        <A4PrintModal
          type={printPreviewData.type}
          invoice={printPreviewData.invoice}
          project={projects.find(p => p.id === printPreviewData.invoice.projectId)}
          client={clients.find(c => c.id === projects.find(p => p.id === printPreviewData.invoice.projectId)?.clientId)}
          allProjectInvoices={invoices.filter(i => i.projectId === printPreviewData.invoice.projectId)}
          onSwitchType={(newType) => setPrintPreviewData(prev => ({ ...prev, type: newType }))}
          onClose={() => setPrintPreviewData(null)}
        />
      )}

      {/* A4 SPK VENDOR PRINT PREVIEW MODAL */}
      {printPreviewData && printPreviewData.type === 'spk' && (
        <SpkA4PrintModal
          spk={printPreviewData.spk}
          project={projects.find(p => p.id === printPreviewData.spk.projectId)}
          onClose={() => setPrintPreviewData(null)}
        />
      )}

      {/* SUPABASE & VERCEL DEPLOYMENT CONFIGURATION MODAL */}
      {showCloudModal && (
        <CloudDeploymentModal
          config={supabaseConfig}
          setConfig={setSupabaseConfig}
          stateSnapshot={{
            clients, projects, invoices, spks, companyLoans, pcWallets, pcTransactions, purchaseOrders, inventory, employeeLoans, coa, journals
          }}
          onClose={() => setShowCloudModal(false)}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// ============================================================================
// 1. DASHBOARD MODULE (DILENGKAPI KPI TOTAL REVENUE & ARUS PENDAPATAN)
// ============================================================================

function DashboardModule({ kpis, projects, invoices, journals = [], pcWallets, purchaseOrders = [], spks = [], inventory, companyLoans, employeeLoans, onNavigate }) {
  const [periodMode, setPeriodMode] = useState('year'); // 'month' | 'year'
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const MONTHS = [
    { value: 1, label: 'Januari' }, { value: 2, label: 'Februari' }, { value: 3, label: 'Maret' },
    { value: 4, label: 'April' }, { value: 5, label: 'Mei' }, { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' }, { value: 8, label: 'Agustus' }, { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' }, { value: 11, label: 'November' }, { value: 12, label: 'Desember' },
  ];

  const isInPeriod = (dateStr) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (d.getFullYear() !== Number(selectedYear)) return false;
    if (periodMode === 'month') return d.getMonth() + 1 === Number(selectedMonth);
    return true;
  };

  // Filtered Revenue, Cost (HPP + Beban), and Cash-In based on selected Month/Year
  const periodStats = useMemo(() => {
    let revenue = 0;
    let cost = 0;

    journals.filter(j => isInPeriod(j.date)).forEach(j => {
      (j.lines || []).forEach(line => {
        if (line.accountCode?.startsWith('4-')) {
          revenue += (Number(line.credit) || 0) - (Number(line.debit) || 0);
        } else if (line.accountCode?.startsWith('5-') || line.accountCode?.startsWith('6-')) {
          cost += (Number(line.debit) || 0) - (Number(line.credit) || 0);
        }
      });
    });

    const cashIn = invoices
      .filter(i => i.paidAmount > 0 && isInPeriod(i.paidDate || i.issueDate))
      .reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);

    return { revenue, cost, cashIn, netMargin: revenue - cost };
  }, [journals, invoices, periodMode, selectedYear, selectedMonth]);

  const lowStockItems = inventory.filter(item => item.stock <= item.minStock);
  const unpaidInvoices = invoices.filter(i => i.status !== 'Paid');
  const netOperatingMargin = periodStats.netMargin;
  // 1. Nilai Kontrak / Omset Deal (seluruh proyek aktif)
  const totalContract = (projects || []).reduce(
    (sum, p) => sum + (Number(p.contractValue ?? p.contract_value) || 0),
    0
  );

  // 2. Total Invoice yang sudah diterbitkan (Accrual / Ditagih)
  const totalInvoiced = (invoices || []).reduce(
    (sum, inv) => sum + (Number(inv.amount) || 0),
    0
  );

  // 3. Total kas masuk / tertagih dari invoice yang sudah dibayar (Cash-In)
  const totalCollected = (invoices || [])
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);

  // Total pendapatan dari jurnal COA 4-xxxx (diambil dari kpis agar tidak perlu prop coa)
  const totalCoaRevenue = Number(kpis?.totalRevenueCOA) || 0;

  // Pendapatan diakui: utamakan jurnal COA 4-xxxx, lalu total invoice diterbitkan
  const recognizedRevenue = totalCoaRevenue > 0 ? totalCoaRevenue : totalInvoiced;

  // Persentase aman dari NaN%
  const collectedPct = totalContract > 0
    ? Math.round((totalCollected / totalContract) * 100)
    : 0;

  const invoicedPct = totalContract > 0
    ? Math.min(100, Math.round((recognizedRevenue / totalContract) * 100))
    : 0;

  const revenueCollectionRate = collectedPct;

  const getLiveSpkPaid = (projectId) =>
  (spks || [])
    .filter((s) => (s.projectId || s.project_id) === projectId)
    .reduce(
      (sum, s) =>
        sum +
        (s.terms || [])
          .filter((t) => t.status === 'Paid')
          .reduce((ts, t) => ts + (Number(t.amount) || 0), 0),
      0
    );

const getLivePoPaid = (projectId) =>
  (purchaseOrders || [])
    .filter((p) => (p.projectId || p.project_id) === projectId)
    .reduce(
      (sum, p) =>
        sum +
        (p.installments || [])
          .filter((i) => i.status === 'Paid')
          .reduce((is, i) => is + (Number(i.amount) || 0), 0),
      0
    );
  
  return (
    <div className="space-y-6">
      {/* TOP KPI CARDS (CLEAN MINIMALIST ARCHITECTURAL STYLE) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Revenue Card - Combined View (Deal, Revenue/Invoiced, Cash-In) */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs text-slate-200">
              <span>Total Revenue &amp; Kontrak</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>

            <div>
              <div className="text-[11px] text-slate-300 mb-0.5">Omset Deal (Kontrak Proyek)</div>
              <div className="text-lg sm:text-xl font-bold font-mono text-white tracking-tight">
                {formatIDR(totalContract)}
              </div>
            </div>

            {/* Visual Progress Bar: Kontrak (bg) -> Ditagih (sky) -> Cash-In (amber) */}
            <div className="space-y-1.5">
              <div className="w-full h-2.5 bg-slate-700/80 rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-sky-400 rounded-full transition-all duration-500 absolute left-0 top-0"
                  style={{ width: `${invoicedPct}%` }}
                  title={`Revenue / Ditagih: ${invoicedPct}%`}
                />
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-500 absolute left-0 top-0"
                  style={{ width: `${Math.min(100, collectedPct)}%` }}
                  title={`Kas Masuk: ${collectedPct}%`}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-200">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
                  Ditagih {invoicedPct}%
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                  Cash-In {collectedPct}%
                </span>
              </div>
            </div>

            <div className="border-t border-slate-700/80 pt-2.5 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-200">Revenue (COA / Ditagih):</span>
                <span className="text-sky-300 font-semibold font-mono whitespace-nowrap">
                  {formatIDR(recognizedRevenue)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-200">Kas Masuk (Cash-In):</span>
                <span className="text-amber-300 font-semibold font-mono whitespace-nowrap">
                  {formatIDR(totalCollected)} ({collectedPct}%)
                </span>
              </div>
            </div>
          </div>
        <div className="bg-white p-5 rounded-xl border border-stone-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-stone-400 text-xs font-medium mb-2.5">
                <span>Total Saldo Kas & Bank</span>
                <Landmark className="w-4 h-4 text-stone-400" />
              </div>
              <div className="text-lg sm:text-xl font-semibold text-stone-900 font-mono tracking-tight">
                {formatIDR(kpis.totalBankBalance ?? kpis.bankBalance)}
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-stone-100 space-y-1">
              {(kpis.bankAccountsSummary || []).map(acc => (
                <div key={acc.code} className="flex items-center justify-between text-[11px]">
                  <span className="text-stone-600 truncate pr-2" title={acc.name}>
                    {acc.name}
                  </span>
                  <span className="font-mono font-semibold text-stone-800 whitespace-nowrap">
                    {formatIDR(acc.balance)}
                  </span>
                </div>
              ))}
              <div className="pt-1 text-[11px] text-emerald-700 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Terkonsolidasi Jurnal</span>
              </div>
            </div>
          </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200/80">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium mb-2.5">
            <span>Piutang Termin Klien</span>
            <Receipt className="w-4 h-4 text-stone-400" />
          </div>
          <div className="text-lg sm:text-xl font-semibold text-stone-900 font-mono tracking-tight">{formatIDR(kpis.totalReceivable)}</div>
          <div className="mt-2.5 pt-2 border-t border-stone-100 text-[11px] text-stone-500">
            Kontrak: {formatIDR(kpis.totalContract)}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200/80">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium mb-2.5">
            <span>Hutang Vendor &amp; SPK</span>
            <ShoppingCart className="w-4 h-4 text-stone-400" />
          </div>
          <div className="text-lg sm:text-xl font-semibold text-stone-900 font-mono tracking-tight">{formatIDR(kpis.vendorPayable)}</div>
          <div className="mt-2.5 pt-2 border-t border-stone-100 text-[11px] text-stone-500">
            Pinjaman Usaha: <span className="font-medium text-stone-700">{formatIDR(kpis.companyDebtRemaining)}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200/80">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium mb-2.5">
            <span>Petty Cash &amp; Kasbon</span>
            <Wallet className="w-4 h-4 text-stone-400" />
          </div>
          <div className="text-lg sm:text-xl font-semibold text-stone-900 font-mono tracking-tight">{formatIDR(kpis.totalPettyCash)}</div>
          <div className="mt-2.5 pt-2 border-t border-stone-100 text-[11px] text-stone-500">
            Kasbon Staf: <span className="font-medium text-stone-700">{formatIDR(kpis.employeeReceivable)}</span>
          </div>
        </div>
      </div>
      
{/* FILTER RINGKASAN PER BULAN / PER TAHUN */}
      <div className="bg-white rounded-xl border border-stone-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
          <SlidersHorizontal className="w-4 h-4 text-stone-500" />
          <span>Filter Periode Ringkasan:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-stone-200 overflow-hidden text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPeriodMode('month')}
              className={`px-3 py-1.5 transition ${periodMode === 'month' ? 'bg-stone-900 text-white' : 'bg-stone-50 text-stone-600 hover:bg-stone-100'}`}
            >
              Per Bulan
            </button>
            <button
              type="button"
              onClick={() => setPeriodMode('year')}
              className={`px-3 py-1.5 transition ${periodMode === 'year' ? 'bg-stone-900 text-white' : 'bg-stone-50 text-stone-600 hover:bg-stone-100'}`}
            >
              Per Tahun
            </button>
          </div>
          {periodMode === 'month' && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 text-xs font-semibold text-stone-800"
            >
              {MONTHS.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          )}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 text-xs font-semibold text-stone-800"
          >
            {[2025, 2026, 2027, 2028].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* REVENUE VS COST & PROJECT CONTRIBUTION BAR */}
      <div className="bg-white rounded-xl border border-stone-200/80 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-semibold text-stone-900 text-sm sm:text-base">Ringkasan Revenue vs Total Biaya & Laba Operasional</h3>
            <p className="text-xs text-stone-400">Perbandingan pendapatan buku besar terhadap HPP proyek dan beban operasional kantor</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="px-3.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-800 font-medium">
              Laba Operasional Berjalan: <span className="font-mono font-semibold text-emerald-700">{formatIDR(netOperatingMargin)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/70">
            <div className="text-stone-500 mb-1">Total Pendapatan Diakui (COA 4-xxxx)</div>
            <div className="text-base font-semibold font-mono text-stone-900">{formatIDR(periodStats.revenue)}</div>
            <div className="w-full bg-stone-200 h-1.5 rounded-full mt-2.5">
              <div className="bg-stone-900 h-1.5 rounded-full" style={{ width: '100%' }} />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/70">
            <div className="text-stone-500 mb-1">Total HPP & Beban Operasional (COA 5 & 6)</div>
            <div className="text-base font-semibold font-mono text-stone-800">{formatIDR(periodStats.cost)}</div>
            <div className="w-full bg-stone-200 h-1.5 rounded-full mt-2.5">
              <div
                className="bg-stone-500 h-1.5 rounded-full"
                style={{ width: `${periodStats.revenue > 0 ? Math.min(100, Math.round((periodStats.cost / periodStats.revenue) * 100)) : 0}%` }}
              />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/70">
            <div className="text-stone-500 mb-1">Realisasi Kas Masuk dari Klien (Cash-In)</div>
            <div className="text-base font-semibold font-mono text-emerald-700">{formatIDR(periodStats.cashIn)}</div>
            <div className="w-full bg-stone-200 h-1.5 rounded-full mt-2.5">
              <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${revenueCollectionRate}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* PROJECT RAB VS REALISASI SUMMARY & INVOICE ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-stone-900">Monitoring RAB vs Realisasi Biaya Proyek</h3>
              <p className="text-xs text-stone-400">Serapan anggaran aktual per proyek interior aktif</p>
            </div>
            <button onClick={() => onNavigate('projects')} className="text-xs font-medium text-stone-700 hover:text-stone-950 underline underline-offset-4">
              Lihat Detail RAB
            </button>
          </div>

          <div className="space-y-4">
            
         {projects.map(proj => {
              const rabList = proj.rabCategories || proj.rab_categories || [];
              const totalRab = rabList.reduce((s, c) => s + (Number(c.rab) || 0), 0);
              const staticActual = rabList.reduce((s, c) => s + (Number(c.actual) || 0), 0);
              const liveExpensePaid = (journals || [])
                .filter(j => {
                  const src = String(j.source || '');
                  const desc = String(j.description || '');
                  return src === 'Pengeluaran Module' && desc.includes(`[${proj.id}]`);
                })
                .reduce((s, j) => {
                  const lines = Array.isArray(j.lines) ? j.lines : [];
                  return s + lines.reduce((ls, l) => ls + (Number(l.debit) || 0), 0);
                }, 0);
              const liveRealisasi = getLiveSpkPaid(proj.id) + getLivePoPaid(proj.id) + liveExpensePaid;
              const totalActual = Math.max(staticActual, liveRealisasi);
              const pct = totalRab > 0 ? Math.round((totalActual / totalRab) * 100) : 0;
              const contractVal = Number(proj.contractValue ?? proj.contract_value) || 0;
              const estMargin = contractVal - totalActual;
              const marginPct = contractVal > 0 ? Math.round((estMargin / contractVal) * 100) : 0;
          
              return (
                <div key={proj.id} className="p-4 rounded-xl border border-stone-200/70 bg-stone-50/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono text-stone-400 mr-2">{proj.id}</span>
                      <span className="font-medium text-stone-900 text-sm">{proj.name}</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${
                      proj.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-stone-100 text-stone-700'
                    }`}>
                      Progres {proj.progress}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-stone-400 block">Total RAB</span>
                      <span className="font-medium text-stone-800">{formatIDR(totalRab)}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Realisasi Biaya</span>
                      <span className="font-medium text-stone-900">{formatIDR(totalActual)} ({pct}%)</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Gross Margin</span>
                      <span className="font-medium text-emerald-700">{formatIDR(estMargin)} ({marginPct}%)</span>
                    </div>
                  </div>

                  <div className="w-full bg-stone-200/80 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${pct > 95 ? 'bg-rose-500' : 'bg-stone-800'}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: TAGIHAN TERMIN & STOK KRITIS */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-stone-200/80 p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-semibold text-stone-900 text-sm">Tagihan Termin Belum Lunas</h3>
              <button onClick={() => onNavigate('invoices')} className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4">
                Tracker
              </button>
            </div>
            <div className="space-y-2.5">
              {unpaidInvoices.map(inv => (
                <div key={inv.id} className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 text-xs space-y-1">
                  <div className="flex justify-between font-medium text-stone-900">
                    <span>{inv.id}</span>
                    <span className="font-mono font-semibold text-stone-900">{formatIDR(inv.amount - inv.paidAmount)}</span>
                  </div>
                  <div className="text-stone-500 truncate">{inv.terminName}</div>
                  <div className="text-[11px] text-stone-400">Jatuh tempo: {formatDate(inv.dueDate)}</div>
                </div>
              ))}
              {unpaidInvoices.length === 0 && (
                <p className="text-xs text-stone-400">Seluruh tagihan termin telah lunas.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-stone-200/80 p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-semibold text-stone-900 text-sm">Peringatan Stok Gudang</h3>
              <button onClick={() => onNavigate('inventory')} className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4">
                Cek Gudang
              </button>
            </div>
            <div className="space-y-2.5">
              {lowStockItems.map(item => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 border border-stone-200/80 text-xs">
                  <div>
                    <div className="font-medium text-stone-900">{item.name}</div>
                    <div className="text-stone-400">Min: {item.minStock} {item.unit}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                    Sisa {item.stock}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 1B. CLIENT LIST MODULE (MANAJEMEN DATABASE KLIEN & RIWAYAT KONTRAK)
// ============================================================================

function ClientsModule({ clients, setClients, projects, syncClientToSupabase, canCreate, canEdit, canDelete, showToast }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [form, setForm] = useState({
    name: '', picName: '', category: 'Residential', phone: '', email: '', npwp: '', address: '', notes: ''
  });

  const openCreateModal = () => {
    setEditingClient(null);
    setForm({ name: '', picName: '', category: 'Residential', phone: '', email: '', npwp: '', address: '', notes: '' });
    setShowModal(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
    setForm({ ...client });
    setShowModal(true);
  };

  const handleSaveClient = (e) => {
    e.preventDefault();
    if (editingClient) {
      const updated = { ...form, id: editingClient.id };
      setClients(prev => prev.map(c => c.id === editingClient.id ? updated : c));
      if (syncClientToSupabase) syncClientToSupabase(updated, false);
      showToast(`Data klien "${form.name}" berhasil diperbarui.`);
    } else {
      const created = {
        ...form,
        id: `CLN-00${clients.length + 1}`
      };
      setClients(prev => [created, ...prev]);
      if (syncClientToSupabase) syncClientToSupabase(created, false);
      showToast(`Klien baru "${created.name}" berhasil ditambahkan ke Client List.`);
    }
    setShowModal(false);
  };

  const handleDeleteClient = (id) => {
    setClients(prev => prev.filter(c => c.id !== id));
    if (syncClientToSupabase) syncClientToSupabase({ id }, true);
    setDeleteConfirmId(null);
    showToast('Data klien berhasil dihapus.');
  };

  const filteredClients = clients.filter(c => {
    const matchSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.picName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = filterCategory === 'ALL' || c.category === filterCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Client List & Database Pelanggan</h3>
          <p className="text-xs text-slate-500">Kelola data klien, PIC, NPWP penagihan, dan histori proyek interior masing-masing klien</p>
        </div>
        {canCreate && (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Klien Baru</span>
          </button>
        )}
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama klien, perusahaan, PIC, atau alamat..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {['ALL', 'Residential', 'Office', 'Commercial'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'Semua Kategori' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* CLIENT LIST TABLE (1 LINE PER CLIENT) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 whitespace-nowrap">ID</th>
                <th className="px-4 py-3 whitespace-nowrap">Nama Klien / Perusahaan</th>
                <th className="px-4 py-3 whitespace-nowrap">Kategori</th>
                <th className="px-4 py-3 whitespace-nowrap">PIC</th>
                <th className="px-4 py-3 whitespace-nowrap">Telepon</th>
                <th className="px-4 py-3 whitespace-nowrap">Lokasi</th>
                <th className="px-4 py-3 whitespace-nowrap text-center">Proyek</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">Total Nilai</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-4 py-8 text-center text-xs text-slate-400">
                    Tidak ada data klien ditemukan.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                const clientProjects = (projects || []).filter(p => {
                  const pid = p.clientId || p.client_id;
                  const pName = (p.client || p.client_name || p.clientName || '').trim().toLowerCase();
                  const cName = (client.name || '').trim().toLowerCase();
                  return (pid && pid === client.id) || (pName && cName && pName === cName);
                });
                const totalValue = clientProjects.reduce(
                  (sum, p) => sum + (Number(p.contractValue ?? p.contract_value) || 0),
                  0
                );
                const badgeColor =
                    client.category === 'Office'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : client.category === 'Commercial'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

                  return (
                    <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">
                        {client.id}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                        {client.name}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeColor}`}>
                          {client.category || 'Residential'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {client.pic || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {client.phone || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 max-w-[200px] truncate" title={client.address}>
                        {client.address || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 text-center whitespace-nowrap">
                        {clientProjects.length}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-900 text-right whitespace-nowrap">
                        {formatIDR(totalValue)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {canEdit && (
                            <button
                              onClick={() => openEditModal(client)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium"
                            >
                              Edit
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDeleteClient(client.id)}
                              className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT CLIENT */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                {editingClient ? 'Edit Data Klien' : 'Tambah Klien Baru'}
              </h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSaveClient} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Klien / Perusahaan</label>
                <input required type="text" placeholder="PT Sejahtera Abadi / Ibu Ratna" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Nama PIC</label>
                  <input required type="text" placeholder="Bpk. Anton Wijaya" value={form.picName} onChange={e => setForm({ ...form, picName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Kategori Klien</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Residential">Residential (Rumah/Apartemen)</option>
                    <option value="Office">Office (Kantor/Korporat)</option>
                    <option value="Commercial">Commercial (Cafe/Retail/Hotel)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">No. Telepon / WhatsApp</label>
                  <input required type="text" placeholder="0812-xxxx-xxxx" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" placeholder="client@domain.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">NPWP (Untuk Invoice & Faktur Pajak)</label>
                <input type="text" placeholder="00.000.000.0-000.000" value={form.npwp} onChange={e => setForm({ ...form, npwp: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Alamat Lengkap Klien / Lokasi Penagihan</label>
                <textarea required rows="2" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Data Klien</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. PROYEK & RAB VS REALISASI BIAYA MODULE (DILENGKAPI EDIT & HAPUS PROJECT)
// ============================================================================

function ProjectsModule({ projects, setProjects, clients, users = [], spks = [], purchaseOrders = [], journalEntries = [], canCreate, canEdit, canDelete, showToast, supabaseRest }) {
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id);
  const [showNewModal, setShowNewModal] = useState(false);
  const [expandedCatIdx, setExpandedCatIdx] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirmProjectId, setDeleteConfirmProjectId] = useState(null);
  const formatDot = (val) => {
  const raw = String(val ?? '').replace(/\D/g, '');
  return raw ? Number(raw).toLocaleString('id-ID') : '';
};
const parseDot = (val) => String(val ?? '').replace(/\D/g, '');
  const [rabInputMode, setRabInputMode] = useState('detail'); // 'global' | 'detail'
const [newProj, setNewProj] = useState({
    name: '', clientId: clients[0]?.id || '', client: clients[0]?.name || '', clientAddress: clients[0]?.address || '', contractValue: '',
    siteAdmin: users[0]?.name || '',
    revenueCoa: '4-1001',
    rabGlobal: '',
    rabMaterial: '', rabFinishing: '', rabTukang: '', rabMep: '', rabOps: ''
  });

  const selectedProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  const getProjectTransactions = (project) => {
    if (!project) return [];
    const items = [];

    // Paid SPK Vendor termins for this project
    (spks || [])
      .filter(s => s.projectId === project.id || s.project_id === project.id)
      .forEach(s => {
        (s.terms || []).forEach(t => {
          if (t.status === 'Paid') {
            items.push({
              date: t.paidDate || '-',
              ref: `${s.id} (${t.id})`,
              desc: `${t.label} — ${s.vendorName || s.vendor_name || 'Vendor'}`,
              source: 'SPK Vendor',
              categoryHint: 'Jasa Tukang & Sipil',
              amount: Number(t.amount) || 0,
            });
          }
        });
      });

    // Paid Direct-to-Project PO installments for this project
    (purchaseOrders || [])
      .filter(po => {
        const target = po.targetType || po.target_type;
        const pid = po.projectId || po.project_id;
        return target === 'Project' && pid === project.id;
      })
      .forEach(po => {
        (po.installments || []).forEach(t => {
          if (t.status === 'Paid') {
            items.push({
              date: t.paidDate || po.poDate || po.po_date || '-',
              ref: `${po.id}`,
              desc: `${t.label} — ${po.vendor || 'Supplier'}`,
              source: 'Purchase Order',
              categoryHint: 'Material Utama',
              amount: Number(t.amount) || 0,
            });
          }
        });
      });
    
    // Any other journal entries mentioning this project's ID (optional PO/Petty Cash)
    (journalEntries || [])
      .filter(j => {
        const text = `${j.ref || ''} ${j.description || ''}`;
        return text.includes(project.id) && !(j.source || '').includes('SPK') && !(j.source || '').includes('Invoice');
      })
      .forEach(j => {
        const debitTotal = (j.lines || []).reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
        if (debitTotal > 0) {
          items.push({
            date: j.date || '-',
            ref: j.ref || '-',
            desc: j.description || '-',
            source: j.source || 'Jurnal',
            categoryHint: 'Material Utama',
            amount: debitTotal,
          });
        }
      });

    return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  };
  
  const handleSelectClientForNew = (cId) => {
    const found = clients.find(c => c.id === cId);
    if (found) {
      setNewProj(prev => ({ ...prev, clientId: found.id, client: found.name, clientAddress: found.address }));
    } else {
      setNewProj(prev => ({ ...prev, clientId: '' }));
    }
  };

  
  const toDbProject = (p) => ({
    id: p.id,
    client_id: p.clientId || null,
    name: p.name,
    client_name: p.client || '',
    client_address: p.clientAddress || '',
    contract_value: Number(p.contractValue) || 0,
    start_date: p.startDate || new Date().toISOString().split('T')[0],
    end_date: p.endDate || '2027-03-30',
    progress: Number(p.progress) || 0,
    status: p.status || 'In Progress',
    site_admin: p.siteAdmin || '',
    revenue_coa: p.revenueCoa || p.revenue_coa || '4-1001',
    rab_categories: p.rabCategories || [],
  });

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const rabCategories = rabInputMode === 'global'
      ? [{ category: 'RAB Global (Lump Sum)', rab: Number(newProj.rabGlobal) || 0, actual: 0 }]
      : [
          { category: 'Material Utama (Multiplek & Rangka)', rab: Number(newProj.rabMaterial) || 0, actual: 0 },
          { category: 'Finishing (HPL, Duco & Marmer)', rab: Number(newProj.rabFinishing) || 0, actual: 0 },
          { category: 'Jasa Tukang & Instalasi Sipil', rab: Number(newProj.rabTukang) || 0, actual: 0 },
          { category: 'Mekanikal, Elektrikal & Lighting (MEP)', rab: Number(newProj.rabMep) || 0, actual: 0 },
          { category: 'Operasional & Langsir Lapangan', rab: Number(newProj.rabOps) || 0, actual: 0 },
        ];

      const created = {
        id: `PRJ-2026-${String(projects.length + 1).padStart(3, '0')}`,
        clientId: newProj.clientId || null,
        name: newProj.name,
        client: newProj.client,
        clientAddress: newProj.clientAddress || 'Jakarta & Sekitarnya',
        contractValue: Number(newProj.contractValue) || 0,
        startDate: newProj.startDate || new Date().toISOString().split('T')[0],
        endDate: newProj.endDate || '2027-03-30',
        progress: 5,
        status: 'In Progress',
        siteAdmin: newProj.siteAdmin || '',
        revenueCoa: newProj.revenueCoa || '4-1001',
        rabCategories,
      };

    setProjects(prev => [created, ...prev]);
    setSelectedProjectId(created.id);
    setShowNewModal(false);

    if (typeof supabaseRest === 'function') {
      await supabaseRest('projects', 'POST', toDbProject(created));
    }
    showToast(`Proyek baru "${created.name}" beserta struktur RAB berhasil ditambahkan.`);
  };

  const handleSaveEditedProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    setProjects(prev => prev.map(p => p.id === editingProject.id ? editingProject : p));
    if (typeof supabaseRest === 'function') {
      await supabaseRest('projects', 'PATCH', toDbProject(editingProject), `?id=eq.${encodeURIComponent(editingProject.id)}`);
    }
    setEditingProject(null);
    showToast(`Perubahan proyek "${editingProject.name}" dan anggaran RAB berhasil disimpan.`);
  };

  const handleDeleteProject = async (projId) => {
    const target = projects.find(p => p.id === projId);
    const remaining = projects.filter(p => p.id !== projId);
    setProjects(remaining);
    setDeleteConfirmProjectId(null);
    if (selectedProjectId === projId) {
      setSelectedProjectId(remaining[0]?.id || null);
    }
    if (typeof supabaseRest === 'function') {
      await supabaseRest('projects', 'DELETE', null, `?id=eq.${encodeURIComponent(projId)}`);
    }
    showToast(`Proyek "${target?.name}" telah dihapus dari daftar.`);
  };

  const handleUpdateProgress = async (delta) => {
    if (!canEdit || !selectedProject) return;
    const nextProg = Math.max(0, Math.min(100, selectedProject.progress + delta));
    const nextStatus = nextProg === 100 ? 'Completed' : 'In Progress';
    setProjects(prev => prev.map(p => p.id !== selectedProject.id ? p : { ...p, progress: nextProg, status: nextStatus }));
    if (typeof supabaseRest === 'function') {
      await supabaseRest('projects', 'PATCH', { progress: nextProg, status: nextStatus }, `?id=eq.${encodeURIComponent(selectedProject.id)}`);
    }
    showToast('Progres fisik lapangan diperbarui.');
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Daftar Proyek & Kontrol Anggaran (RAB vs Realisasi)</h3>
          <p className="text-xs text-slate-500">Kelola proyek, edit item RAB, dan pantau serapan biaya aktual dari PO, SPK, Gudang, dan Petty Cash</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Proyek & RAB</span>
          </button>
        )}
      </div>

      {/* PROJECT SELECTOR CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {projects.map(p => {
          const isSelected = p.id === selectedProject?.id;
          return (
            <div
              key={p.id}
              onClick={() => setSelectedProjectId(p.id)}
              className={`cursor-pointer text-left p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-amber-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className={`font-mono ${isSelected ? 'text-amber-400' : 'text-slate-500'}`}>{p.id}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    p.status === 'Completed'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : isSelected ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {p.progress}% Selesai
                  </span>
                </div>
                <div className="font-bold text-sm line-clamp-1 mb-1">{p.name}</div>
                <div className={`text-xs mb-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>{p.client}</div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/20">
                <div className={`text-sm font-bold ${isSelected ? 'text-amber-400' : 'text-slate-900'}`}>
                  {formatIDR(p.contractValue)}
                </div>
                <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                  {canEdit && (
                    <button
                      onClick={() => setEditingProject(JSON.parse(JSON.stringify(p)))}
                      className={`p-1.5 rounded-lg text-xs transition ${
                        isSelected ? 'bg-slate-800 hover:bg-slate-700 text-amber-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Edit Proyek & RAB"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => setDeleteConfirmProjectId(p.id)}
                      className={`p-1.5 rounded-lg text-xs transition ${
                        isSelected ? 'bg-rose-950/70 hover:bg-rose-900 text-rose-400' : 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                      }`}
                      title="Hapus Proyek"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* KONFIRMASI HAPUS PROYEK */}
      {deleteConfirmProjectId && (
        <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-rose-900 text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>
              Apakah Anda yakin ingin menghapus proyek <strong>{projects.find(p => p.id === deleteConfirmProjectId)?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDeleteConfirmProjectId(null)}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              onClick={() => handleDeleteProject(deleteConfirmProjectId)}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Ya, Hapus Permanen
            </button>
          </div>
        </div>
      )}

      {/* SELECTED PROJECT RAB VS ACTUAL BREAKDOWN */}
      {selectedProject && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/60">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white text-xs font-mono">{selectedProject.id}</span>
                <h4 className="font-bold text-slate-900 text-base">{selectedProject.name}</h4>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Klien: <strong>{selectedProject.client}</strong> • Admin Lapangan: <strong>{selectedProject.siteAdmin}</strong> • Periode: {formatDate(selectedProject.startDate)} s/d {formatDate(selectedProject.endDate)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canEdit && (
                <>
                  <button
                    onClick={() => setEditingProject(JSON.parse(JSON.stringify(selectedProject)))}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Edit Proyek & RAB</span>
                  </button>
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    <span className="text-xs text-slate-500">Progres:</span>
                    <button onClick={() => handleUpdateProgress(-5)} className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold">-5%</button>
                    <span className="text-sm font-bold text-slate-900 w-10 text-center">{selectedProject.progress}%</span>
                    <button onClick={() => handleUpdateProgress(5)} className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold">+5%</button>
                  </div>
                </>
              )}
              {canDelete && (
                <button
                  onClick={() => setDeleteConfirmProjectId(selectedProject.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Kategori Pekerjaan / Biaya</th>
                  <th className="px-5 py-3.5 text-right">Anggaran RAB</th>
                  <th className="px-5 py-3.5 text-right">Realisasi Aktual</th>
                  <th className="px-5 py-3.5 text-right">Selisih (Sisa / Over)</th>
                  <th className="px-5 py-3.5 text-center">Serapan</th>
                  <th className="px-5 py-3.5 text-center">Status Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(selectedProject?.rabCategories || selectedProject?.rab_categories || []).map((cat, idx) => {
                      const rabList = selectedProject?.rabCategories || selectedProject?.rab_categories || [];
                      const allTx = getProjectTransactions(selectedProject);
                      const catTx = rabList.length <= 1
                        ? allTx
                        : allTx.filter(tx => (cat.category || '').toLowerCase().includes((tx.categoryHint || '').toLowerCase().split(' ')[0]));
                      const txActual = catTx.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
                      const catActual = catTx.length > 0 ? txActual : (Number(cat.actual) || 0);
                      const diff = (Number(cat.rab) || 0) - catActual;
                      const pct = cat.rab > 0 ? ((catActual / cat.rab) * 100).toFixed(1) : 0;
                      const isOver = diff < 0;
                      const isExpanded = expandedCatIdx === idx;
                        return (
                          <React.Fragment key={idx}>
                            <tr
                              onClick={() => setExpandedCatIdx(isExpanded ? null : idx)}
                              className="cursor-pointer hover:bg-amber-50/60 transition-colors"
                            >
                              <td className="px-5 py-3.5 font-medium text-slate-900">
                                <span className="inline-block w-4 text-slate-400 mr-1">{isExpanded ? '▾' : '▸'}</span>
                                {cat.category}
                                {catTx.length > 0 && (
                                  <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                                    {catTx.length} transaksi
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-3.5 text-right font-mono text-slate-700">{formatIDR(cat.rab)}</td>
                              <td className="px-5 py-3.5 text-right font-mono font-semibold text-slate-900">{formatIDR(catActual)}</td>
                              <td className={`px-5 py-3.5 text-right font-mono font-semibold ${isOver ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {isOver ? `-${formatIDR(Math.abs(diff))}` : formatIDR(diff)}
                              </td>
                              <td className="px-5 py-3.5 text-center text-xs font-semibold">{pct}%</td>
                              <td className="px-5 py-3.5 text-center">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                  isOver ? 'bg-rose-100 text-rose-700' : pct > 85 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                }`}>
                                  {isOver ? 'Over Budget' : pct > 85 ? 'Mendekati Limit' : 'Aman'}
                                </span>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-slate-50/80">
                                <td colSpan={6} className="px-6 py-3">
                                  {catTx.length === 0 ? (
                                    <p className="text-xs text-slate-500 italic">Belum ada rincian transaksi realisasi untuk kategori ini.</p>
                                  ) : (
                                    <div className="space-y-1.5">
                                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                        Rincian Realisasi — {cat.category}
                                      </div>
                                      {catTx.map((tx, tIdx) => (
                                        <div
                                          key={tIdx}
                                          className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2"
                                        >
                                          <div className="flex items-center gap-2">
                                            <span className="font-mono text-[11px] text-slate-500">{tx.date}</span>
                                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">{tx.source}</span>
                                            <span className="font-medium text-slate-800">{tx.desc}</span>
                                            <span className="text-[11px] text-slate-400 font-mono">({tx.ref})</span>
                                          </div>
                                          <span className="font-mono font-bold text-slate-900">{formatIDR(tx.amount)}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
              </tbody>
              <tfoot className="bg-slate-900 text-white font-semibold">
                {(() => {
                 const rabList = selectedProject?.rabCategories || selectedProject?.rab_categories || [];
                      const allTx = getProjectTransactions(selectedProject);
                      const sumRab = rabList.reduce((s, c) => s + (Number(c.rab) || 0), 0);
                      const sumAct = allTx.length > 0
                        ? allTx.reduce((s, tx) => s + (Number(tx.amount) || 0), 0)
                        : rabList.reduce((s, c) => s + (Number(c.actual) || 0), 0);
                      const sumDiff = sumRab - sumAct;
                  return (
                    <tr>
                      <td className="px-5 py-3.5">TOTAL RAB VS REALISASI PROYEK</td>
                      <td className="px-5 py-3.5 text-right font-mono">{formatIDR(sumRab)}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-amber-400">{formatIDR(sumAct)}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-emerald-400">{formatIDR(sumDiff)}</td>
                      <td className="px-5 py-3.5 text-center">{sumRab > 0 ? ((sumAct / sumRab) * 100).toFixed(1) : 0}%</td>
                      <td className="px-5 py-3.5 text-center text-xs">
                        Est. Laba: {formatIDR(selectedProject.contractValue - sumAct)}
                      </td>
                    </tr>
                  );
                })()}
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH PROYEK & RAB (TERINTEGRASI DENGAN CLIENT LIST) */}
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Buat Proyek Interior & RAB Baru</h3>
              <button onClick={() => setShowNewModal(false)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Proyek Interior</label>
                <input required type="text" placeholder="Contoh: Renovasi Interior Villa Puncak" value={newProj.name} onChange={e => setNewProj({ ...newProj, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Pilih dari Client List</label>
                  <select value={newProj.clientId} onChange={e => handleSelectClientForNew(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.category})</option>
                    ))}
                    <option value="">-- Input Manual --</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Nilai Kontrak (Rp)</label>
       <input
  required
  type="text"
  inputMode="numeric"
  placeholder="650.000.000"
  value={formatDot(newProj.contractValue)}
  onChange={e => setNewProj({ ...newProj, contractValue: parseDot(e.target.value) })}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
                </div>
              </div>
        <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Dealing / Mulai Proyek</label>
              <input
                type="date"
                required
                value={newProj.startDate || ''}
                onChange={e => setNewProj({ ...newProj, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Admin Lapangan</label>
              <select
                value={newProj.siteAdmin}
                onChange={e => setNewProj({ ...newProj, siteAdmin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              >
                    <option value="">-- Pilih Admin Lapangan --</option>
                    {users.map(u => (
                      <option key={u.id || u.email} value={u.name}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Kategori Proyek (COA Pendapatan)</label>
                  <select
                    value={newProj.revenueCoa || '4-1001'}
                    onChange={e => setNewProj({ ...newProj, revenueCoa: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  >
                    <option value="4-1001">4-1001 — Jasa Desain Interior</option>
                    <option value="4-1002">4-1002 — Proyek Build / Konstruksi</option>
                    <option value="4-1003">4-1003 — Penjualan Furniture & Custom</option>
                  </select>
                </div>
    
              {!newProj.clientId && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Nama Klien Manual</label>
                  <input required type="text" placeholder="Ibu Ratna Dewi" value={newProj.client} onChange={e => setNewProj({ ...newProj, client: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              )}
              <div className="flex items-center justify-between mb-2">
    <div className="font-semibold text-slate-800">Rincian Anggaran RAB (Rp)</div>
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setRabInputMode('global')}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${rabInputMode === 'global' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'}`}
      >
        Global
      </button>
      <button
        type="button"
        onClick={() => setRabInputMode('detail')}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${rabInputMode === 'detail' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'}`}
      >
        Detail
      </button>
    </div>
  </div>
  {rabInputMode === 'global' ? (
    <div>
      <label className="block text-xs text-slate-600 mb-1">Total RAB Global (Lump Sum)</label>
   <input
  required
  type="text"
  inputMode="numeric"
  placeholder="700.000.000"
  value={formatDot(newProj.rabGlobal)}
  onChange={e => setNewProj({ ...newProj, rabGlobal: parseDot(e.target.value) })}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
    </div>
  ) : (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className="block text-xs text-slate-600 mb-1">Material Utama</label>
  <input
  type="text"
  inputMode="numeric"
  placeholder="180.000.000"
  value={formatDot(newProj.rabMaterial)}
  onChange={e => setNewProj({ ...newProj, rabMaterial: parseDot(e.target.value) })}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
      </div>
      <div>
        <label className="block text-xs text-slate-600 mb-1">Finishing (HPL/Duco)</label>
   <input
  type="text"
  inputMode="numeric"
  placeholder="110.000.000"
  value={formatDot(newProj.rabFinishing)}
  onChange={e => setNewProj({ ...newProj, rabFinishing: parseDot(e.target.value) })}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
      </div>
      <div>
        <label className="block text-xs text-slate-600 mb-1">Jasa Tukang & Sipil</label>
<input
  type="text"
  inputMode="numeric"
  placeholder="120.000.000"
  value={formatDot(newProj.rabTukang)}
  onChange={e => setNewProj({ ...newProj, rabTukang: parseDot(e.target.value) })}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
      </div>
      <div>
        <label className="block text-xs text-slate-600 mb-1">MEP & Lighting</label>
 <input
  type="text"
  inputMode="numeric"
  placeholder="55.000.000"
  value={formatDot(newProj.rabMep)}
  onChange={e => setNewProj({ ...newProj, rabMep: parseDot(e.target.value) })}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
      </div>
    </div>
  )}
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowNewModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Proyek & RAB</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT PROYEK & ITEM RAB */}
      {editingProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Edit Proyek & Rincian Anggaran RAB ({editingProject.id})</h3>
              <button onClick={() => setEditingProject(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEditedProject} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Proyek</label>
                <input required type="text" value={editingProject.name} onChange={e => setEditingProject({ ...editingProject, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Klien</label>
                  <input required type="text" value={editingProject.client} onChange={e => setEditingProject({ ...editingProject, client: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
  <label className="block font-medium text-slate-700 mb-1">Nilai Kontrak (Rp)</label>
  <input
    required
    type="text"
    inputMode="numeric"
    placeholder="650.000.000"
    value={formatDot(editingProject.contractValue ?? editingProject.contract_value)}
    onChange={e =>
      setEditingProject({
        ...editingProject,
        contractValue: Number(parseDot(e.target.value)) || 0,
      })
    }
    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
  />
</div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tanggal Mulai</label>
                  <input type="date" value={editingProject.startDate} onChange={e => setEditingProject({ ...editingProject, startDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Target Selesai</label>
                  <input type="date" value={editingProject.endDate} onChange={e => setEditingProject({ ...editingProject, endDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status Proyek</label>
                  <select
                    value={editingProject.status}
                    onChange={e => setEditingProject({ ...editingProject, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kategori Proyek (COA Pendapatan)</label>
                <select
                  value={editingProject.revenueCoa || editingProject.revenue_coa || '4-1001'}
                  onChange={e => setEditingProject({ ...editingProject, revenueCoa: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                >
                  <option value="4-1001">4-1001 — Jasa Desain Interior</option>
                  <option value="4-1002">4-1002 — Proyek Build / Konstruksi</option>
                  <option value="4-1003">4-1003 — Penjualan Furniture & Custom</option>
                </select>
              </div>
                
              

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Edit Item Kategori RAB</span>
                  <button
                    type="button"
                    onClick={() => setEditingProject({
                      ...editingProject,
                      rabCategories: [(editingProject.rabCategories || editingProject.rab_categories || []), { category: 'Kategori Pekerjaan Baru', rab: 0, actual: 0 }]
                    })}
                    className="text-xs font-semibold text-amber-700 hover:underline"
                  >
                    + Tambah Baris RAB
                  </button>
                </div>
               {(editingProject.rabCategories || editingProject.rab_categories || []).map((cat, idx) => (
  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
    <input
      type="text"
      value={cat.category}
      onChange={e => {
        const updated = [...editingProject.rabCategories];
        updated[idx].category = e.target.value;
        setEditingProject({ ...editingProject, rabCategories: updated });
      }}
      className="col-span-7 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
    />
    <input
      type="text"
      inputMode="numeric"
      placeholder="0"
      value={formatDot(cat.rab)}
      onChange={e => {
        const updated = [...editingProject.rabCategories];
        updated[idx].rab = Number(parseDot(e.target.value)) || 0;
        setEditingProject({ ...editingProject, rabCategories: updated });
      }}
      className="col-span-4 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
    />
    <button
      type="button"
      onClick={() => {
                        const updated = editingProject.rabCategories.filter((_, i) => i !== idx);
                        setEditingProject({ ...editingProject, rabCategories: updated });
                      }}
                      className="col-span-1 text-rose-600 hover:text-rose-800 flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setEditingProject(null)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Perubahan</button>
              </div>
            </form>
          </div>
      </div>
      )}
    </div>
  );
}

// Reusable bank/cash account selector synced with Chart of Accounts (1-10xx)
function BankSelect({ coa, value, onChange, label = 'Rekening Bank / Kas' }) {
  const bankAccounts = useMemo(
    () => (coa || []).filter(c => c.code && c.code.startsWith('1-10')),
    [coa]
  );

  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-slate-600">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
      >
        {bankAccounts.map(acc => (
          <option key={acc.code} value={acc.code}>
            {acc.code} — {acc.name}
          </option>
        ))}
      </select>
    </div>
  );
}

// Helper to resolve selected bank account metadata from COA
const resolveBankAccount = (coa, bankCode = '1-1002') => {
  return (
    (coa || []).find(c => c.code === bankCode) || {
      code: '1-1002',
      name: 'Bank BCA ACS',
    }
  );
};
// ============================================================================
// 3. INVOICE TRACKER & GENERATOR CETAK A4 (INVOICE TERMIN + KWITANSI)
// ============================================================================

function InvoicesModule({ invoices, setInvoices, projects, coa, canCreate, canApprove, recordJournalEntry, onOpenPrint, showToast, supabaseRest }) {
  const [filterProject, setFilterProject] = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [payModalInvoice, setPayModalInvoice] = useState(null);
  const [invPaidDate, setInvPaidDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBankCode, setSelectedBankCode] = useState('1-1002');
  const [pphDeduction, setPphDeduction] = useState('');
  const [pphMode, setPphMode] = useState('percent'); // 'percent' | 'amount'
  const [ppnEnabled, setPpnEnabled] = useState(false);
  const [editingInvId, setEditingInvId] = useState(null);
  const [valueMode, setValueMode] = useState('percent'); // 'percent' | 'manual'
  const [newInv, setNewInv] = useState({
    id: '',
    projectId: projects[0]?.id || '',
    terminName: 'Termin 1 - DP (30%)',
    terminPercentage: 30,
    manualAmount: '',
    dueDate: '2026-12-30',
    notes: 'Tagihan termin berdasarkan progres pekerjaan lapangan.'
  });

  const toDbInvoice = (inv) => ({
    id: inv.id,
    project_id: inv.projectId,
    termin_name: inv.terminName,
    termin_percentage: Number(inv.terminPercentage) || 0,
    issue_date: inv.issueDate,
    due_date: inv.dueDate,
    amount: Number(inv.amount) || 0,
    paid_amount: Number(inv.paidAmount) || 0,
    paid_date: inv.paidDate || null,
    payment_method: inv.paymentMethod || '-',
    status: inv.status || 'Unpaid',
    notes: inv.notes || '',
  });

  const openCreateModal = () => {
    setEditingInvId(null);
    setValueMode('percent');
    setNewInv({
      id: `INV/ARK/2026/12/0${35 + invoices.length}`,
      projectId: projects[0]?.id || '',
      terminName: 'Termin 1 - DP (30%)',
      terminPercentage: 30,
      manualAmount: '',
      dueDate: '2026-12-30',
      notes: 'Tagihan termin berdasarkan progres pekerjaan lapangan.'
    });
    setShowCreateModal(true);
  };

 const openEditModal = (inv) => {
    setEditingInvId(inv.id);
    setValueMode('manual');
    setNewInv({
      id: inv.id,
      projectId: inv.projectId || inv.project_id || '',
      terminName: inv.terminName || inv.termin_name || '',
      terminPercentage: inv.terminPercentage ?? inv.termin_percentage ?? 0,
      manualAmount: inv.amount || '',
      dueDate: inv.dueDate || inv.due_date || '2026-12-30',
      notes: inv.notes || ''
    });
    setShowCreateModal(true);
  };

   // Project-level Invoice Tracker Summary
  const projectTrackerSummary = useMemo(() => {
    return projects.map(proj => {
      const projInvoices = invoices.filter(i => (i.projectId || i.project_id) === proj.id);
      const totalBilled = projInvoices.reduce((s, i) => s + Number(i.amount || 0), 0);
      const totalPaid = projInvoices.reduce((s, i) => s + Number(i.paidAmount ?? i.paid_amount ?? 0), 0);
      const unbilledContract = Math.max(0, proj.contractValue - totalBilled);
      const outstandingAR = totalBilled - totalPaid;
      return {
        ...proj,
        invoiceCount: projInvoices.length,
        totalBilled,
        totalPaid,
        unbilledContract,
        outstandingAR
      };
    });
  }, [projects, invoices]);

  const filteredInvoices = filterProject === 'ALL'
    ? invoices
    : invoices.filter(i => (i.projectId || i.project_id) === filterProject);

  const handleSaveInvoice = async (e) => {
    e.preventDefault();
    const proj = projects.find(p => p.id === newInv.projectId);
    if (!proj) return;

    const calculatedAmount = valueMode === 'manual'
      ? Number(newInv.manualAmount) || 0
      : Math.round((proj.contractValue * Number(newInv.terminPercentage)) / 100);

    const calculatedPct = valueMode === 'manual' && proj.contractValue > 0
      ? Math.round((calculatedAmount / proj.contractValue) * 10000) / 100
      : Number(newInv.terminPercentage) || 0;

    if (editingInvId) {
      const updated = invoices.find(i => i.id === editingInvId);
      if (!updated) return;
      const nextInv = {
        ...updated,
        projectId: proj.id,
        terminName: newInv.terminName,
        terminPercentage: calculatedPct,
        dueDate: newInv.dueDate,
        amount: calculatedAmount,
        notes: newInv.notes,
      };
      setInvoices(prev => prev.map(i => i.id === editingInvId ? nextInv : i));
      if (typeof supabaseRest === 'function') {
        await supabaseRest('invoices', 'PATCH', toDbInvoice(nextInv), `?id=eq.${encodeURIComponent(editingInvId)}`);
      }
      setShowCreateModal(false);
      setEditingInvId(null);
      showToast(`Invoice ${editingInvId} berhasil diperbarui.`);
      return;
    }

    const created = {
      id: (newInv.id || '').trim() || `INV/ARK/2026/12/0${35 + invoices.length}`,
      projectId: proj.id,
      terminName: newInv.terminName,
      terminPercentage: calculatedPct,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: newInv.dueDate,
      amount: calculatedAmount,
      paidAmount: 0,
      paidDate: null,
      paymentMethod: '-',
      status: 'Unpaid',
      notes: newInv.notes
    };

   setInvoices(prev => [created, ...prev]);
      if (typeof supabaseRest === 'function') {
        await supabaseRest('invoices', 'POST', toDbInvoice(created));
      }

      recordJournalEntry({
        date: created.issueDate || created.dueDate || new Date().toISOString().slice(0, 10),
        ref: created.id,
        description: `Penerbitan Tagihan ${created.id} (${created.terminName || ''})`,
        source: 'Invoice Module',
        lines: [
          { accountCode: '1-1101', accountName: 'Piutang Usaha Proyek (Termin)', debit: created.amount, credit: 0 },
          { accountCode: '4-1001', accountName: 'Pendapatan Proyek Interior', debit: 0, credit: created.amount }
        ]
      });

      setShowCreateModal(false);
      showToast(`Invoice termin ${created.id} berhasil diterbitkan & dijurnal.`);
    };

  const handleMarkPaid = async (inv, bankCode = selectedBankCode, pphAmountRaw = '', mode = 'percent', withPpn = false, customPaidDate = '') => {
    if (!canApprove) return;
    const remaining = inv.amount - inv.paidAmount;
    if (remaining <= 0) return;
    const rawVal = Math.max(0, Number(pphAmountRaw) || 0);
    const computedPph = mode === 'percent' ? Math.round((remaining * rawVal) / 100) : rawVal;
    const pphAmount = Math.min(remaining, computedPph);
    const ppnAmount = withPpn ? Math.round(remaining * 0.11) : 0;
    const netReceived = remaining + ppnAmount - pphAmount;
    const today = customPaidDate || new Date().toISOString().split('T')[0];
    const selectedBank = resolveBankAccount(coa, bankCode);
    const taxTags = [
      ppnAmount > 0 ? 'PPN 11%' : null,
      pphAmount > 0 ? 'Pot. PPh' : null,
    ].filter(Boolean).join(', ');
    const paymentLabel = taxTags ? `${selectedBank.name} (${taxTags})` : selectedBank.name;

    setInvoices(prev => prev.map(item => {
      if (item.id !== inv.id) return item;
      return {
        ...item,
        paidAmount: item.amount,
        paidDate: today,
        paymentMethod: paymentLabel,
        status: 'Paid'
      };
    }));

    if (typeof supabaseRest === 'function') {
      await supabaseRest('invoices', 'PATCH', {
        paid_amount: inv.amount,
        paid_date: today,
        payment_method: paymentLabel,
        status: 'Paid',
      }, `?id=eq.${encodeURIComponent(inv.id)}`);
    }

    const journalLines = [];
    if (netReceived > 0) {
      journalLines.push({
        accountCode: selectedBank.code,
        accountName: selectedBank.name,
        debit: netReceived,
        credit: 0,
      });
    }
    if (pphAmount > 0) {
      journalLines.push({
        accountCode: '1-1302',
        accountName: 'PPh Pasal 23 / 4(2) Dibayar Dimuka',
        debit: pphAmount,
        credit: 0,
      });
    }
    journalLines.push({
      accountCode: '1-1101',
      accountName: 'Piutang Usaha Proyek (Termin)',
      debit: 0,
      credit: remaining,
    });
    if (ppnAmount > 0) {
      journalLines.push({
        accountCode: '2-1101',
        accountName: 'PPN Keluaran',
        debit: 0,
        credit: ppnAmount,
      });
    }

    recordJournalEntry({
      date: today,
      ref: inv.id,
      description: `Pelunasan Tagihan ${inv.id} (${inv.terminName || inv.termin_name || ''}) — ${selectedBank.name}${ppnAmount > 0 ? ` (+PPN 11% ${formatIDR(ppnAmount)})` : ''}${pphAmount > 0 ? ` (Pot. PPh ${formatIDR(pphAmount)})` : ''}`,
      source: 'Invoice Module',
      lines: journalLines,
    });

    setPayModalInvoice(null);
    setPphDeduction('');
    setPphMode('percent');
    setPpnEnabled(false);
    showToast(`Tagihan ${inv.id} lunas via ${selectedBank.name}${ppnAmount > 0 ? ` (+PPN 11% ${formatIDR(ppnAmount)})` : ''}${pphAmount > 0 ? ` (Pot. PPh ${formatIDR(pphAmount)})` : ''}.`);
  };

  return (
    <div className="space-y-6">
      {/* INVOICE TRACKER RINGKASAN PER PROYEK */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Invoice Tracker — Ringkasan Penagihan per Proyek</h3>
            <p className="text-xs text-slate-500">Pantau status penagihan termin, jumlah terbayar, dan sisa kontrak setiap proyek</p>
          </div>
          {canCreate && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Invoice Termin Baru</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Proyek & Klien</th>
                <th className="px-4 py-3 text-right">Nilai Kontrak</th>
                <th className="px-4 py-3 text-right">Sudah Ditagih</th>
                <th className="px-4 py-3 text-right">Sudah Dibayar</th>
                <th className="px-4 py-3 text-right">Piutang Jatuh Tempo</th>
                <th className="px-4 py-3 text-right">Sisa Kontrak Blm Ditagih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projectTrackerSummary.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.client} • {item.invoiceCount} Invoice</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">{formatIDR(item.contractValue)}</td>
                  <td className="px-4 py-3 text-right font-mono text-blue-700">{formatIDR(item.totalBilled)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700">{formatIDR(item.totalPaid)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-rose-600">{formatIDR(item.outstandingAR)}</td>
                  <td className="px-4 py-3 text-right font-mono text-slate-500">{formatIDR(item.unbilledContract)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* DAFTAR INVOICE TERMIN & TOMBOL CETAK A4 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
          <h4 className="font-bold text-slate-900 text-sm">Daftar Invoice Termin & Cetak Dokumen A4</h4>
          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium"
          >
            <option value="ALL">Semua Proyek</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.id} - {p.client}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">No. Invoice</th>
                <th className="px-4 py-3">Proyek & Termin</th>
                <th className="px-4 py-3">Jatuh Tempo</th>
                <th className="px-4 py-3 text-right">Nilai Tagihan</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Aksi & Cetak A4</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map(inv => {
                const projId = inv.projectId || inv.project_id;
                const terminName = inv.terminName || inv.termin_name || '-';
                const dueDate = inv.dueDate || inv.due_date || '-';
                const proj = projects.find(p => p.id === projId);
                return (
                  <tr key={inv.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{inv.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 text-xs">{proj ? proj.name : projId || '-'}</div>
                      <div className="text-[11px] text-slate-500">{terminName}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{dueDate}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 text-xs">
                      {formatIDR(inv.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        inv.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : inv.status === 'Partial'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inv.status === 'Paid' ? 'Lunas' : inv.status === 'Partial' ? 'Dibayar Sebagian' : 'Belum Dibayar'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onOpenPrint('invoice', inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                          title="Cetak Invoice A4 dengan Ringkasan Kontrak & History Payment"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Invoice A4</span>
                        </button>
                        <button
                          onClick={() => onOpenPrint('kwitansi', inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold"
                          title="Cetak Kwitansi Standar A4"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Kwitansi A4</span>
                        </button>
                        <button
    onClick={() => openEditModal(inv)}
    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
    title="Edit Invoice"
  >
    <Edit3 className="w-3.5 h-3.5" />
    <span>Edit</span>
  </button>
                        {inv.status !== 'Paid' && canApprove && (
                          <button
onClick={() => {
  setSelectedBankCode('1-1002');
  setPphDeduction('');
  setPphMode('percent');
  setPayModalInvoice(inv);
}}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Lunasi</span>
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
      </div>

    {/* Modal Pilih Rekening Bank & Opsional Potongan PPh */}
     {/* Modal Pilih Rekening Bank & Opsi Potongan PPh */}
      {payModalInvoice && (() => {
        const remaining = (payModalInvoice.amount || 0) - (payModalInvoice.paidAmount || 0);
        const rawVal = Math.max(0, Number(pphDeduction) || 0);
        const pphVal = Math.min(
          remaining,
          pphMode === 'percent' ? Math.round((remaining * rawVal) / 100) : rawVal
        );
        const ppnVal = ppnEnabled ? Math.round(remaining * 0.11) : 0;
        const netReceived = remaining + ppnVal - pphVal;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Pelunasan Invoice</h3>
              <p className="text-xs text-slate-600">
                {payModalInvoice.id} — Sisa tagihan:{' '}
                <strong className="font-mono">{formatIDR(remaining)}</strong>
              </p>
             <BankSelect
                coa={coa}
                value={selectedBankCode}
                onChange={setSelectedBankCode}
                label="Pilih Rekening Bank Tujuan"
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Bayar</label>
                <input
                  type="date"
                  required
                  value={invPaidDate}
                  onChange={e => setInvPaidDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                />
              </div>

              {/* Tambahan Checkbox PPN 11% */}
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={ppnEnabled}
                    onChange={(e) => setPpnEnabled(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="text-xs font-semibold text-slate-800">Tambah PPN 11%</div>
                    <div className="text-[11px] text-slate-500">Masuk ke 2-1101 - PPN Keluaran</div>
                  </div>
                </div>
                {ppnEnabled && (
                  <span className="text-xs font-mono font-semibold text-emerald-700">
                    +{formatIDR(ppnVal)}
                  </span>
                )}
              </label>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-600">
                    Potongan PPh 23 / 4(2) (Opsional)
                  </label>
                  <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setPphMode('percent')}
                      className={`px-2 py-0.5 ${pphMode === 'percent' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() => setPphMode('amount')}
                      className={`px-2 py-0.5 ${pphMode === 'amount' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}
                    >
                      Rp
                    </button>
                    
                  </div>
                </div>
                <input
                  type="number"
                  min="0"
                  step={pphMode === 'percent' ? '0.1' : '1'}
                  placeholder={pphMode === 'percent' ? 'Contoh: 2 (untuk 2%)' : '0'}
                  value={pphDeduction}
                  onChange={e => setPphDeduction(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {(pphVal > 0 || ppnVal > 0) && (
                  <p className="text-[11px] text-emerald-700 font-medium pt-0.5">
                    {ppnVal > 0 && <>PPN 11%: <strong className="font-mono">+{formatIDR(ppnVal)}</strong> · </>}
                    {pphVal > 0 && <>Potongan PPh: <strong className="font-mono">-{formatIDR(pphVal)}</strong> · </>}
                    Dana bersih diterima di bank: <strong className="font-mono">{formatIDR(netReceived)}</strong>
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    setPayModalInvoice(null);
                    setPphDeduction('');
                    setPphMode('percent');
                    setPpnEnabled(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleMarkPaid(payModalInvoice, selectedBankCode, pphDeduction, pphMode, ppnEnabled, invPaidDate)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Konfirmasi Lunas
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      
      {/* MODAL BUAT INVOICE TERMIN */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">{editingInvId ? 'Edit Invoice Termin' : 'Terbitkan Invoice Termin Proyek'}</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveInvoice} className="space-y-4 text-sm">
              <div>
    <label className="block font-medium text-slate-700 mb-1">No. Invoice (Format Bebas)</label>
    <input
      required
      type="text"
      disabled={!!editingInvId}
      value={newInv.id}
      onChange={e => setNewInv({ ...newInv, id: e.target.value })}
      placeholder="INV/ARK/2026/12/001"
      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono disabled:bg-slate-100"
    />
  </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Pilih Proyek</label>
                <select
                  value={newInv.projectId}
                  onChange={e => setNewInv({ ...newInv, projectId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.id} - {p.name} ({formatIDR(p.contractValue)})</option>
                  ))}
                </select>
              </div>
              {(() => {
              const selProj = projects.find(p => p.id === newInv.projectId);
              const projInvoices = (invoices || []).filter(i => i.projectId === newInv.projectId && i.id !== editingInvId);
              const totalPaid = projInvoices.reduce((s, i) => s + (Number(i.paidAmount) || 0), 0);
              const totalBilled = projInvoices.reduce((s, i) => s + (Number(i.amount) || 0), 0);
              const remaining = Math.max(0, (Number(selProj?.contractValue) || 0) - totalBilled);
              return (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-700">
                    <span>Riwayat Tagihan & Pembayaran ({projInvoices.length})</span>
                    <span className="font-mono text-emerald-700">Sisa Kontrak: {formatIDR(remaining)}</span>
                  </div>
                  {projInvoices.length === 0 ? (
                    <p className="text-slate-400 italic">Belum ada invoice sebelumnya untuk proyek ini.</p>
                  ) : (
                    <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                      {projInvoices.map(inv => {
                        const isPaid = (Number(inv.paidAmount) || 0) >= (Number(inv.amount) || 0);
                        return (
                          <div key={inv.id} className="flex justify-between items-center py-1 border-b border-slate-200/70 last:border-0">
                            <div className="min-w-0">
                              <span className="font-mono text-slate-500 mr-1.5">{inv.id}</span>
                              <span className="text-slate-700">{inv.terminName}</span>
                              <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium ${isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                {isPaid ? 'Lunas' : 'Belum Lunas'}
                              </span>
                            </div>
                            <span className="font-mono font-medium text-slate-900 shrink-0">{formatIDR(inv.amount)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-slate-200 text-[11px] text-slate-500">
                    <span>Total Tertagih: <strong className="font-mono text-slate-700">{formatIDR(totalBilled)}</strong></span>
                    <span>Sudah Dibayar: <strong className="font-mono text-emerald-700">{formatIDR(totalPaid)}</strong></span>
                  </div>
                </div>
              );
            })()}
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-slate-700 mb-1">Keterangan Termin Pembayaran</label>
                  <input required type="text" value={newInv.terminName} onChange={e => setNewInv({ ...newInv, terminName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
               <div className="flex items-center gap-2 mb-1.5">
    <button
      type="button"
      onClick={() => setValueMode('percent')}
      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${valueMode === 'percent' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'}`}
    >
      Persentase (%)
    </button>
    <button
      type="button"
      onClick={() => setValueMode('manual')}
      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${valueMode === 'manual' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'}`}
    >
      Nominal Manual (Rp)
    </button>
  </div>
  {valueMode === 'percent' ? (
    <input
      required
      type="number"
      min="1"
      max="100"
      value={newInv.terminPercentage}
      onChange={e => setNewInv({ ...newInv, terminPercentage: e.target.value })}
      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
    />
  ) : (
    <input
      required
      type="number"
      min="1"
      placeholder="Contoh: 50000000"
      value={newInv.manualAmount}
      onChange={e => setNewInv({ ...newInv, manualAmount: e.target.value })}
      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
    />
  )}
                </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex justify-between items-center">
                <span className="text-xs text-amber-900 font-medium">Estimasi Nominal Tagihan Termin:</span>
                <span className="font-bold text-amber-950 font-mono">
                  {formatIDR(valueMode === 'manual' ? (Number(newInv.manualAmount) || 0) : ((projects.find(p => p.id === newInv.projectId)?.contractValue || 0) * Number(newInv.terminPercentage) / 100))}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tanggal Invoice</label>
                  <input
                    required
                    type="date"
                    value={newInv.issueDate || new Date().toISOString().slice(0, 10)}
                    onChange={e => setNewInv({ ...newInv, issueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Jatuh Tempo Pembayaran</label>
                  <input
                    required
                    type="date"
                    value={newInv.dueDate}
                    onChange={e => setNewInv({ ...newInv, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Catatan Pekerjaan Termin</label>
                <textarea rows="2" value={newInv.notes} onChange={e => setNewInv({ ...newInv, notes: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Terbitkan & Jurnal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
// ============================================================================
// A4 PRINTABLE INVOICE (WITH CONTRACT SUMMARY & PAYMENT HISTORY) & KWITANSI
// ============================================================================

function A4PrintModal({ type, invoice, project, client, allProjectInvoices, onSwitchType, onClose }) {
  const totalContract = project?.contractValue || 0;
  const previousPaidInvoices = allProjectInvoices.filter(i => i.paidAmount > 0 && i.id !== invoice.id);
  const totalPaidToDate = allProjectInvoices.reduce((s, i) => s + i.paidAmount, 0);
  const currentDue = invoice.amount - invoice.paidAmount;
  const remainingContractAfterThis = Math.max(0, totalContract - totalPaidToDate - currentDue);

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex flex-col items-center justify-start overflow-y-auto p-4">
      {/* TOOLBAR (HIDDEN WHEN PRINTING) */}
      <div className="no-print max-w-[210mm] w-full bg-slate-900 text-white px-4 py-3 rounded-2xl mb-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSwitchType('invoice')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              type === 'invoice' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Format Invoice Termin A4
          </button>
          <button
            onClick={() => onSwitchType('kwitansi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              type === 'kwitansi' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Format Kwitansi Resmi A4
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF (A4)</span>
          </button>
          <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* A4 PAPER SHEET */}
      <div
        id="a4-print-area"
        className="bg-white text-slate-900 w-full max-w-[210mm] min-h-[297mm] p-8 sm:p-12 shadow-2xl border border-slate-200 text-xs leading-relaxed"
      >
        {/* KOP SURAT PERUSAHAAN */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-xl shrink-0">
              AR
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900">{COMPANY_PROFILE.name}</h1>
              <p className="text-[11px] font-medium text-amber-700">{COMPANY_PROFILE.tagline}</p>
              <p className="text-[11px] text-slate-600 mt-1">{COMPANY_PROFILE.address}</p>
              <p className="text-[11px] text-slate-600">Telp: {COMPANY_PROFILE.phone} | Email: {COMPANY_PROFILE.email}</p>
              <p className="text-[11px] text-slate-600">NPWP: {COMPANY_PROFILE.npwp}</p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xl font-black tracking-wider uppercase text-slate-900">
              {type === 'invoice' ? 'INVOICE' : 'KWITANSI'}
            </div>
            <div className="font-mono font-bold text-xs text-slate-700 mt-1">{invoice.id}</div>
            <div className="text-[11px] text-slate-500 mt-1">Tanggal: {formatDate(invoice.issueDate)}</div>
            {type === 'invoice' && (
              <div className="text-[11px] font-semibold text-rose-700">Jatuh Tempo: {formatDate(invoice.dueDate)}</div>
            )}
          </div>
        </div>

        {type === 'invoice' ? (
          /* ===================== TEMPLATE INVOICE TERMIN A4 ===================== */
          <div className="space-y-6">
            {/* INFO KLIEN & PROYEK */}
            <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Ditagihkan Kepada (Klien):</div>
                <div className="font-bold text-sm text-slate-900">{project?.client}</div>
                <div className="text-slate-600 mt-0.5">{client?.address || project?.clientAddress}</div>
                {client?.npwp && <div className="text-slate-600 mt-0.5 font-mono text-[10px]">NPWP: {client.npwp}</div>}
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Referensi Proyek Interior:</div>
                <div className="font-bold text-slate-900">{project?.name}</div>
                <div className="text-slate-600 mt-0.5">Kode Proyek: <span className="font-mono font-semibold">{project?.id}</span></div>
                <div className="text-slate-600">Total Nilai Kontrak: <strong>{formatIDR(totalContract)}</strong></div>
              </div>
            </div>

            {/* RINCIAN TAGIHAN TERMIN SAAT INI */}
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2">
                I. Rincian Tagihan Termin Saat Ini
              </h3>
              <table className="w-full border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-900 text-white text-[11px]">
                    <th className="border border-slate-300 px-3 py-2 text-left">Deskripsi Pekerjaan / Termin</th>
                    <th className="border border-slate-300 px-3 py-2 text-center w-24">Bobot Termin</th>
                    <th className="border border-slate-300 px-3 py-2 text-right w-40">Nilai Tagihan (IDR)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-300 px-3 py-3">
                      <div className="font-bold text-slate-900">{invoice.terminName}</div>
                      <div className="text-slate-600 mt-1">{invoice.notes}</div>
                    </td>
                    <td className="border border-slate-300 px-3 py-3 text-center font-semibold">
                      {invoice.terminPercentage}%
                    </td>
                    <td className="border border-slate-300 px-3 py-3 text-right font-mono font-bold text-sm">
                      {formatIDR(invoice.amount)}
                    </td>
                  </tr>
                  {invoice.paidAmount > 0 && invoice.status === 'Partial' && (
                    <tr className="bg-emerald-50">
                      <td colSpan="2" className="border border-slate-300 px-3 py-2 text-right font-medium text-emerald-800">
                        Pembayaran Parsial Diterima ({formatDate(invoice.paidDate)})
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono font-semibold text-emerald-800">
                        -{formatIDR(invoice.paidAmount)}
                      </td>
                    </tr>
                  )}
                  <tr className="bg-amber-50">
                    <td colSpan="2" className="border border-slate-300 px-3 py-2.5 text-right font-bold uppercase text-slate-900">
                      Total Tagihan Jatuh Tempo Ini
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 text-right font-mono font-extrabold text-sm text-slate-900">
                      {formatIDR(currentDue)}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-2 p-2.5 bg-slate-100 rounded-lg italic text-slate-700">
                Terbilang: <strong>"{terbilang(currentDue)}"</strong>
              </div>
            </div>

            {/* RINGKASAN NILAI KONTRAK & HISTORY PAYMENT TERMIN */}
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2">
                II. Ringkasan Nilai Kontrak & Riwayat Pembayaran (Payment History)
              </h3>
              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="border border-slate-300 px-3 py-2 text-left">No. Referensi / Termin</th>
                    <th className="border border-slate-300 px-3 py-2 text-center">Tanggal Bayar</th>
                    <th className="border border-slate-300 px-3 py-2 text-center">Metode</th>
                    <th className="border border-slate-300 px-3 py-2 text-right">Nominal Terbayar</th>
                  </tr>
                </thead>
                <tbody>
                  {previousPaidInvoices.map(prev => (
                    <tr key={prev.id}>
                      <td className="border border-slate-300 px-3 py-2">
                        <span className="font-mono font-semibold">{prev.id}</span> — {prev.terminName}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-center">{formatDate(prev.paidDate)}</td>
                      <td className="border border-slate-300 px-3 py-2 text-center">{prev.paymentMethod}</td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono text-emerald-700 font-semibold">
                        {formatIDR(prev.paidAmount)}
                      </td>
                    </tr>
                  ))}
                  {previousPaidInvoices.length === 0 && (
                    <tr>
                      <td colSpan="4" className="border border-slate-300 px-3 py-2 text-center text-slate-500 italic">
                        Belum ada pembayaran termin sebelumnya (Tagihan Termin Pertama).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* REKAPITULASI POSISI KONTRAK */}
              <div className="mt-3 grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl border border-slate-300 bg-slate-50">
                  <div className="font-bold text-slate-900 mb-1">Instruksi Pembayaran Transfer:</div>
                  <div>Bank: <strong>{COMPANY_PROFILE.bankName}</strong></div>
                  <div>No. Rekening: <strong className="font-mono text-sm">{COMPANY_PROFILE.bankAccount}</strong></div>
                  <div>Atas Nama: <strong>{COMPANY_PROFILE.bankHolder}</strong></div>
                  <div className="text-[10px] text-slate-500 mt-1">Mohon cantumkan nomor invoice pada berita transfer.</div>
                </div>

                <div className="p-3 rounded-xl border border-slate-300 bg-white space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Nilai Kontrak Keseluruhan:</span>
                    <span className="font-mono font-bold">{formatIDR(totalContract)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Total Pembayaran Diterima s/d Saat Ini:</span>
                    <span className="font-mono font-semibold">-{formatIDR(totalPaidToDate)}</span>
                  </div>
                  <div className="flex justify-between text-amber-800 border-t border-slate-200 pt-1">
                    <span>Tagihan Termin Ini ({invoice.terminPercentage}%):</span>
                    <span className="font-mono font-bold">{formatIDR(currentDue)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 border-t border-slate-300 pt-1">
                    <span>Sisa Nilai Kontrak Setelah Invoice Ini:</span>
                    <span className="font-mono">{formatIDR(remainingContractAfterThis)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TANDA TANGAN */}
            <div className="pt-8 flex justify-between items-end">
              <div className="text-[11px] text-slate-500 max-w-xs">
                Dokumen ini dicetak secara sah melalui sistem ARAE CORE dan berlaku sebagai bukti penagihan resmi.
              </div>
              <div className="text-center w-56">
                <div className="text-slate-600 mb-16">Hormat Kami,<br /><strong>{COMPANY_PROFILE.name}</strong></div>
                <div className="font-bold underline text-slate-900">{COMPANY_PROFILE.financeManager}</div>
                <div className="text-[11px] text-slate-500">Finance & Accounting Manager</div>
              </div>
            </div>
          </div>
        ) : (
          /* ===================== TEMPLATE KWITANSI RESMI A4 ===================== */
          <div className="border-2 border-slate-900 p-6 rounded-xl space-y-5 bg-slate-50/40">
            <div className="text-center border-b border-slate-300 pb-3">
              <h2 className="text-lg font-black tracking-widest uppercase">KWITANSI PEMBAYARAN RESMI</h2>
              <p className="font-mono text-xs text-slate-600">No. Kwitansi: KWT/{invoice.id}</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-4 gap-2 py-2 border-b border-slate-200">
                <div className="font-semibold text-slate-600">Sudah Terima Dari</div>
                <div className="col-span-3 font-bold text-sm text-slate-900">: {project?.client}</div>
              </div>

              <div className="grid grid-cols-4 gap-2 py-2 border-b border-slate-200">
                <div className="font-semibold text-slate-600">Uang Sejumlah</div>
                <div className="col-span-3 bg-amber-100/80 border border-amber-300 px-3 py-2 rounded-lg font-bold italic text-slate-900">
                  {terbilang(invoice.paidAmount > 0 ? invoice.paidAmount : invoice.amount)}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 py-2 border-b border-slate-200">
                <div className="font-semibold text-slate-600">Untuk Pembayaran</div>
                <div className="col-span-3 text-slate-900">
                  : <strong>{invoice.terminName}</strong> atas pekerjaan <strong>{project?.name}</strong> (Ref. Invoice: {invoice.id}).
                  <div className="text-slate-500 mt-1">Total Nilai Kontrak: {formatIDR(totalContract)} | Status: {invoice.status === 'Paid' ? 'LUNAS' : 'TAGIHAN / PARSIAL'}</div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap justify-between items-end gap-6">
              <div className="border-2 border-slate-900 bg-white px-5 py-3 rounded-xl">
                <div className="text-[10px] uppercase text-slate-500 font-bold">Nominal Diterima</div>
                <div className="text-xl font-black font-mono text-slate-900">
                  {formatIDR(invoice.paidAmount > 0 ? invoice.paidAmount : invoice.amount)}
                </div>
              </div>

              <div className="text-center w-60">
                <div className="text-slate-700 mb-2">
                  Tangerang Selatan, {formatDate(invoice.paidDate || invoice.issueDate)}
                </div>
                <div className="border border-dashed border-slate-400 w-24 h-12 mx-auto my-2 flex items-center justify-center text-[10px] text-slate-400">
                  MATERAI 10.000
                </div>
                <div className="font-bold underline text-slate-900 mt-4">{COMPANY_PROFILE.directorName}</div>
                <div className="text-[11px] text-slate-500">Direktur Utama</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3B. SPK VENDOR MODULE (SURAT PERINTAH KERJA SUBKONTRAKTOR & CETAK A4)
// ============================================================================

function SpkVendorModule({ spks, setSpks, projects, setProjects, coa, canCreate, canApprove, recordJournalEntry, onPrintSpk, showToast, supabaseRest }) {
  const [showSpkModal, setShowSpkModal] = useState(false);
  const [genAmount, setGenAmount] = useState('2500000');
  const [editingSpkId, setEditingSpkId] = useState(null);
  const [spkPaidDate, setSpkPaidDate] = useState(new Date().toISOString().split('T')[0]);
  const [payModalSpk, setPayModalSpk] = useState(null);
  const [selectedBankCode, setSelectedBankCode] = useState('1-1002');

  const openEditSpkModal = (spk) => {
    setEditingSpkId(spk.id);
    setSpkForm({
      projectId: spk.projectId || spk.project_id || '',
      vendorName: spk.vendorName || spk.vendor_name || '',
      vendorPic: spk.vendorPic || spk.vendor_pic || '',
      vendorAddress: spk.vendorAddress || spk.vendor_address || '',
      workTitle: spk.workTitle || spk.work_title || '',
      scopeOfWork: spk.scopeOfWork || spk.scope_of_work || '',
      contractValue: spk.contractValue ?? spk.contract_value ?? '',
      retentionPercent: spk.retentionPercent ?? spk.retention_percent ?? 5,
      startDate: spk.startDate || spk.start_date || '2026-12-16',
      endDate: spk.endDate || spk.end_date || '2027-01-30',
      terms: Array.isArray(spk.terms) ? spk.terms : []
    });
    setShowSpkModal(true);
  };

  const closeSpkModal = () => {
    setShowSpkModal(false);
    setEditingSpkId(null);
    setSpkForm(prev => ({
      ...prev,
      vendorName: '',
      vendorPic: '',
      vendorAddress: '',
      workTitle: '',
      scopeOfWork: '',
      contractValue: '',
      retentionPercent: 5,
      terms: [
        { id: 'SPK-T1', label: 'Termin 1 - DP Pekerjaan (30%)', amount: '', status: 'Unpaid', paidDate: null },
        { id: 'SPK-T2', label: 'Termin 2 - Progres Lapangan (40%)', amount: '', status: 'Unpaid', paidDate: null },
        { id: 'SPK-T3', label: 'Termin 3 - BAST & Pelunasan', amount: '', status: 'Unpaid', paidDate: null }
      ]
    }));
  };
  
  const [expandedSpkId, setExpandedSpkId] = useState(null);
  const [editingTerm, setEditingTerm] = useState(null);
  const [spkForm, setSpkForm] = useState({
    projectId: projects[0]?.id || '',
    vendorName: '',
    vendorPic: '',
    vendorAddress: '',
    workTitle: '',
    scopeOfWork: '',
    contractValue: '',
    retentionPercent: 5,
    startDate: '2026-12-16',
    endDate: '2027-01-30',
    terms: [
      { id: 'SPK-T1', label: 'Termin 1 - DP Pekerjaan (30%)', amount: '', status: 'Unpaid', paidDate: null },
      { id: 'SPK-T2', label: 'Termin 2 - Progres Lapangan (40%)', amount: '', status: 'Unpaid', paidDate: null },
      { id: 'SPK-T3', label: 'Termin 3 - BAST & Pelunasan', amount: '', status: 'Unpaid', paidDate: null }
    ]
  });

  const toDbSpk = (s) => ({
    id: s.id,
    project_id: s.projectId || null,
    vendor_name: s.vendorName || '',
    vendor_pic: s.vendorPic || '',
    vendor_address: s.vendorAddress || '',
    work_title: s.workTitle || '',
    scope_of_work: s.scopeOfWork || '',
    contract_value: Number(s.contractValue) || 0,
    retention_percent: Number(s.retentionPercent) || 0,
    start_date: s.startDate || null,
    end_date: s.endDate || null,
    status: s.status || 'Active',
    terms: Array.isArray(s.terms) ? s.terms : [],
  });
const toDbPo = (po) => ({
  id: po.id,
  vendor: po.vendor,
  project_id: po.projectId || null,
  target_type: po.targetType || 'Proyek',
  po_date: po.poDate || new Date().toISOString().split('T')[0],
  items_summary: po.itemsSummary || '',
  total_amount: Number(po.totalAmount) || 0,
  delivery_status: po.deliveryStatus || 'Pending',
  installments: Array.isArray(po.installments) ? po.installments : []
});
  const addTermRow = () => {
    const nextNum = spkForm.terms.length + 1;
    setSpkForm(prev => ({
      ...prev,
      terms: [
        ...prev.terms,
        { id: `SPK-T${Date.now()}`, label: `Termin ${nextNum} - Progress`, amount: '', status: 'Unpaid', paidDate: null }
      ]
    }));
  };

  const updateTermRow = (idx, field, value) => {
    setSpkForm(prev => {
      const updated = [...prev.terms];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, terms: updated };
    });
  };

  const removeTermRow = (idx) => {
    setSpkForm(prev => ({
      ...prev,
      terms: prev.terms.filter((_, i) => i !== idx)
    }));
  };

  const handleCreateSpk = async (e) => {
    e.preventDefault();
    const val = Number(spkForm.contractValue) || 0;
    const retPct = Number(spkForm.retentionPercent) || 0;

    // Jika nominal termin diisi manual pakai itu; jika kosong otomatis bagi rata / default
    const finalTerms = (spkForm.terms || []).map((t, idx) => ({
      id: t.id || `SPK-T${idx + 1}`,
      label: t.label || `Termin ${idx + 1}`,
      amount: Number(t.amount) || 0,
      status: 'Unpaid',
      paidDate: null
    }));

    const created = {
      id: `SPK/ARK/2026/12/0${15 + spks.length}`,
      projectId: spkForm.projectId,
      vendorName: spkForm.vendorName,
      vendorPic: spkForm.vendorPic,
      vendorAddress: spkForm.vendorAddress || 'Jakarta & Sekitarnya',
      workTitle: spkForm.workTitle,
      scopeOfWork: spkForm.scopeOfWork,
      contractValue: val,
      retentionPercent: retPct,
      startDate: spkForm.startDate,
      endDate: spkForm.endDate,
      status: 'Active',
      terms: finalTerms
    };

    setSpks(prev => [created, ...prev]);
    if (typeof supabaseRest === 'function') {
      await supabaseRest('spk_vendors', 'POST', toDbSpk(created));
    }

    setShowSpkModal(false);
    setSpkForm({
      ...spkForm,
      vendorName: '',
      vendorPic: '',
      workTitle: '',
      scopeOfWork: '',
      contractValue: '',
      terms: [
        { id: 'SPK-T1', label: 'Termin 1 - DP Pekerjaan (30%)', amount: '', status: 'Unpaid', paidDate: null },
        { id: 'SPK-T2', label: 'Termin 2 - Progres Lapangan (40%)', amount: '', status: 'Unpaid', paidDate: null },
        { id: 'SPK-T3', label: 'Termin 3 - BAST & Pelunasan', amount: '', status: 'Unpaid', paidDate: null }
      ]
    });
    showToast(`Surat Perintah Kerja ${created.id} berhasil diterbitkan!`);
const totalTermsAmount = finalTerms.reduce((s, t) => s + (Number(t.amount) || 0), 0);
    if (val > 0 && totalTermsAmount > val) {
      showToast(`Gagal! Total jadwal termin (${formatIDR(totalTermsAmount)}) melebihi nilai kontrak SPK (${formatIDR(val)}).`);
      return;
    }

    if (editingSpkId) {
      const updated = {
        id: editingSpkId,
        projectId: spkForm.projectId,
        vendorName: spkForm.vendorName,
        vendorPic: spkForm.vendorPic,
        vendorAddress: spkForm.vendorAddress || 'Jakarta & Sekitarnya',
        workTitle: spkForm.workTitle,
        scopeOfWork: spkForm.scopeOfWork,
        contractValue: val,
        retentionPercent: retPct,
        startDate: spkForm.startDate,
        endDate: spkForm.endDate,
        status: 'Active',
        terms: finalTerms
      };
      setSpks(prev => prev.map(s => (s.id === editingSpkId ? { ...s, ...updated } : s)));
      if (typeof supabaseRest === 'function') {
        await supabaseRest('spk_vendors', 'PATCH', toDbSpk(updated), `?id=eq.${encodeURIComponent(editingSpkId)}`);
      }
      closeSpkModal();
      showToast(`SPK ${editingSpkId} berhasil diperbarui!`);
      return;
    }
    
  };

 const handlePaySpkTerm = async (spk, termId, bankCode = selectedBankCode, customPaidDate) => {
  if (!canApprove) return;
  const term = (spk.terms || []).find(t => t.id === termId);
  if (!term || term.status === 'Paid') return;
  const contractVal = Number(spk.contractValue ?? spk.contract_value) || 0;
  const paidSum = (spk.terms || [])
    .filter(t => t.status === 'Paid')
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const termAmount = Number(term.amount) || 0;

  if (contractVal > 0 && paidSum + termAmount > contractVal) {
    const sisa = Math.max(0, contractVal - paidSum);
    showToast(`Gagal! Pembayaran (${formatIDR(termAmount)}) melebihi sisa kontrak SPK (${formatIDR(sisa)}).`);
    return;
  }
  const paidDate = customPaidDate || new Date().toISOString().split('T')[0];
  const selectedBank = resolveBankAccount(coa, bankCode);

  const updatedTerms = (spk.terms || []).map(t =>
    t.id === termId ? { ...t, status: 'Paid', paidDate, paymentMethod: selectedBank.name } : t
  );

    setSpks(prev => prev.map(s => {
      if (s.id !== spk.id) return s;
      return { ...s, terms: updatedTerms };
    }));

    if (typeof supabaseRest === 'function') {
      await supabaseRest('spk_vendors', 'PATCH', { terms: updatedTerms }, `?id=eq.${encodeURIComponent(spk.id)}`);
    }

    // Add to Project Actual RAB (fallback to index 0 if project only has 1 Lump Sum category)
    if (spk.projectId) {
      let updatedCatsForDb = null;
      setProjects(prev => prev.map(p => {
        if (p.id !== spk.projectId) return p;
        const cats = p.rabCategories || p.rab_categories || [];
        const targetIdx = cats.length > 2 ? 2 : 0;
        const updatedCats = cats.map((c, idx) =>
          idx === targetIdx ? { ...c, actual: (Number(c.actual) || 0) + (Number(term.amount) || 0) } : c
        );
        updatedCatsForDb = updatedCats;
        return { ...p, rabCategories: updatedCats };
      }));

      if (typeof supabaseRest === 'function' && updatedCatsForDb) {
        await supabaseRest('projects', 'PATCH', {
          rab_categories: updatedCatsForDb,
        }, `?id=eq.${encodeURIComponent(spk.projectId)}`);
      }
    }

    recordJournalEntry({
    date: paidDate,
    ref: `${spk.id} (${term.id})`,
      description: `Pembayaran ${term.label} - ${spk.vendorName} (${selectedBank.name})`,
      source: 'SPK Vendor Module',
      lines: [
        { accountCode: '5-1002', accountName: 'HPP - Upah Tukang & Subkontraktor SPK / MEP', debit: term.amount, credit: 0 },
        { accountCode: selectedBank.code, accountName: selectedBank.name, debit: 0, credit: term.amount }
      ]
    });

    setPayModalSpk(null);
    showToast(`Pembayaran ${term.label} ke ${spk.vendorName} via ${selectedBank.name} berhasil dijurnal & masuk realisasi proyek.`);
  };
  
const handleSaveTermEdit = async (spk) => {
    if (!editingTerm) return;
    const updatedTerms = (spk.terms || []).map(t =>
      t.id === editingTerm.termId
        ? { ...t, label: editingTerm.label, amount: Number(editingTerm.amount) || 0 }
        : t
    );
const contractVal = Number(spk.contractValue ?? spk.contract_value) || 0;
    const totalScheduled = updatedTerms.reduce((s, t) => s + (Number(t.amount) || 0), 0);
    if (contractVal > 0 && totalScheduled > contractVal) {
      showToast(`Gagal! Total termin (${formatIDR(totalScheduled)}) melebihi nilai kontrak SPK (${formatIDR(contractVal)}).`);
      return;
    }
    setSpks(prev => prev.map(s => (s.id === spk.id ? { ...s, terms: updatedTerms } : s)));
    if (typeof supabaseRest === 'function') {
      await supabaseRest('spk_vendors', 'PATCH', { terms: updatedTerms }, `?id=eq.${encodeURIComponent(spk.id)}`);
    }
    setEditingTerm(null);
    showToast('Termin berhasil diperbarui.');
  };

  const handleAddTermToSpk = async (spk) => {
    const nextNum = (spk.terms || []).length + 1;
    const newTerm = {
      id: `SPK-T${Date.now()}`,
      label: `Termin ${nextNum} - Progress Mingguan`,
      amount: 0,
      status: 'Unpaid',
      paidDate: null
    };
    const updatedTerms = [...(spk.terms || []), newTerm];

    setSpks(prev => prev.map(s => (s.id === spk.id ? { ...s, terms: updatedTerms } : s)));
    if (typeof supabaseRest === 'function') {
      await supabaseRest('spk_vendors', 'PATCH', { terms: updatedTerms }, `?id=eq.${encodeURIComponent(spk.id)}`);
    }
    setEditingTerm({ spkId: spk.id, termId: newTerm.id, label: newTerm.label, amount: '' });
    showToast('Termin baru ditambahkan. Silakan edit nominalnya.');
  };

  const handleDeleteTermFromSpk = async (spk, termId) => {
    const updatedTerms = (spk.terms || []).filter(t => t.id !== termId);
    setSpks(prev => prev.map(s => (s.id === spk.id ? { ...s, terms: updatedTerms } : s)));
    if (typeof supabaseRest === 'function') {
      await supabaseRest('spk_vendors', 'PATCH', { terms: updatedTerms }, `?id=eq.${encodeURIComponent(spk.id)}`);
    }
    showToast('Termin berhasil dihapus.');
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Surat Perintah Kerja (SPK) Vendor & Subkontraktor</h3>
          <p className="text-xs text-slate-500">Kontrak kerja subkon sipil, custom furnitur, MEP, pelacakan termin retensi, dan cetak SPK A4</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowSpkModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Buat SPK Vendor Baru</span>
          </button>
        )}
      </div>

     <div className="space-y-4">
        {spks.map(spk => {
          const vendorName = spk.vendorName ?? spk.vendor_name ?? '';
          const projectId = spk.projectId ?? spk.project_id ?? '';
          const contractValue = Number(spk.contractValue ?? spk.contract_value ?? spk.totalValue ?? spk.total_value ?? 0) || 0;
          const workTitle = spk.workTitle ?? spk.work_title ?? '';
          const proj = projects.find(p => p.id === projectId);
          const terms = Array.isArray(spk.terms) ? spk.terms : [];
          const paidTerms = terms.filter(t => t.status === 'Paid');
          const paidSum = paidTerms.reduce((s, t) => s + (Number(t.amount) || 0), 0);
          const remaining = Math.max(0, contractValue - paidSum);
          const pct = contractValue > 0 ? Math.min(100, Math.round((paidSum / contractValue) * 100)) : 0;
          const isOpen = expandedSpkId === spk.id;

          return (
            <div key={spk.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
              {/* Header Kartu Vendor (Klik untuk Expand/Collapse) */}
              <div
                onClick={() => setExpandedSpkId(isOpen ? null : spk.id)}
                className="p-5 cursor-pointer hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">{spk.id}</span>
                      <span className="font-bold text-base text-slate-900">{spk.vendorName}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-900">
                        Proyek: {proj?.id || spk.projectId || '-'}
                      </span>
                    </div>
                    <div className="font-semibold text-sm text-slate-800">{spk.workTitle}</div>
                    <div className="text-xs text-slate-500">
                      PIC Vendor: <strong>{spk.vendorPic}</strong> • Pelaksanaan: {formatDate(spk.startDate)} s/d {formatDate(spk.endDate)} • Retensi: {spk.retentionPercent}%
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Nilai Kontrak SPK</div>
                      <div className="text-lg font-extrabold font-mono text-slate-900">{formatIDR(spk.contractValue)}</div>
                      <div className="text-xs text-emerald-700 font-semibold">
                        Terbayar: {formatIDR(paidSum)} ({paidTerms.length}/{terms.length} Termin Lunas)
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 underline underline-offset-4">
                      {isOpen ? 'Tutup Detail Termin ▲' : 'Lihat & Edit Termin ▼'}
                    </span>
                  </div>
                </div>

                {/* Progress Bar Ringkas */}
                <div className="mt-4 space-y-1">
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Realisasi Pembayaran: <strong>{pct}%</strong></span>
                    <span>Sisa Kontrak: <strong className="font-mono text-slate-800">{formatIDR(remaining)}</strong></span>
                  </div>
                </div>
              </div>

              {/* Detail Termin (Muncul Saat Kartu Diklik) */}
              {isOpen && (
                <div className="border-t border-slate-200 bg-slate-50/60 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                        {paidTerms.length} Lunas
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold">
                        {terms.length - paidTerms.length} Belum Dibayar
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                        Sisa: <strong className="font-mono">{formatIDR(remaining)}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                   {canCreate && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); openEditSpkModal(spk); }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold"
                          >
                            <span>Edit SPK</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleAddTermToSpk(spk); }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah Termin</span>
                          </button>
                        </>
                      )}
                      
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onPrintSpk(spk); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-400" />
                        <span>Cetak SPK A4</span>
                      </button>
                    </div>
                  </div>

                  {/* List Termin Compact & Scrollable (Aman untuk 50+ Termin) */}
                  <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                    {terms.map((t, idx) => {
                      const isEditing = editingTerm?.spkId === spk.id && editingTerm?.termId === t.id;
                      const isPaid = t.status === 'Paid';

                      return (
                        <div key={t.id || idx} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70">
                          {isEditing ? (
                            <div className="flex-1 flex flex-wrap items-center gap-2">
                              <span className="text-xs font-mono text-slate-400 w-6">{idx + 1}.</span>
                              <input
                                type="text"
                                value={editingTerm.label}
                                onChange={e => setEditingTerm({ ...editingTerm, label: e.target.value })}
                                className="flex-1 min-w-[180px] px-2.5 py-1 border border-slate-300 rounded-lg text-xs"
                              />
                              <input
  type="text"
  inputMode="numeric"
  placeholder="Nominal Rp"
  value={formatDot(editingTerm.amount)}
  onChange={e => setEditingTerm({ ...editingTerm, amount: parseDot(e.target.value) })}
  className="w-32 px-2.5 py-1 border border-slate-300 rounded-lg text-xs font-mono"
/>
                              <button
                                type="button"
                                onClick={() => handleSaveTermEdit(spk)}
                                className="px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                              >
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTerm(null)}
                                className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xs font-mono text-slate-400 w-6">{idx + 1}.</span>
                                <div>
                                  <div className="text-xs font-bold text-slate-900">{t.label}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {isPaid ? `Lunas (${formatDate(t.paidDate)})` : 'Menunggu Progres'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-slate-900 mr-2">
                                  {formatIDR(t.amount)}
                                </span>

                                {isPaid ? (
                                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                                    Lunas
                                  </span>
                                ) : (
                                  <>
                                    {canCreate && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => setEditingTerm({ spkId: spk.id, termId: t.id, label: t.label, amount: t.amount })}
                                          className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteTermFromSpk(spk, t.id)}
                                          className="p-1 rounded-lg text-rose-600 hover:bg-rose-50"
                                          title="Hapus Termin"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                    {canApprove && (
                                      <button
                                        type="button"
                                        onClick={() => {
  setSelectedBankCode('1-1002');
  setPayModalSpk({ spk, term: t });
}}
                                        className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-bold"
                                      >
                                        Bayar Termin
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL BUAT SPK VENDOR */}
      {showSpkModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">
    {editingSpkId ? `Edit SPK Vendor (${editingSpkId})` : 'Terbitkan Surat Perintah Kerja (SPK) Vendor'}
  </h3>
              <button onClick={closeSpkModal}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateSpk} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Proyek Terkait</label>
                <select value={spkForm.projectId} onChange={e => setSpkForm({ ...spkForm, projectId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  {projects.map(p => <option key={p.id} value={p.id}>{p.id} - {p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Nama Vendor / Subkontraktor</label>
                  <input required type="text" placeholder="CV Bangun Mandiri" value={spkForm.vendorName} onChange={e => setSpkForm({ ...spkForm, vendorName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">PIC / Direktur Vendor</label>
                  <input required type="text" placeholder="Bpk. Dedi Kurniawan" value={spkForm.vendorPic} onChange={e => setSpkForm({ ...spkForm, vendorPic: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Judul Paket Pekerjaan SPK</label>
                <input required type="text" placeholder="Pekerjaan Partisi Kaca Tempered & Plafon Gypsum" value={spkForm.workTitle} onChange={e => setSpkForm({ ...spkForm, workTitle: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Rincian Lingkup Pekerjaan (Scope of Work)</label>
                <textarea required rows="3" placeholder="1. Pengadaan dan pemasangan kaca tempered 10mm..." value={spkForm.scopeOfWork} onChange={e => setSpkForm({ ...spkForm, scopeOfWork: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Nilai Kontrak SPK (Rp)</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    placeholder="50.000.000"
                    value={formatDot(spkForm.contractValue)}
                    onChange={e => setSpkForm({ ...spkForm, contractValue: parseDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Retensi Garansi (%)</label>
                  <input required type="number" min="0" max="20" value={spkForm.retentionPercent} onChange={e => setSpkForm({ ...spkForm, retentionPercent: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tanggal Mulai Kerja</label>
                  <input required type="date" value={spkForm.startDate} onChange={e => setSpkForm({ ...spkForm, startDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Target Selesai (BAST)</label>
                  <input required type="date" value={spkForm.endDate} onChange={e => setSpkForm({ ...spkForm, endDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200 space-y-3">
  <div className="flex items-center justify-between">
    <label className="block font-bold text-slate-800">Jadwal Termin Pembayaran (Fleksibel)</label>
    <button
      type="button"
      onClick={addTermRow}
      className="text-xs font-semibold text-amber-700 hover:underline"
    >
      + Tambah Termin
    </button>
  </div>

  {/* Quick Generator Tool */}
  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 flex flex-wrap gap-2 items-center text-xs">
    <span className="text-slate-600 font-medium">Generate Otomatis:</span>
    <input
      type="number"
      id="genCount"
      placeholder="Jumlah"
      className="w-14 px-2 py-1 border rounded"
      defaultValue={10}
    />
    <span>Termin @ Rp</span>
    <input
  type="text"
  inputMode="numeric"
  placeholder="2.500.000"
  value={formatDot(genAmount)}
  onChange={e => setGenAmount(parseDot(e.target.value))}
  className="w-28 px-2 py-1 border rounded font-mono"
/>
    <button
      type="button"
      onClick={() => {
        const count = Number(document.getElementById('genCount')?.value) || 0;
        const amt = Number(genAmount) || 0;
        const newTerms = Array.from({ length: count }, (_, i) => ({
          id: `SPK-T${Date.now()}-${i}`,
          label: `Termin ${i + 1} - Progress Mingguan`,
          amount: amt,
          status: 'Unpaid',
          paidDate: null
        }));
        setSpkForm(prev => ({ ...prev, terms: newTerms }));
      }}
      className="bg-slate-800 text-white px-3 py-1 rounded font-medium hover:bg-slate-700"
    >
      Generate
    </button>
    <span className="text-slate-400 text-[10px] italic">(bisa diedit manual setelah di-generate)</span>
  </div>

  {/* Scrollable Container */}
  <div className="max-h-64 overflow-y-auto pr-1 space-y-2 border border-slate-100 rounded-lg p-1 bg-white">
    {(spkForm.terms || []).map((t, idx) => (
      <div key={t.id || idx} className="grid grid-cols-12 gap-2 items-center">
        <span className="col-span-1 text-[10px] font-mono text-slate-400 text-center">
          {String(idx + 1).padStart(2, '0')}
        </span>
        <input
          required
          type="text"
          placeholder="Keterangan (mis: Progress Minggu 1)"
          value={t.label}
          onChange={e => updateTermRow(idx, 'label', e.target.value)}
          className="col-span-6 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
        />
       <input
  required
  type="text"
  inputMode="numeric"
  placeholder="Nominal Rp"
  value={formatDot(t.amount)}
  onChange={e => updateTermRow(idx, 'amount', parseDot(e.target.value))}
  className="col-span-4 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
/>
        <button
          type="button"
          onClick={() => removeTermRow(idx)}
          className="col-span-1 text-rose-600 hover:text-rose-800 flex justify-center"
          title="Hapus Termin"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    ))}
  </div>

  <div className="flex justify-between items-center text-xs bg-amber-50 p-2 rounded-lg border border-amber-100">
    <span className="text-slate-600">Total Jadwal ({spkForm.terms?.length || 0} Termin):</span>
    <div className="text-right">
      <strong className="font-mono text-slate-800 text-sm">
        {formatIDR((spkForm.terms || []).reduce((s, t) => s + (Number(t.amount) || 0), 0))}
      </strong>
      {Number(spkForm.contractValue) > 0 && (
        <span className={`block text-[10px] ${
          (spkForm.terms || []).reduce((s, t) => s + (Number(t.amount) || 0), 0) === Number(spkForm.contractValue)
            ? 'text-emerald-600'
            : 'text-rose-600'
        }`}>
          Kontrak SPK: {formatIDR(spkForm.contractValue)}
        </span>
      )}
    </div>
  </div>
</div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeSpkModal} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">{editingSpkId ? 'Simpan Perubahan SPK' : 'Terbitkan SPK'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Pilih Rekening Bank untuk Pembayaran Termin SPK */}
      {payModalSpk && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Pembayaran Termin SPK</h3>
            <p className="text-xs text-slate-600">
              {payModalSpk.spk.id} — {payModalSpk.term.label} ({payModalSpk.spk.vendorName})<br />
              Nominal: <strong className="font-mono">{formatIDR(payModalSpk.term.amount)}</strong>
            </p>
            <BankSelect
            coa={coa}
            value={selectedBankCode}
            onChange={setSelectedBankCode}
            label="Pilih Rekening Bank Sumber"
          />
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Bayar</label>
            <input
              type="date"
              required
              value={spkPaidDate}
              onChange={e => setSpkPaidDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setPayModalSpk(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              onClick={() => handlePaySpkTerm(payModalSpk.spk, payModalSpk.term.id, selectedBankCode, spkPaidDate)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              Konfirmasi Bayar
            </button>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// A4 PRINTABLE SURAT PERINTAH KERJA (SPK) VENDOR
// ============================================================================

function SpkA4PrintModal({ spk, project, onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex flex-col items-center justify-start overflow-y-auto p-4">
      <div className="no-print max-w-[210mm] w-full bg-slate-900 text-white px-4 py-3 rounded-2xl mb-4 flex items-center justify-between gap-3 shadow-xl">
        <div className="text-xs font-semibold">Pratinjau Cetak Surat Perintah Kerja (SPK) Standar A4</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF SPK (A4)</span>
          </button>
          <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div id="a4-print-area" className="bg-white text-slate-900 w-full max-w-[210mm] min-h-[297mm] p-8 sm:p-12 shadow-2xl border border-slate-200 text-xs leading-relaxed space-y-5">
        {/* KOP SURAT */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-lg">AR</div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900">{COMPANY_PROFILE.name}</h1>
              <p className="text-[11px] text-amber-700 font-medium">{COMPANY_PROFILE.tagline}</p>
              <p className="text-[11px] text-slate-600">{COMPANY_PROFILE.address}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-base font-black uppercase">SURAT PERINTAH KERJA</div>
            <div className="font-mono font-bold text-xs text-slate-700">{spk.id}</div>
          </div>
        </div>

        {/* PARA PIHAK */}
        <div className="space-y-2">
          <p>Pada hari ini, <strong>{formatDate(spk.startDate)}</strong>, yang bertanda tangan di bawah ini:</p>
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <div className="font-bold text-slate-900">PIHAK PERTAMA (Pemberi Kerja):</div>
              <div>Nama: <strong>{COMPANY_PROFILE.directorName}</strong></div>
              <div>Jabatan: Direktur Utama {COMPANY_PROFILE.name}</div>
              <div>Proyek: <strong>{project?.name} ({project?.id})</strong></div>
            </div>
            <div>
              <div className="font-bold text-slate-900">PIHAK KEDUA (Pelaksana / Vendor):</div>
              <div>Perusahaan: <strong>{spk.vendorName}</strong></div>
              <div>PIC / Wakil Sah: <strong>{spk.vendorPic}</strong></div>
              <div>Alamat: {spk.vendorAddress}</div>
            </div>
          </div>
        </div>

        {/* LINGKUP PEKERJAAN & NILAI */}
        <div className="space-y-2">
          <div className="font-bold uppercase text-slate-900">Pasal 1 — Lingkup Pekerjaan & Jangka Waktu</div>
          <div className="p-3 border border-slate-300 rounded-xl space-y-1.5">
            <div><strong>Paket Pekerjaan:</strong> {spk.workTitle}</div>
            <div className="whitespace-pre-line text-slate-700">{spk.scopeOfWork}</div>
            <div className="pt-1 text-slate-700">
              <strong>Jadwal Pelaksanaan:</strong> Mulai <strong>{formatDate(spk.startDate)}</strong> s/d <strong>{formatDate(spk.endDate)}</strong>.
            </div>
          </div>
        </div>

        {/* NILAI KONTRAK & TERMIN PEMBAYARAN */}
        <div className="space-y-2">
          <div className="font-bold uppercase text-slate-900">Pasal 2 — Nilai Borongan & Skema Pembayaran Termin</div>
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg font-bold">
            Total Nilai Kontrak SPK: {formatIDR(spk.contractValue)} ({terbilang(spk.contractValue)})
          </div>
          <table className="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="border border-slate-300 px-3 py-1.5 text-left">Tahap Termin Pembayaran</th>
                <th className="border border-slate-300 px-3 py-1.5 text-right">Nominal (IDR)</th>
                <th className="border border-slate-300 px-3 py-1.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {spk.terms.map(t => (
                <tr key={t.id}>
                  <td className="border border-slate-300 px-3 py-1.5">{t.label}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono font-semibold">{formatIDR(t.amount)}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-center">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1 text-[11px] text-slate-700">
          <div className="font-bold uppercase text-slate-900">Pasal 3 — Ketentuan Teknis, K3 & Retensi</div>
          <p>1. Pihak Kedua wajib melaksanakan pekerjaan sesuai gambar kerja (shop drawing) dan spesifikasi material yang disetujui Pihak Pertama.</p>
          <p>2. Retensi sebesar <strong>{spk.retentionPercent}%</strong> ditahan selama masa pemeliharaan dan dicairkan setelah tidak terdapat cacat pekerjaan.</p>
        </div>

        {/* KOLOM TANDA TANGAN */}
        <div className="pt-8 grid grid-cols-2 gap-8 text-center">
          <div>
            <div className="font-bold text-slate-900 mb-16">PIHAK PERTAMA,<br />{COMPANY_PROFILE.name}</div>
            <div className="font-bold underline">{COMPANY_PROFILE.directorName}</div>
            <div className="text-[11px] text-slate-500">Direktur Utama</div>
          </div>
          <div>
            <div className="font-bold text-slate-900 mb-16">PIHAK KEDUA,<br />{spk.vendorName}</div>
            <div className="font-bold underline">{spk.vendorPic}</div>
            <div className="text-[11px] text-slate-500">Penanggung Jawab Vendor</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. PETTY CASH MODULE (MEMISAHKAN KAS KANTOR & KAS LAPANGAN MULTI-PROYEK)
// ============================================================================

function PettyCashModule({ wallets, setWallets, transactions, setTransactions, projects, setProjects, canCreate, canApprove, recordJournalEntry, showToast, supabaseRest }) {
  const [selectedWalletId, setSelectedWalletId] = useState('ALL');
  const [showTxModal, setShowTxModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [walletForm, setWalletForm] = useState({
    name: '',
    projectId: '',
    holder: '',
    balance: '',
    limit: '5000000'
  });
  const [txForm, setTxForm] = useState({
    walletId: wallets[0]?.id || 'PC-OFFICE',
    type: 'Expense',
    category: 'Material Bantu & Perlengkapan Lapangan',
    amount: '',
    description: ''
  });
const formatDot = (val) => {
    const raw = String(val ?? '').replace(/\D/g, '');
    return raw ? Number(raw).toLocaleString('id-ID') : '';
  };
  const parseDot = (val) => String(val ?? '').replace(/\D/g, '');
   const handleCreateWallet = async (e) => {
    e.preventDefault();
    const newWallet = {
      id: walletForm.projectId ? `PC-${walletForm.projectId}` : `PC-OFFICE-${String(Date.now()).slice(-3)}`,
      name: walletForm.name,
      projectId: walletForm.projectId || null,
      holder: walletForm.holder || 'Finance',
      balance: Number(parseDot(walletForm.balance)) || 0,
      limit: Number(parseDot(walletForm.limit)) || 5000000
    };

    setWallets(prev => [...prev, newWallet]);
    setTxForm(prev => ({ ...prev, walletId: newWallet.id }));

    if (supabaseRest) {
      try {
        await supabaseRest('petty_cash_wallets', 'POST', {
          id: newWallet.id,
          name: newWallet.name,
          project_id: newWallet.projectId,
          holder: newWallet.holder,
          balance: newWallet.balance,
          wallet_limit: newWallet.limit
        });
      } catch (err) {
        console.error('Supabase POST petty_cash_wallets error:', err);
      }
    }

    setShowWalletModal(false);
    setWalletForm({ name: '', projectId: '', holder: '', balance: '', limit: '5000000' });
    showToast(`Dompet Kas "${newWallet.name}" berhasil ditambahkan!`);
  };

  const filteredTx = selectedWalletId === 'ALL'
    ? transactions
    : transactions.filter(t => t.walletId === selectedWalletId);

  const handleCreateTx = async (e) => {
    e.preventDefault();
    const amt = Number(parseDot(txForm.amount)) || 0;
    if (amt <= 0) return;

    const wallet = wallets.find(w => w.id === txForm.walletId);
    const created = {
      id: `PCT-${String(Date.now()).slice(-4)}`,
      walletId: txForm.walletId,
      date: new Date().toISOString().split('T')[0],
      type: txForm.type,
      category: txForm.category,
      amount: amt,
      description: txForm.description,
      status: canApprove ? 'Approved' : 'Pending',
      requestedBy: wallet?.holder || 'Staf Operasional'
    };

    setTransactions(prev => [created, ...prev]);
// Simpan transaksi baru ke Supabase (petty_cash_transactions)
    if (supabaseRest) {
      try {
        await supabaseRest('petty_cash_transactions', 'POST', {
          id: created.id,
          wallet_id: created.walletId,
          tx_date: created.date,
          tx_type: created.type,
          category: created.category,
          amount: created.amount,
          description: created.description,
          status: created.status,
          requested_by: created.requestedBy
        });
      } catch (err) {
        console.error('Supabase POST petty_cash_transactions error:', err);
      }
    }

    if (created.status === 'Approved') {
      await applyPettyCashEffect(created);
    } else {
      showToast('Pengajuan Petty Cash dikirim & menunggu persetujuan Finance.');
    }

    setShowTxModal(false);
    setTxForm({ ...txForm, amount: '', description: '' });
  };

const handleDeleteWallet = async (e, wallet) => {
    e.stopPropagation(); // supaya tidak ikut men-select card saat klik hapus
    const hasTx = transactions.some(t => t.walletId === wallet.id);
    if (hasTx) {
      showToast(`Tidak bisa hapus "${wallet.name}" karena masih ada riwayat transaksi. Hapus transaksinya dulu.`);
      return;
    }

    setWallets(prev => prev.filter(w => w.id !== wallet.id));
    if (selectedWalletId === wallet.id) {
      setSelectedWalletId('ALL');
    }

    if (supabaseRest) {
      try {
        await supabaseRest(`petty_cash_wallets?id=eq.${encodeURIComponent(wallet.id)}`, 'DELETE');
      } catch (err) {
        console.error('Supabase DELETE petty_cash_wallets error:', err);
      }
    }
    showToast(`Dompet Kas "${wallet.name}" berhasil dihapus.`);
  };
  
  const handleDeleteTx = async (tx) => {
    setTransactions(prev => prev.filter(t => t.id !== tx.id));
    if (supabaseRest) {
      try {
        await supabaseRest(`petty_cash_transactions?id=eq.${encodeURIComponent(tx.id)}`, 'DELETE');
      } catch (err) {
        console.error('Supabase DELETE petty_cash_transactions error:', err);
      }
    }
    showToast(`Transaksi Petty Cash ${tx.id} dihapus.`);
  };

  const applyPettyCashEffect = async (tx) => {
    const wallet = wallets.find(w => w.id === tx.walletId);
    if (!wallet) return;

    const delta = tx.type === 'Topup' ? tx.amount : -tx.amount;
    const newBalance = (Number(wallet.balance) || 0) + delta;

    setWallets(prev => prev.map(w => {
      if (w.id !== tx.walletId) return w;
      return { ...w, balance: newBalance };
    }));
// Update saldo dompet di Supabase (petty_cash_wallets)
    if (supabaseRest) {
      try {
        await supabaseRest(`petty_cash_wallets?id=eq.${encodeURIComponent(wallet.id)}`, 'PATCH', {
          balance: newBalance
        });
      } catch (err) {
        console.error('Supabase PATCH petty_cash_wallets error:', err);
      }
    }

    const isSiteWallet = Boolean(wallet.projectId);
    const walletAccountCode = isSiteWallet ? '1-1004' : '1-1003';
    const walletAccountName = isSiteWallet ? 'Petty Cash Lapangan Proyek' : 'Petty Cash Kantor';

   if (tx.type === 'Expense') {
      if (wallet.projectId) {
        setProjects(prev => prev.map(p => {
          if (p.id !== wallet.projectId) return p;
          const cats = p.rabCategories || p.rab_categories || [];
          const targetIdx = cats.length > 4 ? 4 : 0; // aman untuk mode Global (1 baris) maupun Detail
          const updatedCats = cats.map((c, idx) =>
            idx === targetIdx ? { ...c, actual: (Number(c.actual) || 0) + tx.amount } : c
          );
          return { ...p, rabCategories: updatedCats };
        }));
      }

      recordJournalEntry({
        date: tx.date,
        ref: tx.id,
        description: `Petty Cash (${wallet.name}): ${tx.description}`,
        source: 'Petty Cash Module',
        lines: [
          {
            accountCode: isSiteWallet ? '5-1004' : '6-1003',
            accountName: isSiteWallet ? 'HPP - Operasional & Transportasi Lapangan' : 'Beban Listrik, Air, Internet & ATK Kantor',
            debit: tx.amount,
            credit: 0
          },
          { accountCode: walletAccountCode, accountName: walletAccountName, debit: 0, credit: tx.amount }
        ]
      });
    } else {
      recordJournalEntry({
        date: tx.date,
        ref: tx.id,
        description: `Top-up ${wallet.name}`,
        source: 'Petty Cash Module',
        lines: [
          { accountCode: walletAccountCode, accountName: walletAccountName, debit: tx.amount, credit: 0 },
          { accountCode: '1-1002', accountName: 'Bank BCA Operasional (604-088-9921)', debit: 0, credit: tx.amount }
        ]
      });
    }

    showToast(`Transaksi Petty Cash ${tx.id} disetujui & masuk Jurnal Umum.`);
  };

 const handleApproveTx = async (tx) => {
    if (!canApprove || tx.status === 'Approved') return;
    setTransactions(prev => prev.map(t => t.id === tx.id ? { ...t, status: 'Approved' } : t));

    if (supabaseRest) {
      try {
        await supabaseRest(`petty_cash_transactions?id=eq.${encodeURIComponent(tx.id)}`, 'PATCH', {
          status: 'Approved'
        });
      } catch (err) {
        console.error('Supabase PATCH approve petty_cash_transactions error:', err);
      }
    }

    await applyPettyCashEffect({ ...tx, status: 'Approved' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Petty Cash Kantor & Kas Lapangan Multi-Proyek</h3>
          <p className="text-xs text-slate-500">Pemisahan mutasi kas kecil kantor dengan kas operasional masing-masing proyek di lapangan</p>
        </div>
        {canCreate && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowWalletModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Dompet Kas</span>
            </button>
            <button
              onClick={() => {
                if (wallets.length === 0) {
                  showToast('Buat Dompet Kas terlebih dahulu!');
                  setShowWalletModal(true);
                  return;
                }
                setTxForm(prev => ({
                  ...prev,
                  walletId: prev.walletId && wallets.some(w => w.id === prev.walletId) ? prev.walletId : wallets[0].id
                }));
                setShowTxModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Transaksi / Top-Up Kas</span>
            </button>
          </div>
        )}
      </div>

      {/* WALLET CARDS (KANTOR + MULTI-PROYEK) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {wallets.map(w => {
          const isOffice = !w.projectId;
          const pct = Math.min(100, Math.round((w.balance / w.limit) * 100));
          return (
            <div
              key={w.id}
              onClick={() => setSelectedWalletId(selectedWalletId === w.id ? 'ALL' : w.id)}
              className={`cursor-pointer p-5 rounded-2xl border transition-all ${
                selectedWalletId === w.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-amber-400'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-2">
                <span className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  isOffice
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {isOffice ? 'Kas Kantor' : `Kas Proyek (${w.projectId})`}
                </span>
                <div className="flex items-center gap-2">
                  <span className={selectedWalletId === w.id ? 'text-slate-400' : 'text-slate-500'}>
                    Plafon: {formatIDR(w.limit)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteWallet(e, w)}
                    className={`p-1 rounded-lg transition-colors ${
                      selectedWalletId === w.id
                        ? 'text-rose-300 hover:bg-rose-500/20 hover:text-rose-200'
                        : 'text-rose-500 hover:bg-rose-50 hover:text-rose-700'
                    }`}
                    title={`Hapus Dompet ${w.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="font-bold text-sm mb-1">{w.name}</div>
              <div className={`text-xs mb-3 ${selectedWalletId === w.id ? 'text-slate-300' : 'text-slate-500'}`}>
                PIC: {w.holder}
              </div>

              <div className={`text-xl font-bold font-mono mb-2 ${selectedWalletId === w.id ? 'text-amber-400' : 'text-slate-900'}`}>
                {formatIDR(w.balance)}
              </div>

              <div className="w-full bg-slate-200/40 rounded-full h-1.5">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* TRANSACTIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
          <div className="font-bold text-slate-900 text-sm">
            Riwayat Mutasi Petty Cash {selectedWalletId !== 'ALL' && `(${wallets.find(w => w.id === selectedWalletId)?.name})`}
          </div>
          {selectedWalletId !== 'ALL' && (
            <button onClick={() => setSelectedWalletId('ALL')} className="text-xs text-amber-600 font-semibold">
              Tampilkan Semua Dompet
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Tanggal & ID</th>
                <th className="px-4 py-3">Dompet Kas</th>
                <th className="px-4 py-3">Keterangan Pengeluaran / Topup</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTx.map(tx => {
                const w = wallets.find(item => item.id === tx.walletId);
                return (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold text-slate-900">{tx.id}</div>
                      <div className="text-xs text-slate-500">{formatDate(tx.date)}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-800">{w?.name}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 text-xs">{tx.category}</div>
                      <div className="text-xs text-slate-500">{tx.description}</div>
                    </td>
                    <td className={`px-4 py-3 text-right font-mono font-bold ${
                      tx.type === 'Topup' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {tx.type === 'Topup' ? `+${formatIDR(tx.amount)}` : `-${formatIDR(tx.amount)}`}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        tx.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                  {tx.status === 'Pending' && canApprove ? (
                    <button
                      onClick={() => handleApproveTx(tx)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      Approve & Jurnal
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Terjurnal</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteTx(tx)}
                    className="p-1 text-rose-500 hover:text-rose-700"
                    title="Hapus Transaksi"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      
    
      {/* MODAL INPUT PETTY CASH */}
      {showTxModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Input Mutasi Petty Cash</h3>
              <button onClick={() => setShowTxModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateTx} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Pilih Dompet Kas</label>
                <select value={txForm.walletId} onChange={e => setTxForm({ ...txForm, walletId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  {wallets.map(w => (
                    <option key={w.id} value={w.id}>{w.name} (Saldo: {formatIDR(w.balance)})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Jenis Transaksi</label>
                  <select value={txForm.type} onChange={e => setTxForm({ ...txForm, type: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Expense">Pengeluaran (Expense)</option>
                    <option value="Topup">Pengisian Saldo (Top-Up)</option>
                  </select>
                </div>
                <div>
                    <label className="block font-medium text-slate-700 mb-1">Nominal (Rp)</label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      placeholder="450.000"
                      value={formatDot(txForm.amount)}
                      onChange={e => setTxForm({ ...txForm, amount: parseDot(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
                </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Kategori Biaya</label>
                <input required type="text" value={txForm.category} onChange={e => setTxForm({ ...txForm, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Keterangan Detail / Nota</label>
                <textarea required rows="2" placeholder="Contoh: Beli sekrup gypsum, lem, dan transport langsir" value={txForm.description} onChange={e => setTxForm({ ...txForm, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowTxModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Transaksi</button>
              </div>
            </form>
          </div>
          </div>
      )}
  {/* MODAL TAMBAH DOMPET KAS BARU */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Tambah Dompet Petty Cash</h3>
              <button onClick={() => setShowWalletModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateWallet} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Dompet Kas</label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Petty Cash Kantor / Kas Lapangan Santika"
                  value={walletForm.name}
                  onChange={e => setWalletForm({ ...walletForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Tipe / Kaitkan ke Proyek (Opsional)</label>
                <select
                  value={walletForm.projectId}
                  onChange={e => setWalletForm({ ...walletForm, projectId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="">Kas Kantor (Umum)</option>
                  {(projects || []).map(p => (
                    <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">PIC / Pemegang Kas</label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Admin Keuangan / Tien Gunari"
                  value={walletForm.holder}
                  onChange={e => setWalletForm({ ...walletForm, holder: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Saldo Awal (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formatDot(walletForm.balance)}
                    onChange={e => setWalletForm({ ...walletForm, balance: parseDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Plafon / Limit (Rp)</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    placeholder="5.000.000"
                    value={formatDot(walletForm.limit)}
                    onChange={e => setWalletForm({ ...walletForm, limit: parseDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowWalletModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Dompet Kas</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. PURCHASE ORDER (PO) VENDOR DENGAN PELACAKAN PEMBAYARAN TERMIN
// ============================================================================

 function PurchaseOrderModule({
  purchaseOrders,
  setPurchaseOrders,
  projects,
  setProjects,
  inventory,
  setInventory,
  coa,
  canCreate,
  canApprove,
  recordJournalEntry,
  journals = [],
  setJournals,
  showToast,
  supabaseRest
}) {
  const [editingPoId, setEditingPoId] = useState(null);
  const [paymentTermType, setPaymentTermType] = useState('CBD'); // CBD | CAD | Tempo | Cicil | Custom
  const [tempoDays, setTempoDays] = useState(30);
  const [payModalPo, setPayModalPo] = useState(null);
  const [selectedBankCode, setSelectedBankCode] = useState('1-1002');
  const applyPaymentTermPreset = (type, totalVal, days = tempoDays) => {
    const val = Number(totalVal) || 0;
    const baseDate = new Date(poForm.poDate || Date.now());
    const addDays = (d) => {
      const x = new Date(baseDate);
      x.setDate(x.getDate() + Number(d || 0));
      return x.toISOString().split('T')[0];
    };

    if (type === 'CBD') {
      return [{ id: `PO-T${Date.now()}`, label: 'Cash Before Delivery (CBD) - 100%', dueDate: poForm.poDate, amount: val, status: 'Unpaid', paidDate: null }];
    }
    if (type === 'CAD') {
      return [{ id: `PO-T${Date.now()}`, label: 'Cash After Delivery (CAD) - 100%', dueDate: addDays(3), amount: val, status: 'Unpaid', paidDate: null }];
    }
    if (type === 'Tempo') {
      return [{ id: `PO-T${Date.now()}`, label: `Tempo Net ${days} Hari`, dueDate: addDays(days), amount: val, status: 'Unpaid', paidDate: null }];
    }
    if (type === 'Cicil') {
      const dp = Math.round(val * 0.3);
      const t2 = Math.round(val * 0.4);
      const t3 = Math.max(0, val - dp - t2);
      return [
        { id: `PO-T${Date.now()}-1`, label: 'Cicilan 1 - DP (30%)', dueDate: poForm.poDate, amount: dp, status: 'Unpaid', paidDate: null },
        { id: `PO-T${Date.now()}-2`, label: 'Cicilan 2 - Saat Kirim (40%)', dueDate: addDays(14), amount: t2, status: 'Unpaid', paidDate: null },
        { id: `PO-T${Date.now()}-3`, label: 'Cicilan 3 - Pelunasan (30%)', dueDate: addDays(30), amount: t3, status: 'Unpaid', paidDate: null }
      ];
    }
    return poForm.installments || [];
  };

  const openEditPoModal = (po) => {
    setEditingPoId(po.id);
    setPoForm({
      vendor: po.vendor || '',
      projectId: po.projectId || po.project_id || '',
      targetType: po.targetType || po.target_type || 'Proyek',
      poDate: po.poDate || po.po_date || new Date().toISOString().split('T')[0],
      itemsSummary: po.itemsSummary || po.items_summary || '',
      totalAmount: po.totalAmount ?? po.total_amount ?? '',
      deliveryStatus: po.deliveryStatus || po.delivery_status || 'Pending',
      installments: Array.isArray(po.installments) ? po.installments : []
    });
    setShowPoModal(true);
  };

  const closePoModal = () => {
    setShowPoModal(false);
    setEditingPoId(null);
    setPaymentTermType('CBD');
    setPoForm({
      vendor: '',
      projectId: '',
      targetType: 'Proyek',
      poDate: new Date().toISOString().split('T')[0],
      itemsSummary: '',
      totalAmount: '',
      deliveryStatus: 'Pending',
      installments: []
    });
  };
 const handleDeletePo = async (po) => {
    const poObj = typeof po === 'string'
      ? (purchaseOrders.find(p => p.id === po) || { id: po, vendor: '' })
      : po;
    if (!poObj?.id) return;
    if (!window.confirm(`Hapus Purchase Order ${poObj.id}${poObj.vendor ? ` (${poObj.vendor})` : ''}?`)) return;
    
     const matchingJournals = (journals || []).filter(j =>
      j.ref === poObj.id || (j.description || '').includes(poObj.id)
    );
    setPurchaseOrders(prev => prev.filter(p => p.id !== poObj.id));
    if (typeof setJournals === 'function') {
      setJournals(prev => prev.filter(j =>
        j.ref !== poObj.id && !(j.description || '').includes(poObj.id)
      ));
    }
    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest('purchase_orders', 'DELETE', null, `?id=eq.${encodeURIComponent(poObj.id)}`);
        for (const j of matchingJournals) {
          if (j.id) {
            await supabaseRest('journal_entries', 'DELETE', null, `?id=eq.${encodeURIComponent(j.id)}`);
          }
        }
      } catch (err) {
        console.error('Supabase DELETE PO error:', err);
      }
    }
    showToast(`PO ${poObj.id} beserta jurnal terkait berhasil dihapus.`);
  };

  const handlePrintPo = (po) => {
    const proj = projects.find(p => p.id === (po.projectId || po.project_id));
    const poDate = po.poDate || po.po_date || new Date().toISOString().split('T')[0];
    const itemsSummary = po.itemsSummary || po.items_summary || '-';
    const totalAmount = Number(po.totalAmount ?? po.total_amount) || 0;
    const installments = Array.isArray(po.installments) ? po.installments : [];

    const rowsHtml = installments.length
      ? installments.map((t, i) => `
          <tr>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${i + 1}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;">${t.label || '-'}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${t.dueDate ? formatDate(t.dueDate) : '-'}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;font-family:monospace;">${formatIDR(t.amount)}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${t.status === 'Paid' ? 'Lunas' : 'Belum Bayar'}</td>
          </tr>
        `).join('')
      : `<tr><td colspan="5" style="border:1px solid #cbd5e1;padding:8px;text-align:center;color:#64748b;">Tidak ada jadwal termin</td></tr>`;

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      showToast('Popup diblokir browser. Izinkan popup untuk mencetak PO.');
      return;
    }
    win.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>Cetak PO - ${po.id}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; padding: 32px; font-size: 13px; }
          h1 { margin: 0; font-size: 20px; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; }
          .grid { display: flex; justify-content: space-between; margin-bottom: 20px; gap: 24px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 16px; }
          .box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; margin-bottom: 16px; }
          .signs { display: flex; justify-content: space-between; margin-top: 56px; text-align: center; }
          .sign-col { width: 200px; }
          .sign-line { border-top: 1px solid #0f172a; margin-top: 64px; padding-top: 4px; font-weight: bold; }
          @media print { body { padding: 16px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>PURCHASE ORDER (PO)</h1>
            <div style="color:#475569;margin-top:4px;">PT Arae Inovasi Indonesia • Interior Design &amp; Build</div>
          </div>
          <div style="text-align:right;">
            <div style="font-family:monospace;font-weight:bold;font-size:15px;">${po.id}</div>
            <div style="color:#475569;margin-top:4px;">Tanggal: ${formatDate(poDate)}</div>
          </div>
        </div>
        <div class="grid">
          <div>
            <div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:bold;">Kepada Supplier / Vendor</div>
            <div style="font-weight:bold;font-size:15px;margin-top:2px;">${po.vendor || '-'}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:bold;">Proyek / Tujuan</div>
            <div style="font-weight:bold;margin-top:2px;">${proj ? `${proj.id} - ${proj.name}` : (po.targetType || po.target_type || 'Stok Gudang / Kantor')}</div>
          </div>
        </div>
        <div class="box">
          <div style="font-size:11px;color:#64748b;text-transform:uppercase;font-weight:bold;margin-bottom:4px;">Rincian Item / Material</div>
          <div style="white-space:pre-line;">${itemsSummary}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #0f172a;padding:10px 14px;border-radius:6px;margin-bottom:16px;">
          <div>
            <div style="font-size:11px;color:#475569;">Terbilang:</div>
            <div style="font-style:italic;font-weight:bold;">${typeof terbilang === 'function' ? terbilang(totalAmount) : ''}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px;color:#475569;">Total Nilai PO</div>
            <div style="font-family:monospace;font-size:18px;font-weight:bold;">${formatIDR(totalAmount)}</div>
          </div>
        </div>
        <div style="font-size:12px;font-weight:bold;margin-bottom:4px;">Skema Pembayaran / Termin Supplier</div>
        <table>
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #cbd5e1;padding:6px 8px;width:36px;">No</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Keterangan Term</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;width:110px;">Jatuh Tempo</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;width:140px;">Nominal</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;width:100px;">Status</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="signs">
          <div class="sign-col"><div>Disetujui Oleh,</div><div class="sign-line">PT Arae Inovasi Indonesia</div></div>
          <div class="sign-col"><div>Diterima Oleh Supplier,</div><div class="sign-line">${po.vendor || 'Supplier'}</div></div>
        </div>
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    win.document.close();
  };
  const [showPoModal, setShowPoModal] = useState(false);
  const [poForm, setPoForm] = useState({
    vendor: '',
    targetType: 'Warehouse Stock',
    projectId: projects[0]?.id || '',
    itemsSummary: '',
    items: [
      { id: `ITEM-${Date.now()}`, name: '', qty: 1, unit: 'Lembar', unitPrice: '' }
    ],
    totalAmount: '',
    installments: [
      { id: 'TERM-1', label: 'Pembayaran Penuh 100%', dueDate: new Date().toISOString().split('T')[0], amount: '', status: 'Unpaid', paidDate: null }
    ]
  });

  // Helper untuk menambah, mengubah, dan menghapus baris material PO
  const addPoItemRow = () => {
    setPoForm(prev => ({
      ...prev,
      items: [
        ...(prev.items || []),
        { id: `ITEM-${Date.now()}-${Math.floor(Math.random() * 100)}`, name: '', qty: 1, unit: 'Pcs', unitPrice: '' }
      ]
    }));
  };

  const updatePoItemRow = (idx, field, value) => {
    setPoForm(prev => {
      const nextItems = (prev.items || []).map((row, i) =>
        i === idx ? { ...row, [field]: value } : row
      );
      const calcTotal = nextItems.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0);
      const calcSummary = nextItems
        .filter(it => (it.name || '').trim())
        .map(it => `${it.name} ${it.qty} ${it.unit}`)
        .join(', ');
      return {
        ...prev,
        items: nextItems,
        totalAmount: calcTotal > 0 ? calcTotal : prev.totalAmount,
        itemsSummary: calcSummary || prev.itemsSummary
      };
    });
  };

  const removePoItemRow = (idx) => {
    setPoForm(prev => {
      const nextItems = (prev.items || []).filter((_, i) => i !== idx);
      const calcTotal = nextItems.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0);
      return {
        ...prev,
        items: nextItems,
        totalAmount: calcTotal > 0 ? calcTotal : prev.totalAmount
      };
    });
  };

  // Fungsi untuk menerima barang dari PO dan langsung menambah stok gudang (Supabase + State)
  const handleReceivePoToStock = async (po) => {
    if (!po || (po.deliveryStatus || po.delivery_status) === 'Received') return;

    // 1. Update status pengiriman PO menjadi 'Received'
    setPurchaseOrders(prev => prev.map(item =>
      item.id === po.id ? { ...item, deliveryStatus: 'Received', delivery_status: 'Received' } : item
    ));

    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest('purchase_orders', 'PATCH', { delivery_status: 'Received' }, `?id=eq.${encodeURIComponent(po.id)}`);
      } catch (err) {
        console.error('Supabase PATCH purchase_orders delivery_status error:', err);
      }
    }

    // 2. Masukkan daftar material PO ke Stok Gudang (inventory_items)
    const poItems = Array.isArray(po.items) && po.items.length > 0 ? po.items : [];
    for (const poItem of poItems) {
      const qtyToAdd = Number(poItem.qty || poItem.quantity) || 0;
      if (qtyToAdd <= 0) continue;

      const unitPrice = Number(poItem.unitPrice || poItem.price || poItem.unitCost) || 0;
      const itemName = (poItem.name || poItem.description || 'Material PO').trim();
      const itemSku = (poItem.sku || `MAT-${String(Date.now()).slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`).trim().toUpperCase();

      const existingItem = (inventory || []).find(
        inv =>
          (poItem.sku && inv.sku?.toUpperCase() === itemSku) ||
          inv.name?.toLowerCase() === itemName.toLowerCase()
      );

      if (existingItem) {
        const newStock = (Number(existingItem.stock) || 0) + qtyToAdd;
        setInventory(prev => prev.map(inv =>
          inv.id === existingItem.id ? { ...inv, stock: newStock } : inv
        ));
        if (typeof supabaseRest === 'function') {
          try {
            await supabaseRest('inventory_items', 'PATCH', { stock: newStock }, `?id=eq.${encodeURIComponent(existingItem.id)}`);
          } catch (err) {
            console.error('Supabase PATCH inventory_items error:', err);
          }
        }
      } else {
        const newInvItem = {
          id: `INV-${String(Date.now()).slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
          sku: itemSku,
          name: itemName,
          category: poItem.category || 'Material PO',
          unit: poItem.unit || 'Pcs',
          stock: qtyToAdd,
          minStock: 5,
          unitCost: unitPrice
        };
        setInventory(prev => [...prev, newInvItem]);
        if (typeof supabaseRest === 'function') {
          try {
            await supabaseRest('inventory_items', 'POST', {
              id: newInvItem.id,
              sku: newInvItem.sku,
              name: newInvItem.name,
              category: newInvItem.category,
              unit: newInvItem.unit,
              stock: newInvItem.stock,
              min_stock: newInvItem.minStock,
              unit_cost: newInvItem.unitCost
            });
          } catch (err) {
            console.error('Supabase POST inventory_items error:', err);
          }
        }
      }
    }

    showToast(`PO ${po.id} diterima! ${poItems.length} item material berhasil masuk Stok Gudang.`);
  };

  const handleCreatePo = async (e) => {
    e.preventDefault();
    const total = Number(poForm.totalAmount) || 0;
    const rawInstallments = Array.isArray(poForm.installments) ? poForm.installments : [];
    const installments = rawInstallments.length > 0
      ? rawInstallments.map((t, idx) => ({
          id: t.id || `TERM-${idx + 1}`,
          label: t.label || `Termin ${idx + 1}`,
          dueDate: t.dueDate || new Date().toISOString().split('T')[0],
          amount: Number(t.amount) || 0,
          status: t.status || 'Unpaid',
          paidDate: t.paidDate || null
        }))
      : [
          { id: 'TERM-1', label: 'Pembayaran Penuh 100%', dueDate: new Date().toISOString().split('T')[0], amount: total, status: 'Unpaid', paidDate: null }
        ];
    const totalScheduled = installments.reduce((s, t) => s + (Number(t.amount) || 0), 0);
    if (total > 0 && totalScheduled > total) {
      showToast(`Gagal! Total termin (${formatIDR(totalScheduled)}) melebihi total nilai PO (${formatIDR(total)}).`);
      return;
    }

    const cleanItems = (poForm.items || [])
      .filter(it => (it.name || '').trim())
      .map(it => ({
        name: it.name.trim(),
        qty: Number(it.qty) || 0,
        unit: it.unit || 'Pcs',
        unitPrice: Number(it.unitPrice) || 0
      }));
    const computedSummary = cleanItems.length > 0
      ? cleanItems.map(it => `${it.name} ${it.qty} ${it.unit}`).join(', ')
      : poForm.itemsSummary;

    if (editingPoId) {
      const updated = {
        ...poForm,
        id: editingPoId,
        projectId: poForm.targetType === 'Project' ? poForm.projectId : null,
        items: cleanItems,
        itemsSummary: computedSummary,
        totalAmount: total,
        installments
      };
      setPurchaseOrders(prev => prev.map(p => (p.id === editingPoId ? { ...p, ...updated } : p)));
      closePoModal();
      showToast(`PO ${editingPoId} berhasil diperbarui!`);
      if (typeof supabaseRest === 'function') {
        try {
          await supabaseRest('purchase_orders', 'PATCH', toDbPo(updated), `?id=eq.${encodeURIComponent(editingPoId)}`);
        } catch (err) {
          console.error('Supabase PATCH PO error:', err);
          showToast(`Peringatan: PO diperbarui lokal, gagal sinkron ke server.`);
        }
      }
      return;
    }

    const created = {
      id: `PO/ARK/2026/12/0${45 + purchaseOrders.length}`,
      vendor: poForm.vendor,
      projectId: poForm.targetType === 'Project' ? poForm.projectId : null,
      targetType: poForm.targetType,
      date: new Date().toISOString().split('T')[0],
      items: cleanItems,
      itemsSummary: computedSummary,
      totalAmount: total,
      deliveryStatus: 'Pending',
      installments
    };

    setPurchaseOrders(prev => [created, ...prev]);
    closePoModal();
    showToast(`Purchase Order ${created.id} ke ${created.vendor} berhasil diterbitkan!`);
    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest('purchase_orders', 'POST', toDbPo(created));
      } catch (err) {
        console.error('Supabase POST PO error:', err);
        showToast('Peringatan: PO tersimpan lokal, gagal sinkron ke server.');
      }
    }
  };

  const addPoInstallmentRow = () => {
    setPoForm(prev => ({
      ...prev,
      installments: [
        ...(prev.installments || []),
        {
          id: `TERM-${Date.now()}`,
          label: `Termin ${(prev.installments || []).length + 1}`,
          dueDate: new Date().toISOString().split('T')[0],
          amount: '',
          status: 'Unpaid',
          paidDate: null
        }
      ]
    }));
  };

  const updatePoInstallmentRow = (idx, field, value) => {
    setPoForm(prev => ({
      ...prev,
      installments: (prev.installments || []).map((row, i) =>
        i === idx ? { ...row, [field]: value } : row
      )
    }));
  };

  const removePoInstallmentRow = (idx) => {
    setPoForm(prev => ({
      ...prev,
      installments: (prev.installments || []).filter((_, i) => i !== idx)
    }));
  };
const openEditPo = (po) => {
    setEditingPoId(po.id);
    setPoForm({
      vendor: po.vendor || '',
      targetType: po.targetType || 'Project',
      projectId: po.projectId || projects[0]?.id || '',
      itemsSummary: po.itemsSummary || '',
      totalAmount: po.totalAmount ?? '',
      installments: Array.isArray(po.installments) && po.installments.length > 0
        ? po.installments.map((t, idx) => ({
            id: t.id || `TERM-${idx + 1}`,
            label: t.label || `Termin ${idx + 1}`,
            dueDate: t.dueDate || new Date().toISOString().split('T')[0],
            amount: t.amount ?? '',
            status: t.status || 'Unpaid',
            paidDate: t.paidDate || null
          }))
        : [
            { id: 'TERM-1', label: 'Pembayaran Penuh 100%', dueDate: new Date().toISOString().split('T')[0], amount: po.totalAmount ?? '', status: 'Unpaid', paidDate: null }
          ]
    });
    setShowPoModal(true);
  };
  const toDbPo = (po) => ({
    id: po.id,
    vendor: po.vendor,
    project_id: po.projectId || null,
    target_type: po.targetType || 'Project',
    po_date: po.poDate || po.date || new Date().toISOString().split('T')[0],
    items_summary: po.itemsSummary || '',
    total_amount: Number(po.totalAmount) || 0,
    delivery_status: po.deliveryStatus || 'Pending',
    installments: Array.isArray(po.installments) ? po.installments : []
  });

 const handlePayInstallment = async (po, termId, bankCode = selectedBankCode) => {
    if (!canApprove) return;
    const term = po.installments.find(t => t.id === termId);
    if (!term || term.status === 'Paid') return;
    const today = new Date().toISOString().split('T')[0];

    const updatedInstallments = po.installments.map(t =>
      t.id === termId ? { ...t, status: 'Paid', paidDate: today } : t
    );

    setPurchaseOrders(prev => prev.map(item => {
      if (item.id !== po.id) return item;
      return { ...item, installments: updatedInstallments };
    }));

    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest(
          `purchase_orders?id=eq.${encodeURIComponent(po.id)}`,
          'PATCH',
          { installments: updatedInstallments }
        );
      } catch (err) {
        console.error('Supabase PATCH PO installment error:', err);
        showToast('Peringatan: Status bayar PO tersimpan lokal, gagal sinkron ke server.');
      }
    }

    if (typeof recordJournalEntry === 'function') {
      const selectedBank = resolveBankAccount(coa, bankCode);
      recordJournalEntry({
        date: today,
        ref: po.id,
        description: `Pembayaran ${term.label} - ${po.vendor} (${po.id}) — ${selectedBank.name}`,
        source: 'Purchase Order',
        lines: [
          { accountCode: '5-1001', accountName: 'HPP Material & Bahan Baku Proyek', debit: Number(term.amount) || 0, credit: 0 },
          { accountCode: selectedBank.code, accountName: selectedBank.name, debit: 0, credit: Number(term.amount) || 0 }
        ]
      });
    }

   // Add to Project Actual RAB if PO is allocated directly to a project
    const poTargetType = po.targetType || po.target_type;
    const poProjectId = po.projectId || po.project_id;
    if (poTargetType === 'Project' && poProjectId) {
      let updatedCatsForDb = null;
      setProjects(prev => prev.map(p => {
        if (p.id !== poProjectId) return p;
        const cats = p.rabCategories || p.rab_categories || [];
        // Index 0 matches both Lump Sum (1 row) and Detail mode's "Material Utama"
        const updatedCats = cats.map((c, idx) =>
          idx === 0 ? { ...c, actual: (Number(c.actual) || 0) + (Number(term.amount) || 0) } : c
        );
        updatedCatsForDb = updatedCats;
        return { ...p, rabCategories: updatedCats };
      }));

      if (typeof supabaseRest === 'function' && updatedCatsForDb) {
        await supabaseRest('projects', 'PATCH', {
          rab_categories: updatedCatsForDb,
        }, `?id=eq.${encodeURIComponent(poProjectId)}`);
      }
    }
   
    setPayModalPo(null);
    showToast(`Pembayaran ${term.label} (${po.id}) berhasil dicatat!`);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Purchase Order (PO) & Pelacakan Termin Vendor</h3>
          <p className="text-xs text-slate-500">Kontrol pembelian material ke supplier/subkontraktor dengan pembayaran bertahap (DP, Termin, Retensi)</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowPoModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Purchase Order Baru</span>
          </button>
        )}
      </div>
      <div className="space-y-4">
        {purchaseOrders.map(po => {
        const paidSum = po.installments.filter(t => t.status === 'Paid').reduce((s, t) => s + t.amount, 0);
        const proj = projects.find(p => p.id === po.projectId);
        return (
          <div key={po.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            {/* Compact Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">{po.id}</span>
                  <span className="font-bold text-slate-900 text-sm">{po.vendor}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                    {po.targetType === 'Project' ? (proj?.id || po.projectId || 'Proyek') : 'Stok Gudang'}
                  </span>
                </div>
                {po.itemsSummary && <p className="text-xs text-slate-500 mt-0.5 truncate max-w-xl">{po.itemsSummary}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-bold font-mono text-slate-900">{formatIDR(po.totalAmount)}</div>
                  <div className="text-[11px] text-emerald-600 font-medium">Terbayar: {formatIDR(paidSum)}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  {(po.targetType || po.target_type) === 'Project' ? (
                            <span className="px-2 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-semibold">
                              Langsung Proyek
                            </span>
                          ) : (po.deliveryStatus || po.delivery_status) !== 'Received' ? (
                            <button
                              type="button"
                              onClick={() => handleReceivePoToStock(po)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              Terima ke Gudang
                            </button>
                          ) : (
                            <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                              Masuk Gudang
                            </span>
                          )}
                  <button
                    type="button"
                    onClick={() => openEditPo(po)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit PO
                  </button>
                    <button
                    type="button"
                    onClick={() => handleDeletePo(po)}
                    className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrintPo(po)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                  >
                    Cetak PO A4
                  </button>
                </div>
              </div>
            </div>

            {/* Compact Termin List */}
            <div className="border-t border-slate-100 pt-2 divide-y divide-slate-100">
              {po.installments.map(term => (
                <div key={term.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      term.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {term.status}
                    </span>
                    <span className="font-medium text-slate-800">{term.label}</span>
                    <span className="text-slate-400">• {term.dueDate || '-'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-slate-900">{formatIDR(term.amount)}</span>
                    {term.status !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() => {
  setSelectedBankCode('1-1002');
  setPayModalPo({ po, term });
}}
                        className="px-3 py-1 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-800"
                      >
                        Bayar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      </div>

      {/* MODAL BUAT PO BARU */}
      {showPoModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">
    {editingPoId ? `Edit Purchase Order (${editingPoId})` : 'Buat Purchase Order (PO) Vendor'}
  </h3>
              <button onClick={closePoModal}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreatePo} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Vendor / Supplier</label>
                <input required type="text" placeholder="PT Taco Anugerah Corporindo" value={poForm.vendor} onChange={e => setPoForm({ ...poForm, vendor: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Alokasi Pembelian</label>
                  <select value={poForm.targetType} onChange={e => setPoForm({ ...poForm, targetType: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Project">Langsung Proyek</option>
                    <option value="Warehouse Stock">Stok Gudang Utama</option>
                  </select>
                </div>
                {poForm.targetType === 'Project' && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Pilih Proyek</label>
                    <select value={poForm.projectId} onChange={e => setPoForm({ ...poForm, projectId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                      {projects.map(p => <option key={p.id} value={p.id}>{p.id}</option>)}
                    </select>
                    
                  </div>
                )}
              </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-medium text-slate-700">Daftar Material PO</label>
                  <button
                    type="button"
                    onClick={addPoItemRow}
                    className="text-xs font-semibold text-amber-600 hover:underline"
                  >
                    + Tambah Material
                  </button>
                </div>
                <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                  {(poForm.items || []).map((it, idx) => (
                    <div key={it.id || idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <input
                        type="text"
                        placeholder="Nama material (mis: HPL Taco)"
                        value={it.name}
                        onChange={e => updatePoItemRow(idx, 'name', e.target.value)}
                        className="col-span-5 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={it.qty}
                        onChange={e => updatePoItemRow(idx, 'qty', e.target.value)}
                        className="col-span-2 px-2 py-1.5 border border-slate-300 rounded-lg text-xs text-center"
                      />
                      <input
                        type="text"
                        placeholder="Sat"
                        value={it.unit}
                        onChange={e => updatePoItemRow(idx, 'unit', e.target.value)}
                        className="col-span-2 px-2 py-1.5 border border-slate-300 rounded-lg text-xs text-center"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Harga"
                        value={formatDot(it.unitPrice)}
                        onChange={e => updatePoItemRow(idx, 'unitPrice', parseDot(e.target.value))}
                        className="col-span-2 px-2 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => removePoItemRow(idx)}
                        className="col-span-1 text-rose-600 hover:text-rose-800 text-center font-bold"
                        title="Hapus Baris"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Ringkasan / Catatan Tambahan</label>
                <textarea rows="1" placeholder="Otomatis terisi dari daftar material di atas" value={poForm.itemsSummary} onChange={e => setPoForm({ ...poForm, itemsSummary: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs" />
              </div>
              <div>
              <label className="block font-medium text-slate-700 mb-1">Total Nilai PO (Rp)</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="10.000.000"
                value={formatDot(poForm.totalAmount)}
                onChange={e => setPoForm({ ...poForm, totalAmount: parseDot(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">Jadwal Termin Pembayaran (Manual)</label>
                <button
                  type="button"
                  onClick={addPoInstallmentRow}
                  className="text-xs font-semibold text-slate-900 hover:underline"
                >
                  + Tambah Termin
                </button>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {(poForm.installments || []).map((t, idx) => (
                  <div key={t.id || idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      required
                      type="text"
                      placeholder="Keterangan (mis: DP 30%)"
                      value={t.label}
                      onChange={e => updatePoInstallmentRow(idx, 'label', e.target.value)}
                      className="col-span-5 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                    />
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      placeholder="Nominal Rp"
                      value={formatDot(t.amount)}
                      onChange={e => updatePoInstallmentRow(idx, 'amount', parseDot(e.target.value))}
                      className="col-span-3 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                    />
                    <input
                      type="date"
                      value={t.dueDate || ''}
                      onChange={e => updatePoInstallmentRow(idx, 'dueDate', e.target.value)}
                      className="col-span-3 px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removePoInstallmentRow(idx)}
                      className="col-span-1 text-rose-600 hover:text-rose-800 text-center font-bold"
                      title="Hapus Termin"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closePoModal} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">{editingPoId ? 'Simpan Perubahan PO' : 'Terbitkan PO'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Pilih Rekening Bank untuk Pembayaran Termin PO */}
      {payModalPo && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Pembayaran Termin PO</h3>
            <p className="text-xs text-slate-600">
              {payModalPo.po.id} — {payModalPo.term.label} ({payModalPo.po.vendor})<br />
              Nominal: <strong className="font-mono">{formatIDR(payModalPo.term.amount)}</strong>
            </p>
            <BankSelect
              coa={coa}
              value={selectedBankCode}
              onChange={setSelectedBankCode}
              label="Pilih Rekening Bank Sumber"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModalPo(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handlePayInstallment(payModalPo.po, payModalPo.term.id, selectedBankCode)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Konfirmasi Bayar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODUL PENGELUARAN LANGSUNG (OPERASIONAL, PROYEK & ASET / CICILAN)
// ============================================================================
function ExpensesModule({
  projects = [],
  setProjects,
  coa = [],
  journals = [],
  setJournals,
  canCreate = true,
  recordJournalEntry,
  showToast,
  supabaseRest,
}) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    payee: '',
    description: '',
    amount: '',
    categoryType: 'Operational', // Operational | Project | Asset
    expenseAccountCode: '6-1001',
    paymentType: 'Full', // Full | Installment
    downPayment: '',
    bankCode: '1-1002',
    projectId: projects[0]?.id || '',
  });

  // Load relevant COA accounts (Asset 1-2xxx, HPP 5-xxxx, Operational 6-xxxx)
  const assetAccounts = (coa || []).filter(a => String(a.code || '').startsWith('1-2'));
  const hppAccounts = (coa || []).filter(a => String(a.code || '').startsWith('5-'));
  const opAccounts = (coa || []).filter(a => String(a.code || '').startsWith('6-'));

  const fallbackOp = [
    { code: '6-1001', name: 'Beban Gaji & Tunjangan' },
    { code: '6-1002', name: 'Beban Listrik, Air & Internet' },
    { code: '6-1003', name: 'Beban ATK & Perlengkapan Kantor' },
    { code: '6-1004', name: 'Beban Pemeliharaan (Service Motor, AC, dll)' },
    { code: '6-1005', name: 'Beban Transportasi & Bensin' },
    { code: '6-1006', name: 'Beban Sewa Kantor / Workshop' },
  ];
  const fallbackHpp = [
    { code: '5-1001', name: 'HPP Material & Bahan Baku Proyek' },
    { code: '5-1002', name: 'HPP Upah Tukang & Subkontraktor (SPK)' },
  ];
  const fallbackAsset = [
    { code: '1-2001', name: 'Aset Tetap — Peralatan Kantor & Gadget' },
    { code: '1-2002', name: 'Aset Tetap — Kendaraan Operasional' },
    { code: '1-2003', name: 'Aset Tetap — Mesin & Peralatan Workshop / AC' },
  ];

  const getAccountOptions = () => {
    if (form.categoryType === 'Asset') return assetAccounts.length > 0 ? assetAccounts : fallbackAsset;
    if (form.categoryType === 'Project') return hppAccounts.length > 0 ? hppAccounts : fallbackHpp;
    return opAccounts.length > 0 ? opAccounts : fallbackOp;
  };
  const accountOptions = getAccountOptions();

  // Show journals created by this module
  const expenseJournals = (journals || []).filter(j => j.source === 'Pengeluaran Module');
  const totalExpenses = expenseJournals.reduce((sum, j) => {
    const debitLine = (j.lines || []).find(l => Number(l.debit) > 0);
    return sum + (Number(debitLine?.debit) || 0);
  }, 0);

  const handleCategoryChange = (nextType) => {
    let defaultCode = '6-1001';
    if (nextType === 'Asset') defaultCode = assetAccounts[0]?.code || '1-2001';
    if (nextType === 'Project') defaultCode = hppAccounts[0]?.code || '5-1001';
    if (nextType === 'Operational') defaultCode = opAccounts[0]?.code || '6-1001';
    setForm(prev => ({ ...prev, categoryType: nextType, expenseAccountCode: defaultCode }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(String(form.amount).replace(/\D/g, '')) || 0;
    if (amount <= 0) {
      showToast?.('Nominal pengeluaran harus lebih dari 0.');
      return;
    }

    const dp =
      form.paymentType === 'Installment'
        ? Math.min(amount, Number(String(form.downPayment).replace(/\D/g, '')) || 0)
        : amount;
    const remainingDebt = Math.max(0, amount - dp);

    const expAcc =
      accountOptions.find(a => a.code === form.expenseAccountCode) || accountOptions[0];
    const selectedBank = resolveBankAccount(coa, form.bankCode);
    const refId = `EXP-${Date.now().toString().slice(-6)}`;
    const projectTag =
      form.categoryType === 'Project' && form.projectId ? ` [${form.projectId}]` : '';
    const paymentTag =
      form.paymentType === 'Installment'
        ? ` [Cicilan — DP ${formatIDR(dp)}, Hutang ${formatIDR(remainingDebt)}]`
        : ` (${selectedBank.name})`;
    const descText = `${form.description || 'Pengeluaran Langsung'}${
      form.payee ? ` — ${form.payee}` : ''
    }${projectTag}${paymentTag}`;

    // Build balanced journal lines
    const lines = [
      {
        accountCode: expAcc.code,
        accountName: expAcc.name,
        debit: amount,
        credit: 0,
      },
    ];
    if (dp > 0) {
      lines.push({
        accountCode: selectedBank.code,
        accountName: selectedBank.name,
        debit: 0,
        credit: dp,
      });
    }
    if (remainingDebt > 0) {
      lines.push({
        accountCode: '2-1002',
        accountName: 'Hutang Pembelian / Cicilan Aset',
        debit: 0,
        credit: remainingDebt,
      });
    }

    // 1. Post to General Journal (COA, Jurnal & Bank + Laporan & SPT)
    if (typeof recordJournalEntry === 'function') {
      recordJournalEntry({
        date: form.date,
        ref: refId,
        description: descText,
        source: 'Pengeluaran Module',
        lines,
      });
    }

    // 2. If allocated to a Project, update Realisasi Aktual in Proyek & RAB + Supabase
    if (form.categoryType === 'Project' && form.projectId && typeof setProjects === 'function') {
      let updatedCatsForDb = null;
      setProjects(prev =>
        prev.map(p => {
          if (p.id !== form.projectId) return p;
          const cats = p.rabCategories || p.rab_categories || [];
          const updatedCats = cats.map((c, idx) =>
            idx === 0 ? { ...c, actual: (Number(c.actual) || 0) + amount } : c
          );
          updatedCatsForDb = updatedCats;
          return { ...p, rabCategories: updatedCats };
        })
      );

      if (typeof supabaseRest === 'function' && updatedCatsForDb) {
        try {
          await supabaseRest(
            'projects',
            'PATCH',
            { rab_categories: updatedCatsForDb },
            `?id=eq.${encodeURIComponent(form.projectId)}`
          );
        } catch (err) {
          console.error('Supabase PATCH project actual error:', err);
        }
      }
    }

    setShowModal(false);
    setForm({
      date: new Date().toISOString().split('T')[0],
      payee: '',
      description: '',
      amount: '',
      categoryType: 'Operational',
      expenseAccountCode: opAccounts[0]?.code || '6-1001',
      paymentType: 'Full',
      downPayment: '',
      bankCode: '1-1002',
      projectId: projects[0]?.id || '',
    });
    showToast?.(`Pengeluaran ${refId} berhasil dicatat!`);
  };

  const handleDeleteExpense = async (j) => {
    if (!j?.id) return;
    if (!window.confirm(`Hapus pengeluaran "${j.description}"?`)) return;

    setJournals?.(prev => prev.filter(item => item.id !== j.id));
    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest(
          'journal_entries',
          'DELETE',
          null,
          `?id=eq.${encodeURIComponent(j.id)}`
        );
      } catch (err) {
        console.error('Supabase DELETE expense journal error:', err);
      }
    }
    showToast?.('Catatan pengeluaran berhasil dihapus.');
  };

  // --- STATE & HANDLER EDIT PENGELUARAN ---
  const [editingExpense, setEditingExpense] = useState(null);

  const openEditExpense = (j, debitLine) => {
    const creditLine = (j.lines || []).find(l => Number(l.credit) > 0);
    setEditingExpense({
      id: j.id,
      date: j.date || new Date().toISOString().split('T')[0],
      description: j.description || '',
      amount: debitLine?.debit || 0,
      bankCode: creditLine?.accountCode || '1-1002',
      lines: j.lines || [],
    });
  };

  const handleSaveEditExpense = async (e) => {
    e.preventDefault();
    if (!editingExpense?.id) return;
    const newAmt = Number(editingExpense.amount) || 0;
    if (newAmt <= 0) return;

    const selectedBank = (coa || []).find(a => a.code === editingExpense.bankCode);
    const updatedLines = (editingExpense.lines || []).map(l => {
      if (Number(l.credit) > 0) {
        return {
          ...l,
          accountCode: selectedBank ? selectedBank.code : editingExpense.bankCode,
          accountName: selectedBank ? selectedBank.name : l.accountName,
          debit: 0,
          credit: newAmt,
        };
      }
      return {
        ...l,
        debit: Number(l.debit) > 0 ? newAmt : 0,
        credit: 0,
      };
    });

    const updatedEntry = {
      date: editingExpense.date,
      description: editingExpense.description,
      lines: updatedLines,
    };

    setJournals?.(prev =>
      prev.map(item =>
        item.id === editingExpense.id ? { ...item, ...updatedEntry } : item
      )
    );

    if (typeof supabaseRest === 'function') {
      try {
        const dbPayload =
          typeof toDbJournal === 'function'
            ? toDbJournal({ id: editingExpense.id, ...updatedEntry })
            : {
                entry_date: editingExpense.date,
                description: editingExpense.description,
                lines: updatedLines,
              };
        await supabaseRest(
          'journal_entries',
          'PATCH',
          dbPayload,
          `?id=eq.${encodeURIComponent(editingExpense.id)}`
        );
      } catch (err) {
        console.error('Supabase PATCH expense journal error:', err);
      }
    }

    setEditingExpense(null);
    showToast?.('Catatan pengeluaran berhasil diperbarui.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Pengeluaran Operasional, Proyek & Aset
          </h3>
          <p className="text-xs text-slate-500">
            Catat gaji, ATK, listrik, internet, service motor/AC, hingga pembelian aset/gadget (tunai atau cicilan)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[11px] text-slate-500">Total Pengeluaran Tercatat</div>
            <div className="text-base font-bold font-mono text-rose-600">
              {formatIDR(totalExpenses)}
            </div>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
            >
              + Catat Pengeluaran
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Keterangan / Penerima</th>
                <th className="px-4 py-3">Akun Beban / Aset</th>
                <th className="px-4 py-3">Pembayaran</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenseJournals.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-slate-400">
                    Belum ada pengeluaran yang dicatat.
                  </td>
                </tr>
              ) : (
                expenseJournals.map(j => {
                  const debitLine = (j.lines || []).find(l => Number(l.debit) > 0);
                  const creditLines = (j.lines || []).filter(l => Number(l.credit) > 0);
                  return (
                    <tr key={j.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-600">
                        {j.date}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {j.description}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {debitLine
                          ? `${debitLine.accountCode} — ${debitLine.accountName}`
                          : '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {creditLines.length > 0
                          ? creditLines.map(c => c.accountName).join(' + ')
                          : '-'}
                      </td>
                       <td className="px-4 py-3 text-right font-mono font-bold text-rose-600 whitespace-nowrap">
                          {formatIDR(debitLine?.debit || 0)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditExpense(j, debitLine)}
                              className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExpense(j)}
                              className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Catat Pengeluaran / Pembelian Aset
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Jenis Pengeluaran</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'Operational', label: 'Operasional' },
                    { id: 'Project', label: 'Proyek (RAB)' },
                    { id: 'Asset', label: 'Aset / Gadget' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleCategoryChange(opt.id)}
                      className={`py-2 px-2 rounded-xl border font-semibold transition-colors ${
                        form.categoryType === opt.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tanggal</label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Total Harga / Nominal (Rp)</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    placeholder="1.500.000"
                    value={formatDot(form.amount)}
                    onChange={e => setForm({ ...form, amount: parseDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Akun COA ({form.categoryType === 'Asset' ? 'Aset Tetap' : form.categoryType === 'Project' ? 'HPP Proyek' : 'Beban Operasional'})
                </label>
                <select
                  value={form.expenseAccountCode}
                  onChange={e => setForm({ ...form, expenseAccountCode: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  {accountOptions.map(acc => (
                    <option key={acc.code} value={acc.code}>
                      {acc.code} — {acc.name}
                    </option>
                  ))}
                </select>
              </div>

              {form.categoryType === 'Project' && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Pilih Proyek</label>
                  <select
                    value={form.projectId}
                    onChange={e => setForm({ ...form, projectId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.id} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Dibayarkan Kepada (Toko / Vendor / Karyawan)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: PLN / Bengkel Motor / iBox / Karyawan"
                  value={form.payee}
                  onChange={e => setForm({ ...form, payee: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Keterangan</label>
                <input
                  required
                  type="text"
                  placeholder={
                    form.categoryType === 'Asset'
                      ? 'Contoh: Beli iPad Air untuk presentasi klien'
                      : 'Contoh: Gaji Desember / Service AC / ATK Kantor'
                  }
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Metode Pembayaran</label>
                  <select
                    value={form.paymentType}
                    onChange={e => setForm({ ...form, paymentType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    <option value="Full">Lunas / Tunai (Penuh)</option>
                    <option value="Installment">Cicilan / Kredit (DP + Hutang)</option>
                  </select>
                </div>
                {form.paymentType === 'Installment' && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      DP Dibayar Sekarang (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0 (jika tanpa DP)"
                      value={formatDot(form.downPayment)}
                      onChange={e => setForm({ ...form, downPayment: parseDot(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
                )}
              </div>

              <BankSelect
                coa={coa}
                value={form.bankCode}
                onChange={val => setForm({ ...form, bankCode: val })}
                label="Sumber Dana Bank / Kas (Untuk Pembayaran / DP)"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
  {/* MODAL EDIT PENGELUARAN */}
      {editingExpense && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">Edit Pengeluaran</h3>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveEditExpense} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Tanggal</label>
                <input
                  required
                  type="date"
                  value={editingExpense.date}
                  onChange={e => setEditingExpense({ ...editingExpense, date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Keterangan / Penerima</label>
                <input
                  required
                  type="text"
                  value={editingExpense.description}
                  onChange={e => setEditingExpense({ ...editingExpense, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nominal (Rp)</label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  value={formatDot(editingExpense.amount)}
                  onChange={e => setEditingExpense({ ...editingExpense, amount: parsedDot(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <BankSelect
                coa={coa}
                value={editingExpense.bankCode}
                onChange={val => setEditingExpense({ ...editingExpense, bankCode: val })}
                label="Rekening Bank / Pembayaran"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingExpense(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. STOK GUDANG MATERIAL MODULE
// ============================================================================

function InventoryModule({ inventory, setInventory, projects, setProjects, canCreate, canEdit, recordJournalEntry, showToast, supabaseRest }) {
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [itemForm, setItemForm] = useState({
    sku: '',
    name: '',
    category: 'Material Utama',
    unit: 'Lembar',
    stock: '0',
    minStock: '5',
    unitCost: ''
  });
  const [moveForm, setMoveForm] = useState({
    itemId: inventory[0]?.id || '',
    direction: 'OUT',
    qty: 5,
    projectId: projects[0]?.id || '',
    notes: 'Pengambilan material untuk produksi kabinet proyek'
  });

  // Helper format angka dengan titik ribuan
  const formatDot = (val) => {
    const raw = String(val ?? '').replace(/\D/g, '');
    return raw ? Number(raw).toLocaleString('id-ID') : '';
  };
  const parseDot = (val) => String(val ?? '').replace(/\D/g, '');

  const handleCreateItem = async (e) => {
    e.preventDefault();
    const newItem = {
      id: `INV-${String(Date.now()).slice(-4)}`,
      sku: itemForm.sku.trim().toUpperCase(),
      name: itemForm.name.trim(),
      category: itemForm.category.trim() || 'Material Utama',
      unit: itemForm.unit.trim() || 'Pcs',
      stock: Number(itemForm.stock) || 0,
      minStock: Number(itemForm.minStock) || 0,
      unitCost: Number(parseDot(itemForm.unitCost)) || 0
    };

    setInventory(prev => [...prev, newItem]);
    setMoveForm(prev => ({ ...prev, itemId: newItem.id }));

    if (supabaseRest) {
      try {
        await supabaseRest('inventory_items', 'POST', {
          id: newItem.id,
          sku: newItem.sku,
          name: newItem.name,
          category: newItem.category,
          unit: newItem.unit,
          stock: newItem.stock,
          min_stock: newItem.minStock,
          unit_cost: newItem.unitCost
        });
      } catch (err) {
        console.error('Supabase POST inventory_items error:', err);
      }
    }

    setShowAddModal(false);
    setItemForm({ sku: '', name: '', category: 'Material Utama', unit: 'Lembar', stock: '0', minStock: '5', unitCost: '' });
    showToast(`Material "${newItem.name}" berhasil ditambahkan ke gudang!`);
  };

  const handleDeleteItem = async (item) => {
    setInventory(prev => prev.filter(i => i.id !== item.id));
    if (supabaseRest) {
      try {
        await supabaseRest(`inventory_items?id=eq.${encodeURIComponent(item.id)}`, 'DELETE');
      } catch (err) {
        console.error('Supabase DELETE inventory_items error:', err);
      }
    }
    showToast(`Material "${item.name}" dihapus dari gudang.`);
  };

  const handleStockMovement = async (e) => {
    e.preventDefault();
    const item = inventory.find(i => i.id === moveForm.itemId);
    const qtyNum = Number(moveForm.qty) || 0;
    if (!item || qtyNum <= 0) return;

    if (moveForm.direction === 'OUT' && qtyNum > item.stock) {
      showToast(`Stok tidak mencukupi! Sisa stok ${item.name} hanya ${item.stock} ${item.unit}.`, 'error');
      return;
    }

    const totalCost = qtyNum * item.unitCost;
    const today = new Date().toISOString().split('T')[0];
    const newStock = moveForm.direction === 'IN' ? item.stock + qtyNum : item.stock - qtyNum;

    setInventory(prev => prev.map(i => {
      if (i.id !== item.id) return i;
      return { ...i, stock: newStock };
    }));

    if (supabaseRest) {
      try {
        await supabaseRest(`inventory_items?id=eq.${encodeURIComponent(item.id)}`, 'PATCH', {
          stock: newStock
        });
      } catch (err) {
        console.error('Supabase PATCH inventory_items error:', err);
      }
    }

    if (moveForm.direction === 'OUT' && moveForm.projectId) {
      setProjects(prev => prev.map(p => {
        if (p.id !== moveForm.projectId) return p;
        const cats = p.rabCategories || p.rab_categories || [];
        const updatedCats = cats.map((c, idx) =>
          idx === 0 ? { ...c, actual: (Number(c.actual) || 0) + totalCost } : c
        );
        return { ...p, rabCategories: updatedCats };
      }));

      recordJournalEntry({
        date: today,
        ref: `GI-${item.sku}`,
        description: `Pengeluaran Gudang ${qtyNum} ${item.unit} ${item.name} ke Proyek ${moveForm.projectId}`,
        source: 'Inventory Module',
        lines: [
          { accountCode: '5-1001', accountName: 'HPP - Material Utama (Multiplek, Kayu, Besi)', debit: totalCost, credit: 0 },
          { accountCode: '1-1301', accountName: 'Persediaan Material Gudang', debit: 0, credit: totalCost }
        ]
      });
    }

    setShowMoveModal(false);
    showToast(`Mutasi stok ${item.name} (${moveForm.direction === 'IN' ? '+' : '-'}${qtyNum} ${item.unit}) berhasil dicatat.`);
  };

  const totalInventoryValuation = inventory.reduce((s, i) => s + i.stock * i.unitCost, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Manajemen Stok Gudang Material & Workshop</h3>
          <p className="text-xs text-slate-500">
            Total Valuasi Persediaan Gudang: <strong className="text-slate-900">{formatIDR(totalInventoryValuation)}</strong>
          </p>
        </div>
        {(canCreate || canEdit) && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Material Baru</span>
            </button>
            <button
              onClick={() => {
                if (inventory.length === 0) {
                  showToast('Tambahkan material baru terlebih dahulu!');
                  setShowAddModal(true);
                  return;
                }
                setMoveForm(prev => ({
                  ...prev,
                  itemId: prev.itemId && inventory.some(i => i.id === prev.itemId) ? prev.itemId : inventory[0].id
                }));
                setShowMoveModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Barang Masuk / Keluar Proyek</span>
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Kode SKU</th>
                <th className="px-4 py-3">Nama Material / Hardware</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Harga Satuan</th>
                <th className="px-4 py-3 text-center">Stok Tersedia</th>
                <th className="px-4 py-3 text-right">Nilai Persediaan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.map(item => {
                const isLow = item.stock <= item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">{item.sku}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{item.category}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{formatIDR(item.unitCost)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        isLow ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {item.stock} {item.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">
                      {formatIDR(item.stock * item.unitCost)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item)}
                        className="p-1 text-rose-500 hover:text-rose-700"
                        title="Hapus Material"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH MATERIAL BARU */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Tambah Material Gudang</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateItem} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Kode SKU</label>
                  <input required type="text" placeholder="MAT-001" value={itemForm.sku} onChange={e => setItemForm({ ...itemForm, sku: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono uppercase" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Kategori</label>
                  <input required type="text" placeholder="Multiplek / Hardware" value={itemForm.category} onChange={e => setItemForm({ ...itemForm, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Material / Hardware</label>
                <input required type="text" placeholder="Contoh: Multiplek 18mm Meranti" value={itemForm.name} onChange={e => setItemForm({ ...itemForm, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Satuan</label>
                  <input required type="text" placeholder="Lembar" value={itemForm.unit} onChange={e => setItemForm({ ...itemForm, unit: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Stok Awal</label>
                  <input required type="number" min="0" value={itemForm.stock} onChange={e => setItemForm({ ...itemForm, stock: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Min. Stok</label>
                  <input required type="number" min="0" value={itemForm.minStock} onChange={e => setItemForm({ ...itemForm, minStock: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Harga Satuan (Rp)</label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  placeholder="285.000"
                  value={formatDot(itemForm.unitCost)}
                  onChange={e => setItemForm({ ...itemForm, unitCost: parseDot(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Material</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MUTASI BARANG GUDANG */}
      {showMoveModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Mutasi Stok Gudang</h3>
              <button onClick={() => setShowMoveModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleStockMovement} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Jenis Mutasi</label>
                <select value={moveForm.direction} onChange={e => setMoveForm({ ...moveForm, direction: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  <option value="OUT">Barang Keluar ke Proyek (Goods Issue)</option>
                  <option value="IN">Barang Masuk Gudang (Goods Receipt)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Pilih Item Material</label>
                <select value={moveForm.itemId} onChange={e => setMoveForm({ ...moveForm, itemId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  {inventory.map(i => (
                    <option key={i.id} value={i.id}>{i.sku} - {i.name} (Stok: {i.stock} {i.unit})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Jumlah (Qty)</label>
                  <input required type="number" min="1" value={moveForm.qty} onChange={e => setMoveForm({ ...moveForm, qty: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                {moveForm.direction === 'OUT' && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Proyek Tujuan</label>
                    <select value={moveForm.projectId} onChange={e => setMoveForm({ ...moveForm, projectId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                      {projects.map(p => <option key={p.id} value={p.id}>{p.id}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Catatan Surat Jalan</label>
                <input type="text" value={moveForm.notes} onChange={e => setMoveForm({ ...moveForm, notes: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowMoveModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan Mutasi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
// ============================================================================
// 6B. PINJAMAN & PENDANAAN PERUSAHAAN (SUNTIKAN OWNER, BANK, GADAI)
// ============================================================================

function CompanyLoansModule({ loans, setLoans, canCreate, canApprove, recordJournalEntry, showToast, supabaseRest }) {
  const BANK_ACCOUNTS = [
    { code: '1-1002', name: 'Bank BCA ACS' },
    { code: '1-1003', name: 'Bank BCA AII' },
    { code: '1-1004', name: 'Bank Mandiri AII' },
    { code: '1-1005', name: 'Bank BCA HAKU' },
    { code: '1-1001', name: 'Kas Kecil (Petty Cash)' },
  ];

  const [showNewLoanModal, setShowNewLoanModal] = useState(false);
  const [payModalLoan, setPayModalLoan] = useState(null);
  const [payForm, setPayForm] = useState({ principalPaid: '', interestPaid: '', notes: '', bankCode: '1-1002', paidDate: new Date().toISOString().split('T')[0] });
  const [loanForm, setLoanForm] = useState({
    sourceType: 'Owner',
    lenderName: '',
    purpose: '',
    collateral: '',
    disbursementDate: new Date().toISOString().split('T')[0],
    dueDate: '2027-06-30',
    principalAmount: '',
    interestRatePercent: 0,
    bankCode: '1-1002',
  });

  // Ringkasan Pinjaman Perusahaan
  const summary = useMemo(() => {
    const totalFacility = loans.reduce((s, l) => s + l.principalAmount, 0);
    const totalPrincipalPaid = loans.reduce((s, l) => s + l.paidPrincipal, 0);
    const remainingPrincipal = totalFacility - totalPrincipalPaid;
    const totalInterestPaid = loans.reduce((s, l) => s + l.totalInterestPaid, 0);

    const bySource = ['Owner', 'Bank', 'Gadai'].map(src => {
      const list = loans.filter(l => l.sourceType === src);
      const rem = list.reduce((s, l) => s + (l.principalAmount - l.paidPrincipal), 0);
      return { source: src, count: list.length, remaining: rem };
    });

    return { totalFacility, totalPrincipalPaid, remainingPrincipal, totalInterestPaid, bySource };
  }, [loans]);
 // Format angka dengan titik otomatis saat mengetik (contoh: 10000000 -> 10.000.000)
  const formatDot = (val) => {
    const digits = String(val ?? '').replace(/\D/g, '');
    return digits ? Number(digits).toLocaleString('id-ID') : '';
  };
  const parseDot = (val) => Number(String(val ?? '').replace(/\D/g, '')) || 0;

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    const amt = parseDot(loanForm.principalAmount);
    if (amt <= 0) return;

    const coaMapping = {
      Owner: { code: '2-2101', name: 'Hutang Pemegang Saham / Suntikan Dana Owner' },
      Bank: { code: '2-2102', name: 'Hutang Kredit Bank (Modal Kerja / Investasi)' },
      Gadai: { code: '2-2103', name: 'Hutang Gadai Aset / BPKB / Sertifikat' }
    };
    const targetAcc = coaMapping[loanForm.sourceType] || coaMapping.Owner;

    const created = {
      id: `FIN-2026-00${loans.length + 1}`,
      sourceType: loanForm.sourceType,
      lenderName: loanForm.lenderName,
      purpose: loanForm.purpose,
      collateral: loanForm.collateral || 'Tanpa Agunan',
      disbursementDate: loanForm.disbursementDate,
      dueDate: loanForm.dueDate,
      principalAmount: amt,
      paidPrincipal: 0,
      interestRatePercent: Number(loanForm.interestRatePercent) || 0,
      totalInterestPaid: 0,
      coaCode: targetAcc.code,
      status: 'Active',
      payments: []
    };

    setLoans(prev => [created, ...prev]);

    // Persist new company loan to Supabase
    if (supabaseRest) {
      try {
        await supabaseRest('company_loans', 'POST', {
          id: created.id,
          source_type: created.sourceType,
          lender_name: created.lenderName,
          purpose: created.purpose,
          collateral: created.collateral,
          disbursement_date: created.disbursementDate,
          due_date: created.dueDate,
          principal_amount: created.principalAmount,
          paid_principal: created.paidPrincipal,
          interest_rate_percent: created.interestRatePercent,
          total_interest_paid: created.totalInterestPaid,
          coa_code: created.coaCode,
          status: created.status,
          payments: created.payments
        });
      } catch (err) {
        console.error('Supabase POST company_loans error:', err);
        showToast?.(`Gagal simpan pinjaman ke Supabase: ${err.message || err}`);
      }
    }

    const selectedBank = BANK_ACCOUNTS.find(b => b.code === loanForm.bankCode) || BANK_ACCOUNTS[0];

    recordJournalEntry({
      date: created.disbursementDate || new Date().toISOString().split('T')[0],
      ref: created.id,
      description: `Dana Pinjaman / Suntikan Masuk dari ${created.lenderName} (${created.sourceType}) — ${selectedBank.name}`,
      source: 'Company Financing Module',
      lines: [
        { accountCode: selectedBank.code, accountName: selectedBank.name, debit: amt, credit: 0 },
        { accountCode: targetAcc.code, accountName: targetAcc.name, debit: 0, credit: amt },
      ]
    });

    setShowNewLoanModal(false);
    setLoanForm({
      sourceType: 'Owner',
      lenderName: '',
      purpose: '',
      collateral: '',
      disbursementDate: new Date().toISOString().split('T')[0],
      dueDate: '2027-06-30',
      principalAmount: '',
      interestRatePercent: 0,
      bankCode: '1-1002',
    });
    showToast?.(`Dana pinjaman ${created.lenderName} sebesar ${formatIDR(amt)} berhasil dicatat & dijurnal!`);
  };

  const handleRecordRepayment = async (e) => {
    e.preventDefault();
    if (!payModalLoan) return;
    const pPaid = parseDot(payForm.principalPaid);
    const iPaid = parseDot(payForm.interestPaid);
    const totalOut = pPaid + iPaid;
    if (totalOut <= 0) return;

   const paidDate = payForm.paidDate || new Date().toISOString().split('T')[0];
    const coaNames = {
      '2-2101': 'Hutang Pemegang Saham / Suntikan Dana Owner',
      '2-2102': 'Hutang Kredit Bank (Modal Kerja / Investasi)',
      '2-2103': 'Hutang Gadai Aset / BPKB / Sertifikat'
    };

    const nextPaidPrincipal = Math.min(payModalLoan.principalAmount, payModalLoan.paidPrincipal + pPaid);
    const nextTotalInterestPaid = payModalLoan.totalInterestPaid + iPaid;
    const nextStatus = nextPaidPrincipal >= payModalLoan.principalAmount ? 'Paid Off' : 'Active';
    const nextPayments = [
      ...(payModalLoan.payments || []),
      { id: `PAY-${Date.now()}`, date: paidDate, principalPaid: pPaid, interestPaid: iPaid, notes: payForm.notes || 'Pembayaran angsuran' }
    ];

    setLoans(prev => prev.map(l => {
      if (l.id !== payModalLoan.id) return l;
      return {
        ...l,
        paidPrincipal: nextPaidPrincipal,
        totalInterestPaid: nextTotalInterestPaid,
        status: nextStatus,
        payments: nextPayments
      };
    }));

    // Persist repayment to Supabase
    if (supabaseRest) {
      try {
        await supabaseRest(`company_loans?id=eq.${encodeURIComponent(payModalLoan.id)}`, 'PATCH', {
          paid_principal: nextPaidPrincipal,
          total_interest_paid: nextTotalInterestPaid,
          status: nextStatus,
          payments: nextPayments
        });
      } catch (err) {
        console.error('Supabase PATCH company_loans error:', err);
      }
    }

    const journalLines = [];
    if (pPaid > 0) {
      journalLines.push({
        accountCode: payModalLoan.coaCode,
        accountName: coaNames[payModalLoan.coaCode] || 'Hutang Pembiayaan',
        debit: pPaid,
        credit: 0
      });
    }
    if (iPaid > 0) {
      journalLines.push({
        accountCode: '6-2001',
        accountName: 'Beban Bunga Pinjaman Bank & Gadai',
        debit: iPaid,
        credit: 0
      });
    }
    const selectedPayBank = BANK_ACCOUNTS.find(b => b.code === payForm.bankCode) || BANK_ACCOUNTS[0];

    journalLines.push({
      accountCode: selectedPayBank.code,
      accountName: selectedPayBank.name,
      debit: 0,
      credit: totalOut
    });

    recordJournalEntry({
      date: paidDate,
      ref: payModalLoan.id,
      description: `Pembayaran Cicilan Pinjaman ${payModalLoan.lenderName} (Pokok: ${formatIDR(pPaid)}, Bunga: ${formatIDR(iPaid)}) - ${selectedPayBank.name}`,
      source: 'Company Financing Module',
      lines: journalLines
    });

    setPayModalLoan(null);
    setPayForm({ principalPaid: '', interestPaid: '', notes: '', bankCode: '1-1002', paidDate: new Date().toISOString().split('T')[0] });
    showToast(`Pembayaran cicilan sebesar ${formatIDR(totalOut)} berhasil dicatat & dijurnal.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Pinjaman & Pendanaan Perusahaan (Owner, Bank & Gadai)</h3>
          <p className="text-xs text-slate-500">Pencatatan suntikan dana owner, kredit bank, gadai aset, jadwal angsuran pokok/bunga, dan jurnal liabilitas otomatis</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowNewLoanModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Dana Pinjaman / Suntikan Masuk</span>
          </button>
        )}
      </div>

      {/* RINGKASAN PINJAMAN PERUSAHAAN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 mb-1">Total Plafon Dana Masuk</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-slate-900">{formatIDR(summary.totalFacility)}</div>
          <div className="text-[11px] text-slate-500 mt-1">{loans.length} Fasilitas Pendanaan</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 mb-1">Total Pokok Sudah Dibayar</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-emerald-700">{formatIDR(summary.totalPrincipalPaid)}</div>
          <div className="text-[11px] text-emerald-600 mt-1">Mengurangi saldo liabilitas</div>
        </div>
        <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-sm">
          <div className="text-xs text-slate-300 mb-1">Sisa Kewajiban Pokok Pinjaman</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-amber-400">{formatIDR(summary.remainingPrincipal)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Tercatat di Neraca Liabilitas</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 mb-1">Total Beban Bunga / Sewa Modal</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-rose-700">{formatIDR(summary.totalInterestPaid)}</div>
          <div className="text-[11px] text-slate-500 mt-1">Masuk COA 6-2001 (Laba Rugi)</div>
        </div>
      </div>

      {/* BREAKDOWN PER SUMBER DANA (OWNER VS BANK VS GADAI) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summary.bySource.map(item => (
          <div key={item.source} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-900">
                {item.source === 'Owner' ? 'Suntikan Dana Owner' : item.source === 'Bank' ? 'Pinjaman Kredit Bank' : 'Pembiayaan Gadai Aset'}
              </div>
              <div className="text-[11px] text-slate-500">{item.count} fasilitas aktif</div>
            </div>
            <div className="font-mono font-bold text-sm text-slate-900">{formatIDR(item.remaining)}</div>
          </div>
        ))}
      </div>

      {/* LIST FASILITAS PINJAMAN */}
      <div className="space-y-4">
        {loans.map(loan => {
          const remaining = Math.max(0, loan.principalAmount - loan.paidPrincipal);
          const pctPaid = loan.principalAmount > 0 ? Math.round((loan.paidPrincipal / loan.principalAmount) * 100) : 0;

          return (
            <div key={loan.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">{loan.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      loan.sourceType === 'Owner'
                        ? 'bg-blue-100 text-blue-800'
                        : loan.sourceType === 'Bank'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      Sumber: {loan.sourceType}
                    </span>
                    <span className="text-xs font-mono text-slate-500">COA: {loan.coaCode}</span>
                  </div>
                  <h4 className="font-bold text-base text-slate-900">{loan.lenderName}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">Tujuan: {loan.purpose}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Agunan: <strong>{loan.collateral}</strong> • Bunga: <strong>{loan.interestRatePercent}% / thn</strong> • Jatuh Tempo: {formatDate(loan.dueDate)}
                  </p>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-xs text-slate-500">Sisa Kewajiban Pokok</div>
                  <div className="text-xl font-extrabold font-mono text-rose-700">{formatIDR(remaining)}</div>
                  <div className="text-xs text-slate-600">
                    Dari Plafon {formatIDR(loan.principalAmount)} ({pctPaid}% Lunas)
                  </div>
                  {remaining > 0 && canApprove && (
                    <button
                      onClick={() => {
                        setPayModalLoan(loan);
                        setPayForm({ principalPaid: '', interestPaid: '', notes: '' });
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                      <span>Bayar Cicilan / Pengembalian</span>
                    </button>
                  )}
                </div>
              </div>

              {/* RIWAYAT PEMBAYARAN ANGSURAN */}
              {loan.payments.length > 0 && (
                <div className="text-xs">
                  <div className="font-bold text-slate-600 mb-1.5">Riwayat Pembayaran Pokok & Bunga:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {loan.payments.map(p => (
                      <div key={p.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{formatDate(p.date)}</span>
                          <span className="font-mono text-emerald-700">Pokok: {formatIDR(p.principalPaid)}</span>
                        </div>
                        {p.interestPaid > 0 && (
                          <div className="text-[11px] text-rose-600 font-mono">Bunga/Biaya: {formatIDR(p.interestPaid)}</div>
                        )}
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">{p.notes}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL CATAT DANA PINJAMAN / SUNTIKAN OWNER MASUK */}
      {showNewLoanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Catat Dana Pinjaman / Suntikan Modal Masuk</h3>
              <button onClick={() => setShowNewLoanModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateLoan} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Sumber Pendanaan</label>
                  <select value={loanForm.sourceType} onChange={e => setLoanForm({ ...loanForm, sourceType: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Owner">Suntikan Dana Owner (COA 2-2101)</option>
                    <option value="Bank">Pinjaman Bank (COA 2-2102)</option>
                    <option value="Gadai">Gadai Aset / BPKB (COA 2-2103)</option>
                  </select>
                </div>
               <div>
                  <label className="block font-medium text-slate-700 mb-1">Nominal Dana Masuk (Rp)</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    placeholder="100.000.000"
                    value={loanForm.principalAmount}
                    onChange={e => setLoanForm({ ...loanForm, principalAmount: formatDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Pemberi Dana / Bank / Lembaga Gadai</label>
                <input required type="text" placeholder="Contoh: Ir. Hendra Wijaya / Bank Mandiri / Pegadaian" value={loanForm.lenderName} onChange={e => setLoanForm({ ...loanForm, lenderName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Tujuan Penggunaan Dana</label>
                <input required type="text" placeholder="Talangan proyek atau pembelian mesin workshop" value={loanForm.purpose} onChange={e => setLoanForm({ ...loanForm, purpose: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Agunan / Jaminan (Jika ada)</label>
                  <input type="text" placeholder="BPKB / Sertifikat / Tanpa Agunan" value={loanForm.collateral} onChange={e => setLoanForm({ ...loanForm, collateral: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Bunga / Sewa Modal (% per tahun)</label>
                  <input type="number" step="0.1" value={loanForm.interestRatePercent} onChange={e => setLoanForm({ ...loanForm, interestRatePercent: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pencairan / Dana Masuk</label>
                  <input
                    type="date"
                    required
                    value={loanForm.disbursementDate || ''}
                    onChange={(e) => setLoanForm({ ...loanForm, disbursementDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rekening Penerima Dana</label>
                  <select
                    value={loanForm.bankCode}
                    onChange={(e) => setLoanForm({ ...loanForm, bankCode: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    {BANK_ACCOUNTS.map(b => (
                      <option key={b.code} value={b.code}>{b.code} - {b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewLoanModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Simpan & Jurnal Dana Masuk</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BAYAR CICILAN POKOK & BUNGA */}
      {payModalLoan && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-base text-slate-900">Bayar Cicilan / Pengembalian Dana</h3>
              <button onClick={() => setPayModalLoan(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleRecordRepayment} className="space-y-3.5 text-sm">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="font-bold text-slate-900">{payModalLoan.lenderName}</div>
                <div className="text-slate-600">Sisa Pokok Pinjaman: <strong>{formatIDR(payModalLoan.principalAmount - payModalLoan.paidPrincipal)}</strong></div>
              </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Pembayaran Pokok Pinjaman (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={payForm.principalPaid}
                    onChange={e => setPayForm({ ...payForm, principalPaid: formatDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Pembayaran Bunga / Sewa Modal (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={payForm.interestPaid}
                    onChange={e => setPayForm({ ...payForm, interestPaid: formatDot(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
               <div>
                <label className="block font-medium text-slate-700 mb-1">Catatan Pembayaran</label>
                <input type="text" placeholder="Contoh: Angsuran bulanan via transfer BCA" value={payForm.notes} onChange={e => setPayForm({ ...payForm, notes: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Bayar</label>
                <input
                  type="date"
                  required
                  value={payForm.paidDate}
                  onChange={e => setPayForm({ ...payForm, paidDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bayar Dari Rekening</label>
  <select
    value={payForm.bankCode}
    onChange={(e) => setPayForm({ ...payForm, bankCode: e.target.value })}
    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
  >
    {BANK_ACCOUNTS.map(b => (
      <option key={b.code} value={b.code}>{b.code} — {b.name}</option>
    ))}
  </select>
</div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPayModalLoan(null)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">Posting Pembayaran</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. KASBON / HUTANG KARYAWAN MODULE (DILENGKAPI RINGKASAN KASBON)
// ============================================================================

function EmployeeLoansModule({ loans, setLoans, canCreate, canApprove, recordJournalEntry, showToast, supabaseRest }) {
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [loanForm, setLoanForm] = useState({
    employeeName: '',
    position: '',
    department: 'Produksi',
    totalLoan: '',
    tenorMonths: 4,
    monthlyInstallment: '',
    reason: ''
  });

  // Ringkasan Kasbon Karyawan (pastikan selalu Number agar tidak jadi string concatenation)
  const loanSummary = useMemo(() => {
    const totalDisbursed = loans.reduce((s, l) => s + (Number(l.totalLoan) || 0), 0);
    const totalPaid = loans.reduce((s, l) => {
      const total = Number(l.totalLoan) || 0;
      const monthly = Number(l.monthlyInstallment) || 0;
      const paidCount = Number(l.paidInstallments) || 0;
      return s + Math.min(total, paidCount * monthly);
    }, 0);
    const totalRemaining = Math.max(0, totalDisbursed - totalPaid);
    const activeEmployeesCount = loans.filter(l => {
      const total = Number(l.totalLoan) || 0;
      const monthly = Number(l.monthlyInstallment) || 0;
      const paidCount = Number(l.paidInstallments) || 0;
      return Math.max(0, total - paidCount * monthly) > 0;
    }).length;
    return { totalDisbursed, totalPaid, totalRemaining, activeEmployeesCount };
  }, [loans]);

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    const total = parseDot(loanForm.totalLoan);
    const tenor = Number(loanForm.tenorMonths) || 1;
    const customMonthly = parseDot(loanForm.monthlyInstallment);
    const rawMonthly = customMonthly > 0 ? customMonthly : Math.round(total / tenor);
    const monthly = total > 0 ? Math.min(rawMonthly, total) : 0;
    const today = new Date().toISOString().split('T')[0];

    const created = {
      id: `KSB-2026-00${loans.length + 1}`,
      employeeName: loanForm.employeeName,
      position: loanForm.position,
      department: loanForm.department,
      loanDate: today,
      totalLoan: total,
      tenorMonths: tenor,
      monthlyInstallment: monthly,
      paidInstallments: 0,
      reason: loanForm.reason,
      status: 'Active',
      history: []
    };

    setLoans(prev => [created, ...prev]);

    // Persist new kasbon to Supabase
    if (supabaseRest) {
      try {
        await supabaseRest('employee_loans', 'POST', {
          id: created.id,
          employee_name: created.employeeName,
          position: created.position,
          department: created.department,
          loan_date: created.loanDate,
          total_loan: created.totalLoan,
          tenor_months: created.tenorMonths,
          monthly_installment: created.monthlyInstallment,
          paid_installments: created.paidInstallments,
          reason: created.reason,
          status: created.status,
          history: created.history || [],
        });
      } catch (err) {
        console.error('Supabase POST employee_loans error:', err);
        showToast(`Gagal simpan kasbon ke Supabase: ${err.message || err}`);
      }
    }

recordJournalEntry({
      date: today,
      ref: created.id,
      description: `Pencairan Kasbon Karyawan a.n. ${created.employeeName}`,
      source: 'HR Loans Module',
      lines: [
        { accountCode: '1-1202', accountName: 'Piutang Kasbon Karyawan', debit: total, credit: 0 },
        { accountCode: '1-1002', accountName: 'Bank BCA Operasional (604-088-9921)', debit: 0, credit: total },
      ]
    });

   setShowLoanModal(false);
    setLoanForm({ employeeName: '', position: '', department: 'Produksi', totalLoan: '', tenorMonths: 4, monthlyInstallment: '', reason: '' });
    showToast(`Kasbon ${created.employeeName} sebesar ${formatIDR(total)} berhasil dicatat & dijurnal.`);
  };

const handleRecordPayrollDeduction = async (loan) => {
    const totalLoan = Number(loan.totalLoan) || 0;
    const monthlyInstallment = Number(loan.monthlyInstallment) || 0;
    const paidInstallments = Number(loan.paidInstallments) || 0;
    const paidSoFar = Math.min(totalLoan, paidInstallments * monthlyInstallment);
    const remaining = Math.max(0, totalLoan - paidSoFar);
    if (!canApprove || remaining <= 0) return;

    const deductionAmount = Math.min(monthlyInstallment || remaining, remaining);
    const nextPaidCount = paidInstallments + 1;
    const nextRemaining = Math.max(0, remaining - deductionAmount);
    const isFinished = nextRemaining <= 0;
    const nextStatus = isFinished ? 'Paid Off' : 'Active';
    const today = new Date().toISOString().split('T')[0];
    const nextHistory = [
      ...(loan.history || []),
      { period: `Cicilan ke-${nextPaidCount}`, date: today, amount: deductionAmount, method: 'Potong Gaji Bulanan' }
    ];

    setLoans(prev => prev.map(l => {
      if (l.id !== loan.id) return l;
      return {
        ...l,
        paidInstallments: nextPaidCount,
        status: nextStatus,
        history: nextHistory
      };
    }));

    // Persist payroll deduction update to Supabase
    if (supabaseRest) {
      try {
        await supabaseRest(`employee_loans?id=eq.${encodeURIComponent(loan.id)}`, 'PATCH', {
          paid_installments: nextPaidCount,
          status: nextStatus,
          history: nextHistory
        });
      } catch (err) {
        console.error('Supabase PATCH employee_loans error:', err);
        showToast(`Gagal update cicilan kasbon: ${err.message || err}`);
      }
    }

    recordJournalEntry({
      date: today,
      ref: `${loan.id}-CICIL-${nextPaidCount}`,
      description: `Potong Gaji Cicilan Kasbon ${loan.employeeName} (Ke-${nextPaidCount}/${loan.tenorMonths})`,
      source: 'HR Loans Module',
      lines: [
        { accountCode: '6-1001', accountName: 'Beban Gaji & Tunjangan Staf Kantor', debit: deductionAmount, credit: 0 },
        { accountCode: '1-1202', accountName: 'Piutang Kasbon Karyawan', debit: 0, credit: deductionAmount },
      ]
    });

    showToast(`Cicilan ke-${nextPaidCount} kasbon ${loan.employeeName} (${formatIDR(deductionAmount)}) berhasil dipotong.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Kasbon & Piutang Karyawan (Potong Gaji)</h3>
          <p className="text-xs text-slate-500">Ringkasan plafon pinjaman staf/tukang, tenor cicilan bulanan, dan pemotongan gaji otomatis</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowLoanModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Ajukan Kasbon Karyawan</span>
          </button>
        )}
      </div>

      {/* RINGKASAN KASBON KARYAWAN (4 KPI SUMMARY CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 mb-1">Total Plafon Kasbon Diberikan</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-slate-900">{formatIDR(loanSummary.totalDisbursed)}</div>
          <div className="text-[11px] text-slate-500 mt-1">Akumulasi {loans.length} pengajuan kasbon</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 mb-1">Total Sudah Dicicil / Potong Gaji</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-emerald-700">{formatIDR(loanSummary.totalPaid)}</div>
          <div className="text-[11px] text-emerald-600 mt-1">
            {loanSummary.totalDisbursed > 0 ? Math.round((loanSummary.totalPaid / loanSummary.totalDisbursed) * 100) : 0}% telah tertagih kembali
          </div>
        </div>
        <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-sm">
          <div className="text-xs text-slate-300 mb-1">Total Sisa Piutang Kasbon Aktif</div>
          <div className="text-lg sm:text-xl font-extrabold font-mono text-amber-400">{formatIDR(loanSummary.totalRemaining)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Saldo akun COA 1-1202</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 mb-1">Karyawan dengan Cicilan Aktif</div>
          <div className="text-lg sm:text-xl font-extrabold text-slate-900">{loanSummary.activeEmployeesCount} Orang</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {loans.length - loanSummary.activeEmployeesCount} karyawan sudah lunas
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loans.map(loan => {
          const totalLoan = Number(loan.totalLoan) || 0;
          const monthlyInstallment = Number(loan.monthlyInstallment) || 0;
          const paidInstallments = Number(loan.paidInstallments) || 0;
          const paidAmt = Math.min(totalLoan, paidInstallments * monthlyInstallment);
          const remainingAmt = Math.max(0, totalLoan - paidAmt);
          const isPaidOff = remainingAmt <= 0;
          const nextDeductionAmount = Math.min(monthlyInstallment || remainingAmt, remainingAmt);
          return (
            <div key={loan.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-mono text-slate-500">{loan.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-semibold ${
                    isPaidOff ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {isPaidOff ? 'Lunas' : `Cicilan ${paidInstallments}/${loan.tenorMonths}`}
                  </span>
                </div>
                <h4 className="font-bold text-base text-slate-900">{loan.employeeName}</h4>
                <p className="text-xs text-slate-500">{loan.position} • {loan.department}</p>
                <p className="text-xs text-slate-600 mt-2 italic">"{loan.reason}"</p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Pinjaman:</span>
                    <span className="font-mono font-semibold">{formatIDR(loan.totalLoan)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cicilan / Bulan:</span>
                    <span className="font-mono font-semibold text-slate-800">{formatIDR(loan.monthlyInstallment)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-1">
                    <span className="font-semibold text-slate-700">Sisa Hutang:</span>
                    <span className="font-mono font-bold text-rose-600">{formatIDR(remainingAmt)}</span>
                  </div>
                </div>
              </div>

              {!isPaidOff && canApprove && (
                <button
                  onClick={() => handleRecordPayrollDeduction(loan)}
                  className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                >
                  Catat Potong Gaji Bulan Ini ({formatIDR(nextDeductionAmount)})
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL AJUKAN KASBON */}
      {showLoanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-lg text-slate-900">Input Kasbon / Pinjaman Karyawan</h3>
              <button onClick={() => setShowLoanModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateLoan} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Karyawan</label>
                <input required type="text" placeholder="Contoh: Bambang Suryono" value={loanForm.employeeName} onChange={e => setLoanForm({ ...loanForm, employeeName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Jabatan</label>
                  <input required type="text" placeholder="Drafter 3D" value={loanForm.position} onChange={e => setLoanForm({ ...loanForm, position: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Divisi</label>
                  <select value={loanForm.department} onChange={e => setLoanForm({ ...loanForm, department: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Design Studio">Design Studio</option>
                    <option value="Produksi">Produksi / Workshop</option>
                    <option value="Operasional Proyek">Operasional Proyek</option>
                    <option value="Kantor & Finance">Kantor & Finance</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                 <div>
                      <label className="block font-medium text-slate-700 mb-1">Nominal Pinjaman (Rp)</label>
                      <input
                        required
                        type="text"
                        inputMode="numeric"
                        placeholder="6.000.000"
                        value={loanForm.totalLoan}
                        onChange={e => setLoanForm({ ...loanForm, totalLoan: formatDot(e.target.value) })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                <div>
                      <label className="block font-medium text-slate-700 mb-1">Tenor Cicilan (Bulan)</label>
                      <input
                        required
                        type="number"
                        min="1"
                        max="36"
                        value={loanForm.tenorMonths}
                        onChange={e => setLoanForm({ ...loanForm, tenorMonths: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Cicilan / Bulan (Rp) <span className="text-slate-400 font-normal">(Opsional — kosongkan untuk bagi rata)</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder={
                        parseDot(loanForm.totalLoan) > 0 && Number(loanForm.tenorMonths) > 0
                          ? formatDot(Math.round(parseDot(loanForm.totalLoan) / Number(loanForm.tenorMonths)))
                          : '1.500.000'
                      }
                      value={loanForm.monthlyInstallment}
                      onChange={e => setLoanForm({ ...loanForm, monthlyInstallment: formatDot(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
    
              <div>
                <label className="block font-medium text-slate-700 mb-1">Keperluan Pinjaman</label>
                <input required type="text" placeholder="Biaya darurat keluarga" value={loanForm.reason} onChange={e => setLoanForm({ ...loanForm, reason: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowLoanModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold">Cairkan & Jurnal</button>
              </div>
            </form>
          </div>
      </div>
      )}
    </div>
  );
  }

// ============================================================================
// 8. AKUNTANSI INTI: COA, JURNAL UMUM & REKONSILIASI REKENING KORAN OTOMATIS
// ============================================================================

function AccountingModule({
  coa,
  setCoa,
  journals,
  setJournals,
  recordJournalEntry,
  bankStatements,
  setBankStatements,
  canCreate,
  canApprove,
  showToast,
  supabaseRest,
}) {
  const [subTab, setSubTab] = useState('journals');// 'coa' | 'journals' | 'reconciliation'
  const [showCoaModal, setShowCoaModal] = useState(false);
  const [newAcc, setNewAcc] = useState({ code: '', name: '', category: 'Beban Operasional', normalBalance: 'Debit' });

  const [showJournalModal, setShowJournalModal] = useState(false);
  const [jrnForm, setJrnForm] = useState({
    date: new Date().toISOString().split('T')[0],
    ref: 'MEMO-2026-01',
    description: '',
    debitCode: '6-1003',
    creditCode: '1-1002',
    amount: ''
  });

const [editingJournal, setEditingJournal] = useState(null);
  const [editJournalForm, setEditJournalForm] = useState({
    date: '',
    ref: '',
    description: '',
    lines: [],
  });

  const openEditJournal = (j) => {
    setEditingJournal(j);
    setEditJournalForm({
      date: j.date || new Date().toISOString().split('T')[0],
      ref: j.ref || '',
      description: j.description || '',
      lines: (j.lines || []).map(l => ({
        accountCode: l.accountCode || l.account_code || '',
        accountName: l.accountName || l.account_name || '',
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
      })),
    });
  };

  const handleSaveEditJournal = async (e) => {
    e.preventDefault();
    if (!editingJournal) return;

    const totalDebit = editJournalForm.lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
    const totalCredit = editJournalForm.lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);

    if (totalDebit <= 0 || totalDebit !== totalCredit) {
      showToast?.('Jurnal tidak seimbang! Total Debit harus sama dengan Total Kredit.');
      return;
    }

    const updatedLines = editJournalForm.lines.map(l => {
      const acc = (coa || []).find(a => a.code === l.accountCode);
      return {
        accountCode: l.accountCode,
        accountName: acc ? acc.name : l.accountName,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
      };
    });

    const updatedEntry = {
      ...editingJournal,
      date: editJournalForm.date,
      ref: editJournalForm.ref,
      description: editJournalForm.description,
      lines: updatedLines,
    };

    // 1. Update local state immediately
    setJournals?.(prev => prev.map(j => (j.id === editingJournal.id ? updatedEntry : j)));

    // 2. Sync to Supabase
      if (typeof supabaseRest === 'function' && editingJournal.id) {
        try {
          await supabaseRest(
            'journal_entries',
            'PATCH',
            {
              entry_date: updatedEntry.date,
              description: updatedEntry.description,
              lines: updatedEntry.lines,
            },
            `?id=eq.${encodeURIComponent(editingJournal.id)}`
          );
        } catch (err) {
        console.error('Supabase PATCH journal_entries error:', err);
      }
    }

    setEditingJournal(null);
    showToast?.('Jurnal berhasil diperbarui!');
  };

  // Placed OUTSIDE handleSaveEditJournal so the Hapus button can call it:
  const handleDeleteJournal = async (j) => {
    if (!j?.id) return;
    setJournals?.(prev => prev.filter(item => item.id !== j.id));

    if (typeof supabaseRest === 'function') {
      try {
        await supabaseRest(
          'journal_entries',
          'DELETE',
          null,
          `?id=eq.${encodeURIComponent(j.id)}`
        );
      } catch (err) {
        console.error('Supabase DELETE journal_entries error:', err);
      }
    }

    showToast?.('Jurnal berhasil dihapus!');
  };
  
  // Auto-Matching Engine for Bank Statement vs System Journals
  const handleAutoMatchBank = () => {
    let matchedCount = 0;
    const updatedStatements = bankStatements.map(stmt => {
      if (stmt.status === 'Matched') return stmt;

      // Search journal entry affecting Bank BCA (1-1002) with exact same amount and direction
      const foundJournal = journals.find(j => {
        const bankLine = j.lines.find(l => l.accountCode === '1-1002');
        if (!bankLine) return false;
        const isCreditMatch = stmt.type === 'CR' && Number(bankLine.debit) === stmt.amount;
        const isDebitMatch = stmt.type === 'DB' && Number(bankLine.credit) === stmt.amount;
        return isCreditMatch || isDebitMatch;
      });

      if (foundJournal) {
        matchedCount++;
        return { ...stmt, status: 'Matched', matchedJournalId: foundJournal.id };
      }
      return stmt;
    });

    setBankStatements(updatedStatements);
    showToast(`Auto-Matching selesai: ${matchedCount} mutasi rekening koran cocok otomatis dengan Jurnal Sistem!`);
  };

  // Auto-create Adjustment Journal for Unmatched Bank Admin Fee / Interest
  const handleAdjustUnmatched = (stmt) => {
    const desc = `Penyesuaian Rek. Koran: ${stmt.description}`;
    recordJournalEntry({
      date: stmt.date,
      ref: stmt.id,
      description: desc,
      source: 'Bank Reconciliation',
      lines: stmt.type === 'DB'
        ? [
            { accountCode: '6-1003', accountName: 'Beban Administrasi Bank & Operasional', debit: stmt.amount, credit: 0 },
            { accountCode: '1-1002', accountName: 'Bank BCA Operasional (604-088-9921)', debit: 0, credit: stmt.amount },
          ]
        : [
            { accountCode: '1-1002', accountName: 'Bank BCA Operasional (604-088-9921)', debit: stmt.amount, credit: 0 },
            { accountCode: '4-1001', accountName: 'Pendapatan Lain-lain / Jasa Giro', debit: 0, credit: stmt.amount },
          ]
    });

    setBankStatements(prev => prev.map(s =>
      s.id === stmt.id ? { ...s, status: 'Matched', matchedJournalId: 'AUTO-ADJ' } : s
    ));
    showToast(`Jurnal penyesuaian otomatis dibuat untuk mutasi ${stmt.id}.`);
  };

  // Simulated CSV Bank Statement Upload Parser
  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result;
      if (typeof text === 'string') {
        const rows = text.split('\n').slice(1).filter(r => r.trim().length > 0);
        if (rows.length > 0) {
          const parsed = rows.map((row, idx) => {
            const cols = row.split(',');
            return {
              id: `CSV-${Date.now()}-${idx}`,
              date: cols[0]?.trim() || '2026-12-14',
              description: cols[1]?.trim() || 'Mutasi Upload CSV',
              type: (cols[2]?.trim().toUpperCase() === 'CR') ? 'CR' : 'DB',
              amount: Number(cols[3]?.replace(/[^0-9]/g, '')) || 0,
              status: 'Unmatched',
              matchedJournalId: null
            };
          });
          setBankStatements(prev => [...parsed, ...prev]);
          showToast(`${parsed.length} baris mutasi dari file ${file.name} berhasil diimpor!`);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleAddCoa = async (e) => {
    e.preventDefault();
    const item = { ...newAcc, subCategory: newAcc.category, balance: 0 };

    if (editingCoaCode) {
      // EDIT existing account
      setCoa(prev => prev.map(c => c.code === editingCoaCode ? { ...c, ...item, balance: c.balance } : c));
      if (typeof supabaseRest === 'function') {
        await supabaseRest('chart_of_accounts', 'PATCH', {
          name: item.name,
          category: item.category,
          sub_category: item.subCategory || '',
          normal_balance: item.normalBalance || 'Debit',
        }, `?code=eq.${encodeURIComponent(editingCoaCode)}`);
      }
      showToast(`Akun COA ${editingCoaCode} berhasil diperbarui.`);
    } else {
      // ADD new account
      setCoa(prev => [...prev, item]);
      if (typeof supabaseRest === 'function') {
        await supabaseRest('chart_of_accounts', 'POST', {
          code: item.code,
          name: item.name,
          category: item.category,
          sub_category: item.subCategory || '',
          normal_balance: item.normalBalance || 'Debit',
          balance: 0,
        });
      }
      showToast(`Akun COA baru ${item.code} - ${item.name} ditambahkan.`);
    }

    setShowCoaModal(false);
    setEditingCoaCode(null);
    setNewAcc({ code: '', name: '', category: 'Beban Operasional', normalBalance: 'Debit' });
  };

   
const [editingCoaCode, setEditingCoaCode] = useState(null);

  const handleOpenEditCoa = (acc) => {
    setEditingCoaCode(acc.code);
    setNewAcc({
      code: acc.code,
      name: acc.name,
      category: acc.category,
      normalBalance: acc.normalBalance || acc.normal_balance || 'Debit',
    });
    setShowCoaModal(true);
  };

  const handleDeleteCoa = async (code) => {
    if (!window.confirm(`Hapus akun COA ${code}?`)) return;
    setCoa(prev => prev.filter(c => c.code !== code));

    if (typeof supabaseRest === 'function') {
      await supabaseRest('chart_of_accounts', 'DELETE', null, `?code=eq.${encodeURIComponent(code)}`);
    }
    showToast(`Akun COA ${code} berhasil dihapus.`);
  };
  const handleManualJournal = (e) => {
    e.preventDefault();
    const amt = Number(jrnForm.amount) || 0;
    const dAcc = coa.find(c => c.code === jrnForm.debitCode);
    const cAcc = coa.find(c => c.code === jrnForm.creditCode);
    if (!dAcc || !cAcc || amt <= 0) return;

    recordJournalEntry({
      date: jrnForm.date,
      ref: jrnForm.ref,
      description: jrnForm.description,
      source: 'Manual Journal',
      lines: [
        { accountCode: dAcc.code, accountName: dAcc.name, debit: amt, credit: 0 },
        { accountCode: cAcc.code, accountName: cAcc.name, debit: 0, credit: amt },
      ]
    });
    setShowJournalModal(false);
    setJrnForm({ ...jrnForm, description: '', amount: '' });
    showToast('Jurnal umum manual berhasil diposting ke Buku Besar.');
  };

  return (
    <div className="space-y-6">
      {/* SUB-NAVIGATION TABS */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSubTab('journals')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              subTab === 'journals' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Jurnal Umum ({journals.length})
          </button>
          <button
            onClick={() => setSubTab('coa')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              subTab === 'coa' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Chart of Accounts / COA ({coa.length})
          </button>
          <button
            onClick={() => setSubTab('reconciliation')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              subTab === 'reconciliation' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Rekonsiliasi Rekening Koran Bank
          </button>
          
        </div>
      </div>

      {/* TAB 1: REKONSILIASI REKENING KORAN OTOMATIS */}
      {subTab === 'reconciliation' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Upload Rekening Koran & Auto-Matching Transaksi</h3>
              <p className="text-xs text-slate-500">Validasi otomatis mutasi Bank BCA (CSV) terhadap Jurnal Umum sistem</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Upload CSV Rekening Koran</span>
                <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
              </label>
              <button
                onClick={handleAutoMatchBank}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-sm"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Jalankan Auto-Match Otomatis</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Keterangan Mutasi Bank (BCA)</th>
                  <th className="px-4 py-3 text-center">Tipe</th>
                  <th className="px-4 py-3 text-right">Nominal Mutasi</th>
                  <th className="px-4 py-3 text-center">Status Validasi</th>
                  <th className="px-4 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bankStatements.map(stmt => (
                  <tr key={stmt.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-xs text-slate-600">{formatDate(stmt.date)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 text-xs">{stmt.description}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        stmt.type === 'CR' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {stmt.type === 'CR' ? 'Kredit (Masuk)' : 'Debit (Keluar)'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{formatIDR(stmt.amount)}</td>
                    <td className="px-4 py-3 text-center">
                      {stmt.status === 'Matched' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Cocok ({stmt.matchedJournalId})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Belum Cocok</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {stmt.status !== 'Matched' && canApprove ? (
                        <button
                          onClick={() => handleAdjustUnmatched(stmt)}
                          className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                        >
                          Buat Jurnal Penyesuaian
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-600 font-semibold">Tervalidasi</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: JURNAL UMUM */}
      {subTab === 'journals' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Jurnal Umum (General Journal)</h3>
              <p className="text-xs text-slate-500">Gabungan jurnal otomatis dari modul operasional & jurnal penyesuaian manual</p>
            </div>
            {canCreate && (
              <button
                onClick={() => setShowJournalModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>Input Jurnal Manual</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-200">
            {journals.map(j => (
              <div key={j.id} className="p-4 hover:bg-slate-50/60">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">{j.id}</span>
                    <span className="text-xs text-slate-500">{formatDate(j.date)}</span>
                    <span className="text-xs font-semibold text-slate-900">{j.description}</span>
                  </div>
                  <div className="flex items-center gap-2">
  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">{j.source}</span>
  <button
    type="button"
    onClick={() => openEditJournal(j)}
    className="px-2.5 py-1 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50 text-xs font-medium"
  >
    Edit
  </button>
  <button
    type="button"
    onClick={() => handleDeleteJournal(j)}
    className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-medium"
  >
    Hapus
  </button>
</div>
                </div>
                <table className="w-full text-xs">
                  <tbody>
                    {j.lines.map((line, idx) => (
                      <tr key={idx} className="border-t border-slate-100">
                        <td className="py-1.5 font-mono text-slate-500 w-24">{line.accountCode}</td>
                        <td className={`py-1.5 ${line.credit > 0 ? 'pl-6 text-slate-600' : 'font-medium text-slate-900'}`}>
                          {line.accountName}
                        </td>
                        <td className="py-1.5 text-right font-mono w-36 text-slate-900">
                          {line.debit > 0 ? formatIDR(line.debit) : '-'}
                        </td>
                        <td className="py-1.5 text-right font-mono w-36 text-slate-700">
                          {line.credit > 0 ? formatIDR(line.credit) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CHART OF ACCOUNTS (COA) */}
      {subTab === 'coa' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Daftar Akun (Chart of Accounts - Standar Konstruksi & Interior)</h3>
              <p className="text-xs text-slate-500">Kode akun terstruktur untuk pelaporan Neraca, Laba Rugi, dan SPT Tahunan</p>
            </div>
            {canCreate && (
              <button
                onClick={() => setShowCoaModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Akun COA</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Kode Akun</th>
                  <th className="px-4 py-3">Nama Akun</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3 text-center">Saldo Normal</th>
                  <th className="px-4 py-3 text-right">Saldo Berjalan</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coa.map(acc => (
                  <tr key={acc.code} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{acc.code}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{acc.name}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">{acc.category}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-slate-600">{acc.normalBalance}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{formatIDR(acc.balance)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
  <button
    type="button"
    onClick={() => handleOpenEditCoa(acc)}
    className="px-2 py-1 rounded-lg text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200"
  >
    Edit
  </button>
  <button
    type="button"
    onClick={() => handleDeleteCoa(acc.code)}
    className="px-2 py-1 rounded-lg text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200"
  >
    Hapus
  </button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH COA */}
      {showCoaModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-900 mb-4">{editingCoaCode ? `Edit Akun COA (${editingCoaCode})` : 'Tambah Akun COA Baru'}</h3>
            <form onSubmit={handleAddCoa} className="space-y-3 text-sm">
              <div>
                <label className="block font-medium mb-1">Kode Akun</label>
                <input required disabled={Boolean(editingCoaCode)} type="text" placeholder="6-1006" value={newAcc.code} onChange={e => setNewAcc({ ...newAcc, code: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block font-medium mb-1">Nama Akun</label>
                <input required type="text" placeholder="Beban Pemasaran & Pameran Interior" value={newAcc.name} onChange={e => setNewAcc({ ...newAcc, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Kategori</label>
                  <select value={newAcc.category} onChange={e => setNewAcc({ ...newAcc, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Aset">Aset</option>
                    <option value="Liabilitas">Liabilitas</option>
                    <option value="Ekuitas">Ekuitas</option>
                    <option value="Pendapatan">Pendapatan</option>
                    <option value="HPP">HPP</option>
                    <option value="Beban Operasional">Beban Operasional</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Saldo Normal</label>
                  <select value={newAcc.normalBalance} onChange={e => setNewAcc({ ...newAcc, normalBalance: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                    <option value="Debit">Debit</option>
                    <option value="Kredit">Kredit</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowCoaModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold">Simpan Akun</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INPUT JURNAL MANUAL */}
      {showJournalModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-900 mb-4">Input Jurnal Umum Manual</h3>
            <form onSubmit={handleManualJournal} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Tanggal</label>
                  <input required type="date" value={jrnForm.date} onChange={e => setJrnForm({ ...jrnForm, date: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block font-medium mb-1">No. Referensi</label>
                  <input required type="text" value={jrnForm.ref} onChange={e => setJrnForm({ ...jrnForm, ref: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Deskripsi Transaksi</label>
                <input required type="text" placeholder="Contoh: Pembayaran sewa workshop bulan ini" value={jrnForm.description} onChange={e => setJrnForm({ ...jrnForm, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
              </div>
              <div>
                <label className="block font-medium mb-1">Akun Debit</label>
                <select value={jrnForm.debitCode} onChange={e => setJrnForm({ ...jrnForm, debitCode: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  {coa.map(c => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Akun Kredit</label>
                <select value={jrnForm.creditCode} onChange={e => setJrnForm({ ...jrnForm, creditCode: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  {coa.map(c => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Nominal (Rp)</label>
                <input
  required
  type="text"
  inputMode="numeric"
  placeholder="8.000.000"
  value={jrnForm.amount ? Number(jrnForm.amount).toLocaleString('id-ID') : ''}
  onChange={e => {
    const raw = e.target.value.replace(/\D/g, '');
    setJrnForm({ ...jrnForm, amount: raw });
  }}
  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
/>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowJournalModal(false)} className="px-4 py-2 rounded-xl border border-slate-300">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold">Posting Jurnal</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {editingJournal && (
  <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h3 className="text-base font-bold text-slate-900">
          Edit Jurnal {editingJournal.ref || ''}
        </h3>
        <button
          type="button"
          onClick={() => setEditingJournal(null)}
          className="text-slate-400 hover:text-slate-600 font-bold text-lg"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSaveEditJournal} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Tanggal</label>
            <input
              required
              type="date"
              value={editJournalForm.date}
              onChange={e => setEditJournalForm({ ...editJournalForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">No. Referensi</label>
            <input
              type="text"
              value={editJournalForm.ref}
              onChange={e => setEditJournalForm({ ...editJournalForm, ref: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">Keterangan</label>
          <input
            required
            type="text"
            value={editJournalForm.description}
            onChange={e => setEditJournalForm({ ...editJournalForm, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-slate-700">Baris Jurnal (Debit / Kredit)</label>
            <button
              type="button"
              onClick={() =>
                setEditJournalForm(prev => ({
                  ...prev,
                  lines: [...prev.lines, { accountCode: coa[0]?.code || '', accountName: '', debit: 0, credit: 0 }],
                }))
              }
              className="text-emerald-700 font-semibold hover:underline"
            >
              + Tambah Baris
            </button>
          </div>

          {editJournalForm.lines.map((line, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <select
                value={line.accountCode}
                onChange={e => {
                  const next = [...editJournalForm.lines];
                  next[idx] = { ...next[idx], accountCode: e.target.value };
                  setEditJournalForm({ ...editJournalForm, lines: next });
                }}
                className="col-span-5 px-2.5 py-1.5 border border-slate-300 rounded-lg"
              >
                {(coa || []).map(acc => (
                  <option key={acc.code} value={acc.code}>
                    {acc.code} — {acc.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                placeholder="Debit"
                value={line.debit}
                onChange={e => {
                  const next = [...editJournalForm.lines];
                  next[idx] = { ...next[idx], debit: Number(e.target.value) || 0 };
                  setEditJournalForm({ ...editJournalForm, lines: next });
                }}
                className="col-span-3 px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-right"
              />
              <input
                type="number"
                min="0"
                placeholder="Kredit"
                value={line.credit}
                onChange={e => {
                  const next = [...editJournalForm.lines];
                  next[idx] = { ...next[idx], credit: Number(e.target.value) || 0 };
                  setEditJournalForm({ ...editJournalForm, lines: next });
                }}
                className="col-span-3 px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-right"
              />
              <button
                type="button"
                onClick={() => {
                  const next = editJournalForm.lines.filter((_, i) => i !== idx);
                  setEditJournalForm({ ...editJournalForm, lines: next });
                }}
                className="col-span-1 text-rose-500 hover:text-rose-700 font-bold text-center"
                title="Hapus baris"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs font-mono">
          <span>
            Total Debit: <strong>{formatIDR(editJournalForm.lines.reduce((s, l) => s + (Number(l.debit) || 0), 0))}</strong>
          </span>
          <span>
            Total Kredit: <strong>{formatIDR(editJournalForm.lines.reduce((s, l) => s + (Number(l.credit) || 0), 0))}</strong>
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setEditingJournal(null)}
            className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  </div>
)}
    </div>
  );
}

// ============================================================================
// 9. LAPORAN KEUANGAN LENGKAP & FORMAT SPT TAHUNAN BADAN (FORMULIR 1771)
// ============================================================================

function FinancialReportsModule({ coa = [], journals = [] }) {
  const [reportType, setReportType] = useState('pnl'); // 'pnl' | 'balance' | 'cashflow' | 'spt1771'
  const [expandedAccount, setExpandedAccount] = useState(null);
  const [periodMode, setPeriodMode] = useState('all'); // 'all' | 'month' | 'quarter' | 'year'
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('12');
  const [selectedQuarter, setSelectedQuarter] = useState('4');

  const filteredJournals = useMemo(() => {
    return (journals || []).filter(j => {
      if (periodMode === 'all') return true;
      if (!j.date) return false;
      const d = new Date(j.date);
      if (Number.isNaN(d.getTime())) return false;
      const y = String(d.getFullYear());
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const q = String(Math.floor(d.getMonth() / 3) + 1);
      if (periodMode === 'year') return y === selectedYear;
      if (periodMode === 'quarter') return y === selectedYear && q === selectedQuarter;
      if (periodMode === 'month') return y === selectedYear && m === selectedMonth;
      return true;
    });
  }, [journals, periodMode, selectedYear, selectedMonth, selectedQuarter]);

  const periodLabel = useMemo(() => {
    if (periodMode === 'all') return `Semua Periode (s/d ${selectedYear})`;
    if (periodMode === 'year') return `Tahun Buku ${selectedYear}`;
    if (periodMode === 'quarter') return `Kuartal Q${selectedQuarter} ${selectedYear}`;
    const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    return `${months[Number(selectedMonth) - 1] || ''} ${selectedYear}`;
  }, [periodMode, selectedYear, selectedMonth, selectedQuarter]);

  const financials = useMemo(() => {
    // Aggregate debit/credit from filtered journals (coerce strings with Number())
    const journalMap = {};
    filteredJournals.forEach(j => {
      (j.lines || []).forEach(line => {
        const code = line.accountCode || line.account_code;
        if (!code) return;
        const debit = Number(line.debit) || 0;
        const credit = Number(line.credit) || 0;
        if (!journalMap[code]) journalMap[code] = { debit: 0, credit: 0 };
        journalMap[code].debit += debit;
        journalMap[code].credit += credit;
      });
    });

    // Combine COA opening/base balance with journal movement
    const enrichedCoa = (coa || []).map(c => {
      const mov = journalMap[c.code] || { debit: 0, credit: 0 };
      const jBal = c.normalBalance === 'Kredit'
        ? mov.credit - mov.debit
        : mov.debit - mov.credit;
      const baseBal = Number(c.balance) || 0;
      const balance = filteredJournals.length > 0 ? jBal : baseBal;
      return { ...c, balance };
    });

    const byCat = (cat) => enrichedCoa.filter(c => c.category === cat);
    const sumCat = (cat) => byCat(cat).reduce((s, c) => s + (c.normalBalance === 'Kredit' && c.category === 'Aset' ? -c.balance : c.balance), 0);

    const revenues = byCat('Pendapatan');
    const totalRevenue = sumCat('Pendapatan');

    const cogs = byCat('HPP');
    const totalCogs = sumCat('HPP');
    const grossProfit = totalRevenue - totalCogs;

    const opex = byCat('Beban Operasional');
    const totalOpex = sumCat('Beban Operasional');
    const netProfitBeforeTax = grossProfit - totalOpex;

    // Koreksi Fiskal Positif (e.g., Beban Representasi/Jamuan tanpa daftar nominatif 6-1005)
    const fiscalPositiveAdj = enrichedCoa.find(c => c.code === '6-1005')?.balance || 0;
    const fiscalNetIncome = netProfitBeforeTax + fiscalPositiveAdj;
    // PPh Badan Pasal 17 / UMKM Fasilitas Pasal 31E simulasi tarif efektif 11% - 22%
    const estimatedCorpTax = Math.round(Math.max(0, fiscalNetIncome) * 0.11);
    const netProfitAfterTax = netProfitBeforeTax - estimatedCorpTax;

    const assets = byCat('Aset');
    const totalAssets = sumCat('Aset');

    const liabilities = byCat('Liabilitas');
    const totalLiabilities = sumCat('Liabilitas');

    const equities = byCat('Ekuitas');
    const totalEquityBase = sumCat('Ekuitas');
    const totalEquityWithCurrentEarnings = totalEquityBase + netProfitBeforeTax;

    const cashEnding = enrichedCoa
      .filter(c => c.subCategory === 'Kas & Setara Kas' || (c.code && c.code.startsWith('1-10')))
      .reduce((s, c) => s + c.balance, 0);

    const receivablesBalance = enrichedCoa
      .filter(c => c.code === '1-1101' || c.code === '1-1102')
      .reduce((s, c) => s + c.balance, 0);

    const inventoriesBalance = enrichedCoa
      .filter(c => c.code === '1-1201')
      .reduce((s, c) => s + c.balance, 0);

    const fixedAssetsNet = enrichedCoa
      .filter(c => c.code && c.code.startsWith('1-20'))
      .reduce((s, c) => s + (c.normalBalance === 'Kredit' ? -c.balance : c.balance), 0);

    const payablesBalance = totalLiabilities;

    return {
      revenues, totalRevenue,
      cogs, totalCogs, grossProfit,
      opex, totalOpex, netProfitBeforeTax,
      fiscalPositiveAdj, fiscalNetIncome, estimatedCorpTax, netProfitAfterTax,
      assets, totalAssets,
      liabilities, totalLiabilities,
      equities, totalEquityBase, totalEquityWithCurrentEarnings,
      cashEnding, receivablesBalance, inventoriesBalance, fixedAssetsNet, payablesBalance,
      enrichedCoa
    };
  }, [coa, filteredJournals]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 print:hidden">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'pnl', label: 'Laba Rugi (Profit & Loss)' },
            { id: 'balance', label: 'Neraca (Balance Sheet)' },
            { id: 'cashflow', label: 'Arus Kas (Cash Flow)' },
            { id: 'spt1771', label: 'Format SPT Tahunan Badan (1771-I & Transkrip)' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setReportType(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                reportType === tab.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Laporan</span>
        </button>
      </div>
      

      {/* 1. LAPORAN LABA RUGI */}
{reportType === 'pnl' && (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
    <div className="border-b border-slate-200 pb-4">
      <h3 className="text-lg font-bold text-slate-900">{COMPANY_PROFILE.name}</h3>
      <p className="text-sm font-semibold text-amber-700">LAPORAN LABA RUGI (STATEMENT OF PROFIT OR LOSS)</p>
      <p className="text-xs text-slate-500">Periode: {periodLabel} (Dalam Rupiah)</p>
    </div>

    <div className="space-y-4 text-sm">
      <div>
        <div className="font-bold text-slate-900 bg-slate-50 px-3 py-2 rounded-lg">PENDAPATAN USAHA</div>
        {financials.revenues.map(r => {
          const isExpanded = expandedAccount === r.code;
          const matchingEntries = (journals || []).filter(j =>
            (Array.isArray(j.lines) ? j.lines : []).some(l => l.accountCode === r.code && ((Number(l.credit) || 0) > 0 || (Number(l.debit) || 0) > 0))
          );
          return (
            <div key={r.code} className="border-b border-slate-100">
              <button
                type="button"
                onClick={() => setExpandedAccount(isExpanded ? null : r.code)}
                className="w-full flex justify-between items-center px-3 py-2 hover:bg-slate-50 text-left transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{isExpanded ? '▼' : '▶'}</span>
                  <span>{r.code} - {r.name}</span>
                  <span className="text-[11px] text-slate-400 font-normal">({matchingEntries.length} transaksi)</span>
                </span>
                <span className="font-mono">{formatIDR(r.balance)}</span>
              </button>
              {isExpanded && (
                <div className="bg-slate-50/80 px-6 py-2.5 space-y-1.5 border-t border-slate-100">
                  {matchingEntries.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Tidak ada transaksi jurnal.</p>
                  ) : (
                    matchingEntries.map(j => {
                      const line = (j.lines || []).find(l => l.accountCode === r.code);
                      const amt = (Number(line?.credit) || 0) - (Number(line?.debit) || 0);
                      return (
                        <div key={j.id} className="flex justify-between items-start gap-3 text-xs py-1 border-b border-slate-200/60 last:border-0">
                          <div className="min-w-0">
                            <span className="font-mono text-slate-400 mr-2">{j.date}</span>
                            <span className="text-slate-700">{j.description}</span>
                            <span className="ml-2 font-mono text-[10px] text-slate-400">({j.ref || j.id})</span>
                          </div>
                          <span className="font-mono font-medium text-slate-900 shrink-0">{formatIDR(amt)}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div className="flex justify-between px-3 py-2 font-bold text-slate-900">
          <span>Total Pendapatan Usaha</span>
          <span className="font-mono">{formatIDR(financials.totalRevenue)}</span>
        </div>
      </div>

      <div>
        <div className="font-bold text-slate-900 bg-slate-50 px-3 py-2 rounded-lg">HARGA POKOK PENJUALAN (HPP PROYEK INTERIOR)</div>
              {financials.cogs.map(c => (
                <div key={c.code} className="flex justify-between px-3 py-2 border-b border-slate-100">
                  <span>{c.code} - {c.name}</span>
                  <span className="font-mono">{formatIDR(c.balance)}</span>
                </div>
              ))}
              <div className="flex justify-between px-3 py-2 font-bold text-rose-700">
                <span>Total Harga Pokok Penjualan</span>
                <span className="font-mono">({formatIDR(financials.totalCogs)})</span>
              </div>
            </div>

            <div className="flex justify-between px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-900 text-base">
              <span>LABA KOTOR (GROSS PROFIT)</span>
              <span className="font-mono">{formatIDR(financials.grossProfit)}</span>
            </div>

            <div>
              <div className="font-bold text-slate-900 bg-slate-50 px-3 py-2 rounded-lg">BEBAN OPERASIONAL, UMUM & ADMINISTRASI</div>
              {financials.opex.map(o => (
                <div key={o.code} className="flex justify-between px-3 py-2 border-b border-slate-100">
                  <span>{o.code} - {o.name}</span>
                  <span className="font-mono">{formatIDR(o.balance)}</span>
                </div>
              ))}
              <div className="flex justify-between px-3 py-2 font-bold text-rose-700">
                <span>Total Beban Operasional</span>
                <span className="font-mono">({formatIDR(financials.totalOpex)})</span>
              </div>
            </div>

            <div className="flex justify-between px-4 py-3.5 rounded-xl bg-slate-900 text-white font-bold text-base">
              <span>LABA BERSIH SEBELUM PAJAK (EBT)</span>
              <span className="font-mono text-amber-400">{formatIDR(financials.netProfitBeforeTax)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. NERACA (BALANCE SHEET) */}
      {reportType === 'balance' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-lg font-bold text-slate-900">{COMPANY_PROFILE.name}</h3>
            <p className="text-sm font-semibold text-amber-700">LAPORAN POSISI KEUANGAN / NERACA (BALANCE SHEET)</p>
            <p className="text-xs text-slate-500">Periode: {periodLabel} (Dalam Rupiah)</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
            {/* AKTIVA / ASET */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="font-bold text-slate-900 bg-slate-100 px-3 py-2 rounded-lg">ASET (AKTIVA)</div>
              {financials.assets.map(a => {
                const val = a.normalBalance === 'Kredit' ? -a.balance : a.balance;
                return (
                  <div key={a.code} className="flex justify-between px-2 py-1.5 border-b border-slate-100 text-xs">
                    <span>{a.code} - {a.name}</span>
                    <span className="font-mono font-medium">{formatIDR(val)}</span>
                  </div>
                );
              })}
              <div className="flex justify-between px-3 py-2.5 bg-slate-900 text-white rounded-lg font-bold mt-2">
                <span>TOTAL ASET</span>
                <span className="font-mono text-amber-400">{formatIDR(financials.totalAssets)}</span>
              </div>
            </div>

            {/* KEWAJIBAN & EKUITAS */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <div>
                <div className="font-bold text-slate-900 bg-slate-100 px-3 py-2 rounded-lg mb-1">LIABILITAS (KEWAJIBAN)</div>
                {financials.liabilities.map(l => (
                  <div key={l.code} className="flex justify-between px-2 py-1.5 border-b border-slate-100 text-xs">
                    <span>{l.code} - {l.name}</span>
                    <span className="font-mono font-medium">{formatIDR(l.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between px-2 py-2 font-bold text-xs text-slate-800">
                  <span>Total Liabilitas</span>
                  <span className="font-mono">{formatIDR(financials.totalLiabilities)}</span>
                </div>
              </div>

              <div>
                <div className="font-bold text-slate-900 bg-slate-100 px-3 py-2 rounded-lg mb-1">EKUITAS (MODAL)</div>
                {financials.equities.map(eq => (
                  <div key={eq.code} className="flex justify-between px-2 py-1.5 border-b border-slate-100 text-xs">
                    <span>{eq.code} - {eq.name}</span>
                    <span className="font-mono font-medium">{formatIDR(eq.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between px-2 py-1.5 border-b border-slate-100 text-xs text-emerald-700 font-semibold">
                  <span>Laba Tahun Berjalan</span>
                  <span className="font-mono">{formatIDR(financials.netProfitBeforeTax)}</span>
                </div>
                <div className="flex justify-between px-2 py-2 font-bold text-xs text-slate-800">
                  <span>Total Ekuitas</span>
                  <span className="font-mono">{formatIDR(financials.totalEquityWithCurrentEarnings)}</span>
                </div>
              </div>

              <div className="flex justify-between px-3 py-2.5 bg-slate-900 text-white rounded-lg font-bold">
                <span>TOTAL LIABILITAS & EKUITAS</span>
                <span className="font-mono text-amber-400">
                  {formatIDR(financials.totalLiabilities + financials.totalEquityWithCurrentEarnings)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. LAPORAN ARUS KAS (CASH FLOW) */}
      {reportType === 'cashflow' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 text-sm">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-lg font-bold text-slate-900">{COMPANY_PROFILE.name}</h3>
            <p className="text-sm font-semibold text-amber-700">LAPORAN ARUS KAS (METODE TIDAK LANGSUNG)</p>
            <p className="text-xs text-slate-500">Periode: {periodLabel}</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900">I. ARUS KAS DARI AKTIVITAS OPERASI</div>
              <div className="flex justify-between"><span>Laba Bersih Sebelum Pajak</span><span className="font-mono">{formatIDR(financials.netProfitBeforeTax)}</span></div>
              <div className="flex justify-between"><span>Perubahan Piutang Usaha & Kasbon</span><span className="font-mono text-rose-600">({formatIDR(financials.receivablesBalance)})</span></div>
              <div className="flex justify-between"><span>Perubahan Hutang Usaha & Liabilitas</span><span className="font-mono text-emerald-600">{formatIDR(financials.payablesBalance)}</span></div>
              <div className="flex justify-between font-bold border-t border-slate-300 pt-2">
                <span>Arus Kas Bersih dari Aktivitas Operasi</span>
                <span className="font-mono">{formatIDR(financials.netProfitBeforeTax - financials.receivablesBalance + financials.payablesBalance)}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 text-white flex justify-between font-bold text-base">
              <span>SALDO KAS & SETARA KAS AKHIR PERIODE (BANK + KAS + PETTY CASH)</span>
              <span className="font-mono text-amber-400">
                {formatIDR(financials.cashEnding)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4. LAPORAN KEUANGAN FORMAT SPT TAHUNAN PPh BADAN (FORMULIR 1771-I & TRANSKRIP) */}
      {reportType === 'spt1771' && (
        <div className="bg-white rounded-2xl border-2 border-slate-800 shadow-sm p-6 space-y-6 text-xs">
          <div className="border-b-2 border-slate-900 pb-4 flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="inline-block px-2.5 py-1 bg-slate-900 text-white font-bold text-[11px] mb-1">
                KEMENTERIAN KEUANGAN RI — DIREKTORAT JENDERAL PAJAK
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                TRANSKRIP KUTIPAN ELEMEN-ELEMEN DARI LAPORAN KEUANGAN (LAMPIRAN KHUSUS SPT TAHUNAN PPh BADAN 1771)
              </h3>
              <p className="text-slate-600 mt-1">
                Nama Wajib Pajak: <strong>{COMPANY_PROFILE.name}</strong> | NPWP: <strong className="font-mono">{COMPANY_PROFILE.npwp}</strong> | Tahun Pajak: <strong>2026</strong>
              </p>
            </div>
            <div className="border border-slate-900 px-3 py-2 text-center font-bold">
              FORMULIR<br /><span className="text-base">1771 - I / 8A-2</span>
            </div>
          </div>

          {/* BAGIAN A: ELEMEN NERACA SPT 1771 */}
          <div>
            <h4 className="font-bold bg-slate-900 text-white px-3 py-2 uppercase">
              A. Elemen Neraca (Standar Pelaporan e-Form SPT Tahunan Badan)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 divide-y md:divide-y-0 md:divide-x divide-slate-300">
              <div className="divide-y divide-slate-200">
                <div className="flex justify-between px-3 py-2">
                  <span>1. Kas dan Setara Kas</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.cashEnding)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>2. Piutang Usaha (Termin Proyek)</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.enrichedCoa.find(c => c.code === '1-1101')?.balance || 0)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>3. Piutang Lain-lain (Kasbon Karyawan)</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.enrichedCoa.find(c => c.code === '1-1102')?.balance || 0)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>4. Persediaan Material Gudang</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.inventoriesBalance)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>5. Aset Tetap Bersih (Setelah Penyusutan)</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.fixedAssetsNet)}</span>
                </div>
                <div className="flex justify-between px-3 py-2.5 bg-slate-100 font-bold">
                  <span>JUMLAH AKTIVA (1 s.d. 5)</span>
                  <span className="font-mono">{formatIDR(financials.totalAssets)}</span>
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                <div className="flex justify-between px-3 py-2">
                  <span>6. Hutang Usaha Vendor / Supplier</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.enrichedCoa.find(c => c.code === '2-1001')?.balance || 0)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>7. Hutang Pajak (PPN & PPh)</span>
                  <span className="font-mono font-semibold">{formatIDR(
                    (financials.enrichedCoa.find(c => c.code === '2-1101')?.balance || 0) +
                    (financials.enrichedCoa.find(c => c.code === '2-1102')?.balance || 0)
                  )}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>8. Pendapatan Diterima Dimuka (DP)</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.enrichedCoa.find(c => c.code === '2-1002')?.balance || 0)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>9. Modal Saham Disetor</span>
                  <span className="font-mono font-semibold">{formatIDR(financials.enrichedCoa.find(c => c.code === '3-1001')?.balance || 0)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span>10. Laba Ditahan & Laba Tahun Berjalan</span>
                  <span className="font-mono font-semibold">{formatIDR(
                    (financials.enrichedCoa.find(c => c.code === '3-2001')?.balance || 0) +
                    (financials.enrichedCoa.find(c => c.code === '3-3001')?.balance || 0) +
                    financials.netProfitBeforeTax
                  )}</span>
                </div>
                <div className="flex justify-between px-3 py-2.5 bg-slate-100 font-bold">
                  <span>JUMLAH KEWAJIBAN & EKUITAS (6 s.d. 10)</span>
                  <span className="font-mono">{formatIDR(financials.totalLiabilities + financials.totalEquityWithCurrentEarnings)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* BAGIAN B: PENGHITUNGAN PENGHASILAN NETO FISKAL (FORMULIR 1771-I) */}
          <div>
            <h4 className="font-bold bg-slate-900 text-white px-3 py-2 uppercase">
              B. Penghitungan Penghasilan Neto Komersial & Rekonsiliasi Fiskal (Lampiran 1771-I)
            </h4>
            <table className="w-full border-collapse border border-slate-300">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2">1. Peredaran Usaha (Omzet Jasa Interior & Custom Furniture)</td>
                  <td className="px-3 py-2 text-right font-mono font-semibold">{formatIDR(financials.totalRevenue)}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2">2. Harga Pokok Penjualan (Material, Finishing, Upah Tukang, MEP)</td>
                  <td className="px-3 py-2 text-right font-mono text-rose-700">({formatIDR(financials.totalCogs)})</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2">3. Biaya Usaha Lainnya (Beban Umum & Administrasi)</td>
                  <td className="px-3 py-2 text-right font-mono text-rose-700">({formatIDR(financials.totalOpex)})</td>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50 font-bold">
                  <td className="px-3 py-2">4. Penghasilan Neto Komersial Dalam Negeri (1 - 2 - 3)</td>
                  <td className="px-3 py-2 text-right font-mono">{formatIDR(financials.netProfitBeforeTax)}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2">5. Penyesuaian Fiskal Positif (Pasal 9 UU PPh — Beban Representasi/Jamuan Non-Nominatif)</td>
                  <td className="px-3 py-2 text-right font-mono text-amber-800">+{formatIDR(financials.fiscalPositiveAdj)}</td>
                </tr>
                <tr className="border-b border-slate-200 bg-amber-50 font-bold text-slate-900">
                  <td className="px-3 py-2.5">6. PENGHASILAN NETO FISKAL (Dasar Pengenaan PPh Badan)</td>
                  <td className="px-3 py-2.5 text-right font-mono text-sm">{formatIDR(financials.fiscalNetIncome)}</td>
                </tr>
                <tr className="bg-slate-900 text-white font-bold">
                  <td className="px-3 py-2.5">7. Estimasi PPh Badan Terutang (Fasilitas Pasal 31E UU PPh — Tarif Efektif 11%)</td>
                  <td className="px-3 py-2.5 text-right font-mono text-amber-400 text-sm">{formatIDR(financials.estimatedCorpTax)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. MANAJEMEN ROLE & HAK AKSES DINAMIS (CUSTOMIZABLE RBAC)
// ============================================================================

function RBACModule({ roles, setRoles, users = [], setUsers, currentRoleId, canEdit, showToast, supabaseConfig, supabaseRest }) {
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRoleId, setNewUserRoleId] = useState(roles[0]?.id || 'direksi');
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  const selectedRole = roles.find(r => r.id === selectedRoleId) || roles[0];
  const actions = ['view', 'create', 'edit', 'delete', 'approve'];

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!canEdit || !newUserName.trim()) return;
    const email = newUserEmail.trim().toLowerCase();
    const name = newUserName.trim();
    const password = newUserPassword || '';

    if (!email || !password) {
      showToast('Email dan Password wajib diisi untuk login Supabase.', 'error');
      return;
    }

    const sbUrl = supabaseConfig?.url || '';
    const sbKey = supabaseConfig?.anonKey || '';

    try {
      // 1. Create real login account in Supabase Auth
      const authRes = await fetch(`${sbUrl}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          apikey: sbKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const authData = await authRes.json();
      if (!authRes.ok) {
        showToast(authData?.msg || authData?.error_description || 'Gagal membuat akun Supabase', 'error');
        return;
      }

      // 2. Save staff profile & role in public.staff_users
      const newProfile = {
        id: authData?.user?.id || authData?.id,
        email,
        name,
        role_id: newUserRoleId,
      };

      if (supabaseRest) {
        await supabaseRest('staff_users', 'POST', newProfile);
      }

      // 3. Update local UI list immediately
      const newUser = {
        ...newProfile,
        roleId: newUserRoleId,
        createdAt: new Date().toISOString().split('T')[0],
      };
      const updated = [newUser, ...users];
      setUsers(updated);
      try {
        localStorage.setItem('arae_core_users', JSON.stringify(updated));
      } catch (_) {}

      setNewUserName('');
      setNewUserPassword('');
      setNewUserEmail('');
      showToast(`Pengguna "${newUser.name}" berhasil ditambahkan ke Supabase!`);
    } catch (err) {
      console.error('Add user error:', err);
      showToast('Gagal terhubung ke Supabase.', 'error');
    }
  };

  const handleDeleteUser = (userId) => {
    if (!canEdit) return;
    const updated = users.filter(u => u.id !== userId);
    setUsers(updated);
    if (supabaseRest) {
      supabaseRest('staff_users', 'DELETE', null, `?id=eq.${encodeURIComponent(userId)}`);
    }
    try {
      localStorage.setItem('arae_core_users', JSON.stringify(updated));
    } catch (_) {}
    showToast('Pengguna berhasil dihapus.');
  };

  const handleTogglePermission = (moduleId, action) => {
    if (!canEdit) {
      showToast('Role Anda saat ini tidak memiliki izin mengedit matriks hak akses.', 'error');
      return;
    }
    setRoles(prev => prev.map(role => {
      if (role.id !== selectedRole.id) return role;
      const currentVal = Boolean(role.permissions?.[moduleId]?.[action]);
      return {
        ...role,
        permissions: {
          ...role.permissions,
          [moduleId]: {
            ...role.permissions[moduleId],
            [action]: !currentVal
          }
        }
      };
    }));
  };

  const handleAddRole = (e) => {
    e.preventDefault();
    if (!canEdit || !newRoleName.trim()) return;
    const id = newRoleName.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Math.floor(Math.random() * 99);
    const created = {
      id,
      name: newRoleName.trim(),
      description: newRoleDesc.trim() || 'Role kustom perusahaan.',
      permissions: Object.fromEntries(MODULES_LIST.map(m => [
        m.id,
        { view: m.id === 'dashboard', create: false, edit: false, delete: false, approve: false }
      ]))
    };
    setRoles(prev => [...prev, created]);
    setSelectedRoleId(created.id);
    setNewRoleName('');
    setNewRoleDesc('');
    showToast(`Role baru "${created.name}" berhasil ditambahkan! Silakan atur centang aksesnya.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Pengaturan Role & Matriks Hak Akses (Customizable RBAC)</h3>
          <p className="text-xs text-slate-500">Edit hak akses View, Create, Edit, Delete, Approve per modul atau tambahkan role baru</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Pengaturan Role & Matriks Hak Akses (Customizable RBAC)</h3>
          <p className="text-xs text-slate-500">Edit hak akses View, Create, Edit, Delete, Approve per modul atau tambahkan role baru</p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setIsAddUserModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition shrink-0"
          >
            + Add User
          </button>
        )}
      </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: LIST OF ROLES + ADD NEW ROLE FORM */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
            <div className="text-xs font-bold uppercase text-slate-500 px-1 mb-2">Daftar Role Aktif ({roles.length})</div>
            {roles.map(role => {
              const isSelected = role.id === selectedRole?.id;
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{role.name}</span>
                    {role.id === currentRoleId && (
                      <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold">Aktif</span>
                    )}
                  </div>
                  <p className={`text-xs mt-1 line-clamp-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {role.description}
                  </p>
                </button>
              );
            })}
          </div>

          {canEdit && (
            <form onSubmit={handleAddRole} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-sm">
              <div className="font-bold text-slate-900">Tambah Role Baru</div>
              <input
                required
                type="text"
                placeholder="Nama Role (misal: Estimator / Kepala Studio)"
                value={newRoleName}
                onChange={e => setNewRoleName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
              <input
                type="text"
                placeholder="Deskripsi singkat tanggung jawab"
                value={newRoleDesc}
                onChange={e => setNewRoleDesc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
              <button type="submit" className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs">
                + Tambahkan Role
              </button>
            </form>
          )}
        </div>

        {/* RIGHT: PERMISSION MATRIX TABLE */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 bg-slate-50/70">
            <h4 className="font-bold text-slate-900 text-base">
              Matriks Izin Modul untuk Role: <span className="text-amber-600">{selectedRole?.name}</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">{selectedRole?.description}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Modul Sistem</th>
                  {actions.map(act => (
                    <th key={act} className="px-3 py-3 text-center capitalize">{act}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MODULES_LIST.map(mod => (
                  <tr key={mod.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900 text-xs sm:text-sm">{mod.label}</td>
                    {actions.map(act => {
                      const checked = Boolean(selectedRole?.permissions?.[mod.id]?.[act]);
                      return (
                        <td key={act} className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!canEdit}
                            onChange={() => handleTogglePermission(mod.id, act)}
                            className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* DAFTAR PENGGUNA / STAFF (ADD USER) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-bold text-slate-900 text-base">Daftar Pengguna / Staff ({users.length})</h4>
            <p className="text-xs text-slate-500">Tambahkan nama staff dan tetapkan role hak aksesnya</p>
          </div>
        </div>


        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Nama Staff</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role Hak Akses</th>
                <th className="px-4 py-3">Tanggal Dibuat</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-xs text-slate-400">
                    Belum ada pengguna ditambahkan.
                  </td>
                </tr>
              ) : (
                users.map(u => {
                  const roleObj = roles.find(r => r.id === u.roleId);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900 text-xs sm:text-sm">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                          {roleObj?.name || u.roleId}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        {canEdit && (
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                            title="Hapus User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-slate-900">Tambah Pengguna Baru</h4>
                <p className="text-xs text-slate-500">Tambahkan nama staff dan tetapkan role hak aksesnya</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                await handleAddUser(e);
                setIsAddUserModalOpen(false);
              }}
              className="space-y-3 text-sm"
            >
              <input
                required
                type="text"
                placeholder="Nama Lengkap Staff"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              />
              <input
                required
                type="email"
                placeholder="Email Login Staff"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              />
              <input
                required
                type="password"
                placeholder="Password Login"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              />
              <select
                value={newUserRoleId}
                onChange={(e) => setNewUserRoleId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs font-medium"
              >
                {roles.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add User</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. SUPABASE CLOUD & VERCEL DEPLOYMENT CONFIGURATION MODAL
// ============================================================================

function CloudDeploymentModal({ config, setConfig, stateSnapshot, onClose, showToast }) {
  const [urlInput, setUrlInput] = useState(config.url);
  const [keyInput, setKeyInput] = useState(config.anonKey);
  const [isSyncing, setIsSyncing] = useState(false);

  const copyTextWithFallback = async (text, successMsg) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
      throw new Error('Clipboard API blocked');
    } catch (_) {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (copied) {
          showToast(successMsg);
        } else {
          showToast('Silakan pilih dan salin teks secara manual (Ctrl+C).', 'error');
        }
      } catch (err) {
        showToast('Silakan pilih dan salin teks secara manual (Ctrl+C).', 'error');
      }
    }
  };

  const handleCopySQL = () => {
    copyTextWithFallback(
      SUPABASE_SQL_SCHEMA,
      'Skema SQL PostgreSQL lengkap berhasil disalin ke clipboard!'
    );
  };

  const handleCopyPackageJson = () => {
    const pkgJson = JSON.stringify({
      name: "arae-core-erp",
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview"
      },
      dependencies: {
        "lucide-react": "^0.460.0",
        "react": "^18.3.1",
        "react-dom": "^18.3.1"
      },
      devDependencies: {
        "@vitejs/plugin-react": "^4.3.4",
        "autoprefixer": "^10.4.20",
        "postcss": "^8.4.49",
        "tailwindcss": "^3.4.15",
        "vite": "^6.0.0"
      }
    }, null, 2);
    copyTextWithFallback(
      pkgJson,
      'Konfigurasi package.json siap Vercel berhasil disalin!'
    );
  };

  const handleTestAndSyncSupabase = async () => {
    if (!urlInput.trim() || !keyInput.trim()) {
      showToast('Masukkan URL dan Anon Key Supabase terlebih dahulu.', 'error');
      return;
    }
    setIsSyncing(true);
    try {
      const cleanUrl = urlInput.trim().replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/projects?select=id&limit=1`, {
        headers: {
          apikey: keyInput.trim(),
          Authorization: `Bearer ${keyInput.trim()}`
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Push initial seed data if connected
      await fetch(`${cleanUrl}/rest/v1/clients`, {
        method: 'POST',
        headers: {
          apikey: keyInput.trim(),
          Authorization: `Bearer ${keyInput.trim()}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify(stateSnapshot.clients.map(c => ({
          id: c.id, name: c.name, pic_name: c.picName, category: c.category,
          phone: c.phone, email: c.email, npwp: c.npwp, address: c.address, notes: c.notes
        })))
      });

      setConfig({
        url: cleanUrl,
        anonKey: keyInput.trim(),
        isConnected: true,
        mode: 'Supabase Cloud Live'
      });
      showToast('Koneksi Supabase berhasil diverifikasi & data awal tersinkronisasi!');
    } catch (err) {
      showToast(`Gagal terhubung ke Supabase (${err.message}). Pastikan SQL Schema sudah dijalankan.`, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSaveConnection = (e) => {
    e.preventDefault();
    if (!urlInput.trim() || !keyInput.trim()) {
      setConfig({ url: '', anonKey: '', isConnected: false, mode: 'Demo / Offline Mode' });
      showToast('Berjalan dalam Mode Demo / Offline penuh.');
      onClose();
      return;
    }
    setConfig({
      url: urlInput.trim(),
      anonKey: keyInput.trim(),
      isConnected: true,
      mode: 'Supabase Cloud Live'
    });
    showToast('Konfigurasi kredensial Supabase tersimpan!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="font-bold text-lg text-slate-900">Panduan Deployment Vercel & Koneksi Supabase</h3>
              <p className="text-xs text-slate-500">Arsitektur siap produksi untuk akses multi-user tim kantor & lapangan</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        {/* VERCEL DEPLOYMENT STEPS */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-bold text-sm">1. Langkah Deploy ke Vercel (5 Menit Online)</div>
            <button
              onClick={handleCopyPackageJson}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin package.json</span>
            </button>
          </div>
          <ol className="list-decimal list-inside space-y-1 text-amber-900 leading-relaxed">
            <li>Buat project baru di <strong>Supabase.com</strong> → buka menu <strong>SQL Editor</strong> → klik <strong>Salin Script SQL</strong> di bawah lalu klik <strong>Run</strong>.</li>
            <li>Siapkan folder project React Vite di komputer Anda, simpan kode aplikasi ini sebagai <code>src/App.jsx</code>, dan gunakan <code>package.json</code> di atas, lalu push ke <strong>GitHub</strong>.</li>
            <li>Buka <strong>Vercel.com</strong> → klik <strong>Add New Project</strong> → pilih repository GitHub Anda.</li>
            <li>Pada bagian <strong>Environment Variables</strong> di Vercel, tambahkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> (dari menu <em>Project Settings → API</em> di Supabase), lalu klik <strong>Deploy</strong>.</li>
          </ol>
        </div>

        {/* ENVIRONMENT VARIABLES FORM */}
        <form onSubmit={handleSaveConnection} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
          <div className="font-bold text-slate-900 text-sm">2. Uji Koneksi & Sinkronisasi Langsung ke Supabase</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">VITE_SUPABASE_URL</label>
              <input
                type="text"
                placeholder="https://xyzcompany.supabase.co"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">VITE_SUPABASE_ANON_KEY</label>
              <input
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-slate-500">Aplikasi otomatis membaca variabel Vercel saat di-hosting.</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSyncing}
                onClick={handleTestAndSyncSupabase}
                className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
              >
                {isSyncing ? 'Menguji Koneksi...' : 'Test & Sync Data Awal'}
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                Simpan Konfigurasi
              </button>
            </div>
          </div>
        </form>

        {/* POSTGRESQL DDL SCHEMA */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-bold text-slate-900 text-sm">3. Skema Database PostgreSQL Lengkap (Supabase SQL Editor)</div>
            <button
              onClick={handleCopySQL}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Script SQL</span>
            </button>
          </div>
          <pre className="bg-slate-950 text-emerald-400 p-4 rounded-xl text-[11px] font-mono overflow-x-auto max-h-60 leading-relaxed">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        </div>
      </div>
    </div>
  );
}
