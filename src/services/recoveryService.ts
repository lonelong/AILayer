/**
 * 失败自动恢复服务
 * 处理各种失败场景并提供恢复建议
 */

import type { NFT } from '@/types/nft';

// 恢复建议
export interface RecoverySuggestion {
  type: 'wallet_connect' | 'switch_network' | 'insufficient_balance' | 'transaction_failed' | 'unknown';
  title: string;
  message: string;
  actions: RecoveryAction[];
  severity: 'error' | 'warning' | 'info';
}

// 恢复操作
export interface RecoveryAction {
  label: string;
  type: 'retry' | 'manual' | 'faucet' | 'switch' | 'cancel';
  url?: string;
  description?: string;
  primary?: boolean;
}

class RecoveryService {
  /**
   * 分析错误并生成恢复建议
   */
  analyzeError(error: Error | string, context?: {
    chain?: string;
    nft?: NFT;
    balance?: string;
    required?: number;
  }): RecoverySuggestion {
    const errorMessage = typeof error === 'string' ? error : error.message;
    console.log('🔍 分析错误:', errorMessage);

    // 钱包连接失败
    if (this.isWalletConnectionError(errorMessage)) {
      return this.handleWalletConnectionError(errorMessage);
    }

    // 切链失败
    if (this.isSwitchNetworkError(errorMessage)) {
      return this.handleSwitchNetworkError(context?.chain);
    }

    // 余额不足
    if (this.isInsufficientBalanceError(errorMessage)) {
      return this.handleInsufficientBalance(context);
    }

    // 交易失败
    if (this.isTransactionError(errorMessage)) {
      return this.handleTransactionError(errorMessage);
    }

    // 用户拒绝
    if (this.isUserRejectionError(errorMessage)) {
      return this.handleUserRejection(errorMessage);
    }

    // 未知错误
    return this.handleUnknownError(errorMessage);
  }

  /**
   * 判断是否为钱包连接错误
   */
  private isWalletConnectionError(error: string): boolean {
    const patterns = [
      '请先安装',
      'metamask',
      '钱包未连接',
      'wallet not found',
      'no provider',
    ];
    return patterns.some(p => error.toLowerCase().includes(p.toLowerCase()));
  }

  /**
   * 判断是否为切链错误
   */
  private isSwitchNetworkError(error: string): boolean {
    const patterns = [
      '切换网络',
      'switch network',
      'chain',
      'network',
      'wrong network',
    ];
    return patterns.some(p => error.toLowerCase().includes(p.toLowerCase()));
  }

  /**
   * 判断是否为余额不足错误
   */
  private isInsufficientBalanceError(error: string): boolean {
    const patterns = [
      '余额不足',
      'insufficient',
      'balance',
      '不够',
    ];
    return patterns.some(p => error.toLowerCase().includes(p.toLowerCase()));
  }

  /**
   * 判断是否为交易错误
   */
  private isTransactionError(error: string): boolean {
    const patterns = [
      'transaction',
      'gas',
      'nonce',
      'revert',
    ];
    return patterns.some(p => error.toLowerCase().includes(p.toLowerCase()));
  }

  /**
   * 判断是否为用户拒绝
   */
  private isUserRejectionError(error: string): boolean {
    const patterns = [
      'user rejected',
      'user denied',
      '拒绝',
      'rejected',
      'denied',
      'cancelled',
    ];
    return patterns.some(p => error.toLowerCase().includes(p.toLowerCase()));
  }

  /**
   * 处理钱包连接失败
   */
  private handleWalletConnectionError(error: string): RecoverySuggestion {
    const isNoMetaMask = error.toLowerCase().includes('安装');

    return {
      type: 'wallet_connect',
      title: '钱包连接失败',
      message: isNoMetaMask
        ? '检测到您未安装 MetaMask 钱包插件。请先安装 MetaMask 才能继续。'
        : '无法连接到您的钱包，请确保 MetaMask 已解锁并授权本网站访问。',
      actions: isNoMetaMask
        ? [
            {
              label: '安装 MetaMask',
              type: 'manual',
              url: 'https://metamask.io/download/',
              description: '前往 MetaMask 官网下载安装',
              primary: true,
            },
            {
              label: '我已安装',
              type: 'retry',
              description: '重新尝试连接',
            },
          ]
        : [
            {
              label: '重新连接',
              type: 'retry',
              description: '再次尝试连接钱包',
              primary: true,
            },
            {
              label: '查看帮助',
              type: 'manual',
              url: 'https://metamask.io/faqs/',
              description: '了解如何解锁和授权 MetaMask',
            },
          ],
      severity: 'error',
    };
  }

  /**
   * 处理切链失败
   */
  private handleSwitchNetworkError(chain?: string): RecoverySuggestion {
    const chainName = this.getChainDisplayName(chain || 'sepolia');

    return {
      type: 'switch_network',
      title: '网络切换失败',
      message: `无法自动切换到 ${chainName}。请手动在 MetaMask 中切换网络。`,
      actions: [
        {
          label: '手动切换指引',
          type: 'manual',
          description: `打开 MetaMask → 点击网络下拉菜单 → 选择"${chainName}"`,
          primary: true,
        },
        {
          label: '重试',
          type: 'retry',
          description: '再次尝试自动切换',
        },
        {
          label: '换其他链',
          type: 'switch',
          description: '使用其他支持的区块链网络',
        },
      ],
      severity: 'warning',
    };
  }

  /**
   * 处理余额不足
   */
  private handleInsufficientBalance(context?: {
    chain?: string;
    required?: number;
    balance?: string;
  }): RecoverySuggestion {
    const chain = context?.chain || 'sepolia';
    const required = context?.required || 0;
    const balance = context?.balance ? parseFloat(context.balance) : 0;
    const shortage = Math.max(0, required - balance);

    const isTestnet = ['sepolia', 'goerli', 'mumbai'].includes(chain.toLowerCase());

    return {
      type: 'insufficient_balance',
      title: '余额不足',
      message: isTestnet
        ? `您的 ${this.getChainDisplayName(chain)} 余额不足。还差约 ${shortage.toFixed(6)} ETH。测试网可以通过水龙头免费获取测试币。`
        : `您的余额不足。还差约 ${shortage.toFixed(6)} ETH。请充值后再试。`,
      actions: isTestnet
        ? [
            {
              label: '打开水龙头',
              type: 'faucet',
              url: this.getFaucetUrl(chain),
              description: '免费领取测试币',
              primary: true,
            },
            {
              label: '我已充值',
              type: 'retry',
              description: '重新检查余额并继续',
            },
            {
              label: '返回',
              type: 'cancel',
              description: '返回商品列表',
            },
          ]
        : [
            {
              label: '如何充值',
              type: 'manual',
              description: '查看充值教程',
              primary: true,
            },
            {
              label: '换其他商品',
              type: 'cancel',
              description: '选择价格更低的商品',
            },
          ],
      severity: 'error',
    };
  }

  /**
   * 处理交易失败
   */
  private handleTransactionError(error: string): RecoverySuggestion {
    return {
      type: 'transaction_failed',
      title: '交易失败',
      message: `交易执行失败：${error}。这可能是由于 Gas 费不足、网络拥堵或合约错误导致的。`,
      actions: [
        {
          label: '重试',
          type: 'retry',
          description: '使用更高的 Gas 费重试',
          primary: true,
        },
        {
          label: '查看详情',
          type: 'manual',
          description: '了解失败原因',
        },
        {
          label: '返回',
          type: 'cancel',
          description: '返回商品列表',
        },
      ],
      severity: 'error',
    };
  }

  /**
   * 处理用户拒绝
   */
  private handleUserRejection(error: string): RecoverySuggestion {
    return {
      type: 'unknown',
      title: '操作已取消',
      message: '您取消了此次操作。如需继续，请重新尝试并在 MetaMask 中确认。',
      actions: [
        {
          label: '重新开始',
          type: 'retry',
          description: '再试一次',
          primary: true,
        },
        {
          label: '返回',
          type: 'cancel',
          description: '返回商品列表',
        },
      ],
      severity: 'info',
    };
  }

  /**
   * 处理未知错误
   */
  private handleUnknownError(error: string): RecoverySuggestion {
    return {
      type: 'unknown',
      title: '发生错误',
      message: `遇到了一些问题：${error}。请稍后重试或联系客服。`,
      actions: [
        {
          label: '重试',
          type: 'retry',
          description: '再试一次',
          primary: true,
        },
        {
          label: '返回',
          type: 'cancel',
          description: '返回商品列表',
        },
      ],
      severity: 'error',
    };
  }

  /**
   * 获取链的显示名称
   */
  private getChainDisplayName(chain: string): string {
    const names: Record<string, string> = {
      ethereum: 'Ethereum 主网',
      sepolia: 'Sepolia 测试网',
      goerli: 'Goerli 测试网',
      polygon: 'Polygon',
      mumbai: 'Mumbai 测试网',
      base: 'Base',
      arbitrum: 'Arbitrum',
    };
    return names[chain.toLowerCase()] || chain;
  }

  /**
   * 获取水龙头 URL
   */
  private getFaucetUrl(chain: string): string {
    const faucets: Record<string, string> = {
      sepolia: 'https://sepoliafaucet.com/',
      goerli: 'https://goerlifaucet.com/',
      mumbai: 'https://faucet.polygon.technology/',
    };
    return faucets[chain.toLowerCase()] || 'https://faucet.quicknode.com/';
  }
}

// 导出单例
export const recoveryService = new RecoveryService();
