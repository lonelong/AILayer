import { ethers } from 'ethers';
import type { PaymentPlan, PaymentResult } from '@/types/payment';
import { walletService } from './walletService';
import { transactionService } from './transactionService';

// 支付执行服务
class ExecutorService {
  // 执行支付
  async executePayment(plan: PaymentPlan): Promise<PaymentResult> {
    const { nft } = plan;
    
    try {
      const signer = walletService.getSigner();
      if (!signer) {
        throw new Error('钱包未连接');
      }

      console.log('📦 准备调用合约...');
      console.log('   - 合约地址:', nft.contractAddress);
      console.log('   - 支付金额:', nft.price.amount, nft.price.currency);

      // 🆕 调用真实的 mint() 函数
      const contract = new ethers.Contract(
        nft.contractAddress,
        [
          // 🆕 只需要 mint 函数的 ABI
          'function mint() payable',
        ],
        signer
      );

      console.log('📤 调用 mint() 函数...');
      
      // 调用 mint() 并支付 ETH
      const tx = await contract.mint({
        value: ethers.parseEther(nft.price.amount.toString()),
      });

      console.log('📤 交易已发送:', tx.hash);

      // ✅ 改动1: 交易发起后立即写入 pending 记录
      transactionService.createPendingTransaction(tx.hash, nft);

      // 等待交易确认
      console.log('⏳ 等待交易确认...');
      const receipt = await tx.wait();
      
      if (!receipt) {
        throw new Error('交易确认失败');
      }

      console.log('✅ 交易已确认:', receipt.hash);
      console.log('   - 区块号:', receipt.blockNumber);
      console.log('   - Gas 使用:', receipt.gasUsed.toString());

      // ✅ 改动2: 交易确认后更新为 success
      transactionService.updateTransactionSuccess(
        receipt.hash,
        receipt.blockNumber,
        nft
      );

      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        nft,
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error('❌ 支付执行失败:', error);
      
      // 如果有 txHash，更新交易为失败状态
      if (error.transaction?.hash) {
        transactionService.updateTransactionFailed(
          error.transaction.hash,
          error.message || '支付失败'
        );
      }
      
      return {
        success: false,
        error: error.message || '支付失败',
        timestamp: Date.now(),
      };
    }
  }

  // 估算 Gas
  async estimateGas(plan: PaymentPlan): Promise<{
    gasLimit: string;
    maxFeePerGas: string;
    maxPriorityFeePerGas: string;
  }> {
    try {
      const provider = walletService.getProvider();
      if (!provider) {
        throw new Error('Provider 未初始化');
      }

      const feeData = await provider.getFeeData();
      
      return {
        gasLimit: '100000', // 简化示例
        maxFeePerGas: feeData.maxFeePerGas?.toString() || '50000000000',
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas?.toString() || '2000000000',
      };
    } catch (error) {
      console.error('估算 Gas 失败:', error);
      return {
        gasLimit: '100000',
        maxFeePerGas: '50000000000',
        maxPriorityFeePerGas: '2000000000',
      };
    }
  }
}

// 导出单例
export const executorService = new ExecutorService();
