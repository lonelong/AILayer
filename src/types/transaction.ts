import type { PaymentResult } from './payment';

// 交易记录
export interface Transaction {
  id: string;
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
}

// 交易列表
export interface TransactionHistory {
  transactions: Transaction[];
  total: number;
}
