/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  AppUser, 
  UserRole, 
  UserPermissions, 
  DEFAULT_ROLE_PERMISSIONS, 
  ROLE_LABELS 
} from '../types';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  Edit3, 
  Trash2, 
  KeyRound, 
  CheckCircle2, 
  XCircle, 
  Lock, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  Building2, 
  Info, 
  FileText, 
  Shield, 
  Filter, 
  Sparkles,
  AlertTriangle,
  RefreshCw,
  Copy
} from 'lucide-react';

interface UserManagementProps {
  users: AppUser[];
  currentUsername: string;
  onSaveUser: (user: AppUser) => void;
  onDeleteUser: (userId: string) => void;
}

export default function UserManagement({
  users,
  currentUsername,
  onSaveUser,
  onDeleteUser
}: UserManagementProps) {
  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [isMatrixModalOpen, setIsMatrixModalOpen] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState<AppUser | null>(null);
  const [deleteTargetUser, setDeleteTargetUser] = useState<AppUser | null>(null);

  // Form states for Add/Edit
  const [formData, setFormData] = useState<{
    fullName: string;
    username: string;
    nip: string;
    email: string;
    division: string;
    role: UserRole;
    status: 'ACTIVE' | 'INACTIVE';
    password: string;
    permissions: UserPermissions;
  }>({
    fullName: '',
    username: '',
    nip: '',
    email: '',
    division: 'Subbagian Tata Usaha dan Rumah Tangga',
    role: 'OPERATOR_TURT',
    status: 'ACTIVE',
    password: '',
    permissions: { ...DEFAULT_ROLE_PERMISSIONS.OPERATOR_TURT }
  });

  const [activeFormTab, setActiveFormTab] = useState<'info' | 'permissions'>('info');
  const [formError, setFormError] = useState('');
  const [showFormPassword, setShowFormPassword] = useState(false);

  // Reset password states
  const [newPassword, setNewPassword] = useState('');
  const [passwordCopied, setPasswordCopied] = useState(false);

  // Stats calculation
  const stats = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter(u => u.role === 'SUPER_ADMIN').length,
      operators: users.filter(u => u.role === 'OPERATOR_TURT').length,
      active: users.filter(u => u.status === 'ACTIVE').length,
      inactive: users.filter(u => u.status === 'INACTIVE').length,
    };
  }, [users]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const query = searchQuery.toLowerCase().trim();
      const matchSearch = 
        !query ||
        user.fullName.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query) ||
        (user.nip && user.nip.toLowerCase().includes(query)) ||
        (user.email && user.email.toLowerCase().includes(query));

      const matchRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchStatus = statusFilter === 'ALL' || user.status === statusFilter;

      return matchSearch && matchRole && matchStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  // Open Add modal
  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      fullName: '',
      username: '',
      nip: '',
      email: '',
      division: 'Subbagian Tata Usaha dan Rumah Tangga',
      role: 'OPERATOR_TURT',
      status: 'ACTIVE',
      password: 'password123',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.OPERATOR_TURT }
    });
    setFormError('');
    setActiveFormTab('info');
    setIsModalOpen(true);
  };

  // Open Edit modal
  const handleOpenEdit = (user: AppUser) => {
    setEditingUser(user);
    setFormData({
      fullName: user.fullName,
      username: user.username,
      nip: user.nip || '',
      email: user.email || '',
      division: user.division,
      role: user.role,
      status: user.status,
      password: user.password || '',
      permissions: { ...user.permissions }
    });
    setFormError('');
    setActiveFormTab('info');
    setIsModalOpen(true);
  };

  // Handle Role selection in form (auto-applies default permissions)
  const handleRoleChange = (newRole: UserRole) => {
    setFormData(prev => ({
      ...prev,
      role: newRole,
      permissions: { ...DEFAULT_ROLE_PERMISSIONS[newRole] }
    }));
  };

  // Toggle specific permission
  const handlePermissionToggle = (key: keyof UserPermissions) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key]
      }
    }));
  };

  // Save user form submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.fullName.trim()) {
      setFormError('Nama lengkap wajib diisi');
      setActiveFormTab('info');
      return;
    }

    if (!formData.username.trim()) {
      setFormError('Username wajib diisi');
      setActiveFormTab('info');
      return;
    }

    // Check duplicate username if adding or changing username
    const cleanUser = formData.username.trim().toLowerCase();
    const existing = users.find(u => u.username.toLowerCase() === cleanUser && u.id !== editingUser?.id);
    if (existing) {
      setFormError(`Username "${formData.username}" sudah digunakan oleh pengguna lain`);
      setActiveFormTab('info');
      return;
    }

    if (!editingUser && !formData.password) {
      setFormError('Password awal wajib diisi untuk pengguna baru');
      setActiveFormTab('info');
      return;
    }

    const updatedUser: AppUser = {
      id: editingUser ? editingUser.id : `usr-${Date.now()}`,
      username: cleanUser,
      fullName: formData.fullName.trim(),
      nip: formData.nip.trim() || undefined,
      email: formData.email.trim() || undefined,
      role: formData.role,
      roleName: ROLE_LABELS[formData.role] || formData.role,
      division: formData.division.trim(),
      status: formData.status,
      password: formData.password || (editingUser?.password || 'password123'),
      permissions: formData.permissions,
      createdAt: editingUser ? editingUser.createdAt : new Date().toISOString(),
      lastLogin: editingUser?.lastLogin
    };

    onSaveUser(updatedUser);
    setIsModalOpen(false);
  };

  // Quick Toggle Status (Active / Inactive)
  const handleToggleStatus = (user: AppUser) => {
    if (user.username.toLowerCase() === 'admin' && user.status === 'ACTIVE') {
      alert('Akun Administrator Master tidak dapat dinonaktifkan.');
      return;
    }

    const updated: AppUser = {
      ...user,
      status: user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    };
    onSaveUser(updated);
  };

  // Reset Password Submit
  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordUser || !newPassword) return;

    const updated: AppUser = {
      ...resetPasswordUser,
      password: newPassword
    };
    onSaveUser(updated);
    setResetPasswordUser(null);
    setNewPassword('');
  };

  // Generate random password
  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
    let res = '';
    for (let i = 0; i < 8; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(res);
    setPasswordCopied(false);
  };

  // Copy password to clipboard
  const handleCopyPassword = () => {
    if (!newPassword) return;
    navigator.clipboard.writeText(newPassword);
    setPasswordCopied(true);
    setTimeout(() => setPasswordCopied(false), 2000);
  };

  // Delete User Confirmation
  const confirmDeleteUser = () => {
    if (!deleteTargetUser) return;
    if (deleteTargetUser.username.toLowerCase() === 'admin') {
      alert('Akun Administrator Master tidak dapat dihapus.');
      setDeleteTargetUser(null);
      return;
    }
    onDeleteUser(deleteTargetUser.id);
    setDeleteTargetUser(null);
  };

  // Helper for role styling
  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200">
            <ShieldCheck size={12} className="text-indigo-600" />
            Administrator
          </span>
        );
      case 'OPERATOR_TURT':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
            <FileText size={12} className="text-blue-600" />
            Operator TURT
          </span>
        );
      case 'KEPALA_SEKSI':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
            <Building2 size={12} className="text-purple-600" />
            Kepala Seksi / Kasubbag
          </span>
        );
      case 'VERIFIKATOR':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
            <Shield size={12} className="text-amber-600" />
            Verifikator
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            <Eye size={12} className="text-slate-500" />
            Pegawai / Viewer
          </span>
        );
    }
  };

  // Count active permissions
  const countActivePermissions = (p: UserPermissions) => {
    return Object.values(p).filter(Boolean).length;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Title & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Users size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                Manajemen User & Hak Akses
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                  RBAC Aktif
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Kelola akun operator, pejabat verifikator, serta atur izin akses modul SMART-TURT Kanwil DJPb Riau
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsMatrixModalOpen(true)}
            className="px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-2xl text-xs font-bold border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Info size={15} className="text-slate-500" />
            <span>Matriks Hak Akses</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
          >
            <UserPlus size={16} />
            <span>Tambah Pengguna Baru</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Total Pengguna</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-slate-800">{stats.total}</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
              <Users size={16} />
            </div>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Terdaftar dalam basis data</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Administrator</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-indigo-600">{stats.admins}</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <ShieldCheck size={16} />
            </div>
          </div>
          <span className="text-[10px] text-indigo-500 font-medium">Hak kontrol penuh sistem</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Operator TURT</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-blue-600">{stats.operators}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <FileText size={16} />
            </div>
          </div>
          <span className="text-[10px] text-blue-500 font-medium">Pengelola berkas & agenda</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Status Akun</span>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-black text-emerald-600">{stats.active}</span>
              <span className="text-xs text-slate-300 font-bold">/</span>
              <span className="text-sm font-bold text-slate-400">{stats.inactive} nonaktif</span>
            </div>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <span className="text-[10px] text-emerald-600 font-medium">Siap otentikasi login</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama, username, NIP, atau email..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <Filter size={13} className="text-slate-400 shrink-0" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
            >
              <option value="ALL">Semua Peran (Role)</option>
              <option value="SUPER_ADMIN">Administrator</option>
              <option value="OPERATOR_TURT">Operator TURT</option>
              <option value="KEPALA_SEKSI">Kepala Seksi / Kasubbag</option>
              <option value="VERIFIKATOR">Verifikator</option>
              <option value="VIEWER_PEGAWAI">Pegawai / Viewer</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
            >
              <option value="ALL">Semua Status</option>
              <option value="ACTIVE">Aktif Saja</option>
              <option value="INACTIVE">Nonaktif Saja</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-4 px-5">Pengguna & NIP</th>
                <th className="py-4 px-4">Username & Kontak</th>
                <th className="py-4 px-4">Peran (Role)</th>
                <th className="py-4 px-4">Izin Akses</th>
                <th className="py-4 px-4 text-center">Status</th>
                <th className="py-4 px-5 text-right">Aksi Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Users size={32} className="mx-auto mb-2 text-slate-300 opacity-60" />
                    <p className="font-semibold">Tidak ada pengguna yang cocok dengan kriteria pencarian</p>
                    <p className="text-[11px] mt-0.5">Coba ubah kata kunci atau filter peranan.</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const activePermCount = countActivePermissions(user.permissions);
                  const isCurrent = user.username.toLowerCase() === currentUsername.toLowerCase();

                  return (
                    <tr 
                      key={user.id}
                      className={`hover:bg-slate-50/60 transition-colors ${
                        user.status === 'INACTIVE' ? 'opacity-65 bg-slate-50/20' : ''
                      }`}
                    >
                      {/* Name & NIP */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-2xs ${
                            user.role === 'SUPER_ADMIN' 
                              ? 'bg-indigo-600 text-white' 
                              : user.role === 'OPERATOR_TURT'
                              ? 'bg-blue-600 text-white'
                              : user.role === 'KEPALA_SEKSI'
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}>
                            {user.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-slate-800 text-sm">
                                {user.fullName}
                              </span>
                              {isCurrent && (
                                <span className="bg-indigo-100 text-indigo-700 text-[9px] font-black px-1.5 py-0.5 rounded-md">
                                  Anda
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span>NIP: {user.nip || '-'}</span>
                              <span>•</span>
                              <span className="truncate max-w-[160px]">{user.division}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Username & Email */}
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-mono font-bold text-slate-700">
                            @{user.username}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {user.email || 'Belum ada email'}
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-4 px-4">
                        {getRoleBadge(user.role)}
                      </td>

                      {/* Permissions overview badge */}
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <span className="font-extrabold text-slate-700 text-[11px]">
                              {activePermCount} / 7
                            </span>
                            <span className="text-[10px] text-slate-400">Hak Akses</span>
                          </div>
                          <div className="flex flex-wrap gap-1 max-w-[210px]">
                            {user.permissions.canCreateDoc && (
                              <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                Catat
                              </span>
                            )}
                            {user.permissions.canEditDoc && (
                              <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                Edit
                              </span>
                            )}
                            {user.permissions.canDeleteDoc && (
                              <span className="text-[9px] font-bold bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded">
                                Hapus
                              </span>
                            )}
                            {user.permissions.canChangeStatus && (
                              <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">
                                Status
                              </span>
                            )}
                            {user.permissions.canManageUsers && (
                              <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                                Admin User
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Status Toggle */}
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(user)}
                          title={user.status === 'ACTIVE' ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-all ${
                            user.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {user.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(user)}
                            title="Edit Data & Hak Akses"
                            className="p-1.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-colors cursor-pointer"
                          >
                            <Edit3 size={15} />
                          </button>

                          <button
                            onClick={() => {
                              setResetPasswordUser(user);
                              setNewPassword('');
                              setPasswordCopied(false);
                            }}
                            title="Reset Kata Sandi"
                            className="p-1.5 hover:bg-amber-50 text-slate-500 hover:text-amber-600 rounded-xl transition-colors cursor-pointer"
                          >
                            <KeyRound size={15} />
                          </button>

                          {user.username.toLowerCase() !== 'admin' && (
                            <button
                              onClick={() => setDeleteTargetUser(user)}
                              title="Hapus Pengguna"
                              className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                            >
                              <Trash2 size={15} />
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

      {/* MODAL: Tambah / Edit Pengguna & Hak Akses */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-200 my-8">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                  {editingUser ? <Edit3 size={20} /> : <UserPlus size={20} />}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">
                    {editingUser ? 'Edit Pengguna & Hak Akses' : 'Tambah Pengguna Baru'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Konfigurasi data identitas pegawai serta peran hak akses (*Role-Based Access Control*)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Error banner */}
            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-2 text-rose-700 text-xs font-semibold">
                <AlertTriangle size={15} className="shrink-0 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            {/* Tabs inside modal */}
            <div className="flex border-b border-slate-100 gap-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveFormTab('info')}
                className={`pb-2.5 transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                  activeFormTab === 'info'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                <span>1. Data Akun & Pegawai</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFormTab('permissions')}
                className={`pb-2.5 transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                  activeFormTab === 'permissions'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                <span>2. Peran (Role) & Matriks Hak Akses</span>
                <span className="bg-indigo-50 text-indigo-600 px-1.5 py-0.2 rounded text-[10px] font-extrabold">
                  {countActivePermissions(formData.permissions)}
                </span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* TAB 1: User Info */}
              {activeFormTab === 'info' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    
                    {/* Full Name */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">
                        Nama Lengkap <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="Contoh: Rian Setyawan, S.E."
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* Username */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">
                        Username Login <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        placeholder="Contoh: turt_operator"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* NIP */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">
                        NIP Pegawai
                      </label>
                      <input
                        type="text"
                        value={formData.nip}
                        onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                        placeholder="18 digit NIP Kemenkeu"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">
                        Email Kedinasan
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="nama@kemenkeu.go.id"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* Division */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-600 block">
                        Unit / Subbagian Penugasan
                      </label>
                      <input
                        type="text"
                        value={formData.division}
                        onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                        placeholder="Subbagian Tata Usaha dan Rumah Tangga"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>

                    {/* Password Field (Required for new, optional for edit) */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">
                        {editingUser ? 'Password (Biarkan jika tidak diubah)' : 'Password Awal *'}
                      </label>
                      <div className="relative">
                        <input
                          type={showFormPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder={editingUser ? '••••••••' : 'Minimal 6 karakter'}
                          className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowFormPassword(!showFormPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showFormPassword ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">
                        Status Keaktifan Akun
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                      >
                        <option value="ACTIVE">Aktif (Dapat Login)</option>
                        <option value="INACTIVE">Nonaktif (Akun Dikunci)</option>
                      </select>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 2: Roles & Granular Permissions */}
              {activeFormTab === 'permissions' && (
                <div className="space-y-5">
                  
                  {/* Role Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      Pilih Peran Utama (*User Role*)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { role: 'SUPER_ADMIN' as UserRole, title: 'Administrator Sistem', desc: 'Hak penuh semua modul, pengguna, dan pengaturan sistem' },
                        { role: 'OPERATOR_TURT' as UserRole, title: 'Operator TURT', desc: 'Mencatat, mengedit berkas nota dinas & mengelola agenda kegiatan' },
                        { role: 'KEPALA_SEKSI' as UserRole, title: 'Kepala Seksi / Kasubbag', desc: 'Disposisi status dokumen, pantau agenda, dan cetak laporan' },
                        { role: 'VERIFIKATOR' as UserRole, title: 'Verifikator Berkas', desc: 'Memeriksa tindak lanjut berkas & memvalidasi status dokumen' },
                        { role: 'VIEWER_PEGAWAI' as UserRole, title: 'Pegawai / Viewer', desc: 'Hanya melihat daftar berkas & kalender (*Read-only*)' },
                      ].map((item) => (
                        <div
                          key={item.role}
                          onClick={() => handleRoleChange(item.role)}
                          className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                            formData.role === item.role
                              ? 'border-indigo-600 bg-indigo-50/50 shadow-2xs'
                              : 'border-slate-200 hover:border-slate-300 bg-slate-50/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-800">{item.title}</span>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              formData.role === item.role
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300'
                            }`}>
                              {formData.role === item.role && <Check size={10} strokeWidth={3} />}
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Granular Permission Toggles */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 block">
                        Kustomisasi Hak Akses Spesifik
                      </label>
                      <span className="text-[11px] text-slate-400">
                        Otomatis terisi sesuai role, dapat disesuaikan per modul
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        { key: 'canCreateDoc' as keyof UserPermissions, label: 'Catat / Tambah Berkas Baru', desc: 'Dapat menginput Nota Dinas & Surat baru' },
                        { key: 'canEditDoc' as keyof UserPermissions, label: 'Sunting / Edit Berkas', desc: 'Dapat mengedit data dan nomor surat' },
                        { key: 'canDeleteDoc' as keyof UserPermissions, label: 'Hapus Berkas Dokumen', desc: 'Izin menghapus berkas dari database' },
                        { key: 'canChangeStatus' as keyof UserPermissions, label: 'Ubah Status & Tindak Lanjut', desc: 'Menandai sedang diproses / selesai' },
                        { key: 'canManageUsers' as keyof UserPermissions, label: 'Manajemen User & Hak Akses', desc: 'Menambah & mengedit pengguna aplikasi' },
                        { key: 'canManageSettings' as keyof UserPermissions, label: 'Konfigurasi Sistem', desc: 'Mengatur preferensi dan notifikasi' },
                        { key: 'canExportData' as keyof UserPermissions, label: 'Ekspor Data & Cetak Laporan', desc: 'Mengunduh cadangan JSON dan cetak laporan' },
                      ].map((perm) => (
                        <label
                          key={perm.key}
                          className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all select-none ${
                            formData.permissions[perm.key]
                              ? 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                              : 'border-slate-200 bg-slate-50/50 text-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={formData.permissions[perm.key]}
                            onChange={() => handlePermissionToggle(perm.key)}
                            className="mt-0.5 w-4 h-4 rounded text-emerald-600 border-slate-300 focus:ring-0 cursor-pointer accent-emerald-600"
                          />
                          <div>
                            <span className="font-extrabold text-xs block leading-tight">
                              {perm.label}
                            </span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {perm.desc}
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* Form Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                {activeFormTab === 'info' ? (
                  <button
                    type="button"
                    onClick={() => setActiveFormTab('permissions')}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Lanjut ke Hak Akses →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveFormTab('info')}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    ← Kembali ke Data Akun
                  </button>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-indigo-600/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Check size={14} />
                    <span>{editingUser ? 'Simpan Perubahan' : 'Simpan Pengguna Baru'}</span>
                  </button>
                </div>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL: Reset Password */}
      {resetPasswordUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <KeyRound size={18} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">Reset Kata Sandi</h3>
                  <p className="text-xs text-slate-400">Pengguna: @{resetPasswordUser.username}</p>
                </div>
              </div>
              <button
                onClick={() => setResetPasswordUser(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                <span className="text-slate-400 block font-semibold">Nama Pegawai:</span>
                <span className="font-bold text-slate-800 text-sm block">{resetPasswordUser.fullName}</span>
                <span className="text-[11px] text-slate-500 block">Unit: {resetPasswordUser.division}</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Password Baru</label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[11px] font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw size={11} />
                    <span>Acak Password</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan password baru..."
                    required
                    className="w-full px-3.5 py-2.5 pr-20 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  {newPassword && (
                    <button
                      type="button"
                      onClick={handleCopyPassword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-bold bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-1"
                    >
                      {passwordCopied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                      <span>{passwordCopied ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResetPasswordUser(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!newPassword}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <KeyRound size={14} />
                  <span>Simpan Password Baru</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Matriks Referensi Hak Akses */}
      {isMatrixModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200 my-8">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    Standar Matriks Hak Akses (RBAC)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Pedoman pembagian kewenangan operasional sistem SMART-TURT Kanwil DJPb Provinsi Riau
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsMatrixModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-3">Modul & Kewenangan</th>
                    <th className="py-3 px-2 text-center text-indigo-700">Administrator</th>
                    <th className="py-3 px-2 text-center text-blue-700">Operator TURT</th>
                    <th className="py-3 px-2 text-center text-purple-700">Kasubbag / Kasi</th>
                    <th className="py-3 px-2 text-center text-amber-700">Verifikator</th>
                    <th className="py-3 px-2 text-center text-slate-600">Pegawai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { name: 'Catat Berkas Baru (Nota/Surat/Undangan)', a: true, b: true, c: true, d: false, e: false },
                    { name: 'Sunting / Edit Data Berkas', a: true, b: true, c: true, d: true, e: false },
                    { name: 'Hapus Berkas Dokumen', a: true, b: false, c: false, d: false, e: false },
                    { name: 'Ubah Status Tindak Lanjut / Disposisi', a: true, b: true, c: true, d: true, e: false },
                    { name: 'Kelola Pengguna & Hak Akses (RBAC)', a: true, b: false, c: false, d: false, e: false },
                    { name: 'Konfigurasi Sistem & Notifikasi', a: true, b: false, c: false, d: false, e: false },
                    { name: 'Ekspor Data & Cetak Rekapitulasi', a: true, b: true, c: true, d: true, e: false },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-semibold text-slate-700">{row.name}</td>
                      <td className="py-2.5 px-2 text-center">
                        {row.a ? <Check size={16} className="text-emerald-600 mx-auto" /> : <X size={16} className="text-slate-300 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {row.b ? <Check size={16} className="text-emerald-600 mx-auto" /> : <X size={16} className="text-slate-300 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {row.c ? <Check size={16} className="text-emerald-600 mx-auto" /> : <X size={16} className="text-slate-300 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {row.d ? <Check size={16} className="text-emerald-600 mx-auto" /> : <X size={16} className="text-slate-300 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {row.e ? <Check size={16} className="text-emerald-600 mx-auto" /> : <X size={16} className="text-slate-300 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs text-slate-500 space-y-1">
              <span className="font-bold text-slate-700 block">Catatan Keamanan:</span>
              <p className="leading-relaxed text-[11px]">
                Kewenangan dapat disesuaikan secara granular per pegawai melalui tombol <strong>Edit</strong> pada masing-masing akun jika terdapat penugasan khusus atau pelaksana tugas (Plt).
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsMatrixModalOpen(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Tutup Matriks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: Hapus Pengguna */}
      {deleteTargetUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-extrabold text-slate-800">Hapus Akun Pengguna?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Anda akan menghapus akun <strong>{deleteTargetUser.fullName}</strong> (@{deleteTargetUser.username}). Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetUser(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm cursor-pointer"
              >
                Ya, Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
