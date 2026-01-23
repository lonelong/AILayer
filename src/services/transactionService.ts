import type { Transaction, TransactionHistory, TransactionStatus } from '@/types/transaction';
import type { PaymentResult } from '@/types/payment';
import type { NFT } from '@/types/nft';

const STORAGE_KEY = 'voice_web3_pay_transactions';

// 交易历史服务
class TransactionService {
  /**
   * 创建 pending 交易记录
   * 在交易发起时立即调用
   */
  createPendingTransaction(txHash: string, nft: NFT): Transaction {
    console.log('📝 创建 pending 交易记录:', txHash);
    
    const transaction: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      txHash,
      status: 'pending',
      result: {
        success: false,
        txHash,
        timestamp: Date.now(),
      },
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
      console.log('✅ Pending 交易已保存');
      return transaction;
    } catch (error) {
      console.error('保存 pending 交易失败:', error);
      return transaction;
    }
  }

  /**
   * 更新交易状态为成功
   * 在交易确认后调用
   */
  updateTransactionSuccess(txHash: string, blockNumber: number, nft: NFT): Transaction | null {
    console.log('✅ 更新交易为 success:', txHash);
    
    try {
      const history = this.getHistory();
      const index = history.transactions.findIndex((tx) => tx.txHash === txHash);

      if (index === -1) {
        console.warn('⚠️ 未找到对应的交易记录，创建新记录');
        // 如果没找到 pending 记录，创建一个新的成功记录
        return this.saveTransaction({
          success: true,
          txHash,
          blockNumber,
          nft,
          timestamp: Date.now(),
        }, nft);
      }

      // 更新现有记录
      history.transactions[index] = {
        ...history.transactions[index],
        status: 'success',
        txHash,
        blockNumber,
        confirmedAt: Date.now(),
        result: {
          success: true,
          txHash,
          blockNumber,
          nft,
          timestamp: Date.now(),
        },
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      console.log('✅ 交易状态已更新为 success');
      return history.transactions[index];
    } catch (error) {
      console.error('更新交易状态失败:', error);
      return null;
    }
  }

  /**
   * 更新交易状态为失败
   * 在交易失败时调用
   */
  updateTransactionFailed(txHash: string, error: string): Transaction | null {
    console.log('❌ 更新交易为 failed:', txHash);
    
    try {
      const history = this.getHistory();
      const index = history.transactions.findIndex((tx) => tx.txHash === txHash);

      if (index === -1) {
        console.warn('⚠️ 未找到对应的交易记录');
        return null;
      }

      // 更新现有记录
      history.transactions[index] = {
        ...history.transactions[index],
        status: 'failed',
        confirmedAt: Date.now(),
        result: {
          ...history.transactions[index].result,
          success: false,
          error,
        },
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      console.log('✅ 交易状态已更新为 failed');
      return history.transactions[index];
    } catch (error) {
      console.error('更新交易状态失败:', error);
      return null;
    }
  }

  /**
   * 保存交易记录（兼容旧方法）
   * @deprecated 建议使用 createPendingTransaction + updateTransactionSuccess
   */
  saveTransaction(result: PaymentResult, nft: NFT): Transaction {
    const transaction: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      txHash: result.txHash,
      status: result.success ? 'success' : 'failed',
      result,
      nft: {
        id: nft.id,
        name: nft.name,
        image: nft.image,
        price: nft.price,
        chain: nft.chain,
      },
      createdAt: Date.now(),
      confirmedAt: result.success ? Date.now() : undefined,
      blockNumber: result.blockNumber,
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
    return history.transactions.filter((tx) => tx.status === 'success');
  }

  // 获取失败的交易
  getFailedTransactions(): Transaction[] {
    const history = this.getHistory();
    return history.transactions.filter((tx) => tx.status === 'failed');
  }

  // 获取 pending 的交易
  getPendingTransactions(): Transaction[] {
    const history = this.getHistory();
    return history.transactions.filter((tx) => tx.status === 'pending');
  }

  // 根据 ID 获取交易
  getTransactionById(id: string): Transaction | null {
    const history = this.getHistory();
    return history.transactions.find((tx) => tx.id === id) || null;
  }

  // 根据 txHash 获取交易
  getTransactionByHash(txHash: string): Transaction | null {
    const history = this.getHistory();
    return history.transactions.find((tx) => tx.txHash === txHash) || null;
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
    const successful = history.transactions.filter((tx) => tx.status === 'success');
    const failed = history.transactions.filter((tx) => tx.status === 'failed');
    const pending = history.transactions.filter((tx) => tx.status === 'pending');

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
      pending: pending.length,
      totalSpent,
      byChain,
    };
  }

  /**
   * 获取区块浏览器链接
   */
  getExplorerUrl(txHash: string, chain: string): string {
    const explorers: Record<string, string> = {
      ethereum: 'https://etherscan.io/tx/',
      sepolia: 'https://sepolia.etherscan.io/tx/',
      polygon: 'https://polygonscan.com/tx/',
      base: 'https://basescan.org/tx/',
      arbitrum: 'https://arbiscan.io/tx/',
    };

    const baseUrl = explorers[chain] || explorers.sepolia;
    return `${baseUrl}${txHash}`;
  }
}

// 导出单例
export const transactionService = new TransactionService();
