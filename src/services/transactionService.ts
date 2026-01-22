import type { Transaction, TransactionHistory } from '@/types/transaction';
import type { PaymentResult } from '@/types/payment';
import type { NFT } from '@/types/nft';

const STORAGE_KEY = 'voice_web3_pay_transactions';

// 交易历史服务
class TransactionService {
  // 保存交易记录
  saveTransaction(result: PaymentResult, nft: NFT): Transaction {
    const transaction: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      result,
      nft: {
        id: nft.id,
        name: nft.name,
        image: nft.image,
        price: nft.price,
        chain: nft.chain,
      },
      createdAt: Date.now(),
    };

    try {
      const history = this.getHistory();
      history.transactions.unshift(transaction);
      history.total = history.transactions.length;

      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      return transaction;
    } catch (error) {
      console.error('保存交易记录失败:', error);
      return transaction;
    }
  }

  // 获取交易历史
  getHistory(): TransactionHistory {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('读取交易历史失败:', error);
    }

    return {
      transactions: [],
      total: 0,
    };
  }

  // 获取成功的交易
  getSuccessfulTransactions(): Transaction[] {
    const history = this.getHistory();
    return history.transactions.filter((tx) => tx.result.success);
  }

  // 获取失败的交易
  getFailedTransactions(): Transaction[] {
    const history = this.getHistory();
    return history.transactions.filter((tx) => !tx.result.success);
  }

  // 根据 ID 获取交易
  getTransactionById(id: string): Transaction | null {
    const history = this.getHistory();
    return history.transactions.find((tx) => tx.id === id) || null;
  }

  // 清空交易历史
  clearHistory(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('清空交易历史失败:', error);
    }
  }

  // 删除单个交易记录
  deleteTransaction(id: string): void {
    try {
      const history = this.getHistory();
      history.transactions = history.transactions.filter(
        (tx) => tx.id !== id
      );
      history.total = history.transactions.length;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('删除交易记录失败:', error);
    }
  }

  // 获取统计信息
  getStats() {
    const history = this.getHistory();
    const successful = history.transactions.filter((tx) => tx.result.success);
    const failed = history.transactions.filter((tx) => !tx.result.success);

    // 计算总花费
    const totalSpent = successful.reduce((sum, tx) => {
      return sum + tx.nft.price.amount;
    }, 0);

    // 按链统计
    const byChain = successful.reduce((acc, tx) => {
      const chain = tx.nft.chain;
      acc[chain] = (acc[chain] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: history.total,
      successful: successful.length,
      failed: failed.length,
      totalSpent,
      byChain,
    };
  }
}

// 导出单例
export const transactionService = new TransactionService();
