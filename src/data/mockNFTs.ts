import type { NFT } from '@/types/nft';

// Mock NFT 数据库
export const mockNFTs: NFT[] = [
  // 演唱会门票
  {
    id: 'concert-1',
    name: '周杰伦演唱会门票 VIP',
    description: '2024年世界巡回演唱会上海站 VIP座位',
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400',
    price: { amount: 0.000002, currency: 'ETH' }, // ✅ 修正为合约要求的价格
    collection: 'Concert Tickets',
    chain: 'sepolia',
    category: 'nft',
    contractAddress: '0xB13919AcFb1fe7a97B0665B2cABEDB90CD4a95a1',  // ✅ 真实合约地址
    tokenId: '1001',
    seller: '0xabcdef1234567890abcdef1234567890abcdef12',
    verified: true,
    rarity: 'rare',
    attributes: [
      { trait_type: 'Section', value: 'VIP A' },
      { trait_type: 'Row', value: 5 },
      { trait_type: 'Venue', value: 'Shanghai Stadium' },
    ],
  },
  {
    id: 'concert-2',
    name: '周杰伦演唱会门票 普通',
    description: '2024年世界巡回演唱会上海站 普通座位',
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400',
    price: { amount: 0.000002, currency: 'ETH' },  // ✅ 修正为合约要求的价格
    collection: 'Concert Tickets',
    chain: 'sepolia',
    category: 'nft',
    contractAddress: '0xB13919AcFb1fe7a97B0665B2cABEDB90CD4a95a1',  // ✅ 真实合约地址
    tokenId: '1002',
    seller: '0xabcdef1234567890abcdef1234567890abcdef12',
    verified: true,
    rarity: 'common',
    attributes: [
      { trait_type: 'Section', value: 'B' },
      { trait_type: 'Row', value: 15 },
      { trait_type: 'Venue', value: 'Shanghai Stadium' },
    ],
  },
  {
    id: 'concert-3',
    name: '五月天演唱会门票',
    description: '人生无限公司巡回演唱会北京站',
    image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400',
    price: { amount: 0.0006, currency: 'ETH' },
    collection: 'Concert Tickets',
    chain: 'sepolia',
    category: 'nft',
    contractAddress: '0x2234567890123456789012345678901234567890',
    tokenId: '2001',
    seller: '0xbcdef1234567890abcdef1234567890abcdef123',
    verified: true,
    rarity: 'rare',
    attributes: [
      { trait_type: 'Section', value: 'A' },
      { trait_type: 'Venue', value: 'Beijing Workers Stadium' },
    ],
  },

  // 艺术品
  {
    id: 'art-1',
    name: 'Bored Ape #8888',
    description: 'Rare golden fur Bored Ape Yacht Club NFT',
    image: 'https://images.unsplash.com/photo-1635322966219-b75ed372eb01?w=400',
    price: { amount: 15.5, currency: 'ETH' },
    collection: 'Bored Ape Yacht Club',
    chain: 'sepolia',
    category: 'art',
    contractAddress: '0x3234567890123456789012345678901234567890',
    tokenId: '8888',
    seller: '0xcdef1234567890abcdef1234567890abcdef1234',
    verified: true,
    rarity: 'legendary',
    attributes: [
      { trait_type: 'Fur', value: 'Golden' },
      { trait_type: 'Eyes', value: 'Laser Eyes' },
      { trait_type: 'Background', value: 'Purple' },
    ],
  },
  {
    id: 'art-2',
    name: 'CryptoPunk #1234',
    description: 'Rare Alien CryptoPunk with 3D glasses',
    image: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=400',
    price: { amount: 45.0, currency: 'ETH' },
    collection: 'CryptoPunks',
    chain: 'sepolia',
    category: 'art',
    contractAddress: '0x4234567890123456789012345678901234567890',
    tokenId: '1234',
    seller: '0xdef1234567890abcdef1234567890abcdef12345',
    verified: true,
    rarity: 'legendary',
    attributes: [
      { trait_type: 'Type', value: 'Alien' },
      { trait_type: 'Accessory', value: '3D Glasses' },
    ],
  },
  {
    id: 'art-3',
    name: '数字艺术 - 赛博朋克城市',
    description: '未来主义风格的数字艺术作品',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
    price: { amount: 0.5, currency: 'ETH' },
    collection: 'Digital Art Collection',
    chain: 'polygon',
    category: 'art',
    contractAddress: '0x5234567890123456789012345678901234567890',
    tokenId: '5001',
    seller: '0xef1234567890abcdef1234567890abcdef123456',
    verified: true,
    rarity: 'epic',
    attributes: [
      { trait_type: 'Style', value: 'Cyberpunk' },
      { trait_type: 'Artist', value: 'CryptoArtist' },
    ],
  },

  // 游戏道具
  {
    id: 'game-1',
    name: 'Legendary Sword - Excalibur',
    description: 'Powerful legendary sword from MetaRPG',
    image: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=400',
    price: { amount: 0.3, currency: 'ETH' },
    collection: 'MetaRPG Items',
    chain: 'polygon',
    category: 'gaming',
    contractAddress: '0x6234567890123456789012345678901234567890',
    tokenId: '6001',
    seller: '0xf1234567890abcdef1234567890abcdef1234567',
    verified: true,
    rarity: 'legendary',
    attributes: [
      { trait_type: 'Attack', value: 150 },
      { trait_type: 'Durability', value: 100 },
      { trait_type: 'Special Effect', value: 'Holy Light' },
    ],
  },
  {
    id: 'game-2',
    name: 'Dragon Pet Egg',
    description: 'Rare dragon pet egg from Fantasy World',
    image: 'https://images.unsplash.com/photo-1599430798194-a4f6b1a09f7c?w=400',
    price: { amount: 0.2, currency: 'ETH' },
    collection: 'Fantasy World Pets',
    chain: 'base',
    category: 'gaming',
    contractAddress: '0x7234567890123456789012345678901234567890',
    tokenId: '7001',
    seller: '0x1234567890abcdef1234567890abcdef12345678',
    verified: true,
    rarity: 'epic',
    attributes: [
      { trait_type: 'Type', value: 'Fire Dragon' },
      { trait_type: 'Rarity Level', value: 'Epic' },
    ],
  },

  // 音乐 NFT
  {
    id: 'music-1',
    name: '限量版专辑 - 七里香',
    description: '周杰伦经典专辑数字收藏版',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400',
    price: { amount: 0.12, currency: 'ETH' },
    collection: 'Music Albums',
    chain: 'sepolia',
    category: 'music',
    contractAddress: '0x8234567890123456789012345678901234567890',
    tokenId: '8001',
    seller: '0x234567890abcdef1234567890abcdef123456789',
    verified: true,
    rarity: 'rare',
    attributes: [
      { trait_type: 'Artist', value: 'Jay Chou' },
      { trait_type: 'Year', value: 2004 },
      { trait_type: 'Edition', value: '1/1000' },
    ],
    metadata: {
      creator: 'Jay Chou Official',
      royalty: 10,
    },
  },

  // 🆕 HashKey Chain 商品
  {
    id: 'hashkey-1',
    name: 'HashKey Chain 创世 NFT',
    description: 'HashKey Chain 主网上线纪念版 NFT',
    image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400',
    price: { amount: 0.0005, currency: 'HSK' },
    collection: 'HashKey Genesis',
    chain: 'hashkey',
    category: 'collectible',
    contractAddress: '0xHASH567890123456789012345678901234567890',
    tokenId: 'HK001',
    seller: '0x456789abcdef1234567890abcdef12345678901',
    verified: true,
    rarity: 'legendary',
    attributes: [
      { trait_type: 'Edition', value: 'Genesis' },
      { trait_type: 'Network', value: 'HashKey Chain' },
      { trait_type: 'Serial', value: '1/10000' },
    ],
  },
  {
    id: 'hashkey-2',
    name: 'Hong Kong Digital Art',
    description: '香港维多利亚港夜景数字艺术作品',
    image: 'https://images.unsplash.com/photo-1536599424071-0c4b8c1f7c7a?w=400',
    price: { amount: 0.0008, currency: 'HSK' },
    collection: 'HK Digital Art',
    chain: 'hashkey-testnet',
    category: 'art',
    contractAddress: '0xHASH234567890123456789012345678901234567890',
    tokenId: 'HK002',
    seller: '0x56789abcdef1234567890abcdef123456789012',
    verified: true,
    rarity: 'rare',
    attributes: [
      { trait_type: 'Location', value: 'Victoria Harbour' },
      { trait_type: 'Artist', value: 'HK Digital Artist' },
      { trait_type: 'Style', value: 'Night Scene' },
    ],
  },
  {
    id: 'hashkey-3',
    name: 'HashKey Chain 测试门票',
    description: '区块链技术大会 2024 - HashKey 专场',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
    price: { amount: 0.02, currency: 'HSK' },
    collection: 'Tech Conference Tickets',
    chain: 'hashkey-testnet',
    category: 'nft',
    contractAddress: '0xHASH34567890123456789012345678901234567890',
    tokenId: 'HK003',
    seller: '0x6789abcdef1234567890abcdef1234567890123',
    verified: true,
    rarity: 'common',
    attributes: [
      { trait_type: 'Event', value: 'Blockchain Conference 2024' },
      { trait_type: 'Venue', value: 'Hong Kong Convention Center' },
      { trait_type: 'Date', value: '2024-12-15' },
    ],
  },

  // 收藏品
  {
    id: 'collectible-1',
    name: 'NBA Top Shot - LeBron Dunk',
    description: 'Legendary moment from NBA Finals',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400',
    price: { amount: 1.2, currency: 'ETH' },
    collection: 'NBA Top Shot',
    chain: 'sepolia',
    category: 'collectible',
    contractAddress: '0x9234567890123456789012345678901234567890',
    tokenId: '9001',
    seller: '0x34567890abcdef1234567890abcdef1234567890',
    verified: true,
    rarity: 'legendary',
    attributes: [
      { trait_type: 'Player', value: 'LeBron James' },
      { trait_type: 'Moment', value: 'Championship Dunk' },
      { trait_type: 'Serial', value: '23/1000' },
    ],
  },
];

// 根据关键词搜索 NFT
export const searchNFTs = (keywords: string[]): NFT[] => {
  if (!keywords || keywords.length === 0) return mockNFTs;

  console.log('🔍 searchNFTs 开始', { keywords });

  const results = mockNFTs.filter((nft) => {
    const searchText = `${nft.name} ${nft.description} ${nft.collection}`.toLowerCase();
    
    // 智能匹配策略：
    // 如果关键词中包含具体的人名、品牌名等，必须精确匹配
    // 通用词（演唱会、门票）可以放宽匹配
    
    // 定义实体关键词（必须精确匹配）
    const entityKeywords = [
      '周杰伦', '五月天', 'jay chou', 'mayday',
      'bored ape', 'cryptopunk', 'bayc', 
      'lebron', 'nba', 'top shot'
    ];
    
    // 分离实体关键词和通用关键词
    const entities = keywords.filter(k => 
      entityKeywords.some(e => k.toLowerCase() === e.toLowerCase())
    );
    const generics = keywords.filter(k => 
      !entityKeywords.some(e => k.toLowerCase() === e.toLowerCase())
    );
    
    // 如果有实体关键词，必须全部匹配
    if (entities.length > 0) {
      const allEntitiesMatch = entities.every(k => 
        searchText.includes(k.toLowerCase())
      );
      if (!allEntitiesMatch) {
        console.log(`  ❌ ${nft.name}: 实体关键词不匹配`, { entities, searchText: searchText.substring(0, 50) });
        return false;
      }
    }
    
    // 通用关键词至少匹配一个（如果有的话）
    if (generics.length > 0) {
      const hasGenericMatch = generics.some(k => searchText.includes(k.toLowerCase()));
      if (!hasGenericMatch) {
        console.log(`  ❌ ${nft.name}: 通用关键词不匹配`, { generics });
        return false;
      }
    }
    
    console.log(`  ✅ ${nft.name}: 匹配成功`, { entities, generics });
    return entities.length > 0 || generics.length > 0;
  });
  
  console.log('🔍 searchNFTs 完成', { resultCount: results.length });
  return results;
};

// 根据预算筛选 NFT
export const filterByBudget = (nfts: NFT[], maxAmount: number, currency: string = 'ETH'): NFT[] => {
  return nfts.filter(
    (nft) => nft.price.currency === currency && nft.price.amount <= maxAmount
  );
};

// 根据链筛选 NFT
export const filterByChain = (nfts: NFT[], chain: string): NFT[] => {
  return nfts.filter((nft) => nft.chain === chain);
};
