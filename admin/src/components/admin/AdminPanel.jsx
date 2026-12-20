import { useEffect, useState, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  PanelTop,
  Briefcase,
  User,
  FolderGit2,
  Award,
  Mail,
  Image as ImageIcon,
  MessageSquare,
  Save,
  Plus,
  Trash2,
  Pencil,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Database,
  Upload,
  X,
  RefreshCw,
  Coffee,
  Send,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
} from 'lucide-react';
import {
  adminApi,
  fetchCurrentAdmin,
  getAdminToken,
  setAdminToken,
  resolveAssetUrl,
} from '../../api/client.js';
import { fallbackSiteConfig } from '../../data/fallback.js';
import { CodeMark } from '../Navbar.jsx';
import AdminLogin from './AdminLogin.jsx';
import { Field, TextInput, TextArea, ImagePickerField, inputCls } from './AdminFields.jsx';

const tabGroups = [
  {
    group: 'Studio',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'hero', label: 'Navbar & Hero', icon: PanelTop },
    ],
  },
  {
    group: 'Content',
    items: [
      { id: 'work', label: 'Work Focus', icon: Briefcase },
      { id: 'about', label: 'About & Skills', icon: User },
      { id: 'projects', label: 'Projects', icon: FolderGit2 },
      { id: 'certifications', label: 'Certifications', icon: Award },
      { id: 'contact', label: 'Contact & Footer', icon: Mail },
    ],
  },
  {
    group: 'Operations',
    items: [
      { id: 'messages', label: 'Inbox Messages', icon: MessageSquare },
      { id: 'coffee', label: 'Coffee & Razorpay', icon: Coffee },
      { id: 'media', label: 'Media Library', icon: ImageIcon },
    ],
  },
];

const allTabs = tabGroups.flatMap((g) => g.items);

const emptyProject = {
  title: '',
  category: 'Full-Stack',
  description: '',
  highlightsText: '',
  techText: '',
  repoUrl: '',
  liveUrl: '',
  featured: true,
  order: 0,
};

const emptyCert = {
  title: '',
  issuer: '',
  category: 'Certification',
  image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758952/pratik-portfolio/cft1.png',
  order: 0,
};

export default function AdminPanel({ onNavigateHome, onSiteUpdated }) {
  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const [overview, setOverview] = useState({ database: 'disconnected', counts: {} });
  const [config, setConfig] = useState(fallbackSiteConfig);
  const [projects, setProjects] = useState([]);
  const [certs, setCerts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [supports, setSupports] = useState([]);
  const [assets, setAssets] = useState([]);

  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState(null);

  const [editingProject, setEditingProject] = useState(null);
  const [editingCert, setEditingCert] = useState(null);
  const [emailComposer, setEmailComposer] = useState(null);
  const [presetsText, setPresetsText] = useState('1, 3, 5');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('admin_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mediaUploadRef = useRef(null);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('admin_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const notify = useCallback((type, text) => {
    setToast({ type, text });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ov, site, assetRes] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getSite(),
        adminApi.listAssets(),
      ]);
      setOverview(ov);
      const nextCfg = { ...fallbackSiteConfig, ...(site.data || {}) };
      setConfig(nextCfg);
      setPresetsText((nextCfg.coffee?.presets || [1, 3, 5]).join(', '));
      setAssets(assetRes.data || []);

      if (ov.database === 'connected') {
        const [projRes, certRes, msgRes, supRes] = await Promise.all([
          adminApi.listProjects(),
          adminApi.listCertifications(),
          adminApi.listMessages(),
          adminApi.listSupports(),
        ]);
        setProjects(projRes.data || []);
        setCerts(certRes.data || []);
        setMessages(msgRes.data || []);
        setSupports(supRes.data || []);
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAdminToken('');
        setAdminUser(null);
      } else {
        notify('error', err.message || 'Could not load admin data.');
      }
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    fetchCurrentAdmin()
      .then((res) => setAdminUser(res.user))
      .catch(() => setAdminToken(''))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (adminUser) loadAll();
  }, [adminUser, loadAll]);

  const handleLogout = () => {
    setAdminToken('');
    setAdminUser(null);
  };

  const handleSaveConfig = async (partialSection) => {
    setSaving(true);
    try {
      const payload = partialSection ? { [partialSection]: config[partialSection] } : config;
      const res = await adminApi.saveSite(payload);
      setConfig({ ...fallbackSiteConfig, ...(res.data || {}) });
      notify('success', res.message || 'Saved to server.');
      onSiteUpdated?.();
    } catch (err) {
      notify('error', err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = {
      title: editingProject.title,
      category: editingProject.category,
      description: editingProject.description,
      highlights: editingProject.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tech: editingProject.techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      repoUrl: editingProject.repoUrl,
      liveUrl: editingProject.liveUrl,
      featured: Boolean(editingProject.featured),
      order: Number(editingProject.order) || 0,
    };
    try {
      if (editingProject._id) {
        await adminApi.updateProject(editingProject._id, body);
        notify('success', 'Project updated.');
      } else {
        await adminApi.createProject(body);
        notify('success', 'Project created.');
      }
      setEditingProject(null);
      await loadAll();
      onSiteUpdated?.();
    } catch (err) {
      notify('error', err.message || 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await adminApi.deleteProject(id);
      notify('success', 'Project deleted.');
      await loadAll();
      onSiteUpdated?.();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = {
      title: editingCert.title,
      issuer: editingCert.issuer,
      category: editingCert.category,
      image: editingCert.image,
      order: Number(editingCert.order) || 0,
    };
    try {
      if (editingCert._id) {
        await adminApi.updateCertification(editingCert._id, body);
        notify('success', 'Certification updated.');
      } else {
        await adminApi.createCertification(body);
        notify('success', 'Certification added.');
      }
      setEditingCert(null);
      await loadAll();
      onSiteUpdated?.();
    } catch (err) {
      notify('error', err.message || 'Could not save certification.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm('Delete this certification?')) return;
    try {
      await adminApi.deleteCertification(id);
      notify('success', 'Certification deleted.');
      await loadAll();
      onSiteUpdated?.();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await adminApi.deleteMessage(id);
      notify('success', 'Message deleted.');
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setOverview((prev) => ({
        ...prev,
        counts: { ...prev.counts, messages: Math.max(0, (prev.counts?.messages || 1) - 1) },
      }));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleSendAdminEmail = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.sendEmail(emailComposer);
      notify('success', res.message || 'Email sent.');
      setEmailComposer(null);
    } catch (err) {
      notify('error', err.message || 'Failed to send email.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSupport = async (id) => {
    if (!window.confirm('Delete this supporter record?')) return;
    try {
      await adminApi.deleteSupport(id);
      notify('success', 'Record deleted.');
      setSupports((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await adminApi.uploadAsset(file.name, reader.result);
        setAssets((prev) => [...prev, res.asset].sort((a, b) => a.url.localeCompare(b.url)));
        notify('success', `Uploaded ${res.asset.name}`);
      } catch (err) {
        notify('error', err.message);
      } finally {
        if (mediaUploadRef.current) mediaUploadRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteAsset = async (asset) => {
    if (!asset.publicId) {
      notify('error', 'Missing Cloudinary publicId for this asset.');
      return;
    }
    if (!window.confirm(`Delete "${asset.name}" permanently from Cloudinary?`)) return;
    try {
      await adminApi.deleteAsset(asset.publicId);
      setAssets((prev) => prev.filter((a) => a.publicId !== asset.publicId));
      setOverview((prev) => ({
        ...prev,
        counts: { ...prev.counts, assets: Math.max(0, (prev.counts?.assets || 1) - 1) },
      }));
      notify('success', `Deleted ${asset.name} from Cloudinary.`);
    } catch (err) {
      notify('error', err.message || 'Failed to delete from Cloudinary.');
    }
  };

  const updateSection = (section, key, value) => {
    setConfig((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] text-neutral-400">
        <Loader2 className="h-6 w-6 animate-spin text-[#dc142c]" />
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLogin
        onSuccess={(user) => setAdminUser(user)}
        onBackHome={onNavigateHome}
      />
    );
  }

  const dbConnected = overview.database === 'connected';
  const activeTabMeta = allTabs.find((t) => t.id === activeTab) || allTabs[0];

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      {/* Layered blended studio backgrounds */}
      <img
        src="/admin-bg-1.jpg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-85"
      />
      <img
        src="/admin-bg-2.jpg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-30 mix-blend-screen"
      />
      <div className="admin-grid-overlay pointer-events-none fixed inset-0" />

      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
        />
      )}

      <div className="relative z-10 flex min-h-screen">
        {/* Flexible Collapsible Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/[0.08] bg-[#07070a]/88 backdrop-blur-xl transition-all duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          } ${sidebarCollapsed ? 'w-[248px] md:w-[68px]' : 'w-[248px]'}`}
        >
          {/* Sidebar Brand + Collapse Control */}
          <div
            className={`flex h-[60px] shrink-0 items-center border-b border-white/[0.08] px-3.5 ${
              sidebarCollapsed ? 'justify-between md:justify-center' : 'justify-between'
            }`}
          >
            <div className={`flex items-center gap-2.5 ${sidebarCollapsed ? 'md:hidden' : ''}`}>
              <CodeMark className="h-6 w-auto" />
              <div className="leading-none">
                <span className="block text-xs font-bold tracking-tight text-white">Studio</span>
                <span className="block font-mono text-[10px] text-neutral-500">v2.0</span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleSidebar}
              title={sidebarCollapsed ? 'Maximize sidebar' : 'Minimize sidebar'}
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-neutral-400 transition hover:border-white/25 hover:text-white md:inline-flex"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-neutral-400 md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Grouped Navigation */}
          <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
            {tabGroups.map((group) => (
              <div key={group.group}>
                {!sidebarCollapsed ? (
                  <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                    {group.group}
                  </p>
                ) : (
                  <div className="mx-2 mb-2 hidden border-t border-white/[0.06] md:block" />
                )}
                <div className="space-y-0.5">
                  {group.items.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        title={sidebarCollapsed ? tab.label : undefined}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setMobileNavOpen(false);
                        }}
                        className={`group relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition ${
                          sidebarCollapsed ? 'md:justify-center md:px-0' : ''
                        } ${
                          active
                            ? 'bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                            : 'text-neutral-400 hover:bg-white/[0.035] hover:text-neutral-100'
                        }`}
                      >
                        {active && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#dc142c]" />
                        )}
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#ff4d63]' : 'text-neutral-500 group-hover:text-neutral-300'
                          }`}
                        />
                        <span className={`truncate ${sidebarCollapsed ? 'md:hidden' : ''}`}>
                          {tab.label}
                        </span>
                        {tab.id === 'messages' && messages.length > 0 && !sidebarCollapsed && (
                          <span className="ml-auto rounded bg-[#dc142c]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#ff6b7f]">
                            {messages.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Operator Footer */}
          <div className="shrink-0 border-t border-white/[0.08] p-3">
            {sidebarCollapsed ? (
              <div
                title={`${adminUser.name} (${adminUser.email})`}
                className="hidden h-9 w-9 mx-auto items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-xs font-bold text-[#ff4d63] md:flex"
              >
                {adminUser.name?.slice(0, 2).toUpperCase() || 'PD'}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-black/35 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dc142c]/15 font-mono text-xs font-bold text-[#ff4d63]">
                  {adminUser.name?.slice(0, 2).toUpperCase() || 'PD'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">{adminUser.name}</p>
                  <p className="truncate font-mono text-[10px] text-neutral-500">
                    {adminUser.email}
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Workspace Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Studio Header */}
          <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-white/[0.08] bg-[#07070a]/75 px-4 backdrop-blur-xl md:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-neutral-300 md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 text-xs">
                <span className="hidden text-neutral-500 sm:inline">Console</span>
                <span className="hidden text-neutral-600 sm:inline">/</span>
                <span className="font-semibold text-white">{activeTabMeta.label}</span>
              </div>

              <span
                className={`hidden items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] sm:inline-flex ${
                  dbConnected
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    dbConnected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {dbConnected ? 'MongoDB' : 'Offline'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadAll}
                title="Refresh data"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-neutral-300 transition hover:border-white/25 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              </button>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.02] px-3 text-xs font-medium text-neutral-200 transition hover:border-[#dc142c]/60 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">View Site</span>
              </a>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.02] px-3 text-xs font-medium text-neutral-300 transition hover:border-[#dc142c]/60 hover:text-[#ff6b7f]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </header>

          {/* Toast */}
          {toast && (
            <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#0e0e12]/95 px-4 py-3 text-sm shadow-2xl backdrop-blur-md">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[#ff6b7f]" />
              )}
              <span>{toast.text}</span>
            </div>
          )}

          {/* Main Content */}
          <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6 lg:p-8">
          {!dbConnected && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">MongoDB is currently disconnected</p>
                <p className="mt-0.5 text-xs text-amber-200/80">
                  Add <code className="rounded bg-black/40 px-1">MONGODB_URI</code> to{' '}
                  <code className="rounded bg-black/40 px-1">server/.env</code> and run{' '}
                  <code className="rounded bg-black/40 px-1">npm run seed</code> to persist edits,
                  projects, certifications, and contact messages.
                </p>
              </div>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#dc142c]">
                    Control Plane
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
                    Portfolio Overview
                  </h2>
                </div>
                <p className="font-mono text-xs text-neutral-500">
                  Hero: {config.hero?.headlineLine1} {config.hero?.headlineLine2}
                </p>
              </div>

              {/* Unified Architectural Metric Strip */}
              <div className="studio-panel grid grid-cols-2 divide-y divide-white/[0.06] overflow-hidden rounded-2xl sm:grid-cols-5 sm:divide-x sm:divide-y-0">
                {[
                  { label: 'Projects', value: overview.counts?.projects ?? projects.length, tab: 'projects' },
                  { label: 'Certificates', value: overview.counts?.certifications ?? certs.length, tab: 'certifications' },
                  { label: 'Inbox', value: overview.counts?.messages ?? messages.length, tab: 'messages' },
                  { label: 'Raised', value: `₹${overview.counts?.totalRaised ?? 0}`, tab: 'coffee' },
                  { label: 'Media', value: overview.counts?.assets ?? assets.length, tab: 'media' },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="group p-5 text-left transition hover:bg-white/[0.03]"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 group-hover:text-neutral-300">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-white">
                      {stat.value}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="studio-panel rounded-2xl p-6 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                      Quick Actions
                    </h3>
                    <span className="font-mono text-[10px] text-neutral-500">pratikdash.dev</span>
                  </div>
                  <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('hero')}
                      className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-left transition hover:border-[#dc142c]/60 hover:bg-white/[0.03]"
                    >
                      <p className="text-sm font-semibold text-white">Edit Hero &amp; Navbar</p>
                      <p className="mt-0.5 text-xs text-neutral-500">Headlines, portrait, nav links</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('projects');
                        setEditingProject({ ...emptyProject });
                      }}
                      className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-left transition hover:border-[#dc142c]/60 hover:bg-white/[0.03]"
                    >
                      <p className="text-sm font-semibold text-white">+ Add Project</p>
                      <p className="mt-0.5 text-xs text-neutral-500">Publish new work to portfolio</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('certifications');
                        setEditingCert({ ...emptyCert });
                      }}
                      className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-left transition hover:border-[#dc142c]/60 hover:bg-white/[0.03]"
                    >
                      <p className="text-sm font-semibold text-white">+ Add Certificate</p>
                      <p className="mt-0.5 text-xs text-neutral-500">Upload &amp; feature credential</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-left transition hover:border-[#dc142c]/60 hover:bg-white/[0.03]"
                    >
                      <p className="text-sm font-semibold text-white">Open Inbox &amp; Email</p>
                      <p className="mt-0.5 text-xs text-neutral-500">Read inquiries &amp; reply via Brevo</p>
                    </button>
                  </div>
                </div>

                <div className="studio-panel rounded-2xl p-6 lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                      Service Providers
                    </h3>
                    <span className="font-mono text-[10px] text-neutral-500">Live Status</span>
                  </div>
                  <ul className="mt-4 divide-y divide-white/[0.06] text-sm">
                    {[
                      {
                        name: 'MongoDB Atlas',
                        ok: dbConnected,
                        okLabel: 'Connected',
                        offLabel: 'Disconnected',
                      },
                      {
                        name: 'Brevo Email',
                        ok: overview.services?.brevo === 'configured',
                        okLabel: 'Ready',
                        offLabel: 'Not Configured',
                      },
                      {
                        name: 'Cloudinary CDN',
                        ok: overview.services?.cloudinary === 'configured',
                        okLabel: 'Connected',
                        offLabel: 'Not Configured',
                      },
                      {
                        name: 'Razorpay Checkout',
                        ok: overview.services?.razorpay === 'configured',
                        okLabel: 'Connected',
                        offLabel: 'Not Configured',
                      },
                    ].map((svc) => (
                      <li key={svc.name} className="flex items-center justify-between py-2.5">
                        <span className="text-neutral-300">{svc.name}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-xs ${
                            svc.ok ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              svc.ok ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                          />
                          {svc.ok ? svc.okLabel : svc.offLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* NAVBAR & HERO */}
          {activeTab === 'hero' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                    Navbar &amp; Hero
                  </h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Customize navigation links, hero text, CTA button, and studio images.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      await adminApi.saveSite({ navbar: config.navbar, hero: config.hero });
                      notify('success', 'Navbar & Hero saved.');
                      onSiteUpdated?.();
                    } catch (err) {
                      notify('error', err.message);
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b91024] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Save Navbar &amp; Hero</span>
                </button>
              </div>

              {/* Hero Live Mini Preview */}
              <div className="relative h-60 overflow-hidden rounded-2xl border border-white/10 bg-[#050505]">
                <img
                  src={resolveAssetUrl(config.hero?.bgImage)}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="hero-vignette absolute inset-0" />
                <img
                  src={resolveAssetUrl(config.hero?.portraitImage)}
                  alt=""
                  className="absolute bottom-0 left-1/2 h-[88%] w-auto -translate-x-1/2 object-contain"
                />
                <div className="relative z-10 flex h-full flex-col justify-between p-5">
                  <div className="flex items-center justify-between text-[10px] font-medium text-white/90">
                    <CodeMark className="h-3.5 w-5" />
                    <div className="flex gap-4">
                      {(config.navbar?.links || []).map((l, i) => (
                        <span key={i}>{l.label}</span>
                      ))}
                    </div>
                    <span className="rounded bg-[#dc142c] px-2 py-0.5 font-semibold">
                      {config.navbar?.ctaLabel}
                    </span>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-extrabold uppercase leading-none text-white">
                      {config.hero?.headlineLine1}
                      <br />
                      {config.hero?.headlineLine2}
                    </p>
                    <p className="mt-1.5 text-xs text-neutral-200">{config.hero?.subtitle}</p>
                    <span className="mt-2 inline-block rounded bg-[#dc142c] px-3 py-1 text-[11px] font-semibold">
                      {config.coffee?.enabled !== false
                        ? config.coffee?.buttonLabel || 'Buy Me a Coffee'
                        : config.hero?.ctaLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Hero Fields */}
              <div className="grid gap-5 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6 md:grid-cols-2">
                <Field label="Headline Line 1">
                  <TextInput
                    value={config.hero?.headlineLine1}
                    onChange={(v) => updateSection('hero', 'headlineLine1', v)}
                  />
                </Field>
                <Field label="Headline Line 2">
                  <TextInput
                    value={config.hero?.headlineLine2}
                    onChange={(v) => updateSection('hero', 'headlineLine2', v)}
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Subtitle">
                    <TextInput
                      value={config.hero?.subtitle}
                      onChange={(v) => updateSection('hero', 'subtitle', v)}
                    />
                  </Field>
                </div>
                <Field label="Hero Button Label">
                  <TextInput
                    value={config.hero?.ctaLabel}
                    onChange={(v) => updateSection('hero', 'ctaLabel', v)}
                  />
                </Field>
                <Field label="Hero Button Link">
                  <TextInput
                    value={config.hero?.ctaHref}
                    onChange={(v) => updateSection('hero', 'ctaHref', v)}
                  />
                </Field>
                <div className="md:col-span-2">
                  <ImagePickerField
                    label="Hero Background Image"
                    value={config.hero?.bgImage}
                    onChange={(v) => updateSection('hero', 'bgImage', v)}
                    assets={assets}
                    onAssetUploaded={(a) => setAssets((p) => [...p, a])}
                    notify={notify}
                  />
                </div>
                <div className="md:col-span-2">
                  <ImagePickerField
                    label="Transparent Portrait Image"
                    value={config.hero?.portraitImage}
                    onChange={(v) => updateSection('hero', 'portraitImage', v)}
                    assets={assets}
                    onAssetUploaded={(a) => setAssets((p) => [...p, a])}
                    notify={notify}
                  />
                </div>
                <label className="flex items-center gap-3 text-sm text-neutral-300 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={config.hero?.showRedGlow !== false}
                    onChange={(e) => updateSection('hero', 'showRedGlow', e.target.checked)}
                    className="h-4 w-4 accent-[#dc142c]"
                  />
                  Show ambient red glow behind portrait
                </label>
              </div>

              {/* Navbar Fields */}
              <div className="space-y-5 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#dc142c]">
                    Navbar Settings
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('navbar', 'links', [
                        ...(config.navbar?.links || []),
                        { label: 'New Link', href: '#work' },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-[#dc142c]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Link
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Navbar CTA Label">
                    <TextInput
                      value={config.navbar?.ctaLabel}
                      onChange={(v) => updateSection('navbar', 'ctaLabel', v)}
                    />
                  </Field>
                  <Field label="Navbar CTA Href">
                    <TextInput
                      value={config.navbar?.ctaHref}
                      onChange={(v) => updateSection('navbar', 'ctaHref', v)}
                    />
                  </Field>
                </div>

                <div className="space-y-2.5">
                  {(config.navbar?.links || []).map((link, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2.5">
                      <input
                        className={inputCls}
                        value={link.label}
                        placeholder="Label"
                        onChange={(e) => {
                          const next = [...config.navbar.links];
                          next[idx] = { ...next[idx], label: e.target.value };
                          updateSection('navbar', 'links', next);
                        }}
                      />
                      <input
                        className={inputCls}
                        value={link.href}
                        placeholder="#section"
                        onChange={(e) => {
                          const next = [...config.navbar.links];
                          next[idx] = { ...next[idx], href: e.target.value };
                          updateSection('navbar', 'links', next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(
                            'navbar',
                            'links',
                            config.navbar.links.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg border border-white/10 px-3 text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* WORK FOCUS */}
          {activeTab === 'work' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Work Focus Section
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveConfig('work')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Save Work Section</span>
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6 md:grid-cols-2">
                <Field label="Eyebrow">
                  <TextInput
                    value={config.work?.eyebrow}
                    onChange={(v) => updateSection('work', 'eyebrow', v)}
                  />
                </Field>
                <Field label="Title">
                  <TextInput
                    value={config.work?.title}
                    onChange={(v) => updateSection('work', 'title', v)}
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Description">
                    <TextArea
                      rows={2}
                      value={config.work?.description}
                      onChange={(v) => updateSection('work', 'description', v)}
                    />
                  </Field>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#dc142c]">
                    Capability Cards ({config.work?.capabilities?.length || 0})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('work', 'capabilities', [
                        ...(config.work?.capabilities || []),
                        {
                          number: String((config.work?.capabilities?.length || 0) + 1).padStart(2, '0'),
                          title: 'New Capability',
                          description: '',
                          stack: [],
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-[#dc142c]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Card
                  </button>
                </div>

                {(config.work?.capabilities || []).map((card, idx) => (
                  <div
                    key={idx}
                    className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-5 md:grid-cols-[100px_1fr_auto]"
                  >
                    <Field label="No.">
                      <TextInput
                        value={card.number}
                        onChange={(v) => {
                          const next = [...config.work.capabilities];
                          next[idx] = { ...next[idx], number: v };
                          updateSection('work', 'capabilities', next);
                        }}
                      />
                    </Field>
                    <div className="space-y-3">
                      <Field label="Title">
                        <TextInput
                          value={card.title}
                          onChange={(v) => {
                            const next = [...config.work.capabilities];
                            next[idx] = { ...next[idx], title: v };
                            updateSection('work', 'capabilities', next);
                          }}
                        />
                      </Field>
                      <Field label="Description">
                        <TextArea
                          rows={2}
                          value={card.description}
                          onChange={(v) => {
                            const next = [...config.work.capabilities];
                            next[idx] = { ...next[idx], description: v };
                            updateSection('work', 'capabilities', next);
                          }}
                        />
                      </Field>
                      <Field label="Stack Tags" hint="comma-separated">
                        <TextInput
                          value={(card.stack || []).join(', ')}
                          onChange={(v) => {
                            const next = [...config.work.capabilities];
                            next[idx] = {
                              ...next[idx],
                              stack: v.split(',').map((s) => s.trim()).filter(Boolean),
                            };
                            updateSection('work', 'capabilities', next);
                          }}
                        />
                      </Field>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(
                          'work',
                          'capabilities',
                          config.work.capabilities.filter((_, i) => i !== idx)
                        )
                      }
                      className="h-10 rounded-lg border border-white/10 px-3 text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ABOUT & SKILLS */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  About &amp; Skills
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveConfig('about')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Save About Section</span>
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6 md:grid-cols-2">
                <Field label="Eyebrow">
                  <TextInput
                    value={config.about?.eyebrow}
                    onChange={(v) => updateSection('about', 'eyebrow', v)}
                  />
                </Field>
                <Field label="Full Name">
                  <TextInput
                    value={config.about?.name}
                    onChange={(v) => updateSection('about', 'name', v)}
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Bio Paragraph 1">
                    <TextArea
                      rows={3}
                      value={config.about?.bio1}
                      onChange={(v) => updateSection('about', 'bio1', v)}
                    />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Bio Paragraph 2">
                    <TextArea
                      rows={3}
                      value={config.about?.bio2}
                      onChange={(v) => updateSection('about', 'bio2', v)}
                    />
                  </Field>
                </div>
                <Field label="University">
                  <TextInput
                    value={config.about?.university}
                    onChange={(v) => updateSection('about', 'university', v)}
                  />
                </Field>
                <Field label="Location">
                  <TextInput
                    value={config.about?.location}
                    onChange={(v) => updateSection('about', 'location', v)}
                  />
                </Field>
                <div className="md:col-span-2">
                  <ImagePickerField
                    label="University Logo"
                    value={config.about?.universityLogo}
                    onChange={(v) => updateSection('about', 'universityLogo', v)}
                    assets={assets}
                    onAssetUploaded={(a) => setAssets((p) => [...p, a])}
                    notify={notify}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#dc142c]">
                    Skill Groups
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('about', 'skillGroups', [
                        ...(config.about?.skillGroups || []),
                        { label: 'New Group', items: [] },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-[#dc142c]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Group
                  </button>
                </div>

                {(config.about?.skillGroups || []).map((grp, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-2xl border border-white/10 bg-[#0b0b0e] p-5 md:grid-cols-[220px_1fr_auto]"
                  >
                    <Field label="Group Label">
                      <TextInput
                        value={grp.label}
                        onChange={(v) => {
                          const next = [...config.about.skillGroups];
                          next[idx] = { ...next[idx], label: v };
                          updateSection('about', 'skillGroups', next);
                        }}
                      />
                    </Field>
                    <Field label="Skills" hint="comma-separated">
                      <TextInput
                        value={(grp.items || []).join(', ')}
                        onChange={(v) => {
                          const next = [...config.about.skillGroups];
                          next[idx] = {
                            ...next[idx],
                            items: v.split(',').map((s) => s.trim()).filter(Boolean),
                          };
                          updateSection('about', 'skillGroups', next);
                        }}
                      />
                    </Field>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(
                          'about',
                          'skillGroups',
                          config.about.skillGroups.filter((_, i) => i !== idx)
                        )
                      }
                      className="mt-6 h-10 rounded-lg border border-white/10 px-3 text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROJECTS CRUD */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Projects ({projects.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProject({ ...emptyProject })}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024]"
                >
                  <Plus className="h-4 w-4" /> Add Project
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-5 md:grid-cols-[1fr_1fr_auto]">
                <Field label="Section Eyebrow">
                  <TextInput
                    value={config.projectsSection?.eyebrow}
                    onChange={(v) => updateSection('projectsSection', 'eyebrow', v)}
                  />
                </Field>
                <Field label="Section Title">
                  <TextInput
                    value={config.projectsSection?.title}
                    onChange={(v) => updateSection('projectsSection', 'title', v)}
                  />
                </Field>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveConfig('projectsSection')}
                  className="mt-5 h-10 rounded-lg border border-white/15 px-4 text-xs font-semibold hover:border-[#dc142c]"
                >
                  Save Heading
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {projects.map((p) => (
                  <div
                    key={p._id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b0e] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[#dc142c]/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#ff5c72]">
                          {p.category}
                        </span>
                        <span className="text-xs text-neutral-500">Order #{p.order ?? 0}</span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-white">{p.title}</h3>
                      <p className="mt-1.5 text-sm text-neutral-400">{p.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(p.tech || []).map((t) => (
                          <span
                            key={t}
                            className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-neutral-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 flex gap-2 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...p,
                            highlightsText: (p.highlights || []).join('\n'),
                            techText: (p.tech || []).join(', '),
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-[#dc142c]"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
                {projects.length === 0 && (
                  <p className="text-sm text-neutral-500">
                    {dbConnected ? 'No projects in MongoDB yet. Click "Add Project".' : 'Connect MongoDB to manage projects.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CERTIFICATIONS CRUD */}
          {activeTab === 'certifications' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Certifications ({certs.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingCert({ ...emptyCert })}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024]"
                >
                  <Plus className="h-4 w-4" /> Add Certificate
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-5 md:grid-cols-[1fr_1fr_1fr_auto]">
                <Field label="Eyebrow">
                  <TextInput
                    value={config.certificationsSection?.eyebrow}
                    onChange={(v) => updateSection('certificationsSection', 'eyebrow', v)}
                  />
                </Field>
                <Field label="Title">
                  <TextInput
                    value={config.certificationsSection?.title}
                    onChange={(v) => updateSection('certificationsSection', 'title', v)}
                  />
                </Field>
                <Field label="Subtitle">
                  <TextInput
                    value={config.certificationsSection?.subtitle}
                    onChange={(v) => updateSection('certificationsSection', 'subtitle', v)}
                  />
                </Field>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveConfig('certificationsSection')}
                  className="mt-5 h-10 rounded-lg border border-white/15 px-4 text-xs font-semibold hover:border-[#dc142c]"
                >
                  Save Heading
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {certs.map((c) => (
                  <div
                    key={c._id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0e]"
                  >
                    <div className="aspect-[4/3] bg-black p-2">
                      <img
                        src={resolveAssetUrl(c.image)}
                        alt={c.title}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="border-t border-white/10 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#dc142c]">
                        {c.category}
                      </p>
                      <h3 className="mt-1 truncate text-sm font-bold">{c.title}</h3>
                      <p className="truncate text-xs text-neutral-400">{c.issuer}</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCert({ ...c })}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold hover:border-[#dc142c]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCert(c._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-semibold text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {certs.length === 0 && (
                  <p className="text-sm text-neutral-500">
                    {dbConnected ? 'No certifications yet. Click "Add Certificate".' : 'Connect MongoDB to manage certifications.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CONTACT & FOOTER */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Contact &amp; Footer
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      await adminApi.saveSite({ contact: config.contact, footer: config.footer });
                      notify('success', 'Contact & Footer saved.');
                      onSiteUpdated?.();
                    } catch (err) {
                      notify('error', err.message);
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Save Contact &amp; Footer</span>
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6 md:grid-cols-2">
                <Field label="Contact Eyebrow">
                  <TextInput
                    value={config.contact?.eyebrow}
                    onChange={(v) => updateSection('contact', 'eyebrow', v)}
                  />
                </Field>
                <Field label="Contact Title">
                  <TextInput
                    value={config.contact?.title}
                    onChange={(v) => updateSection('contact', 'title', v)}
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Contact Description">
                    <TextArea
                      rows={2}
                      value={config.contact?.description}
                      onChange={(v) => updateSection('contact', 'description', v)}
                    />
                  </Field>
                </div>
                <Field label="Public Email">
                  <TextInput
                    type="email"
                    value={config.contact?.email}
                    onChange={(v) => updateSection('contact', 'email', v)}
                  />
                </Field>
                <Field label="Location">
                  <TextInput
                    value={config.contact?.location}
                    onChange={(v) => updateSection('contact', 'location', v)}
                  />
                </Field>
              </div>

              <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Footer Brand Name">
                    <TextInput
                      value={config.footer?.brandName}
                      onChange={(v) => updateSection('footer', 'brandName', v)}
                    />
                  </Field>
                  <Field label="Copyright Suffix">
                    <TextInput
                      value={config.footer?.copyrightText}
                      onChange={(v) => updateSection('footer', 'copyrightText', v)}
                    />
                  </Field>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#dc142c]">
                    Social Links
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('footer', 'socials', [
                        ...(config.footer?.socials || []),
                        { label: 'GitHub', href: 'https://github.com', icon: 'github' },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-[#dc142c]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Social
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(config.footer?.socials || []).map((soc, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[140px_120px_1fr_auto]">
                      <input
                        className={inputCls}
                        value={soc.label}
                        placeholder="Label"
                        onChange={(e) => {
                          const next = [...config.footer.socials];
                          next[idx] = { ...next[idx], label: e.target.value };
                          updateSection('footer', 'socials', next);
                        }}
                      />
                      <select
                        className={inputCls}
                        value={soc.icon || 'globe'}
                        onChange={(e) => {
                          const next = [...config.footer.socials];
                          next[idx] = { ...next[idx], icon: e.target.value };
                          updateSection('footer', 'socials', next);
                        }}
                      >
                        <option value="github">GitHub</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="instagram">Instagram</option>
                        <option value="facebook">Facebook</option>
                        <option value="twitter">Twitter / X</option>
                        <option value="mail">Email</option>
                        <option value="globe">Website</option>
                      </select>
                      <input
                        className={inputCls}
                        value={soc.href}
                        placeholder="https://..."
                        onChange={(e) => {
                          const next = [...config.footer.socials];
                          next[idx] = { ...next[idx], href: e.target.value };
                          updateSection('footer', 'socials', next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(
                            'footer',
                            'socials',
                            config.footer.socials.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg border border-white/10 px-3 py-2 text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* INBOX MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Inbox Messages ({messages.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEmailComposer({ toEmail: '', toName: '', subject: '', message: '' })
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024]"
                >
                  <Send className="h-4 w-4" /> Compose Email
                </button>
              </div>
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#0b0b0e] p-12 text-center text-sm text-neutral-400">
                  {dbConnected ? 'No inquiries received yet.' : 'Connect MongoDB to view submitted contact inquiries.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m._id}
                      className="rounded-2xl border border-white/10 bg-[#0b0b0e] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-white">{m.subject || 'Project Inquiry'}</h3>
                          <p className="mt-0.5 text-xs text-neutral-400">
                            From <span className="text-white">{m.name}</span> &lt;{m.email}&gt; ·{' '}
                            {new Date(m.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEmailComposer({
                                toEmail: m.email,
                                toName: m.name,
                                subject: `Re: ${m.subject || 'Project Inquiry'}`,
                                message: `Hi ${m.name},\n\nThanks for reaching out!\n\n`,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#dc142c] hover:bg-[#dc142c]/20"
                          >
                            <Send className="h-3.5 w-3.5" /> Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(m._id)}
                            className="rounded-lg border border-white/10 p-2 text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-neutral-300">
                        {m.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* COFFEE & RAZORPAY */}
          {activeTab === 'coffee' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                    Coffee &amp; Razorpay
                  </h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Configure the Buy Me a Coffee button and track verified Razorpay payments.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveConfig('coffee')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Save Coffee Settings</span>
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0b0b0e] p-6 md:grid-cols-2">
                <label className="flex items-center gap-3 text-sm text-neutral-200 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={config.coffee?.enabled !== false}
                    onChange={(e) => updateSection('coffee', 'enabled', e.target.checked)}
                    className="h-4 w-4 accent-[#dc142c]"
                  />
                  Show &ldquo;Buy Me a Coffee&rdquo; button on portfolio
                </label>

                <Field label="Button Label">
                  <TextInput
                    value={config.coffee?.buttonLabel}
                    onChange={(v) => updateSection('coffee', 'buttonLabel', v)}
                  />
                </Field>
                <Field label="Price per Coffee (₹ INR)">
                  <TextInput
                    type="number"
                    value={config.coffee?.unitPrice ?? 101}
                    onChange={(v) => updateSection('coffee', 'unitPrice', Number(v) || 101)}
                  />
                </Field>
                <Field label="Modal Title">
                  <TextInput
                    value={config.coffee?.title}
                    onChange={(v) => updateSection('coffee', 'title', v)}
                  />
                </Field>
                <Field label="Preset Quantities" hint="comma-separated">
                  <TextInput
                    value={presetsText}
                    onChange={(v) => {
                      setPresetsText(v);
                      const parsed = v
                        .split(',')
                        .map((s) => s.trim())
                        .filter((s) => s !== '')
                        .map((s) => Math.round(Number(s)))
                        .filter((n) => Number.isFinite(n) && n >= 1);
                      if (parsed.length > 0) {
                        updateSection('coffee', 'presets', parsed);
                      }
                    }}
                    placeholder="e.g. 1, 3, 5"
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Modal Subtitle">
                    <TextInput
                      value={config.coffee?.subtitle}
                      onChange={(v) => updateSection('coffee', 'subtitle', v)}
                    />
                  </Field>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b0b0e] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#dc142c]">
                    Razorpay Supporters ({supports.length})
                  </h3>
                  <span className="text-sm font-bold text-emerald-400">
                    Total Paid: ₹{overview.counts?.totalRaised ?? 0}
                  </span>
                </div>

                {supports.length === 0 ? (
                  <p className="mt-4 text-sm text-neutral-500">
                    {dbConnected
                      ? 'No coffee payments recorded yet.'
                      : 'Connect MongoDB and configure Razorpay keys in server/.env to track supporters.'}
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {supports.map((s) => (
                      <div
                        key={s._id}
                        className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#050505] p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{s.name}</span>
                            <span className="rounded bg-[#dc142c]/15 px-2 py-0.5 text-xs font-bold text-[#ff5c72]">
                              ₹{s.amount} ({s.coffees} ☕)
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                s.status === 'paid'
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : s.status === 'failed'
                                    ? 'bg-red-500/15 text-red-300'
                                    : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {s.status}
                            </span>
                          </div>
                          {s.note && <p className="mt-1.5 text-sm text-neutral-300">{s.note}</p>}
                          <p className="mt-1 font-mono text-[11px] text-neutral-500">
                            Order: {s.razorpayOrderId}
                            {s.razorpayPaymentId ? ` · Payment: ${s.razorpayPaymentId}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSupport(s._id)}
                          className="rounded-lg border border-white/10 p-2 text-neutral-400 hover:border-[#dc142c] hover:text-[#ff6b7f]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                    Media Library ({assets.length})
                  </h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    {overview.services?.cloudinary === 'configured'
                      ? 'Connected to Cloudinary CDN — new uploads are stored permanently in the cloud.'
                      : 'Showing public/ assets. Add Cloudinary env vars on your backend for permanent cloud uploads.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => mediaUploadRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#b91024]"
                >
                  <Upload className="h-4 w-4" /> Upload Image
                </button>
                <input
                  ref={mediaUploadRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleMediaUpload}
                  className="hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {assets.map((asset) => (
                  <div
                    key={asset.url}
                    className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0e]"
                  >
                    <div className="aspect-[4/3] bg-black p-2">
                      <img
                        src={resolveAssetUrl(asset.url)}
                        alt={asset.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="border-t border-white/10 px-3 py-2.5">
                      <p className="truncate text-xs font-medium text-white" title={asset.url}>
                        {asset.name}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(asset.url);
                            notify('success', `Copied ${asset.name} URL`);
                          }}
                          className="text-[11px] font-semibold text-[#dc142c] hover:underline"
                        >
                          Copy URL
                        </button>
                        {asset.publicId && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAsset(asset)}
                            title="Delete from Cloudinary"
                            className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-0.5 text-[11px] font-medium text-neutral-400 transition hover:border-[#dc142c] hover:text-[#ff6b7f]"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </main>
        </div>
      </div>

      {/* Project Edit Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveProject}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0b0b0e] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingProject._id ? 'Edit Project' : 'New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <input
                  required
                  className={inputCls}
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                />
              </Field>
              <Field label="Category">
                <select
                  className={inputCls}
                  value={editingProject.category}
                  onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                >
                  <option value="Full-Stack">Full-Stack</option>
                  <option value="AI / ML">AI / ML</option>
                  <option value="IoT">IoT</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description">
                  <textarea
                    required
                    rows={3}
                    className={inputCls}
                    value={editingProject.description}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, description: e.target.value })
                    }
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Highlights" hint="one per line">
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={editingProject.highlightsText}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, highlightsText: e.target.value })
                    }
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Tech Stack" hint="comma-separated">
                  <input
                    className={inputCls}
                    value={editingProject.techText}
                    onChange={(e) => setEditingProject({ ...editingProject, techText: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="GitHub / Repo URL">
                <input
                  className={inputCls}
                  value={editingProject.repoUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, repoUrl: e.target.value })}
                />
              </Field>
              <Field label="Live Demo URL">
                <input
                  className={inputCls}
                  value={editingProject.liveUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                />
              </Field>
              <Field label="Order">
                <input
                  type="number"
                  className={inputCls}
                  value={editingProject.order}
                  onChange={(e) => setEditingProject({ ...editingProject, order: e.target.value })}
                />
              </Field>
              <label className="mt-6 flex items-center gap-2 text-sm text-neutral-300">
                <input
                  type="checkbox"
                  checked={Boolean(editingProject.featured)}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#dc142c]"
                />
                Featured project
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Project</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Certification Edit Modal */}
      {editingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveCert}
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0b0b0e] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingCert._id ? 'Edit Certification' : 'New Certification'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCert(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <Field label="Title">
                <input
                  required
                  className={inputCls}
                  value={editingCert.title}
                  onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Issuer">
                  <input
                    className={inputCls}
                    value={editingCert.issuer}
                    onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })}
                  />
                </Field>
                <Field label="Category">
                  <input
                    className={inputCls}
                    value={editingCert.category}
                    onChange={(e) => setEditingCert({ ...editingCert, category: e.target.value })}
                  />
                </Field>
              </div>
              <ImagePickerField
                label="Certificate Image"
                value={editingCert.image}
                onChange={(v) => setEditingCert({ ...editingCert, image: v })}
                assets={assets}
                onAssetUploaded={(a) => setAssets((p) => [...p, a])}
                notify={notify}
              />
              <Field label="Display Order">
                <input
                  type="number"
                  className={inputCls}
                  value={editingCert.order}
                  onChange={(e) => setEditingCert({ ...editingCert, order: e.target.value })}
                />
              </Field>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingCert(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Certificate</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Compose / Reply Email Modal */}
      {emailComposer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSendAdminEmail}
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0b0b0e] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Send Email via Brevo</h3>
              <button
                type="button"
                onClick={() => setEmailComposer(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="To Email">
                  <input
                    required
                    type="email"
                    className={inputCls}
                    placeholder="recipient@example.com"
                    value={emailComposer.toEmail}
                    onChange={(e) =>
                      setEmailComposer({ ...emailComposer, toEmail: e.target.value })
                    }
                  />
                </Field>
                <Field label="Recipient Name">
                  <input
                    className={inputCls}
                    placeholder="Optional"
                    value={emailComposer.toName}
                    onChange={(e) =>
                      setEmailComposer({ ...emailComposer, toName: e.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Subject">
                <input
                  required
                  className={inputCls}
                  placeholder="Subject line"
                  value={emailComposer.subject}
                  onChange={(e) =>
                    setEmailComposer({ ...emailComposer, subject: e.target.value })
                  }
                />
              </Field>
              <Field label="Message">
                <textarea
                  required
                  rows={6}
                  className={inputCls}
                  placeholder="Write your reply..."
                  value={emailComposer.message}
                  onChange={(e) =>
                    setEmailComposer({ ...emailComposer, message: e.target.value })
                  }
                />
              </Field>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEmailComposer(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#b91024] disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>Send Email</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
