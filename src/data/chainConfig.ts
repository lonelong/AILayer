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
    rpcUrls: ['https://eth-sepolia.g.alchemy.com/v2/demo'],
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
};

// 根据 chainId 获取链配置
export const getChainConfig = (chainId: number): ChainConfig | undefined => {
  return Object.values(chainConfigs).find((config) => config.chainId === chainId);
};

// 根据链名称获取链配置
export const getChainConfigByName = (chainName: string): ChainConfig | undefined => {
  return chainConfigs[chainName.toLowerCase()];
};
