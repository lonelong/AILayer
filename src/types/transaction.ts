import type { PaymentResult } from './payment';

<<<<<<< HEAD
// 交易记录
export interface Transaction {
  id: string;
=======
// 交易状态
export type TransactionStatus = 'pending' | 'success' | 'failed';

// 交易记录
export interface Transaction {
  id: string;
  txHash?: string;  // 新增: 交易哈希
  status: TransactionStatus;  // 新增: 交易状态
>>>>>>> 69ef4f6 (initial commit)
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
<<<<<<< HEAD
=======
  confirmedAt?: number;  // 新增: 确认时间
  blockNumber?: number;  // 新增: 区块号
>>>>>>> 69ef4f6 (initial commit)
}

// 交易列表
export interface TransactionHistory {
  transactions: Transaction[];
  total: number;
}
