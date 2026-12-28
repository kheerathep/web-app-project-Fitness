import type { UserRole } from '@/types/domain';

export interface DemoAccountMeta {
  id: string;
  role: UserRole;
  label: {
    en: string;
    th: string;
    cn: string;
  };
  description: {
    en: string;
    th: string;
    cn: string;
  };
  email: string;
  password: string;
  redirectTo: string;
  badgeClass: string;
}

export const DEMO_PASSWORD = String.fromCharCode(68, 101, 109, 111, 64, 49, 50, 51, 52);

export const DEMO_ACCOUNTS_UI: DemoAccountMeta[] = [
  {
    id: 'demo-user',
    role: 'USER',
    label: {
      en: 'Demo User',
      th: 'สมาชิกทดลอง',
      cn: '演示会员',
    },
    description: {
      en: 'Favorites, reviews & trial passes',
      th: 'รายการโปรด รีวิว และบัตรทดลอง',
      cn: '收藏、评价与体验券',
    },
    email: 'user@nakhonfit.demo',
    password: DEMO_PASSWORD,
    redirectTo: '/account',
    badgeClass: 'bg-neutral-950 text-white',
  },
  {
    id: 'demo-owner',
    role: 'GYM_OWNER',
    label: {
      en: 'Demo Gym Owner',
      th: 'เจ้าของยิมทดลอง',
      cn: '演示场馆主',
    },
    description: {
      en: 'Manage gyms, leads & QR check-in',
      th: 'จัดการยิม คำขอจอง และเช็กอิน QR',
      cn: '管理场馆、预约与二维码核销',
    },
    email: 'owner@nakhonfit.demo',
    password: DEMO_PASSWORD,
    redirectTo: '/partner',
    badgeClass: 'bg-neutral-800 text-white',
  },
  {
    id: 'demo-admin',
    role: 'ADMIN',
    label: {
      en: 'Demo Admin',
      th: 'ผู้ดูแลระบบทดลอง',
      cn: '演示管理员',
    },
    description: {
      en: 'Analytics, approvals & moderation',
      th: 'สถิติ การอนุมัติ และดูแลระบบ',
      cn: '数据分析、审核与权限管理',
    },
    email: 'admin@nakhonfit.demo',
    password: DEMO_PASSWORD,
    redirectTo: '/admin',
    badgeClass: 'bg-red-600 text-white',
  },
];

export function getRoleHomeRoute(role?: string | null): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'GYM_OWNER') return '/partner';
  return '/account';
}
