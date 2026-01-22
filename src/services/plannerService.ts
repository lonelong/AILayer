import type { NFT } from '@/types/nft';
import type { PaymentPlan } from '@/types/payment';

// 支付计划服务
class PlannerService {
  // 生成支付计划
  async generatePlan(nft: NFT): Promise<PaymentPlan> {
    const steps = [
      {
        id: 'connect-wallet',
        name: '连接钱包',
        description: '请连接您的 MetaMask 钱包',
        status: 'pending' as const,
      },
      {
        id: 'check-network',
        name: '检查网络',
        description: `确认钱包已连接到 ${nft.chain} 网络`,
        status: 'pending' as const,
      },
      {
        id: 'check-balance',
        name: '检查余额',
        description: `确认账户有足够的 ${nft.price.currency} 余额`,
        status: 'pending' as const,
      },
      {
        id: 'approve',
        name: '授权交易',
        description: '授权智能合约使用您的代币',
        status: 'pending' as const,
      },
      {
        id: 'execute',
        name: '执行支付',
        description: '完成 NFT 购买交易',
        status: 'pending' as const,
      },
    ];

    return {
      nft,
      steps,
      totalSteps: steps.length,
      currentStep: 0,
      estimatedGas: {
        gasLimit: '21000',
        maxFeePerGas: '50',
        maxPriorityFeePerGas: '2',
      },
    };
  }

  // 更新步骤状态
  updateStepStatus(
    plan: PaymentPlan,
    stepId: string,
    status: 'pending' | 'processing' | 'completed' | 'failed',
    error?: string
  ): PaymentPlan {
    const stepIndex = plan.steps.findIndex((s) => s.id === stepId);
    if (stepIndex === -1) return plan;

    const updatedSteps = [...plan.steps];
    updatedSteps[stepIndex] = {
      ...updatedSteps[stepIndex],
      status,
      error,
    };

    return {
      ...plan,
      steps: updatedSteps,
      currentStep: status === 'completed' ? stepIndex + 1 : stepIndex,
    };
  }
}

// 导出单例
export const plannerService = new PlannerService();
