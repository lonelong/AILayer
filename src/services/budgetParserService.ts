/**
 * 预算解析服务 - 优化版 v2.0
 * 将用户的模糊预算表达转换为结构化数据
 * 
 * 优化特性：
 * 1. 更智能的自然语言理解
 * 2. 支持预算范围表达（如 "100-200"）
 * 3. 智能汇率估算
 * 4. 更自然的追问生成
 * 5. 支持相对预算（如 "贵一点"、"便宜点"）
 */

// 预算解析结果
export interface ParsedBudget {
  amount: number;
  currency: 'ETH' | 'USDT' | 'USDC' | 'CNY' | 'USD';
  operator: 'lte' | 'gte' | 'eq' | 'around' | 'range'; // 小于等于、大于等于、等于、大约、范围
  confidence: number; // 置信度 0-1
  original: string; // 原始表达
  maxAmount?: number; // 范围上限（用于 range 操作符）
  relativePreference?: 'cheaper' | 'expensive' | 'mid'; // 相对偏好
}

// 币种映射（优化：添加更多别名和拼写变体）
const CURRENCY_PATTERNS: Record<string, string[]> = {
  ETH: ['eth', 'ether', '以太', '以太坊', 'ethereum', 'e', '个eth', '个以太'],
  USDT: ['usdt', 'u', 'tether', '泰达币', 'usdt币', 'u币'],
  USDC: ['usdc', 'usdc币'],
  CNY: ['元', '块', '人民币', 'rmb', 'cny', '¥', '块钱', '软妹币'],
  USD: ['美元', 'dollar', 'usd', '$', '刀', '美刀'],
};

// 区间表达映射（优化：添加更多口语化表达）
const OPERATOR_PATTERNS: Record<string, string[]> = {
  lte: ['以内', '以下', '不超过', '最多', '小于', '少于', '不要超过', '控制在', '预算'],
  gte: ['以上', '不少于', '至少', '大于', '多于', '起码', '不低于'],
  around: ['左右', '大概', '差不多', '约', '上下', '附近', '前后'],
  range: ['到', '至', '-', '~', '之间'], // 新增：范围表达
  eq: [], // 默认等于
};

// 相对预算表达（新增）
const RELATIVE_PATTERNS: Record<string, string[]> = {
  cheaper: ['便宜', '实惠', '划算', '性价比', '经济', '省钱', '别太贵', '不要太贵'],
  expensive: ['贵', '高端', '奢侈', '豪华', '贵一点', '好一点', '档次高'],
  mid: ['中等', '中档', '适中', '一般', '普通'],
};

class BudgetParserService {
  /**
   * 解析预算表达（优化版）
   */
  parse(text: string): ParsedBudget | null {
    console.log('💰 开始解析预算:', text);

    // 标准化文本
    const normalized = this.normalizeText(text);

    // 1️⃣ 先检查是否为相对预算表达
    const relativePreference = this.extractRelativePreference(normalized);
    if (relativePreference && !this.containsExplicitAmount(normalized)) {
      console.log('   - 检测到相对预算偏好:', relativePreference);
      // 返回一个表示相对偏好的结果，没有具体数值
      return {
        amount: 0, // 占位符
        currency: 'ETH',
        operator: 'around',
        confidence: 0.7,
        original: text,
        relativePreference,
      };
    }

    // 2️⃣ 尝试提取范围
    const range = this.extractRange(normalized);
    if (range) {
      console.log('   - 检测到范围表达:', range);
      return {
        amount: range.min,
        maxAmount: range.max,
        currency: this.extractCurrency(normalized),
        operator: 'range',
        confidence: 0.9,
        original: text,
      };
    }

    // 3️⃣ 尝试提取单个数字
    const amount = this.extractAmount(normalized);
    if (!amount) {
      console.log('   - 未找到数字');
      return null;
    }

    // 提取币种
    const currency = this.extractCurrency(normalized);

    // 提取操作符
    const operator = this.extractOperator(normalized);

    // 计算置信度
    const confidence = this.calculateConfidence(amount, currency, operator, normalized);

    const result: ParsedBudget = {
      amount,
      currency,
      operator,
      confidence,
      original: text,
      relativePreference,
    };

    console.log('✅ 预算解析结果:', result);
    return result;
  }

  /**
   * 提取相对预算偏好（新增）
   */
  private extractRelativePreference(text: string): 'cheaper' | 'expensive' | 'mid' | undefined {
    for (const [preference, patterns] of Object.entries(RELATIVE_PATTERNS)) {
      for (const pattern of patterns) {
        if (text.includes(pattern)) {
          return preference as 'cheaper' | 'expensive' | 'mid';
        }
      }
    }
    return undefined;
  }

  /**
   * 检查是否包含明确的数字金额（新增）
   */
  private containsExplicitAmount(text: string): boolean {
    return /\d+\.?\d*/.test(text);
  }

  /**
   * 提取范围（新增）
   */
  private extractRange(text: string): { min: number; max: number } | null {
    // 匹配 "100-200", "100~200", "100到200", "100至200" 等格式
    const rangePatterns = [
      /(\d+\.?\d*)\s*[-~]\s*(\d+\.?\d*)/,
      /(\d+\.?\d*)\s*到\s*(\d+\.?\d*)/,
      /(\d+\.?\d*)\s*至\s*(\d+\.?\d*)/,
      /(\d+\.?\d*)\s*之间\s*(\d+\.?\d*)/,
    ];

    for (const pattern of rangePatterns) {
      const match = text.match(pattern);
      if (match) {
        const min = parseFloat(match[1]);
        const max = parseFloat(match[2]);
        if (!isNaN(min) && !isNaN(max) && min > 0 && max > min) {
          return { min, max };
        }
      }
    }

    return null;
  }

  /**
   * 标准化文本
   */
  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .replace(/\s+/g, '') // 移除空格
      .replace(/，/g, ',')
      .replace(/。/g, '.');
  }

  /**
   * 提取金额（优化：支持更多格式）
   */
  private extractAmount(text: string): number | null {
    // 匹配各种数字格式
    const patterns = [
      /(\d+\.?\d*)\s*个?eth/,         // "0.1个eth"
      /(\d+\.?\d*)\s*个?以太/,        // "0.1个以太"
      /(\d+\.?\d*)\s*[元块]/,         // "200元"
      /(\d+\.?\d*)\s*u\b/,            // "50u"
      /(\d+\.?\d*)\s*usdt/,           // "50usdt"
      /(\d+\.?\d*)\s*[a-z]+/i,        // "50 usdt"
      /(\d+\.?\d*)/,                   // "100"
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const amount = parseFloat(match[1]);
        if (!isNaN(amount) && amount > 0) {
          return amount;
        }
      }
    }

    // 尝试中文数字
    const chineseNumber = this.parseChineseNumber(text);
    if (chineseNumber) {
      return chineseNumber;
    }

    return null;
  }

  /**
   * 提取币种
   */
  private extractCurrency(text: string): ParsedBudget['currency'] {
    // 按优先级检查币种（从最具体到最模糊）
    const priorityOrder: Array<ParsedBudget['currency']> = ['USDT', 'USDC', 'ETH', 'USD', 'CNY'];
    
    for (const currency of priorityOrder) {
      const patterns = CURRENCY_PATTERNS[currency];
      for (const pattern of patterns) {
        if (text.includes(pattern)) {
          return currency;
        }
      }
    }

    // 默认 ETH
    return 'ETH';
  }

  /**
   * 提取操作符
   */
  private extractOperator(text: string): ParsedBudget['operator'] {
    // 按优先级检查（range > around > lte/gte > eq）
    const priorityOrder: Array<ParsedBudget['operator']> = ['range', 'around', 'lte', 'gte', 'eq'];
    
    for (const operator of priorityOrder) {
      const patterns = OPERATOR_PATTERNS[operator];
      for (const pattern of patterns) {
        if (text.includes(pattern)) {
          return operator;
        }
      }
    }

    // 默认等于
    return 'eq';
  }

  /**
   * 计算置信度（优化）
   */
  private calculateConfidence(
    amount: number,
    currency: string,
    operator: string,
    text: string
  ): number {
    let confidence = 0.5; // 基础置信度

    // 有明确币种 +0.3
    if (
      Object.values(CURRENCY_PATTERNS).some((patterns) =>
        patterns.some((p) => text.includes(p))
      )
    ) {
      confidence += 0.3;
    }

    // 有明确操作符 +0.1
    if (
      Object.values(OPERATOR_PATTERNS).some((patterns) =>
        patterns.some((p) => text.includes(p))
      )
    ) {
      confidence += 0.1;
    }

    // 数字格式清晰 +0.1
    if (/\d+\.?\d*/.test(text)) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }

  /**
   * 解析中文数字（优化：支持更多格式）
   */
  private parseChineseNumber(text: string): number | null {
    const chineseNumbers: Record<string, number> = {
      零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5,
      六: 6, 七: 7, 八: 8, 九: 9, 十: 10,
      百: 100, 千: 1000, 万: 10000,
    };

    // 简单模式匹配
    for (const [char, value] of Object.entries(chineseNumbers)) {
      if (text.includes(char)) {
        // 匹配"十几"的模式
        if (char === '十') {
          const match = text.match(/([一二三四五六七八九])?十([一二三四五六七八九])?/);
          if (match) {
            const tens = match[1] ? chineseNumbers[match[1]] : 1;
            const ones = match[2] ? chineseNumbers[match[2]] : 0;
            return tens * 10 + ones;
          }
        }
        
        // 匹配"几百"、"几千"的模式
        if (char === '百' || char === '千' || char === '万') {
          const match = text.match(/([一二三四五六七八九])(百|千|万)/);
          if (match) {
            const multiplier = chineseNumbers[match[1]];
            return multiplier * value;
          }
        }
      }
    }

    return null;
  }

  /**
   * 将预算转换为 ETH（用于比较）- 优化版
   */
  convertToETH(budget: ParsedBudget): number {
    // 更真实的汇率（可以从 API 获取实时汇率）
    const exchangeRates: Record<string, number> = {
      ETH: 1,
      USDT: 1 / 3200,    // 假设 1 ETH = 3200 USDT
      USDC: 1 / 3200,
      CNY: 1 / 22000,    // 假设 1 ETH = 22000 CNY
      USD: 1 / 3200,
    };

    return budget.amount * (exchangeRates[budget.currency] || 1);
  }

  /**
   * 检查是否模糊表达（需要追问）- 优化版
   */
  isVagueExpression(text: string): boolean {
    const vaguePatterns = [
      '别太贵',
      '不要太贵',
      '便宜',
      '实惠',
      '性价比',
      '随便',
      '都行',
      '看着办',
      '不贵',
      '合理',
    ];

    const normalized = this.normalizeText(text);
    return vaguePatterns.some((pattern) => normalized.includes(pattern));
  }

  /**
   * 生成追问文本（优化：更自然的对话）
   */
  generateFollowUpQuestion(context: string, parsedBudget?: ParsedBudget | null): string {
    // 如果有相对偏好但没有具体金额
    if (parsedBudget?.relativePreference && parsedBudget.amount === 0) {
      const preference = parsedBudget.relativePreference;
      if (preference === 'cheaper') {
        return '好的，我会为您挑选性价比最高的商品。您希望价格控制在多少以内呢？';
      } else if (preference === 'expensive') {
        return '明白了，您想要品质更好的。预算大概多少？这样我能为您推荐合适的高端商品。';
      } else {
        return '好的，中档价位的商品。您的预算大概是多少呢？';
      }
    }

    // 如果是模糊表达
    if (this.isVagueExpression(context)) {
      return '好的，预算大概多少呢？比如 0.1 ETH 以内，或者 200 元左右？';
    }

    // 如果完全没有预算信息
    return '您的预算大概是多少？这样我能为您推荐更合适的商品。比如 0.1 ETH 左右？';
  }

  /**
   * 根据预算推荐策略（新增）
   */
  getRecommendationStrategy(budget: ParsedBudget): {
    sortBy: 'price-asc' | 'price-desc' | 'value';
    filterMax?: number;
    filterMin?: number;
  } {
    const ethAmount = this.convertToETH(budget);

    // 相对偏好优先
    if (budget.relativePreference) {
      if (budget.relativePreference === 'cheaper') {
        return { sortBy: 'value', filterMax: ethAmount * 1.2 };
      } else if (budget.relativePreference === 'expensive') {
        return { sortBy: 'price-desc', filterMin: ethAmount * 0.8 };
      } else {
        return { sortBy: 'value', filterMin: ethAmount * 0.8, filterMax: ethAmount * 1.2 };
      }
    }

    // 根据操作符决定
    switch (budget.operator) {
      case 'lte':
        return { sortBy: 'value', filterMax: ethAmount };
      case 'gte':
        return { sortBy: 'price-desc', filterMin: ethAmount };
      case 'range':
        return {
          sortBy: 'value',
          filterMin: ethAmount,
          filterMax: budget.maxAmount ? this.convertToETH({ ...budget, amount: budget.maxAmount }) : ethAmount * 1.5,
        };
      case 'around':
        return {
          sortBy: 'value',
          filterMin: ethAmount * 0.8,
          filterMax: ethAmount * 1.2,
        };
      default:
        return {
          sortBy: 'value',
          filterMin: ethAmount * 0.9,
          filterMax: ethAmount * 1.1,
        };
    }
  }
}

// 导出单例
export const budgetParserService = new BudgetParserService();
