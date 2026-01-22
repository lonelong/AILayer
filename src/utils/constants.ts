// 链配置
export const SUPPORTED_CHAINS = {
  ethereum: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    symbol: 'ETH',
    rpcUrl: 'https://eth-mainnet.g.alchemy.com/v2/demo',
    explorer: 'https://etherscan.io',
  },
  sepolia: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    symbol: 'SepoliaETH',
    rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/demo',
    explorer: 'https://sepolia.etherscan.io',
  },
  polygon: {
    chainId: 137,
    name: 'Polygon',
    symbol: 'MATIC',
    rpcUrl: 'https://polygon-rpc.com',
    explorer: 'https://polygonscan.com',
  },
  base: {
    chainId: 8453,
    name: 'Base',
    symbol: 'ETH',
    rpcUrl: 'https://mainnet.base.org',
    explorer: 'https://basescan.org',
  },
} as const;

// 默认链
export const DEFAULT_CHAIN = 'sepolia';

// API 配置
export const API_CONFIG = {
  // DeepSeek（主力模型，推荐）
  deepseek: {
    apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY || '',
    baseURL: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    maxTokens: 1024,
  },
  // OpenAI 配置（优先使用）
  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o',
    maxTokens: 1024,
  },
  // Anthropic Claude 配置（备选）
  anthropic: {
    apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || '',
    model: 'claude-sonnet-4-20250514',
    maxTokens: 1024,
  },
} as const;

// 应用配置
export const APP_CONFIG = {
  name: 'Voice Web3 Pay',
  description: 'AI-powered Web3 voice shopping',
  version: '1.0.0',
} as const;

// 语音识别配置
export const SPEECH_CONFIG = {
  lang: 'zh-CN',
  continuous: false,
  interimResults: false,
  maxAlternatives: 1,
} as const;

// UI 配置
export const UI_CONFIG = {
  toastDuration: 3000,
  loadingDelay: 300,
  animationDuration: 300,
} as const;
