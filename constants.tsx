
import { Project, Transaction, TransactionType, ProjectStatus, Subcontractor, VaultEntry, Employee, AttendanceRecord } from './types';

export const MOCK_PROJECTS: Project[] = [
  { id: 'p1', name: 'برج الجوهرة السكني', budget: 5000000, spent: 3200000, progress: 65, status: ProjectStatus.ACTIVE, startDate: '2023-01-01', endDate: '2024-12-31', manager: 'أحمد منصور' },
  { id: 'p2', name: 'مجمع فيلات الربوة', budget: 2500000, spent: 1850000, progress: 80, status: ProjectStatus.ACTIVE, startDate: '2023-05-15', endDate: '2024-06-30', manager: 'سارة حسن' },
  { id: 'p3', name: 'منتجع الشاطئ - المرحلة الأولى', budget: 12000000, spent: 4500000, progress: 15, status: ProjectStatus.PLANNING, startDate: '2024-03-01', endDate: '2026-03-01', manager: 'خالد عمر' },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', date: '2023-11-20', amount: 150000, type: TransactionType.EXPENSE, category: 'توريد أسمنت', projectId: 'p1', description: 'توريد أسمنت بورتلاندي للأساسات', entity: 'شركة النيل للأسمنت' },
  { id: 't2', date: '2023-11-21', amount: 50000, type: TransactionType.EXPENSE, category: 'عمالة', projectId: 'p2', description: 'يوميات عمال الموقع للأسبوع 45', entity: 'كشف الأجور الداخلي' },
  { id: 't3', date: '2023-11-22', amount: 1200000, type: TransactionType.INCOME, category: 'دفعة عميل', projectId: 'p1', description: 'تحصيل الدفعة الثالثة من المستخلص', entity: 'مجموعة إعمار' },
];

export const MOCK_SUBCONTRACTORS: Subcontractor[] = [
  { id: 's1', name: 'فولتيك للحلول الكهربائية', specialty: 'أعمال كهربائية', totalContracts: 450000, paidAmount: 320000, outstandingBalance: 130000 },
  { id: 's2', name: 'أكوا فلو للسباكة', specialty: 'أعمال صحية', totalContracts: 300000, paidAmount: 280000, outstandingBalance: 20000 },
];

export const MOCK_VAULT: VaultEntry[] = [
  { id: 'v1', date: '2023-11-25', type: 'IN', amount: 200000, description: 'سحب عهدة من البنك', category: 'تمويل' },
  { id: 'v2', date: '2023-11-25', type: 'OUT', amount: 15000, description: 'مصاريف نثرية للموقع', category: 'نثريات' },
  { id: 'v3', date: '2023-11-26', type: 'OUT', amount: 8500, description: 'صيانة سيارة الإشراف', category: 'صيانة' },
];

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'محمد علي', position: 'مهندس موقع', salary: 15000, phone: '01012345678', nationalId: '29001011234567', contractStart: '2023-01-01', emergencyContact: '01099887766' },
  { id: 'e2', name: 'أحمد محمود', position: 'محاسب مالي', salary: 12000, phone: '01122334455', nationalId: '28505151234567', contractStart: '2023-02-15', emergencyContact: '01122112211' },
  { id: 'e3', name: 'إبراهيم حسن', position: 'مشرف فني', salary: 9000, phone: '01233445566', nationalId: '29208201234567', contractStart: '2023-05-01', emergencyContact: '01233221100' },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: 'a1', employeeId: 'e1', date: '2023-11-25', status: 'حضور' },
  { id: 'a2', employeeId: 'e2', date: '2023-11-25', status: 'حضور' },
  { id: 'a3', employeeId: 'e3', date: '2023-11-25', status: 'غياب' },
];
