// 语音识别服务
class SpeechService {
  private recognition: SpeechRecognition | null = null;
  private isListening = false;

  constructor() {
    // 检查浏览器是否支持语音识别
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'zh-CN';
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
    }
  }

  // 检查是否支持语音识别
  isSupported(): boolean {
    return this.recognition !== null;
  }

  // 开始语音识别
  async startListening(): Promise<string> {
    if (!this.recognition) {
      throw new Error('浏览器不支持语音识别');
    }

    if (this.isListening) {
      throw new Error('已在监听中');
    }

    return new Promise((resolve, reject) => {
      if (!this.recognition) return reject(new Error('语音识别未初始化'));

      this.isListening = true;

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        this.isListening = false;
        resolve(transcript);
      };

      this.recognition.onerror = (event) => {
        this.isListening = false;
        reject(new Error(`语音识别错误: ${event.error}`));
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };

      try {
        this.recognition.start();
      } catch (error) {
        this.isListening = false;
        reject(error);
      }
    });
  }

  // 停止语音识别
  stopListening(): void {
    if (this.recognition && this.isListening) {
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
