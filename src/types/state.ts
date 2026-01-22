import type { ParsedIntent } from './intent';
import type { NFT } from './nft';
import type { PaymentPlan, PaymentResult, WalletInfo } from './payment';

// 应用状态流程
export type AppState = 
  | 'welcome'
  | 'listening'
  | 'parsing'
  | 'showing_products'
  | 'confirming'
  | 'payment_planning'
  | 'payment_executing'
  | 'success'
  | 'error';

// 全局状态
export interface GlobalState {
  // 当前状态
  currentState: AppState;
  
  // 用户输入
  voiceInput: string;
  parsedIntent: ParsedIntent | null;
  
  // 商品数据
  matchedProducts: NFT[];
  selectedProduct: NFT | null;
  
  // 钱包
  wallet: WalletInfo | null;
  
  // 支付
  paymentPlan: PaymentPlan | null;
  paymentResult: PaymentResult | null;
  
  // UI 状态
  isLoading: boolean;
  error: string | null;
  
  // 对话历史
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
  }>;
}

// Store Actions
export interface GlobalActions {
  // 状态切换
  setState: (state: AppState) => void;
  
  // 语音输入
  setVoiceInput: (input: string) => void;
  setParsedIntent: (intent: ParsedIntent | null) => void;
  
  // 商品
  setMatchedProducts: (products: NFT[]) => void;
  setSelectedProduct: (product: NFT | null) => void;
  
  // 钱包
  setWallet: (wallet: WalletInfo | null) => void;
  
  // 支付
  setPaymentPlan: (plan: PaymentPlan | null) => void;
  setPaymentResult: (result: PaymentResult | null) => void;
  
  // UI
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // 对话
  addMessage: (role: 'user' | 'assistant', content: string) => void;
  
  // 重置
  reset: () => void;
}

export type AppStore = GlobalState & GlobalActions;
