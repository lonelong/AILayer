import { create } from 'zustand';
import type { AppStore, AppState } from '@/types/state';

// 初始状态
const initialState: Omit<AppStore, keyof import('@/types/state').GlobalActions> = {
  currentState: 'welcome',
  voiceInput: '',
  parsedIntent: null,
  matchedProducts: [],
  selectedProduct: null,
  wallet: null,
  paymentPlan: null,
  paymentResult: null,
  isLoading: false,
  error: null,
  conversationHistory: [],
};

// 创建 Store
export const useAppStore = create<AppStore>((set) => ({
  ...initialState,

  // 状态切换
  setState: (state: AppState) => set({ currentState: state }),

  // 语音输入
  setVoiceInput: (input: string) => set({ voiceInput: input }),
  setParsedIntent: (intent) => set({ parsedIntent: intent }),

  // 商品
  setMatchedProducts: (products) => set({ matchedProducts: products }),
  setSelectedProduct: (product) => set({ selectedProduct: product }),

  // 钱包
  setWallet: (wallet) => set({ wallet }),

  // 支付
  setPaymentPlan: (plan) => set({ paymentPlan: plan }),
  setPaymentResult: (result) => set({ paymentResult: result }),

  // UI
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // 对话
  addMessage: (role, content) =>
    set((state) => ({
      conversationHistory: [
        ...state.conversationHistory,
        { role, content, timestamp: Date.now() },
      ],
    })),

  // 重置
  reset: () => set(initialState),
}));
