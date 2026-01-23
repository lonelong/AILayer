/**
 * 语音命令服务 - 优化版
 * 更灵敏的命令识别，支持多种表达方式
 */

export interface VoiceCommand {
  type: 'select' | 'cancel' | 'back' | 'confirm' | 'unknown';
  index?: number;
  rawText: string;
}

class VoiceCommandService {
  /**
   * 解析语音命令
   */
  parseCommand(text: string): VoiceCommand {
    const input = text.toLowerCase().trim();
    
    console.log('🎤 解析语音命令:', text);
    console.log('   - 转换后:', input);
    
    // 🆕 优先级1: 选择商品命令（最高优先级）
    const selectResult = this.parseSelectCommand(input);
    if (selectResult) {
      console.log('✅ 识别为选择命令:', selectResult);
      return {
        type: 'select',
        index: selectResult,
        rawText: text,
      };
    }
    
    // 优先级2: 取消/返回命令
    if (this.isCancelCommand(input)) {
      console.log('✅ 识别为取消命令');
      return { type: 'cancel', rawText: text };
    }
    
    // 优先级3: 返回上一步
    if (input.includes('上一步') || input.includes('back')) {
      console.log('✅ 识别为返回命令');
      return { type: 'back', rawText: text };
    }
    
    // 优先级4: 确认命令
    if (this.isConfirmCommand(input)) {
      console.log('✅ 识别为确认命令');
      return { type: 'confirm', rawText: text };
    }
    
    console.log('⚠️ 未识别的命令');
    return { type: 'unknown', rawText: text };
  }
  
  /**
   * 🆕 解析选择命令（增强版）
   */
  private parseSelectCommand(input: string): number | null {
    // 模式1: "选择第X个" "购买第X个" "要第X个" "买第X个"
    const patterns1 = [
      /(?:选择|购买|要|买|就要|就买)\s*第?\s*([\u4e00-\u5341\u96f61-9])\s*个?/,
      /第\s*([\u4e00-\u5341\u96f61-9])\s*个/,
    ];
    
    for (const pattern of patterns1) {
      const match = input.match(pattern);
      if (match) {
        const num = this.parseNumber(match[1]);
        console.log(`   - 匹配模式1: "${match[0]}" → 数字: ${num}`);
        return num;
      }
    }
    
    // 模式2: "X号" "X个"
    const patterns2 = [
      /([\u4e00-\u5341\u96f61-9])\s*号/,
      /([\u4e00-\u5341\u96f61-9])\s*个/,
    ];
    
    for (const pattern of patterns2) {
      const match = input.match(pattern);
      if (match) {
        // 确保不是"几个"这种疑问词
        if (!input.includes('几个') && !input.includes('多少个')) {
          const num = this.parseNumber(match[1]);
          console.log(`   - 匹配模式2: "${match[0]}" → 数字: ${num}`);
          return num;
        }
      }
    }
    
    // 🆕 模式3: 单独的数字（在选择场景下）
    // "一" "二" "三" "1" "2" "3"
    const patterns3 = [
      /^([\u4e00-\u5341\u96f61-9])$/,  // 只有一个数字
      /[选买要]\s*([\u4e00-\u5341\u96f61-9])$/,  // "选一" "买二"
    ];
    
    for (const pattern of patterns3) {
      const match = input.match(pattern);
      if (match) {
        const num = this.parseNumber(match[1]);
        console.log(`   - 匹配模式3: "${match[0]}" → 数字: ${num}`);
        return num;
      }
    }
    
    // 🆕 模式4: 容错匹配（宽松模式）
    // 任何包含"选"/"买"/"要" + 数字的组合
    if (input.includes('选') || input.includes('买') || input.includes('要')) {
      const numberMatch = input.match(/([\u4e00-\u5341\u96f61-9])/);
      if (numberMatch) {
        const num = this.parseNumber(numberMatch[1]);
        console.log(`   - 匹配模式4（容错）: 发现数字 ${num}`);
        return num;
      }
    }
    
    return null;
  }
  
  /**
   * 🆕 判断是否为取消命令
   */
  private isCancelCommand(input: string): boolean {
    const cancelKeywords = [
      '取消', '不要', '返回', '退出', '算了', 
      '不买', '不选', '不用', '放弃'
    ];
    return cancelKeywords.some(keyword => input.includes(keyword));
  }
  
  /**
   * 🆕 判断是否为确认命令
   */
  private isConfirmCommand(input: string): boolean {
    const confirmKeywords = [
      '确认', '确定', '好的', '可以', '行', '是的',
      '没问题', '对', '嗯', '好', 'ok', 'yes'
    ];
    return confirmKeywords.some(keyword => input.includes(keyword));
  }
  
  /**
   * 将中文数字转换为阿拉伯数字
   */
  private parseNumber(text: string): number {
    const cleanText = text.trim();
    
    const chineseNumbers: Record<string, number> = {
      '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
      '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
      '壹': 1, '贰': 2, '叁': 3, '肆': 4, '伍': 5,
      '陆': 6, '柒': 7, '捌': 8, '玖': 9, '拾': 10,
      '1': 1, '2': 2, '3': 3, '4': 4, '5': 5,
      '6': 6, '7': 7, '8': 8, '9': 9,
    };
    
    const num = chineseNumbers[cleanText] || 1;
    console.log('   - 数字转换:', cleanText, '→', num);
    return num;
  }
}

export const voiceCommandService = new VoiceCommandService();
