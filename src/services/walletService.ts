import { ethers } from 'ethers';
import type { WalletInfo } from '@/types/payment';
import { getChainConfigByName } from '@/data/chainConfig';

// 钱包服务
class WalletService {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.Signer | null = null;

  // 检查是否安装了 MetaMask
  isMetaMaskInstalled(): boolean {
    return typeof window.ethereum !== 'undefined';
  }

  // ✅ 关键：重建 provider / signer（用于切链后刷新）
  private async refreshProvider(): Promise<void> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('请先安装 MetaMask 钱包');
    }
    this.provider = new ethers.BrowserProvider(window.ethereum);
    this.signer = await this.provider.getSigner();
  }

  // ✅ 关键：遇到 network changed 或 RPC 错误时，自动 refresh 并重试一次
  private async withNetworkRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    let lastError: any;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (e: any) {
        lastError = e;
        const msg = String(e?.message || '');
        const isNetworkError = e?.code === 'NETWORK_ERROR' || 
                               e?.code === -32002 || 
                               e?.code === -32603 ||
                               msg.includes('network changed') ||
                               msg.includes('RPC endpoint') ||
                               msg.includes('underlying network changed');
        
        if (isNetworkError && i < maxRetries - 1) {
          console.warn(`⚠️ 检测到网络错误，第 ${i + 1} 次重试...`);
          await new Promise(resolve => setTimeout(resolve, 500 * (i + 1))); // 递增延迟
          
          // 重新创建 provider
          if (this.isMetaMaskInstalled()) {
            try {
              await this.refreshProvider();
            } catch (refreshError) {
              console.warn('刷新 Provider 失败，继续重试...');
            }
          }
          continue;
        }
        
        throw e;
      }
    }
    
    throw lastError;
  }

  // 连接钱包
async connect(): Promise<WalletInfo> {
  console.log('🔗 开始连接钱包...');

  if (!this.isMetaMaskInstalled()) {
    throw new Error('请先安装 MetaMask 钱包');
  }

  try {
    // 初始化 provider
    this.provider = new ethers.BrowserProvider(window.ethereum);

    // 请求账户访权
    console.log('   - 请求账户授权...');
    await window.ethereum.request({ method: 'eth_requestAccounts' });

    this.signer = await this.provider.getSigner();

    // ✅ 改进：分步骤获取信息，余额获取失败不阻断整个流程
    console.log('   - 获取钱包信息...');
    
    const address = await this.signer.getAddress();
    const network = await this.provider.getNetwork();
    const chainId = Number(network.chainId);
    
    console.log('   - 地址:', address);
    console.log('   - 链 ID:', chainId);

    // ✅ 关键修复：获取余额时添加容错处理
    let balance = '0';
    try {
      console.log('   - 获取余额...');
      
      // 添加超时控制，防止 RPC 请求卡死
      const balancePromise = this.provider.getBalance(address);
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('获取余额超时（5秒）')), 5000)
      );
      
      const balanceResult = await Promise.race([balancePromise, timeoutPromise]);
      balance = ethers.formatEther(balanceResult);
      console.log('   - 余额:', balance, 'ETH');
      
    } catch (balanceError: any) {
      // ✅ 余额获取失败不抛出错误，使用默认值
      console.warn('⚠️ 获取余额失败，使用默认值 0');
      console.warn('   - 错误类型:', balanceError.code);
      console.warn('   - 错误信息:', balanceError.message);
      
      // 特别处理 HashKey Chain 的 RPC 错误
      if (chainId === 77 || chainId === 177) {
        console.warn('   - 检测到 HashKey Chain，RPC 节点可能不稳定');
        console.warn('   - 建议：切换到 Sepolia 或 Polygon 网络');
      }
      
      // 不抛出错误，继续使用 balance = '0'
    }

    const walletInfo = {
      address,
      chainId,
      balance,
    };

    console.log('✅ 钱包连接成功');
    return walletInfo;

  } catch (error: any) {
    console.error('❌ 连接钱包失败:', error);
    
    // 友好的错误提示
    const msg = String(error?.message || '');
    
    // ✅ 改进：针对 HashKey RPC 错误的特殊提示
    if (msg.includes('RPC endpoint') || error.code === -32002) {
      throw new Error('当前网络 RPC 节点不稳定，建议切换到 Sepolia 或 Polygon 网络后重试');
    } else if (error.code === 4001) {
      throw new Error('您取消了连接请求');
    } else if (msg.includes('获取余额超时')) {
      // 这个错误不应该到这里，因为已经被 catch 了
      throw new Error('网络响应超时，请检查网络连接');
    }
    
    throw new Error('连接钱包失败，请重试');
  }
}

  // 断开钱包
  disconnect(): void {
    this.provider = null;
    this.signer = null;
  }

  // 获取当前钱包信息
  async getWalletInfo(): Promise<WalletInfo | null> {
    if (!this.signer || !this.provider) return null;

    try {
      return await this.withNetworkRetry(async () => {
        const address = await this.signer!.getAddress();
        const network = await this.provider!.getNetwork();
        const balance = await this.provider!.getBalance(address);

        return {
          address,
          chainId: Number(network.chainId),
          balance: ethers.formatEther(balance),
        };
      });
    } catch (error) {
      console.error('获取钱包信息失败:', error);
      return null;
    }
  }

  // 切换网络
  async switchNetwork(chainName: string): Promise<void> {
    console.log('🌐 开始切换网络:', chainName);

    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask 未安装');
    }

    const chainConfig = getChainConfigByName(chainName);
    if (!chainConfig) {
      throw new Error(`不支持的网络: ${chainName}`);
    }

    console.log('   - 目标链 ID:', chainConfig.chainId);
    console.log('   - 目标链名称:', chainConfig.chainName);

    const chainIdHex = `0x${chainConfig.chainId.toString(16)}`;

    try {
      // 尝试切换到目标网络
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }],
      });

      console.log('✅ 网络切换成功');

      // ✅ 关键：切链成功后立刻刷新 provider/signer
      await this.refreshProvider();
    } catch (switchError: any) {
      // 如果网络不存在，添加网络
      if (switchError.code === 4902) {
        console.log('   - 网络不存在，尝试添加...');
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: chainIdHex,
                chainName: chainConfig.chainName,
                nativeCurrency: chainConfig.nativeCurrency,
                rpcUrls: chainConfig.rpcUrls,
                blockExplorerUrls: chainConfig.blockExplorerUrls,
              },
            ],
          });

          console.log('✅ 网络添加成功');

          // ✅ 添加完也刷新一次
          await this.refreshProvider();
        } catch (addError) {
          console.error('添加网络失败:', addError);
          throw new Error('添加网络失败');
        }
      } else {
        console.error('切换网络失败:', switchError);
        throw new Error('切换网络失败');
      }
    }
  }

  // 检查余额是否足够
  async checkBalance(requiredAmount: string): Promise<boolean> {
    if (!this.signer || !this.provider) return false;

    try {
      return await this.withNetworkRetry(async () => {
        const address = await this.signer!.getAddress();
        const balance = await this.provider!.getBalance(address);
        const balanceInEth = ethers.formatEther(balance);

        return parseFloat(balanceInEth) >= parseFloat(requiredAmount);
      });
    } catch (error) {
      console.error('检查余额失败:', error);
      return false;
    }
  }

  // 获取当前 Provider
  getProvider(): ethers.BrowserProvider | null {
    return this.provider;
  }

  // 获取当前 Signer
  getSigner(): ethers.Signer | null {
    return this.signer;
  }
}

// 导出单例
export const walletService = new WalletService();
