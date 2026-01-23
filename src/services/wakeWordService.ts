/**
 * 唤醒词监听服务
 * 支持持续后台监听，检测唤醒词后触发语音识别
 */

type WakeWordCallback = (command: string) => void;

interface WakeWordConfig {
  wakeWords: string[];  // 唤醒词列表
  listenDuration: number;  // 唤醒后持续监听时长（毫秒）
  silenceTimeout: number;  // 静默超时（毫秒）
  continuous: boolean;  // 是否持续监听
}

class WakeWordService {
  private recognition: SpeechRecognition | null = null;
  private isActive = false;  // 是否激活唤醒词监听
  private isAwake = false;  // 是否已唤醒（等待命令）
  private config: WakeWordConfig;
  private callback: WakeWordCallback | null = null;
  private awakeTimer: NodeJS.Timeout | null = null;
  private silenceTimer: NodeJS.Timeout | null = null;
  private onStateChange: ((state: 'idle' | 'listening' | 'awake' | 'processing') => void) | null = null;

  constructor() {
    this.config = {
      wakeWords: ['小智', '语音助手', '小助手', '嘿语音'],
      listenDuration: 8000,  // 唤醒后监听 8 秒
      silenceTimeout: 2000,  // 2 秒静默后结束
      continuous: true,
    };

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'zh-CN';
      this.recognition.continuous = true;  // 持续监听
      this.recognition.interimResults = true;  // 实时结果
      this.recognition.maxAlternatives = 1;
    }
  }

  /**
   * 检查是否支持语音识别
   */
  isSupported(): boolean {
    return this.recognition !== null;
  }

  /**
   * 设置唤醒词
   */
  setWakeWords(words: string[]): void {
    this.config.wakeWords = words;
  }

  /**
   * 设置状态变化回调
   */
  setOnStateChange(callback: (state: 'idle' | 'listening' | 'awake' | 'processing') => void): void {
    this.onStateChange = callback;
  }

  /**
   * 开始唤醒词监听
   */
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

    console.log('👂 开始唤醒词监听...');
    console.log('   - 唤醒词:', this.config.wakeWords.join(', '));
    this.updateState('listening');

    return new Promise((resolve, reject) => {
      if (!this.recognition) return reject(new Error('语音识别未初始化'));

      let fullTranscript = '';  // 累积的完整文本
      let lastFinalIndex = 0;  // 上次处理的最终结果索引

      this.recognition.onresult = (event) => {
        // 重置完整文本（每次重新构建）
        fullTranscript = '';
        
        // 收集所有最终结果
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            fullTranscript += result[0].transcript;
          }
        }

        // 收集最新的临时结果
        let interimTranscript = '';
        const currentResult = event.results[event.results.length - 1];
        if (!currentResult.isFinal) {
          interimTranscript = currentResult[0].transcript;
        }

        const currentText = (fullTranscript + interimTranscript).trim();
        
        if (!currentText) return;

        console.log('🎤 监听到:', currentText);

        // 状态 1: 未唤醒，检测唤醒词
        if (!this.isAwake) {
          const foundWakeWord = this.config.wakeWords.find(word => 
            currentText.includes(word)
          );

          if (foundWakeWord) {
            console.log('✨ 检测到唤醒词:', foundWakeWord);
            this.isAwake = true;
            this.updateState('awake');

            // 移除唤醒词，保留后面的命令
            const commandText = currentText
              .replace(foundWakeWord, '')
              .trim();

            // 如果唤醒词后有命令，直接处理
            if (commandText && currentResult.isFinal) {
              console.log('📝 唤醒词后的命令:', commandText);
              this.processCommand(commandText);
              return;
            }

            // 设置唤醒超时
            this.setAwakeTimeout();
            
            // 清除静默计时器
            this.clearSilenceTimer();
          }
        }
        // 状态 2: 已唤醒，处理命令
        else {
          // 只处理最终结果作为命令
          if (currentResult.isFinal && fullTranscript) {
            // 移除可能的唤醒词
            let commandText = fullTranscript;
            for (const word of this.config.wakeWords) {
              commandText = commandText.replace(word, '');
            }
            commandText = commandText.trim();

            if (commandText) {
              console.log('📝 处理命令:', commandText);
              this.processCommand(commandText);
            }
          } else if (!currentResult.isFinal) {
            // 临时结果，重置静默计时器
            this.resetSilenceTimer();
          }
        }
      };

      this.recognition.onerror = (event) => {
        console.error('❌ 语音识别错误:', event.error);
        
        // no-speech 错误是正常的，继续监听
        if (event.error === 'no-speech') {
          console.log('🔄 未检测到语音，继续监听...');
          return;
        }

        // 其他错误，停止监听
        this.stopWakeWordListening();
        reject(new Error(`语音识别错误: ${event.error}`));
      };

      this.recognition.onend = () => {
        console.log('🏁 语音识别结束');
        
        // 如果还在激活状态，自动重启（持续监听）
        if (this.isActive && this.config.continuous) {
          console.log('🔄 自动重启唤醒词监听...');
          setTimeout(() => {
            if (this.isActive && this.recognition) {
              try {
                this.recognition.start();
                this.updateState('listening');
              } catch (error) {
                console.error('❌ 重启失败:', error);
              }
            }
          }, 100);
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

  /**
   * 停止唤醒词监听
   */
  stopWakeWordListening(): void {
    if (!this.isActive) return;

    console.log('⏹️ 停止唤醒词监听');
    this.isActive = false;
    this.isAwake = false;
    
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

  /**
   * 处理识别到的命令
   */
  private processCommand(command: string): void {
    if (!command) return;

    console.log('🎯 执行命令:', command);
    this.updateState('processing');

    // 清除所有计时器
    this.clearAwakeTimeout();
    this.clearSilenceTimer();

    // 执行回调
    if (this.callback) {
      this.callback(command);
    }

    // 重置状态，继续监听唤醒词
    this.isAwake = false;
    
    // 短暂延迟后恢复监听状态
    setTimeout(() => {
      if (this.isActive) {
        this.updateState('listening');
      }
    }, 500);
  }

  /**
   * 设置唤醒超时
   */
  private setAwakeTimeout(): void {
    this.clearAwakeTimeout();
    
    this.awakeTimer = setTimeout(() => {
      console.log('⏰ 唤醒超时，返回监听模式');
      this.isAwake = false;
      this.updateState('listening');
    }, this.config.listenDuration);
  }

  /**
   * 清除唤醒超时
   */
  private clearAwakeTimeout(): void {
    if (this.awakeTimer) {
      clearTimeout(this.awakeTimer);
      this.awakeTimer = null;
    }
  }

  /**
   * 重置静默计时器
   */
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

  /**
   * 清除静默计时器
   */
  private clearSilenceTimer(): void {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  /**
   * 更新状态
   */
  private updateState(state: 'idle' | 'listening' | 'awake' | 'processing'): void {
    if (this.onStateChange) {
      this.onStateChange(state);
    }
  }

  /**
   * 获取当前状态
   */
  getState(): { isActive: boolean; isAwake: boolean } {
    return {
      isActive: this.isActive,
      isAwake: this.isAwake,
    };
  }

  /**
   * 临时禁用唤醒词监听（用于其他语音操作期间）
   */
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

  /**
   * 恢复唤醒词监听
   */
  resume(): void {
    if (this.recognition && this.isActive && !this.isAwake) {
      try {
        this.recognition.start();
        console.log('▶️ 恢复唤醒词监听');
        this.updateState('listening');
      } catch (error) {
        console.error('恢复失败:', error);
      }
    }
  }
}

// 导出单例
export const wakeWordService = new WakeWordService();
