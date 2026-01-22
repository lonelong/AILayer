import { ethers } from 'ethers';
import type { WalletInfo, ChainConfig } from '@/types/payment';
import { getChainConfig, getChainConfigByName } from '@/data/chainConfig';

// 钱包服务
class WalletService {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.Signer | null = null;

  // 检查是否安装了 MetaMask
  isMetaMaskInstalled(): boolean {
    return typeof window.ethereum !== 'undefined';
  }

  // 连接钱包
  async connect(): Promise<WalletInfo> {
    console.log('🔗 开始连接钱包...');
    
    if (!this.isMetaMaskInstalled()) {
      throw new Error('请先安装 MetaMask 钱包');
    }

    try {
      this.provider = new ethers.BrowserProvider(window.ethereum);
      
      // 请求账户访问
      console.log('   - 请求账户授权...');
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      this.signer = await this.provider.getSigner();
      const address = await this.signer.getAddress();
      const network = await this.provider.getNetwork();
      const balance = await this.provider.getBalance(address);

      const walletInfo = {
        address,
        chainId: Number(network.chainId),
        balance: ethers.formatEther(balance),
      };
      
      console.log('✅ 钱包连接成功');
      console.log('   - 地址:', address);
      console.log('   - 链 ID:', walletInfo.chainId);
      console.log('   - 余额:', walletInfo.balance, 'ETH');
      
      return walletInfo;
    } catch (error) {
      console.error('连接钱包失败:', error);
      throw new Error('连接钱包失败');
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
      const address = await this.signer.getAddress();
      const network = await this.provider.getNetwork();
      const balance = await this.provider.getBalance(address);

      return {
        address,
        chainId: Number(network.chainId),
        balance: ethers.formatEther(balance),
      };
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

    try {
      // 尝试切换到目标网络
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainConfig.chainId.toString(16)}` }],
      });
      
      console.log('✅ 网络切换成功');
    } catch (switchError: any) {
      // 如果网络不存在，添加网络
      if (switchError.code === 4902) {
        console.log('   - 网络不存在，尝试添加...');
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${chainConfig.chainId.toString(16)}`,
                chainName: chainConfig.chainName,
                nativeCurrency: chainConfig.nativeCurrency,
                rpcUrls: chainConfig.rpcUrls,
                blockExplorerUrls: chainConfig.blockExplorerUrls,
              },
            ],
          });
          console.log('✅ 网络添加成功');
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
      const address = await this.signer.getAddress();
      const balance = await this.provider.getBalance(address);
      const balanceInEth = ethers.formatEther(balance);
      
      return parseFloat(balanceInEth) >= parseFloat(requiredAmount);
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
