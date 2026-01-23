import type { NFT } from '@/types/nft';
import type { WalletInfo } from '@/types/payment';
import { walletService } from './walletService';
import { getChainConfigByName } from '@/data/chainConfig';

// 链评分结果
export interface ChainScore {
  chain: string;
  chainId: number;
  chainName: string;
  totalScore: number;
  gasScore: number;
  balanceScore: number;
  supportScore: number;
  speedScore: number;
  reasons: string[];
  warnings: string[];
  gasEstimate: {
    amount: number;
    unit: string;
  };
}

// 链选择推荐
export interface ChainRecommendation {
  recommended: ChainScore;
  alternatives: ChainScore[];
  reason: string;
  needSwitch: boolean;
  currentChain?: string;
}

/**
 * 智能链选择服务
 * 根据多个维度评分，自动推荐最优链
 */
class ChainSelectorService {
  // Gas 费用估算（测试数据，实际应调用链上接口）
  private gasEstimates: Record<string, { native: number; erc20: number }> = {
    ethereum: { native: 0.003, erc20: 0.005 },
    sepolia: { native: 0.0001, erc20: 0.0002 },
    polygon: { native: 0.0005, erc20: 0.001 },
    base: { native: 0.0001, erc20: 0.0002 },
    arbitrum: { native: 0.0002, erc20: 0.0004 },
  };

  // 链速度评分（区块时间）
  private speedScores: Record<string, number> = {
    ethereum: 60,    // ~12s
    sepolia: 60,     // ~12s
    polygon: 95,     // ~2s
    base: 90,        // ~2s
    arbitrum: 85,    // ~0.3s
  };

  /**
   * 智能选择最优链
   */
  async selectBestChain(
    nft: NFT,
    wallet?: WalletInfo
  ): Promise<ChainRecommendation> {
    console.log('🤖 开始智能链选择...');
    console.log('   - 商品:', nft.name);
    console.log('   - 商品支持链:', nft.chain);
    console.log('   - 当前钱包:', wallet?.address || '未连接');

    // 获取所有候选链
    const candidateChains = this.getCandidateChains(nft);
    console.log('   - 候选链:', candidateChains);

    // 为每条链打分
    const scores: ChainScore[] = [];
    for (const chain of candidateChains) {
      const score = await this.scoreChain(chain, nft, wallet);
      scores.push(score);
    }

    // 按总分排序
    scores.sort((a, b) => b.totalScore - a.totalScore);

    console.log('📊 链选择评分结果:');
    scores.forEach((score, idx) => {
      console.log(`   ${idx + 1}. ${score.chainName}: ${score.totalScore} 分`);
      console.log(`      - Gas: ${score.gasScore}, 余额: ${score.balanceScore}, 支持: ${score.supportScore}, 速度: ${score.speedScore}`);
    });

    // 生成推荐
    const recommended = scores[0];
    const alternatives = scores.slice(1);
    const needSwitch = wallet ? wallet.chainId !== recommended.chainId : false;
    const currentChain = wallet ? this.getChainNameByChainId(wallet.chainId) : undefined;

    const reason = this.generateRecommendationReason(recommended, currentChain);

    console.log('✅ 推荐链:', recommended.chainName);
    console.log('   - 理由:', reason);
    console.log('   - 需要切换:', needSwitch);

    return {
      recommended,
      alternatives,
      reason,
      needSwitch,
      currentChain,
    };
  }

  /**
   * 获取候选链列表
   */
  private getCandidateChains(nft: NFT): string[] {
    // 优先使用商品指定的链
    const chains = [nft.chain];

    // 如果商品在测试网，添加其他测试网作为候选
    if (nft.chain === 'sepolia') {
      // 测试网只用 sepolia
      return ['sepolia'];
    }

    // 主网商品可以考虑其他 L2
    if (nft.chain === 'ethereum') {
      chains.push('base', 'polygon', 'arbitrum');
    }

    return chains;
  }

  /**
   * 为单条链打分
   */
  private async scoreChain(
    chain: string,
    nft: NFT,
    wallet?: WalletInfo
  ): Promise<ChainScore> {
    const chainConfig = getChainConfigByName(chain);
    if (!chainConfig) {
      throw new Error(`不支持的链: ${chain}`);
    }

    const reasons: string[] = [];
    const warnings: string[] = [];

    // 1. Gas 费评分 (0-100)
    const gasEstimate = this.estimateGasCost(chain, nft);
    const gasScore = this.calculateGasScore(gasEstimate.amount);
    if (gasScore >= 90) {
      reasons.push(`Gas 费极低 (${gasEstimate.amount.toFixed(6)} ${gasEstimate.unit})`);
    } else if (gasScore >= 70) {
      reasons.push(`Gas 费较低 (${gasEstimate.amount.toFixed(6)} ${gasEstimate.unit})`);
    } else {
      warnings.push(`Gas 费较高 (${gasEstimate.amount.toFixed(6)} ${gasEstimate.unit})`);
    }

    // 2. 余额评分 (0-100)
    let balanceScore = 50; // 默认中等
    if (wallet && wallet.chainId === chainConfig.chainId) {
      const balance = parseFloat(wallet.balance);
      const required = nft.price.amount + gasEstimate.amount;
      
      if (balance >= required * 1.5) {
        balanceScore = 100;
        reasons.push(`余额充足 (${balance.toFixed(4)} ${nft.price.currency})`);
      } else if (balance >= required) {
        balanceScore = 70;
        reasons.push(`余额足够支付`);
      } else {
        balanceScore = 20;
        warnings.push(`余额不足 (差 ${(required - balance).toFixed(6)} ${nft.price.currency})`);
      }
    } else {
      // 不在当前链，无法准确评估
      balanceScore = 50;
      reasons.push('需要切换网络才能查看余额');
    }

    // 3. 商品支持度评分 (0-100)
    const supportScore = chain === nft.chain ? 100 : 60;
    if (chain === nft.chain) {
      reasons.push('商品原生链');
    } else {
      reasons.push('跨链支持');
    }

    // 4. 速度评分 (0-100)
    const speedScore = this.speedScores[chain] || 50;
    if (speedScore >= 90) {
      reasons.push('交易确认速度快');
    }

    // 计算总分（加权平均）
    const totalScore = 
      gasScore * 0.35 +         // Gas 权重 35%
      balanceScore * 0.30 +     // 余额权重 30%
      supportScore * 0.25 +     // 支持度权重 25%
      speedScore * 0.10;        // 速度权重 10%

    return {
      chain,
      chainId: chainConfig.chainId,
      chainName: chainConfig.chainName,
      totalScore: Math.round(totalScore),
      gasScore,
      balanceScore,
      supportScore,
      speedScore,
      reasons,
      warnings,
      gasEstimate,
    };
  }

  /**
   * 估算 Gas 成本
   */
  private estimateGasCost(chain: string, nft: NFT): { amount: number; unit: string } {
    const isERC20 = ['USDC', 'USDT'].includes(nft.price.currency);
    const estimates = this.gasEstimates[chain] || { native: 0.001, erc20: 0.002 };
    const amount = isERC20 ? estimates.erc20 : estimates.native;

    return {
      amount,
      unit: 'ETH',
    };
  }

  /**
   * 计算 Gas 评分
   */
  private calculateGasScore(gasCost: number): number {
    // Gas 越低，分数越高
    if (gasCost <= 0.0002) return 100;
    if (gasCost <= 0.0005) return 90;
    if (gasCost <= 0.001) return 80;
    if (gasCost <= 0.002) return 70;
    if (gasCost <= 0.003) return 60;
    return 50;
  }

  /**
   * 生成推荐理由
   */
  private generateRecommendationReason(
    recommended: ChainScore,
    currentChain?: string
  ): string {
    const reasons: string[] = [];

    // 主要优势
    if (recommended.gasScore >= 90) {
      reasons.push('Gas 费用最低');
    }
    if (recommended.balanceScore >= 90) {
      reasons.push('余额充足');
    }
    if (recommended.supportScore === 100) {
      reasons.push('商品原生链');
    }
    if (recommended.speedScore >= 90) {
      reasons.push('确认速度快');
    }

    // 组合成一句话
    let reason = `推荐使用 ${recommended.chainName}`;
    if (reasons.length > 0) {
      reason += `：${reasons.join('、')}`;
    }

    // 添加 Gas 估算
    reason += `（预计 Gas 费 ${recommended.gasEstimate.amount.toFixed(6)} ${recommended.gasEstimate.unit}）`;

    // 如果需要切换
    if (currentChain && currentChain !== recommended.chain) {
      reason += `。需要从 ${this.getChainDisplayName(currentChain)} 切换过来`;
    }

    return reason;
  }

  /**
   * 根据 chainId 获取链名称
   */
  private getChainNameByChainId(chainId: number): string {
    const chainMap: Record<number, string> = {
      1: 'ethereum',
      11155111: 'sepolia',
      137: 'polygon',
      8453: 'base',
      42161: 'arbitrum',
    };
    return chainMap[chainId] || 'unknown';
  }

  /**
   * 获取链的显示名称
   */
  private getChainDisplayName(chain: string): string {
    const names: Record<string, string> = {
      ethereum: 'Ethereum 主网',
      sepolia: 'Sepolia 测试网',
      polygon: 'Polygon',
      base: 'Base',
      arbitrum: 'Arbitrum',
    };
    return names[chain] || chain;
  }
}

// 导出单例
export const chainSelectorService = new ChainSelectorService();
