import type { ChainConfig } from '@/types/payment';

// 链配置
export const chainConfigs: Record<string, ChainConfig> = {
  ethereum: {
    chainId: 1,
    chainName: 'Ethereum Mainnet',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://eth-mainnet.g.alchemy.com/v2/demo'],
    blockExplorerUrls: ['https://etherscan.io'],
  },
  sepolia: {
    chainId: 11155111,
    chainName: 'Sepolia Testnet',
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'SepoliaETH',
      decimals: 18,
    },
    rpcUrls: [
      'https://rpc.ankr.com/eth_sepolia',  // 🆕 Ankr 公共节点（最稳定）
      'https://ethereum-sepolia.blockpi.network/v1/rpc/public',
      'https://rpc2.sepolia.org',
    ],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  },
  polygon: {
    chainId: 137,
    chainName: 'Polygon Mainnet',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18,
    },
    rpcUrls: ['https://polygon-rpc.com'],
    blockExplorerUrls: ['https://polygonscan.com'],
  },
  base: {
    chainId: 8453,
    chainName: 'Base',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://mainnet.base.org'],
    blockExplorerUrls: ['https://basescan.org'],
  },
  // 🆕 HashKey Chain Testnet
  'hashkey-testnet': {
    chainId: 177,
    chainName: 'HashKey Chain Testnet',
    nativeCurrency: {
      name: 'HashKey Token',
      symbol: 'HSK',
      decimals: 18,
    },
    rpcUrls: ['https://hashkeychain-testnet.alt.technology'],
    blockExplorerUrls: ['https://hashkeychain-testnet-explorer.alt.technology'],
  },
  // 🆕 HashKey Chain Mainnet  
  'hashkey': {
    chainId: 77,
    chainName: 'HashKey Chain',
    nativeCurrency: {
      name: 'HashKey Token',
      symbol: 'HSK',
      decimals: 18,
    },
    rpcUrls: ['https://rpc.hashkeychain.io'],
    blockExplorerUrls: ['https://explorer.hashkeychain.io'],
  },
};

// 根据 chainId 获取链配置
export const getChainConfig = (chainId: number): ChainConfig | undefined => {
  return Object.values(chainConfigs).find((config) => config.chainId === chainId);
};

// 根据链名称获取链配置
export const getChainConfigByName = (chainName: string): ChainConfig | undefined => {
  return chainConfigs[chainName.toLowerCase()];
};
