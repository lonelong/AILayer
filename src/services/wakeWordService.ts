/**
 * 唤醒词监听服务 - 优化版
 * 更灵敏的唤醒词检测，支持模糊匹配
 */

type WakeWordCallback = (command: string) => void;

interface WakeWordConfig {
  wakeWords: string[];
  listenDuration: number;
  silenceTimeout: number;
  continuous: boolean;
}

class WakeWordService {
  private recognition: SpeechRecognition | null = null;
  private isActive = false;
  private isAwake = false;
  private config: WakeWordConfig;
  private callback: WakeWordCallback | null = null;
  private awakeTimer: NodeJS.Timeout | null = null;
  private silenceTimer: NodeJS.Timeout | null = null;
  private onStateChange: ((state: 'idle' | 'listening' | 'awake' | 'processing') => void) | null = null;
  private restartAttempts = 0;
  private maxRestartAttempts = 3;
  private isRestarting = false;
  private lastWakeWordTime = 0;  // 🆕 上次唤醒时间

  constructor() {
    this.config = {
      wakeWords: ['小智', '语音助手', '小助手', '嘿语音'],
      listenDuration: 8000,
      silenceTimeout: 2000,
      continuous: true,
    };

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
       // @ts-ignore - 这些属性仍然有效，但 TS 类型定义已废弃
      this.recognition.lang = 'zh-CN';
      // @ts-ignore
      this.recognition.continuous = true;
      // @ts-ignore
      this.recognition.interimResults = true;
      // @ts-ignore
      this.recognition.maxAlternatives = 1;
    }
  }

  isSupported(): boolean {
    return this.recognition !== null;
  }

  setWakeWords(words: string[]): void {
    this.config.wakeWords = words;
  }

  setOnStateChange(callback: (state: 'idle' | 'listening' | 'awake' | 'processing') => void): void {
    this.onStateChange = callback;
  }

  /**
   * 🆕 模糊匹配唤醒词
   * 支持：小智、晓智、小芝、消质等相似发音
   */
  private findWakeWord(text: string): { found: boolean; wakeWord: string; command: string } {
    const cleanText = text.toLowerCase().trim();
    
    // 🆕 扩展的唤醒词映射（包含常见误识别）
    const wakeWordVariants: Record<string, string[]> = {
      '小智': ['小智', '晓智', '小芝', '消质', '小知', '小制', '小只', '销售', '小志'],
      '语音助手': ['语音助手', '语言助手', '遇见助手'],
      '小助手': ['小助手', '晓助手'],
      '嘿语音': ['嘿语音', '黑语音', 'hey语音']
    };

    // 检查每个主唤醒词及其变体
    for (const [mainWord, variants] of Object.entries(wakeWordVariants)) {
      for (const variant of variants) {
        if (cleanText.includes(variant)) {
          // 找到唤醒词，提取命令部分
          const command = cleanText
            .replace(variant, '')
            .replace(/^[，。、\s]+/, '')  // 移除开头的标点和空格
            .trim();
          
          console.log(`✨ 匹配唤醒词变体: "${variant}" → 主词: "${mainWord}"`);
          return { found: true, wakeWord: variant, command };
        }
      }
    }

    return { found: false, wakeWord: '', command: '' };
  }

  async startWakeWordListening(callback: WakeWordCallback): Promise<void> {
    if (!this.recognition) {
      throw new Error('浏览器不支持语音识别');
    }

    if (this.isActive) {
      console.log('⚠️ 唤醒词监听已在运行中');
      return;
    }

    this.callback = callback;
    this.isActive = true;
    this.isAwake = false;
    this.restartAttempts = 0;
    this.lastWakeWordTime = 0;

    console.log('👂 开始唤醒词监听...');
    console.log('   - 唤醒词:', this.config.wakeWords.join(', '));
    console.log('   - 支持模糊匹配（如：小智/晓智/小芝）');
    this.updateState('listening');

    return new Promise((resolve, reject) => {
      if (!this.recognition) return reject(new Error('语音识别未初始化'));

      this.recognition.onresult = (event) => {
        // 🆕 只关注最新的结果
        const latestResult = event.results[event.results.length - 1];
        const transcript = latestResult[0].transcript;
        const isFinal = latestResult.isFinal;

        if (!transcript.trim()) return;

        // 🆕 使用临时结果也检测唤醒词，提高响应速度
        console.log(`🎤 ${isFinal ? '最终' : '临时'}:`, transcript);

        // 状态 1: 未唤醒，检测唤醒词
        if (!this.isAwake) {
          const match = this.findWakeWord(transcript);
          
          if (match.found) {
            // 🆕 防抖：2秒内不重复唤醒
            const now = Date.now();
            if (now - this.lastWakeWordTime < 2000) {
              console.log('⏱️ 唤醒过于频繁，忽略');
              return;
            }
            this.lastWakeWordTime = now;

            console.log('✨ 检测到唤醒词:', match.wakeWord);
            this.isAwake = true;
            this.updateState('awake');

            // 🆕 如果有命令且是最终结果，立即处理
            if (match.command && isFinal) {
              console.log('📝 唤醒词后的命令:', match.command);
              this.processCommand(match.command);
              return;
            }

            // 设置唤醒超时
            this.setAwakeTimeout();
            this.clearSilenceTimer();
          }
        }
        // 状态 2: 已唤醒，处理命令
        else {
          if (isFinal && transcript.trim()) {
            // 移除可能残留的唤醒词
            const match = this.findWakeWord(transcript);
            const commandText = match.command || transcript.trim();

            if (commandText) {
              console.log('📝 处理命令:', commandText);
              this.processCommand(commandText);
            }
          } else if (!isFinal) {
            // 临时结果，重置静默计时器
            this.resetSilenceTimer();
          }
        }
      };

      this.recognition.onerror = (event) => {
        console.error('❌ 语音识别错误:', event.error);
        
        if (event.error === 'no-speech') {
          console.log('🔄 未检测到语音，继续监听...');
          return;
        }

        this.restartAttempts++;
        if (this.restartAttempts >= this.maxRestartAttempts) {
          console.error('❌ 重启次数过多，停止监听');
          this.stopWakeWordListening();
          reject(new Error(`语音识别错误: ${event.error}`));
        }
      };

      this.recognition.onend = () => {
        console.log('🏁 语音识别结束');
        
        if (this.isRestarting) {
          console.log('⏳ 正在重启中，跳过...');
          return;
        }
        
        if (this.isActive && this.config.continuous) {
          this.isRestarting = true;
          console.log('🔄 自动重启唤醒词监听...');
          
          setTimeout(() => {
            if (this.isActive && this.recognition) {
              try {
                this.recognition.start();
                this.updateState('listening');
                this.restartAttempts = 0;
                this.isRestarting = false;
                console.log('✅ 重启成功');
              } catch (error) {
                console.error('❌ 重启失败:', error);
                this.isRestarting = false;
                
                this.restartAttempts++;
                if (this.restartAttempts < this.maxRestartAttempts) {
                  console.log(`⏳ 等待 1 秒后重试... (${this.restartAttempts}/${this.maxRestartAttempts})`);
                  setTimeout(() => {
                    if (this.isActive && this.recognition) {
                      try {
                        this.recognition.start();
                        this.updateState('listening');
                        this.isRestarting = false;
                      } catch (err) {
                        console.error('❌ 再次重启失败:', err);
                        this.isRestarting = false;
                      }
                    }
                  }, 1000);
                } else {
                  console.error('❌ 重启次数过多，停止监听');
                  this.stopWakeWordListening();
                }
              }
            } else {
              this.isRestarting = false;
            }
          }, 300);
        } else {
          this.isActive = false;
          this.updateState('idle');
        }
      };

      try {
        this.recognition.start();
        resolve();
      } catch (error) {
        console.error('❌ 启动唤醒词监听失败:', error);
        this.isActive = false;
        this.updateState('idle');
        reject(error);
      }
    });
  }

  stopWakeWordListening(): void {
    if (!this.isActive) return;

    console.log('⏹️ 停止唤醒词监听');
    this.isActive = false;
    this.isAwake = false;
    this.isRestarting = false;
    this.restartAttempts = 0;
    
    this.clearAwakeTimeout();
    this.clearSilenceTimer();

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        console.error('停止识别失败:', error);
      }
    }

    this.updateState('idle');
  }

  private processCommand(command: string): void {
    if (!command) {
      console.warn('⚠️ processCommand: 命令为空，跳过');
      return;
    }

    console.log('🎯 wakeWordService.processCommand 被调用');
    console.log('   - 命令:', command);
    console.log('   - callback 存在:', !!this.callback);
    console.log('   - callback 类型:', typeof this.callback);
    
    this.updateState('processing');
    this.clearAwakeTimeout();
    this.clearSilenceTimer();

    if (this.callback) {
      console.log('   → 调用 callback');
      try {
        this.callback(command);
        console.log('   ✅ callback 调用成功');
      } catch (error) {
        console.error('   ❌ callback 调用失败:', error);
      }
    } else {
      console.error('   ❌ callback 不存在！');
    }

    this.isAwake = false;
    
    setTimeout(() => {
      if (this.isActive) {
        this.updateState('listening');
      }
    }, 500);
  }

  private setAwakeTimeout(): void {
    this.clearAwakeTimeout();
    
    this.awakeTimer = setTimeout(() => {
      console.log('⏰ 唤醒超时，返回监听模式');
      this.isAwake = false;
      this.updateState('listening');
    }, this.config.listenDuration);
  }

  private clearAwakeTimeout(): void {
    if (this.awakeTimer) {
      clearTimeout(this.awakeTimer);
      this.awakeTimer = null;
    }
  }

  private resetSilenceTimer(): void {
    this.clearSilenceTimer();
    
    if (this.isAwake) {
      this.silenceTimer = setTimeout(() => {
        console.log('🤫 检测到静默，返回监听模式');
        this.isAwake = false;
        this.updateState('listening');
      }, this.config.silenceTimeout);
    }
  }

  private clearSilenceTimer(): void {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  private updateState(state: 'idle' | 'listening' | 'awake' | 'processing'): void {
    if (this.onStateChange) {
      this.onStateChange(state);
    }
  }

  getState(): { isActive: boolean; isAwake: boolean } {
    return {
      isActive: this.isActive,
      isAwake: this.isAwake,
    };
  }

  pause(): void {
    if (this.recognition && this.isActive) {
      try {
        this.recognition.stop();
        console.log('⏸️ 暂停唤醒词监听');
      } catch (error) {
        console.error('暂停失败:', error);
      }
    }
  }

  resume(): void {
  if (!this.recognition || !this.isActive || this.isAwake || this.isRestarting) {
    return;
  }
  
  try {
    this.recognition.start();
    console.log('▶️ 恢复唤醒词监听');
    this.updateState('listening');
  } catch (error: any) {
    // 如果已经在运行，忽略错误
    if (error.message && error.message.includes('already started')) {
      console.log('✅ recognition 已在运行');
      this.updateState('listening');
    } else {
      console.error('恢复失败:', error);
    }
  }
}
}

export const wakeWordService = new WakeWordService();
