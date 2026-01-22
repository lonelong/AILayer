import type { ParsedIntent } from '@/types/intent';
import { API_CONFIG } from '@/utils/constants';

/**
 * DeepSeek AI 服务
 * 使用 DeepSeek API 进行意图解析
 */
class DeepSeekService {
  private apiKey: string;
  private model: string;
  private baseURL: string;
  private maxTokens: number;

  constructor() {
    this.apiKey = API_CONFIG.deepseek.apiKey;
    this.model = API_CONFIG.deepseek.model;
    this.baseURL = API_CONFIG.deepseek.baseURL;
    this.maxTokens = API_CONFIG.deepseek.maxTokens;
  }

  /**
   * 解析用户意图
   */
  async parseIntent(userInput: string): Promise<ParsedIntent> {
    if (!this.apiKey) {
      console.warn('DeepSeek API Key 未配置，使用降级方案');
      return this.fallbackParse(userInput);
    }

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt(),
            },
            {
              role: 'user',
              content: userInput,
            },
          ],
          temperature: 0.3,
          max_tokens: this.maxTokens,
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`DeepSeek API 错误: ${error.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      // 解析 JSON 响应
      const parsed = JSON.parse(content);
      return {
        ...parsed,
        rawText: userInput,
      };
    } catch (error) {
      console.error('DeepSeek API 调用失败:', error);
      // 降级到规则解析
      return this.fallbackParse(userInput);
    }
  }

  /**
   * 系统提示词
   */
  private getSystemPrompt(): string {
    return `你是一个专业的 Web3 购物助手。请分析用户的语音输入，精准提取购物意图。

请严格返回 JSON 格式的分析结果，包含以下字段:
{
  "type": "purchase" | "browse" | "ask" | "unknown",
  "category": "art" | "music" | "gaming" | "utility" | "collectible" | "nft" | null,
  "keywords": ["关键词1", "关键词2"],
  "budget": {
    "amount": 数字,
    "currency": "ETH" | "USDC" | "USDT"
  } | null,
  "chain": "ethereum" | "polygon" | "base" | "arbitrum" | null,
  "confidence": 0-1 之间的数字
}

分析规则:
1. type 识别:
   - "purchase": 包含"买"、"购买"、"入手"、"抢"等购买意图
   - "browse": 包含"看看"、"浏览"、"推荐"、"有什么"等浏览意图
   - "ask": 包含"什么"、"怎么"、"为什么"等问询意图
   - "unknown": 无法明确识别意图

2. category 识别:
   - "art": 艺术品、画作、数字艺术
   - "music": 音乐、专辑、歌曲
   - "gaming": 游戏道具、游戏装备、宠物
   - "utility": 会员卡、实用工具
   - "collectible": 收藏品、限量版、纪念品
   - "nft": 门票、NFT、数字藏品、以及其他不明确分类的NFT相关物品
   - 如果无法明确分类，返回 null

3. keywords: 提取所有相关的商品关键词（如：演唱会、周杰伦、艺术品）

4. budget: 识别预算金额和货币（支持 ETH、USDC、USDT）
   - 示例: "0.5 ETH" -> {"amount": 0.5, "currency": "ETH"}

5. chain: 识别区块链网络
   - ethereum/以太坊 -> "ethereum"
   - polygon/马蹄链 -> "polygon"
   - base -> "base"
   - arbitrum -> "arbitrum"

6. confidence: 根据匹配程度给出 0-1 的置信度分数

只返回 JSON 对象，不要包含任何其他文本或解释。`;
  }

  /**
   * 降级方案：基于规则的意图解析
   */
  private fallbackParse(userInput: string): ParsedIntent {
    const input = userInput.toLowerCase();

    // 提取类型
    let type: ParsedIntent['type'] = 'unknown';
    if (input.includes('买') || input.includes('购买') || input.includes('入手') || input.includes('抢')) {
      type = 'purchase';
    } else if (input.includes('看') || input.includes('浏览') || input.includes('推荐') || input.includes('有什么')) {
      type = 'browse';
    } else if (input.includes('什么') || input.includes('怎么') || input.includes('为什么')) {
      type = 'ask';
    }

    // 提取分类
    let category: ParsedIntent['category'] = undefined;
    if (input.includes('艺术') || input.includes('画作') || input.includes('数字艺术')) {
        category = 'art';
      } else if (input.includes('音乐') || input.includes('专辑') || input.includes('歌曲')) {
        category = 'music';
      } else if (input.includes('游戏') || input.includes('道具') || input.includes('装备') || input.includes('宠物')) {
        category = 'gaming';
      } else if (input.includes('门票') || input.includes('nft') || input.includes('数字藏品')) {
        category = 'nft';
      } else if (input.includes('会员')) {
        category = 'utility';
      } else if (input.includes('收藏') || input.includes('限量')) {
        category = 'collectible';
      }

    // 提取关键词
    const keywords: string[] = [];
    const keywordPatterns = [
      '演唱会',
      '门票',
      '周杰伦',
      '五月天',
      'bored ape',
      'cryptopunk',
      '艺术',
      '游戏',
      '音乐',
      '数字艺术',
      '收藏品',
      '道具',
      '头像',
      'pfp',
      '土地',
      '虚拟地产',
      'nba',
      'top shot',
      '篮球',
      '体育',
    ];

    keywordPatterns.forEach((pattern) => {
      if (input.includes(pattern.toLowerCase())) {
        keywords.push(pattern);
      }
    });
    
    // 如果没有匹配到预定义关键词，尝试提取名词
    if (keywords.length === 0) {
      // 提取常见的商品名词
      const nounPatterns = /([\u4e00-\u9fa5]{2,})/g;
      const matches = input.match(nounPatterns);
      if (matches) {
        // 过滤掉常见的动词、形容词等
        const excludeWords = ['想要', '想买', '购买', '寻找', '需要', '喜欢', '预算', '大概', '左右', '以太'];
        matches.forEach(match => {
          if (!excludeWords.includes(match) && match.length >= 2) {
            keywords.push(match);
          }
        });
      }
    }

    // 提取预算
    let budget: ParsedIntent['budget'] = undefined;
    
    // 辅助函数：将中文数字转换为阿拉伯数字
    const chineseToNumber = (text: string): number | null => {
      const chineseNumbers: Record<string, number> = {
        '零': 0, '一': 1, '二': 2, '三': 3, '四': 4,
        '五': 5, '六': 6, '七': 7, '八': 8, '九': 9,
        '十': 10, '百': 100, '千': 1000, '万': 10000,
      };
      
      // 处理"零点一"、"零点五"等小数
      const decimalMatch = text.match(/零点([一二三四五六七八九])/)
        || text.match(/0点([一二三四五六七八九])/);
      if (decimalMatch) {
        const decimal = chineseNumbers[decimalMatch[1]] || 0;
        return decimal / 10;
      }
      
      // 处理整数
      let result = 0;
      let temp = 0;
      let prevUnit = 1;
      
      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const num = chineseNumbers[char];
        
        if (num !== undefined) {
          if (num >= 10) {
            if (temp === 0) temp = 1;
            prevUnit = num;
            result += temp * prevUnit;
            temp = 0;
          } else {
            temp = temp * 10 + num;
          }
        }
      }
      
      result += temp;
      return result > 0 ? result : null;
    };
    
    // 尝试匹配阿拉伯数字预算
    let budgetMatch = input.match(/(\d+\.?\d*)\s*(eth|以太坊|以太币|usdc|usdt)/i);
    
    if (budgetMatch) {
      const currency = budgetMatch[2].toLowerCase();
      let currencyCode: 'ETH' | 'USDC' | 'USDT' = 'ETH';
      
      if (currency.includes('usdc')) currencyCode = 'USDC';
      else if (currency.includes('usdt')) currencyCode = 'USDT';

      budget = {
        amount: parseFloat(budgetMatch[1]),
        currency: currencyCode,
      };
    } else {
      // 尝试匹配中文数字预算
      const chineseBudgetMatch = input.match(/([零一二三四五六七八九十百千万点]+)\s*(eth|以太坊|以太币|个?以太|usdc|usdt)/i);
      
      if (chineseBudgetMatch) {
        const amount = chineseToNumber(chineseBudgetMatch[1]);
        const currency = chineseBudgetMatch[2].toLowerCase();
        
        if (amount !== null) {
          let currencyCode: 'ETH' | 'USDC' | 'USDT' = 'ETH';
          
          if (currency.includes('usdc')) currencyCode = 'USDC';
          else if (currency.includes('usdt')) currencyCode = 'USDT';

          budget = {
            amount,
            currency: currencyCode,
          };
        }
      }
    }

    // 提取链
    let chain: ParsedIntent['chain'] = undefined;
    if (input.includes('polygon') || input.includes('马蹄链')) {
      chain = 'polygon';
    } else if (input.includes('base')) {
      chain = 'base';
    } else if (input.includes('arbitrum')) {
      chain = 'arbitrum';
    } else if (input.includes('ethereum') || input.includes('以太坊')) {
      chain = 'ethereum';
    }

    // 计算置信度
    let confidence = 0.5;
    if (type !== 'unknown') confidence += 0.2;
    if (category) confidence += 0.15;
    if (keywords.length > 0) confidence += 0.1;
    if (budget) confidence += 0.05;
    confidence = Math.min(confidence, 1.0);

    return {
      type,
      category,
      keywords,
      budget,
      chain,
      confidence,
      rawText: userInput,
    };
  }
}

// 导出单例
export const deepseekService = new DeepSeekService();
