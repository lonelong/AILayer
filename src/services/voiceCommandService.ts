/**
 * 语音命令服务
 * 用于解析商品选择等操作命令
 */

export interface VoiceCommand {
  type: 'select' | 'cancel' | 'back' | 'confirm' | 'unknown';
  index?: number; // 商品索引（从1开始）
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
    
    // 选择商品命令 - 使用更宽松的正则和多种模式
    const selectPatterns = [
      // 匹配: "选择第一个" "购买第二个" "买第三个"
      /(?:选择|购买|要|买)\s*(?:第)?\s*([\u4e00-\u5341\u96f61-9])\s*个?/,
      // 匹配: "要第三个" "就选这个一"
      /(?:就)?(?:要|选)\s*(?:这)?\s*(?:个|一个)?\s*([\u4e00-\u5341\u96f61-9])/,
      // 匹配: "一号" "二号" "第三个"
      /([\u4e00-\u5341\u96f61-9])\s*(?:号|个)/,
      // 匹配: "第1个" "第2个"
      /第\s*([1-9])\s*个?/,
      // 匹配单独的数字
      /^([\u4e00-\u5341\u96f61-9])$/,
    ];
    
    for (let i = 0; i < selectPatterns.length; i++) {
      const pattern = selectPatterns[i];
      const match = input.match(pattern);
      if (match) {
        console.log(`   - 匹配模式 ${i + 1}:`, match[0]);
        console.log('   - 捕获组:', match[1]);
        const index = this.parseNumber(match[1]);
        console.log('✅ 识别为选择命令:', { index, text: match[1] });
        return {
          type: 'select',
          index,
          rawText: text,
        };
      }
    }
    
    // 取消/返回命令
    if (
      input.includes('取消') ||
      input.includes('不要') ||
      input.includes('返回') ||
      input.includes('退出')
    ) {
      console.log('✅ 识别为取消命令');
      return {
        type: 'cancel',
        rawText: text,
      };
    }
    
    // 返回上一步
    if (input.includes('上一步') || input.includes('back')) {
      console.log('✅ 识别为返回命令');
      return {
        type: 'back',
        rawText: text,
      };
    }
    
    // 确认命令
    if (
      input.includes('确认') ||
      input.includes('确定') ||
      input.includes('好的') ||
      input.includes('可以')
    ) {
      console.log('✅ 识别为确认命令');
      return {
        type: 'confirm',
        rawText: text,
      };
    }
    
    console.log('⚠️ 未识别的命令');
    console.log('   提示: 请说"选择第一个"、"购买第二个"等');
    return {
      type: 'unknown',
      rawText: text,
    };
  }
  
  /**
   * 将中文数字转换为阿拉伯数字
   */
  private parseNumber(text: string): number {
    // 去除空格
    const cleanText = text.trim();
    
    const chineseNumbers: Record<string, number> = {
      '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
      '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
      '壹': 1, '贰': 2, '叁': 3, '肆': 4, '伍': 5,
      '陆': 6, '柒': 7, '捌': 8, '玖': 9, '拾': 10,
      '1': 1, '2': 2, '3': 3, '4': 4, '5': 5,
      '6': 6, '7': 7, '8': 8, '9': 9,
    };
    
    const num = chineseNumbers[cleanText];
    console.log('   - 数字转换:', cleanText, '→', num || 1);
    return num || 1;
  }
}

export const voiceCommandService = new VoiceCommandService();
