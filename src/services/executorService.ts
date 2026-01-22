import { ethers } from 'ethers';
import type { PaymentPlan, PaymentResult } from '@/types/payment';
import { walletService } from './walletService';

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

      // 模拟 NFT 购买交易
      // 在实际应用中，这里应该调用 NFT 市场的智能合约
      const tx = await signer.sendTransaction({
        to: nft.contractAddress,
        value: ethers.parseEther(nft.price.amount.toString()),
        data: this.encodeNFTPurchase(nft.tokenId),
      });

      console.log('交易已发送:', tx.hash);

      // 等待交易确认
      const receipt = await tx.wait();
      
      if (!receipt) {
        throw new Error('交易确认失败');
      }

      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        nft,
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error('支付执行失败:', error);
      return {
        success: false,
        error: error.message || '支付失败',
        timestamp: Date.now(),
      };
    }
  }

  // 编码 NFT 购买数据
  private encodeNFTPurchase(tokenId: string): string {
    // 这是一个简化的示例
    // 实际应该根据具体的 NFT 市场合约来编码
    const iface = new ethers.Interface([
      'function purchaseNFT(uint256 tokenId)',
    ]);
    
    return iface.encodeFunctionData('purchaseNFT', [tokenId]);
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
