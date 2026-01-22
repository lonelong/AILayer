import type { ParsedIntent } from '@/types/intent';
import type { NFT } from '@/types/nft';
import { mockNFTs, searchNFTs, filterByBudget, filterByChain } from '@/data/mockNFTs';

// 商品目录服务
class CatalogService {
  // 根据意图匹配商品
  async matchProducts(intent: ParsedIntent): Promise<NFT[]> {
    console.log('📦 CatalogService.matchProducts 开始');
    console.log('   - 总商品数:', mockNFTs.length);
    let results = mockNFTs;

    // 1. 根据关键词搜索
    if (intent.keywords && intent.keywords.length > 0) {
      console.log('   - 步骤 1: 关键词搜索');
      console.log('     关键词:', intent.keywords);
      results = searchNFTs(intent.keywords);
      console.log('     搜索结果:', results.length, '个商品');
    }

    // 2. 根据预算筛选
    if (intent.budget) {
      console.log('   - 步骤 2: 预算筛选');
      console.log('     预算:', intent.budget.amount, intent.budget.currency);
      const beforeFilter = results.length;
      results = filterByBudget(results, intent.budget.amount, intent.budget.currency);
      console.log('     筛选后:', results.length, '个商品 (从', beforeFilter, '个)');
    }

    // 3. 根据链筛选
    if (intent.chain) {
      console.log('   - 步骤 3: 链筛选');
      console.log('     目标链:', intent.chain);
      const beforeFilter = results.length;
      results = filterByChain(results, intent.chain);
      console.log('     筛选后:', results.length, '个商品 (从', beforeFilter, '个)');
    }

    // 4. 根据分类筛选
    if (intent.category) {
      console.log('   - 步骤 4: 分类筛选');
      console.log('     目标分类:', intent.category);
      const beforeFilter = results.length;
      results = results.filter((nft) => nft.category === intent.category);
      console.log('     筛选后:', results.length, '个商品 (从', beforeFilter, '个)');
    }

    // 5. 如果有价格偏好，按价格排序
    if (intent.preferences?.priceRange) {
      const [min, max] = intent.preferences.priceRange;
      results = results.filter(
        (nft) => nft.price.amount >= min && nft.price.amount <= max
      );
    }

    // 6. 如果要求已验证
    if (intent.preferences?.verified) {
      results = results.filter((nft) => nft.verified);
    }

    // 7. 按价格排序（从低到高）
    results.sort((a, b) => a.price.amount - b.price.amount);

    // 8. 限制返回数量
    const finalResults = results.slice(0, 10);
    console.log('   - 最终返回:', finalResults.length, '个商品');
    console.log('   - 商品名称:', finalResults.map(r => r.name));
    return finalResults;
  }

  // 根据 ID 获取商品
  async getProductById(id: string): Promise<NFT | null> {
    const product = mockNFTs.find((nft) => nft.id === id);
    return product || null;
  }

  // 获取推荐商品
  async getRecommendations(limit = 5): Promise<NFT[]> {
    // 随机推荐
    const shuffled = [...mockNFTs].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, limit);
  }

  // 获取热门商品
  async getPopularProducts(limit = 5): Promise<NFT[]> {
    // 按稀有度和价格排序
    const sorted = [...mockNFTs].sort((a, b) => {
      const rarityScore = {
        common: 1,
        rare: 2,
        epic: 3,
        legendary: 4,
      };
      const scoreA = (rarityScore[a.rarity || 'common'] || 0) * a.price.amount;
      const scoreB = (rarityScore[b.rarity || 'common'] || 0) * b.price.amount;
      return scoreB - scoreA;
    });
    return sorted.slice(0, limit);
  }
}

// 导出单例
export const catalogService = new CatalogService();
