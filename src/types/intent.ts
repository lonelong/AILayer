// 用户意图类型
export interface UserIntent {
  type: 'purchase' | 'browse' | 'ask' | 'unknown';
  category?: 'art' | 'music' | 'gaming' | 'utility' | 'collectible' | 'nft';
  keywords: string[];
  budget?: {
    amount: number;
    currency: 'ETH' | 'USDC' | 'USDT';
  };
  chain?: 'ethereum' | 'polygon' | 'base' | 'arbitrum';
  preferences?: {
    priceRange?: [number, number];
    verified?: boolean;
    rarityLevel?: string;
  };
  rawText: string;
}

// AI 解析结果
export interface ParsedIntent extends UserIntent {
  confidence: number;
  suggestions?: string[];
  needsMoreInfo?: boolean;
}
