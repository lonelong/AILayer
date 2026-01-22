// NFT 商品类型
export interface NFT {
  id: string;
  name: string;
  description: string;
  image: string;
  price: {
    amount: number;
    currency: 'ETH' | 'USDC' | 'USDT';
  };
  collection: string;
  chain: 'ethereum' | 'polygon' | 'base' | 'arbitrum';
  category: 'art' | 'music' | 'gaming' | 'utility' | 'collectible' | 'nft';
  contractAddress: string;
  tokenId: string;
  seller: string;
  verified: boolean;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
  metadata?: {
    creator?: string;
    createdAt?: string;
    royalty?: number;
  };
}

// 商品列表
export interface NFTList {
  items: NFT[];
  total: number;
  hasMore: boolean;
}
