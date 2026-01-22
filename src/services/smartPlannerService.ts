import type { NFT } from '@/types/nft';
import type { PaymentPlan, PaymentStep } from '@/types/payment';

/**
 * 智能支付计划服务
 * 根据商品和支付方式动态生成执行计划
 */
class SmartPlannerService {
  // 链 ID 映射
  private chainIds: Record<string, number> = {
    ethereum: 1,
    sepolia: 11155111,
    polygon: 137,
    base: 8453,
    arbitrum: 42161,
  };

  /**
   * 生成智能支付计划
   * 核心逻辑：
   * 1. 确定目标链（商品所在链）
   * 2. 判断支付币种（ETH vs ERC20）
   * 3. 生成对应步骤
   * 4. 添加决策解释和风险提示
   */
  async generatePlan(nft: NFT, currentChainId?: number): Promise<PaymentPlan> {
    console.log('📋 生成智能支付计划...');
    console.log('   - 商品:', nft.name);
    console.log('   - 链:', nft.chain);
    console.log('   - 价格:', nft.price.amount, nft.price.currency);
    console.log('   - 当前链 ID:', currentChainId);

    // 1. 确定目标链
    const targetChainId = this.chainIds[nft.chain] || this.chainIds.ethereum;
    const needSwitchChain = currentChainId && currentChainId !== targetChainId;

    console.log('   - 目标链 ID:', targetChainId);
    console.log('   - 需要切链:', needSwitchChain);

    // 2. 判断支付方式
    const isNativeToken = nft.price.currency === 'ETH' && (nft.chain === 'ethereum' || nft.chain === 'sepolia');
    const isERC20 = ['USDC', 'USDT'].includes(nft.price.currency);

    console.log('   - 原生代币支付:', isNativeToken);
    console.log('   - ERC20 支付:', isERC20);

    // 3. 生成步骤
    const steps: PaymentStep[] = [];

    // 注意: "连接钱包"步骤已在选择商品时完成，这里不再需要

    // 步骤 1: 切换网络（如果需要）
    if (needSwitchChain || !currentChainId) {
      steps.push({
        id: 'switch-network',
        name: '切换网络',
        description: `切换到 ${this.getChainName(nft.chain)} 网络`,
        status: 'pending',
        required: true,
        metadata: {
          targetChainId,
          targetChainName: this.getChainName(nft.chain),
          reason: this.getChainSwitchReason(nft),
        },
      });
    }

    // 步骤 2: 检查余额（始终需要）
    steps.push({
      id: 'check-balance',
      name: '检查余额',
      description: `确认 ${nft.price.currency} 余额充足`,
      status: 'pending',
      required: true,
      metadata: {
        token: nft.price.currency,
        minAmount: nft.price.amount.toString(),
      },
    });

    // 步骤 3: 授权（仅 ERC20 需要）
    if (isERC20) {
      steps.push({
        id: 'approve',
        name: '授权代币',
        description: `授权合约使用 ${nft.price.amount} ${nft.price.currency}`,
        status: 'pending',
        required: true,
        metadata: {
          token: nft.price.currency,
          spender: nft.contractAddress,
          amount: nft.price.amount.toString(),
        },
      });
    }

    // 步骤 4: 执行购买（始终需要）
    steps.push({
      id: 'execute-purchase',
      name: '执行购买',
      description: '提交购买交易到区块链',
      status: 'pending',
      required: true,
      metadata: {
        contract: nft.contractAddress,
        method: 'buyItem',
        tokenId: nft.tokenId,
        value: isNativeToken ? nft.price.amount.toString() : '0',
      },
    });

    // 4. 生成决策解释
    const decisionReasons = this.generateDecisionReasons(nft, needSwitchChain);

    // 5. 生成风险提示
    const riskNotes = this.generateRiskNotes(nft, isERC20);

    // 6. 估算 Gas
    const estimatedGas = this.estimateGas(steps.length, isERC20);

    const plan: PaymentPlan = {
      nft,
      targetChainId,
      targetChainName: this.getChainName(nft.chain),
      steps,
      totalSteps: steps.length,
      currentStep: 0,
      estimatedGas,
      decisionReasons,
      riskNotes,
      confirmRequired: true,
    };

    console.log('✅ 支付计划生成完成');
    console.log('   - 总步骤数:', steps.length);
    console.log('   - 步骤列表:', steps.map(s => s.name).join(' → '));

    return plan;
  }

  /**
   * 获取链名称（用户友好）
   */
  private getChainName(chain: string): string {
    const names: Record<string, string> = {
      ethereum: 'Ethereum 主网',
      sepolia: 'Sepolia 测试网',
      polygon: 'Polygon',
      base: 'Base',
      arbitrum: 'Arbitrum',
    };
    return names[chain] || chain;
  }

  /**
   * 生成切链原因说明
   */
  private getChainSwitchReason(nft: NFT): string {
    return `该商品在 ${this.getChainName(nft.chain)} 上铸造/销售，需要切换到对应网络进行购买`;
  }

  /**
   * 生成决策解释（为什么选这条链、这个币种）
   */
  private generateDecisionReasons(nft: NFT, needSwitchChain: boolean): string[] {
    const reasons: string[] = [];

    // 链选择原因
    reasons.push(`✅ 商品在 ${this.getChainName(nft.chain)} 上铸造`);

    // 支付币种原因
    if (nft.price.currency !== 'ETH') {
      reasons.push(`✅ 使用 ${nft.price.currency} 稳定币支付`);
    }

    // Gas 费优势
    if (nft.chain === 'base' || nft.chain === 'polygon') {
      reasons.push(`✅ ${this.getChainName(nft.chain)} 链 Gas 费较低`);
    }

    // 切链提示
    if (needSwitchChain) {
      reasons.push(`⚠️ 需要切换到 ${this.getChainName(nft.chain)} 网络`);
    }

    return reasons;
  }

  /**
   * 生成风险提示
   */
  private generateRiskNotes(nft: NFT, isERC20: boolean): string[] {
    const notes: string[] = [
      '⚠️ 请仔细核对商品信息和价格',
      '⚠️ 确认合约地址正确：' + nft.contractAddress.slice(0, 10) + '...',
      '⚠️ 交易提交后无法撤销',
    ];

    if (isERC20) {
      notes.push('⚠️ 建议仅授权本次购买金额，避免过度授权');
    }

    if (!nft.verified) {
      notes.push('⚠️ 该商品未经验证，请谨慎购买');
    }

    return notes;
  }

  /**
   * 估算 Gas 费用
   */
  private estimateGas(stepCount: number, isERC20: boolean): {
    gasLimit: string;
    maxFeePerGas: string;
    maxPriorityFeePerGas: string;
    estimatedCost: string;
  } {
    // 简化估算：
    // - approve: ~50k gas
    // - buy: ~150k gas
    // - 其他: ~30k gas
    let totalGas = 30000; // 基础 gas

    if (isERC20) {
      totalGas += 50000; // approve
    }

    totalGas += 150000; // buy

    // Gas 价格（单位：Gwei）
    const maxFeePerGas = '50'; // 50 Gwei
    const maxPriorityFeePerGas = '2'; // 2 Gwei

    // 估算成本（ETH）
    const estimatedCost = (totalGas * parseInt(maxFeePerGas)) / 1e9;

    return {
      gasLimit: totalGas.toString(),
      maxFeePerGas,
      maxPriorityFeePerGas,
      estimatedCost: estimatedCost.toFixed(6),
    };
  }

  /**
   * 更新步骤状态
   */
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

  /**
   * 获取链 ID
   */
  getChainId(chain: string): number {
    return this.chainIds[chain] || this.chainIds.ethereum;
  }
}

// 导出单例
export const smartPlannerService = new SmartPlannerService();

// 保持向后兼容
export const plannerService = smartPlannerService;
