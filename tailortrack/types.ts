export enum OrderStatus {
  PENDING = 'PENDING',       // 待处理
  PROCESSING = 'PROCESSING', // 修改中
  COMPLETED = 'COMPLETED',   // 已完成
}

export interface Order {
  id: string;
  createdAt: number;
  customerName: string;
  price: number;
  description: string; // User notes
  aiDescription?: string; // Gemini generated description
  imageUrl: string; // Base64 string
  status: OrderStatus;
  platform: string; // e.g., '闲鱼', '线下'
}

export type OrderFormData = Omit<Order, 'id' | 'createdAt' | 'aiDescription'>;

export enum AppTab {
  DASHBOARD = 'DASHBOARD',
  ADD = 'ADD',
  LIST = 'LIST',
}
