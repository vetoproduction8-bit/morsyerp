
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  LIABILITY = 'LIABILITY',
  ASSET = 'ASSET'
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED'
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: TransactionType;
  category: string;
  projectId: string;
  description: string;
  entity: string;
}

export interface Project {
  id: string;
  name: string;
  budget: number;
  spent: number;
  progress: number;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  manager: string;
}

export interface Subcontractor {
  id: string;
  name: string;
  specialty: string;
  totalContracts: number;
  paidAmount: number;
  outstandingBalance: number;
}

export interface VaultEntry {
  id: string;
  date: string;
  type: 'IN' | 'OUT';
  amount: number;
  description: string;
  category: string;
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  salary: number;
  phone: string;
  nationalId?: string;
  contractStart?: string;
  contractEnd?: string;
  emergencyContact?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: 'حضور' | 'غياب' | 'إجازة' | 'تأخير';
}

export interface AppNotification {
  id: string;
  text: string;
  type: 'info' | 'warn' | 'error' | 'success';
  timestamp: string;
  read: boolean;
}
