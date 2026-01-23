// 语音识别服务
class SpeechService {
  private recognition: SpeechRecognition | null = null;
  private isListening = false;
  private finalTranscript = '';  // 🆕 最终识别结果
  private interimTranscript = '';  // 🆕 临时识别结果
  private silenceTimer: NodeJS.Timeout | null = null;  // 🆕 静默计时器
  private onInterimResult?: (text: string) => void;  // 🆕 临时结果回调
  private lastResultIndex = 0;  // 🆕 记录已处理的结果索引

  constructor() {
    // 检查浏览器是否支持语音识别
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'zh-CN';
      this.recognition.continuous = true;  // 🆕 改为连续识别
      this.recognition.interimResults = true;  // 🆕 启用实时结果
      this.recognition.maxAlternatives = 1;
    }
  }

  // 检查是否支持语音识别
  isSupported(): boolean {
    return this.recognition !== null;
  }

  // 🆕 开始语音识别（支持实时结果）
  async startListening(onInterim?: (text: string) => void): Promise<string> {
    if (!this.recognition) {
      throw new Error('浏览器不支持语音识别');
    }

    if (this.isListening) {
      throw new Error('已在监听中');
    }

    // 重置状态
    this.finalTranscript = '';
    this.interimTranscript = '';
    this.onInterimResult = onInterim;
    this.lastResultIndex = 0;  // 🆕 重置索引

    return new Promise((resolve, reject) => {
      if (!this.recognition) return reject(new Error('语音识别未初始化'));

      this.isListening = true;

      // 🆕 处理识别结果（实时 + 最终）
      this.recognition.onresult = (event) => {
        console.log('🎤 语音识别结果:', event.results.length, '个结果');
        
        // 🆕 重置最终结果（重新构建）
        this.finalTranscript = '';
        this.interimTranscript = '';
        
        // 🆕 遍历所有结果（每次从头开始）
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          
          if (result.isFinal) {
            // 最终结果，添加到 finalTranscript
            this.finalTranscript += transcript;
            console.log('✅ 最终结果 [', i, ']:', transcript);
          } else {
            // 临时结果
            this.interimTranscript += transcript;
            console.log('⏳ 临时结果 [', i, ']:', transcript);
          }
        }
        
        console.log('📝 完整文本:', this.finalTranscript + this.interimTranscript);
        
        // 🆕 回调实时结果（显示给用户）
        const currentText = this.finalTranscript + this.interimTranscript;
        if (this.onInterimResult && currentText) {
          this.onInterimResult(currentText);
        }
        
        // 🆕 检测静默：如果有最终结果，开始静默计时
        if (this.finalTranscript) {
          // 清除之前的计时器
          if (this.silenceTimer) {
            clearTimeout(this.silenceTimer);
          }
          
          // 🆕 静默 2 秒后结束识别（最佳平衡）
          this.silenceTimer = setTimeout(() => {
            console.log('⏸️ 检测到 2 秒静默，结束识别');
            if (this.recognition) {
              this.recognition.stop();
            }
          }, 2000);  // 2 秒
        }
      };

      this.recognition.onerror = (event) => {
        console.error('❌ 语音识别错误:', event.error);
        this.isListening = false;
        if (this.silenceTimer) {
          clearTimeout(this.silenceTimer);
        }
        reject(new Error(`语音识别错误: ${event.error}`));
      };

      this.recognition.onend = () => {
        console.log('🏁 语音识别结束');
        this.isListening = false;
        if (this.silenceTimer) {
          clearTimeout(this.silenceTimer);
        }
        
        // 返回最终结果
        if (this.finalTranscript) {
          resolve(this.finalTranscript.trim());
        } else {
          reject(new Error('未识别到任何内容'));
        }
      };

      try {
        console.log('🎤 开始语音识别...');
        this.recognition.start();
      } catch (error) {
        console.error('❌ 启动识别失败:', error);
        this.isListening = false;
        reject(error);
      }
    });
  }

  // 停止语音识别
  stopListening(): void {
    if (this.recognition && this.isListening) {
      console.log('⏹️ 手动停止识别');
      if (this.silenceTimer) {
        clearTimeout(this.silenceTimer);
      }
      this.recognition.stop();
      this.isListening = false;
    }
  }

  // 获取当前监听状态
  getIsListening(): boolean {
    return this.isListening;
  }
}

// 导出单例
export const speechService = new SpeechService();
