/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DocType = 'NOTA_DINAS' | 'SURAT_MASUK' | 'SURAT_KELUAR' | 'UNDANGAN_MASUK' | 'UNDANGAN_KELUAR' | 'KEGIATAN_ACARA';

export type Priority = 'BIASA' | 'PENTING' | 'SANGAT_PENTING';

export type DocStatus = 'BELUM_DIPROSES' | 'SEDANG_DIPROSES' | 'SELESAI' | 'TERLAMBAT';

export interface Document {
  id: string;
  type: DocType;
  regNumber: string; // Nomor Surat / Nota Dinas
  title: string; // Perihal / Judul
  senderOrReceiver: string; // Pengirim (untuk masuk) atau Tujuan (untuk keluar)
  dateCreated: string; // Tanggal Dokumen (YYYY-MM-DD)
  dateReceivedOrSent: string; // Tanggal Diterima / Dikirim (YYYY-MM-DD)
  dueDate?: string; // Batas Waktu Tindak Lanjut / Pelaksanaan (YYYY-MM-DD)
  dueTime?: string; // Waktu pelaksanaan (khusus undangan, e.g. "09:00")
  description?: string; // Ringkasan / Catatan
  status: DocStatus;
  priority: Priority;
  reminderActive: boolean; // Status Pengingat Aktif/Tidak
  reminderDaysBefore: number; // Ingatkan berapa hari sebelum jatuh tempo
  locationOrRoom?: string; // Ruang / Link Virtual (khusus Undangan)
  createdAt: string;
}

export interface AppSettings {
  userName: string;
  userRole: string;
  userDivision: string;
  enableSoundNotification: boolean;
  enableBrowserNotification: boolean;
  defaultReminderDays: number;
}

export type UserRole = 
  | 'SUPER_ADMIN' 
  | 'OPERATOR_TURT' 
  | 'VERIFIKATOR' 
  | 'KEPALA_SEKSI' 
  | 'VIEWER_PEGAWAI';

export interface UserPermissions {
  canCreateDoc: boolean;      // Catat Dokumen Baru
  canEditDoc: boolean;        // Ubah/Edit Data Dokumen
  canDeleteDoc: boolean;      // Hapus Dokumen
  canChangeStatus: boolean;   // Ubah Status & Tindak Lanjut
  canManageUsers: boolean;    // Kelola Pengguna & Hak Akses
  canManageSettings: boolean; // Konfigurasi Sistem
  canExportData: boolean;     // Cetak & Ekspor Data
}

export interface AppUser {
  id: string;
  username: string;
  fullName: string;
  nip?: string;
  email?: string;
  role: UserRole;
  roleName: string;
  division: string;
  status: 'ACTIVE' | 'INACTIVE';
  password?: string;
  permissions: UserPermissions;
  createdAt: string;
  lastLogin?: string;
}

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, UserPermissions> = {
  SUPER_ADMIN: {
    canCreateDoc: true,
    canEditDoc: true,
    canDeleteDoc: true,
    canChangeStatus: true,
    canManageUsers: true,
    canManageSettings: true,
    canExportData: true,
  },
  OPERATOR_TURT: {
    canCreateDoc: true,
    canEditDoc: true,
    canDeleteDoc: false,
    canChangeStatus: true,
    canManageUsers: false,
    canManageSettings: false,
    canExportData: true,
  },
  VERIFIKATOR: {
    canCreateDoc: false,
    canEditDoc: true,
    canDeleteDoc: false,
    canChangeStatus: true,
    canManageUsers: false,
    canManageSettings: false,
    canExportData: true,
  },
  KEPALA_SEKSI: {
    canCreateDoc: true,
    canEditDoc: true,
    canDeleteDoc: false,
    canChangeStatus: true,
    canManageUsers: false,
    canManageSettings: false,
    canExportData: true,
  },
  VIEWER_PEGAWAI: {
    canCreateDoc: false,
    canEditDoc: false,
    canDeleteDoc: false,
    canChangeStatus: false,
    canManageUsers: false,
    canManageSettings: false,
    canExportData: false,
  },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Administrator Sistem',
  OPERATOR_TURT: 'Operator TURT',
  VERIFIKATOR: 'Verifikator / Pengawas',
  KEPALA_SEKSI: 'Kepala Seksi / Kasubbag',
  VIEWER_PEGAWAI: 'Pegawai / Viewer',
};
