import type { ParsedIntent } from '@/types/intent';
import { API_CONFIG } from '@/utils/constants';

// Claude AI 服务
class ClaudeService {
  private apiKey: string;
  private model: string;

  constructor() {
    this.apiKey = API_CONFIG.anthropic.apiKey;
    this.model = API_CONFIG.anthropic.model;
  }

  // 解析用户意图
  async parseIntent(userInput: string): Promise<ParsedIntent> {
    if (!this.apiKey) {
      // 如果没有 API Key，使用规则解析
      return this.fallbackParse(userInput);
    }

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: API_CONFIG.anthropic.maxTokens,
          messages: [
            {
              role: 'user',
              content: this.buildPrompt(userInput),
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Claude API 错误: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.content[0].text;
      
      // 解析 JSON 响应
      const parsed = JSON.parse(content);
      return parsed;
    } catch (error) {
      console.error('Claude API 调用失败:', error);
      // 降级到规则解析
      return this.fallbackParse(userInput);
    }
  }

  // 构建 Prompt
  private buildPrompt(userInput: string): string {
    return `你是一个 Web3 购物助手。请分析用户的语音输入，提取购物意图。

用户输入: "${userInput}"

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
  "confidence": 0-1 之间的数字,
  "rawText": "${userInput}"
}

分析规则:
1. 如果提到"买"、"购买"等词，type 设为 "purchase"
2. 如果提到"看看"、"浏览"等词，type 设为 "browse"
3. 提取所有可能的商品关键词
4. 识别预算金额和货币单位
5. 识别链名称（如果有）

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
    ];
    
    keywordPatterns.forEach((pattern) => {
      if (input.includes(pattern)) {
        keywords.push(pattern);
      }
    });

    // 提取预算
    let budget: ParsedIntent['budget'] = undefined;
    const budgetMatch = input.match(/(\d+\.?\d*)\s*(eth|以太坊)/i);
    if (budgetMatch) {
      budget = {
        amount: parseFloat(budgetMatch[1]),
        currency: 'ETH',
      };
    }

    // 提取链
    let chain: ParsedIntent['chain'] = undefined;
    if (input.includes('polygon') || input.includes('马蹄链')) {
      chain = 'polygon';
    } else if (input.includes('base')) {
      chain = 'base';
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
export const claudeService = new ClaudeService();
