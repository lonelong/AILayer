import type { PaymentResult } from './payment';

// 交易状态
export type TransactionStatus = 'pending' | 'success' | 'failed';

// 交易记录
export interface Transaction {
  id: string;
  txHash?: string;  // 交易哈希
  status: TransactionStatus;  // 交易状态
  result: PaymentResult;
  nft: {
    id: string;
    name: string;
    image: string;
    price: {
      amount: number;
      currency: string;
    };
    chain: string;
  };
  createdAt: number;
  confirmedAt?: number;  // 确认时间
  blockNumber?: number;  // 区块号
}

// 交易列表
export interface TransactionHistory {
  transactions: Transaction[];
  total: number;
}
