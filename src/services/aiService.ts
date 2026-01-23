import type { ParsedIntent } from '@/types/intent';
import { deepseekService } from './deepseekService';
import { claudeService } from './claudeService';
import { openaiService } from './openaiService';
import { budgetParserService } from './budgetParserService';
import { API_CONFIG } from '@/utils/constants';

/**
 * 统一的 AI 服务
 * 根据配置自动选择使用 DeepSeek、OpenAI、Claude 或规则解析
 * 优先级：DeepSeek > OpenAI > Claude > 规则解析
 */
class AIService {
  // 解析用户意图
  async parseIntent(userInput: string): Promise<ParsedIntent> {
    // 优先级：DeepSeek > OpenAI > Claude > 规则解析
    
    let intent: ParsedIntent;
    
    if (API_CONFIG.deepseek.apiKey) {
      console.log('🤖 使用 DeepSeek 解析意图');
      intent = await deepseekService.parseIntent(userInput);
    } else if (API_CONFIG.openai.apiKey) {
      console.log('🤖 使用 OpenAI 解析意图');
      intent = await openaiService.parseIntent(userInput);
    } else if (API_CONFIG.anthropic.apiKey) {
      console.log('🤖 使用 Claude 解析意图');
      intent = await claudeService.parseIntent(userInput);
    } else {
      console.log('📋 使用规则解析意图（未配置 AI API）');
      intent = await deepseekService.parseIntent(userInput);
    }

    // 增强预算解析
    if (!intent.budget) {
      console.log('💰 尝试增强预算解析...');
      const parsedBudget = budgetParserService.parse(userInput);
      if (parsedBudget && parsedBudget.confidence >= 0.5) {
        intent.budget = {
          amount: parsedBudget.amount,
          currency: parsedBudget.currency,
          operator: parsedBudget.operator,
        };
        console.log('✅ 增强预算解析成功:', intent.budget);
      } else {
        console.log('   - 未找到明确预算');
      }
    }

    return intent;
  }

  // 获取当前使用的 AI 服务
  getCurrentProvider(): 'deepseek' | 'openai' | 'claude' | 'rules' {
    if (API_CONFIG.deepseek.apiKey) return 'deepseek';
    if (API_CONFIG.openai.apiKey) return 'openai';
    if (API_CONFIG.anthropic.apiKey) return 'claude';
    return 'rules';
  }
}

// 导出单例
export const aiService = new AIService();
