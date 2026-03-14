export type Role = 'Student' | 'Admin';

export type ItemStatus = 'Lost' | 'Found' | 'Resolved';

export type Category =
  | 'Electronics'
  | 'Clothing'
  | 'Books'
  | 'Keys'
  | 'Wallet'
  | 'Bag'
  | 'ID Card'
  | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  enrollmentId: string;
  department: string;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  category: Category;
  status: ItemStatus;
  location: string;
  imageUrl: string;
  reportedBy: User;
  dateReported: string;
  aiTagged: boolean;
  matchScore?: number;
}

export interface DashboardMetrics {
  totalLost: number;
  totalFound: number;
  resolved: number;
  recoveryRate: number;
  lostGrowth: number;
  foundGrowth: number;
  resolvedGrowth: number;
  systemHealth: 'Online' | 'Degraded' | 'Offline';
  activeUsers: number;
}

export interface CategoryStat {
  category: Category;
  lost: number;
  found: number;
  resolved: number;
}

export interface RecentReport {
  id: string;
  item: Item;
  reportedAt: string;
  severity: 'High' | 'Medium' | 'Low';
}
