import type { NFT } from './nft';

// 支付步骤
export type PaymentStep = 
  | 'idle'
  | 'connecting_wallet'
  | 'checking_network'
  | 'switching_network'
  | 'checking_balance'
  | 'approving'
  | 'confirming'
  | 'executing'
  | 'completed'
  | 'failed';

// 支付计划
 export interface PaymentPlan {
  nft: NFT;
  targetChainId: number;  // 新增：目标链 ID
  targetChainName: string;  // 新增：目标链名称
  steps: Array<{
    id: string;
    name: string;
    description: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    error?: string;
    required?: boolean;  // 新增：是否必须
    metadata?: any;  // 新增：步骤元数据
  }>;
  totalSteps: number;
  currentStep: number;
  estimatedGas?: {
    gasLimit: string;
    maxFeePerGas: string;
    maxPriorityFeePerGas: string;
    estimatedCost?: string;  // 新增：预估成本
  };
  decisionReasons?: string[];  // 新增：决策解释
  riskNotes?: string[];  // 新增：风险提示
  confirmRequired?: boolean;  // 新增：是否需要二次确认
}

// 支付结果
export interface PaymentResult {
  success: boolean;
  txHash?: string;
  blockNumber?: number;
  nft?: NFT;
  error?: string;
  timestamp: number;
}

// 钱包信息
export interface WalletInfo {
  address: string;
  chainId: number;
  balance: string;
  ensName?: string;
}

// 链配置
export interface ChainConfig {
  chainId: number;
  chainName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls: string[];
}
