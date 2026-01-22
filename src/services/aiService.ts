import type { ParsedIntent } from '@/types/intent';
import { deepseekService } from './deepseekService';
import { claudeService } from './claudeService';
import { openaiService } from './openaiService';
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
    
    if (API_CONFIG.deepseek.apiKey) {
      console.log('🤖 使用 DeepSeek 解析意图');
      return deepseekService.parseIntent(userInput);
    }
    
    if (API_CONFIG.openai.apiKey) {
      console.log('🤖 使用 OpenAI 解析意图');
      return openaiService.parseIntent(userInput);
    }
    
    if (API_CONFIG.anthropic.apiKey) {
      console.log('🤖 使用 Claude 解析意图');
      return claudeService.parseIntent(userInput);
    }

    console.log('📋 使用规则解析意图（未配置 AI API）');
    // 使用 DeepSeek 的降级方案（规则解析逻辑）
    return deepseekService.parseIntent(userInput);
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
