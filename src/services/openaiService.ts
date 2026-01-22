import type { ParsedIntent } from '@/types/intent';
import { API_CONFIG } from '@/utils/constants';

// OpenAI AI 服务
class OpenAIService {
  private apiKey: string;
  private model: string;
  private baseURL: string;

  constructor() {
    this.apiKey = API_CONFIG.openai.apiKey;
    this.model = API_CONFIG.openai.model;
    this.baseURL = 'https://api.openai.com/v1';
  }

  // 解析用户意图
  async parseIntent(userInput: string): Promise<ParsedIntent> {
    if (!this.apiKey) {
      console.warn('OpenAI API Key 未配置，使用降级方案');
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
          max_tokens: 500,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`OpenAI API 错误: ${error.error?.message || response.statusText}`);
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
      console.error('OpenAI API 调用失败:', error);
      // 降级到规则解析
      return this.fallbackParse(userInput);
    }
  }

  // 系统提示词
  private getSystemPrompt(): string {
    return `你是一个 Web3 购物助手。请分析用户的语音输入，提取购物意图。

请返回 JSON 格式的分析结果，包含以下字段:
{
  "type": "purchase" | "browse" | "ask" | "unknown",
  "category": "nft" | "token" | "service" | null,
  "keywords": ["关键词1", "关键词2"],
  "budget": {
    "amount": 数字,
    "currency": "ETH" | "USDC" | "USDT"
  } | null,
  "chain": "ethereum" | "polygon" | "base" | "arbitrum" | null,
  "confidence": 0-1 之间的数字
}

分析规则:
1. 如果提到"买"、"购买"等词，type 设为 "purchase"
2. 如果提到"看看"、"浏览"等词，type 设为 "browse"
3. 提取所有可能的商品关键词
4. 识别预算金额和货币单位
5. 识别链名称（如果有）
6. confidence 表示解析的置信度

只返回 JSON，不要其他说明。`;
  }

  // 降级方案：基于规则的意图解析
  private fallbackParse(userInput: string): ParsedIntent {
    const input = userInput.toLowerCase();

    // 提取类型
    let type: ParsedIntent['type'] = 'unknown';
    if (input.includes('买') || input.includes('购买')) {
      type = 'purchase';
    } else if (input.includes('看') || input.includes('浏览')) {
      type = 'browse';
    } else if (input.includes('什么') || input.includes('怎么')) {
      type = 'ask';
    }

    // 提取分类
    let category: ParsedIntent['category'] = undefined;
    if (
      input.includes('nft') ||
      input.includes('门票') ||
      input.includes('艺术') ||
      input.includes('收藏')
    ) {
      category = 'nft';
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
    ];

    keywordPatterns.forEach((pattern) => {
      if (input.includes(pattern)) {
        keywords.push(pattern);
      }
    });

    // 提取预算
    let budget: ParsedIntent['budget'] = undefined;
    const budgetMatch = input.match(/(\d+\.?\d*)\s*(eth|以太坊|usdc|usdt)/i);
    if (budgetMatch) {
      const currency = budgetMatch[2].toLowerCase();
      let currencyCode: 'ETH' | 'USDC' | 'USDT' = 'ETH';
      
      if (currency.includes('usdc')) currencyCode = 'USDC';
      else if (currency.includes('usdt')) currencyCode = 'USDT';

      budget = {
        amount: parseFloat(budgetMatch[1]),
        currency: currencyCode,
      };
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

    return {
      type,
      category,
      keywords,
      budget,
      chain,
      confidence: 0.7,
      rawText: userInput,
    };
  }
}

// 导出单例
export const openaiService = new OpenAIService();
