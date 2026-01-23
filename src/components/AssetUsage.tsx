import { useState } from 'react';
import type { PaymentResult } from '@/types/payment';
import type { NFT } from '@/types/nft';
import {
  CheckCircle2,
  ExternalLink,
  Calendar,
  Share2,
  Download,
  QrCode,
  Wallet,
  Gift,
  Home,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { transactionService } from '@/services/transactionService';

interface AssetUsageProps {
  result: PaymentResult;
  onBackHome: () => void;
}

export const AssetUsage = ({ result, onBackHome }: AssetUsageProps) => {
  const [copied, setCopied] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const nft = result.nft;

  if (!nft) {
    return null;
  }

  // 根据商品类别生成使用建议
  const getUsageGuide = () => {
    switch (nft.category) {
      case 'nft':
        if (nft.collection.includes('Ticket') || nft.collection.includes('演唱会')) {
          return {
            type: 'ticket',
            icon: <QrCode className="w-8 h-8 text-purple-500" />,
            title: '演唱会电子门票',
            description: '您的门票已生成，请在演唱会当天出示二维码入场',
            actions: [
              { label: '查看电子票', icon: <QrCode />, primary: true },
              { label: '加入日历', icon: <Calendar /> },
              { label: '转赠好友', icon: <Gift /> },
            ],
            details: [
              { label: '演出时间', value: '2024-12-31 19:30' },
              { label: '演出地点', value: '上海体育场' },
              { label: '座位信息', value: 'VIP A区 5排 8座' },
            ],
          };
        }
        return {
          type: 'nft',
          icon: <Wallet className="w-8 h-8 text-purple-500" />,
          title: 'NFT 收藏品',
          description: '您的 NFT 已进入钱包，可以在 OpenSea 或其他市场查看和交易',
          actions: [
            { label: '在 OpenSea 查看', icon: <ExternalLink />, primary: true },
            { label: '分享链接', icon: <Share2 /> },
            { label: '下载图片', icon: <Download /> },
          ],
          details: [
            { label: '合约地址', value: nft.contractAddress },
            { label: 'Token ID', value: nft.tokenId },
            { label: '稀有度', value: nft.rarity || 'Common' },
          ],
        };

      case 'art':
        return {
          type: 'art',
          icon: <Wallet className="w-8 h-8 text-purple-500" />,
          title: '数字艺术品',
          description: '您的数字艺术品已保存到钱包，可以展示、交易或用作头像',
          actions: [
            { label: '查看详情', icon: <ExternalLink />, primary: true },
            { label: '设为头像', icon: <Share2 /> },
            { label: '下载高清', icon: <Download /> },
          ],
          details: [
            { label: '创作者', value: nft.metadata?.creator || '未知' },
            { label: '发行量', value: '限量版' },
            { label: '版税', value: `${nft.metadata?.royalty || 0}%` },
          ],
        };

      case 'gaming':
        return {
          type: 'gaming',
          icon: <Wallet className="w-8 h-8 text-purple-500" />,
          title: '游戏道具',
          description: '您的游戏道具已到账，可以在游戏中装备或交易',
          actions: [
            { label: '前往游戏', icon: <ExternalLink />, primary: true },
            { label: '查看属性', icon: <Share2 /> },
            { label: '市场出售', icon: <Gift /> },
          ],
          details: [
            { label: '道具等级', value: nft.rarity || 'Epic' },
            { label: '可用游戏', value: nft.collection },
            { label: '交易状态', value: '可交易' },
          ],
        };

      case 'music':
        return {
          type: 'music',
          icon: <Wallet className="w-8 h-8 text-purple-500" />,
          title: '音乐 NFT',
          description: '您的音乐 NFT 已购买成功，享受独家听歌权益',
          actions: [
            { label: '在线播放', icon: <ExternalLink />, primary: true },
            { label: '下载音频', icon: <Download /> },
            { label: '查看证书', icon: <Share2 /> },
          ],
          details: [
            { label: '艺术家', value: nft.metadata?.creator || '周杰伦' },
            { label: '发行年份', value: '2004' },
            { label: '版本', value: '数字收藏版' },
          ],
        };

      default:
        return {
          type: 'default',
          icon: <Wallet className="w-8 h-8 text-purple-500" />,
          title: '资产已到账',
          description: '您购买的资产已成功到账，可以在钱包中查看',
          actions: [
            { label: '查看资产', icon: <Wallet />, primary: true },
            { label: '分享', icon: <Share2 /> },
          ],
          details: [
            { label: '资产类型', value: nft.category },
            { label: '所在链', value: nft.chain },
          ],
        };
    }
  };

  const guide = getUsageGuide();

  // 复制地址
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 获取区块浏览器链接
  const explorerUrl = result.txHash 
    ? transactionService.getExplorerUrl(result.txHash, nft.chain)
    : '#';

  // 处理操作按钮点击
  const handleActionClick = (actionLabel: string) => {
    console.log('🎯 点击操作:', actionLabel);
    
    switch (actionLabel) {
      // 演唱会门票
      case '查看电子票':
        setShowTicket(true);
        break;
      case '加入日历':
        handleAddToCalendar();
        break;
      case '转赠好友':
        handleTransfer();
        break;
      
      // NFT 收藏品
      case '在 OpenSea 查看':
        handleOpenSea();
        break;
      case '分享链接':
        handleShare();
        break;
      case '下载图片':
        handleDownload();
        break;
      
      // 数字艺术品
      case '查看详情':
        handleViewDetails();
        break;
      case '设为头像':
        handleSetAvatar();
        break;
      case '下载高清':
        handleDownload();
        break;
      
      // 游戏道具
      case '前往游戏':
        handleGoToGame();
        break;
      case '查看属性':
        handleViewAttributes();
        break;
      case '市场出售':
        handleSellOnMarket();
        break;
      
      // 音乐 NFT
      case '在线播放':
        handlePlayMusic();
        break;
      case '下载音频':
        handleDownloadAudio();
        break;
      case '查看证书':
        handleViewCertificate();
        break;
      
      // 默认
      case '查看资产':
        handleViewAsset();
        break;
      case '分享':
        handleShare();
        break;
      
      default:
        console.log('未知操作:', actionLabel);
    }
  };

  // 查看电子票（弹窗显示二维码）
  const handleViewTicket = () => {
    setShowTicket(true);
  };

  // 加入日历
  const handleAddToCalendar = () => {
    const event = {
      title: nft.name,
      start: '2024-12-31T19:30:00',
      end: '2024-12-31T22:30:00',
      location: '上海体育场',
      description: `${nft.collection} - ${nft.description}`,
    };
    
    // 生成 Google Calendar 链接
    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.start.replace(/[-:]/g, '')}/${event.end.replace(/[-:]/g, '')}&location=${encodeURIComponent(event.location)}&details=${encodeURIComponent(event.description)}`;
    
    window.open(calendarUrl, '_blank');
  };

  // 转赠好友
  const handleTransfer = () => {
    alert('转赠功能开发中\n\n您可以通过 MetaMask 直接转账给好友的钱包地址');
  };

  // 在 OpenSea 查看
  const handleOpenSea = () => {
    const openseaUrl = `https://opensea.io/assets/${nft.chain}/${nft.contractAddress}/${nft.tokenId}`;
    window.open(openseaUrl, '_blank');
  };

  // 分享链接
  const handleShare = () => {
    const shareText = `我刚刚购买了 ${nft.name}！\n\n来自: ${nft.collection}\n价格: ${nft.price.amount} ${nft.price.currency}\n\n查看交易: ${explorerUrl}`;
    
    if (navigator.share) {
      navigator.share({
        title: nft.name,
        text: shareText,
        url: explorerUrl,
      }).catch((error) => console.log('分享失败', error));
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // 下载图片
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = nft.image;
    link.download = `${nft.name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 查看详情
  const handleViewDetails = () => {
    window.open(explorerUrl, '_blank');
  };

  // 设为头像
  const handleSetAvatar = () => {
    alert('设为头像功能开发中\n\n您可以下载图片后手动设置为社交媒体头像');
  };

  // 前往游戏
  const handleGoToGame = () => {
    alert('游戏链接功能开发中\n\n该道具可在游戏中使用，具体使用方式请查看游戏官网');
  };

  // 查看属性
  const handleViewAttributes = () => {
    const attributes = [
      { trait: '等级', value: nft.rarity || 'Epic' },
      { trait: '攻击力', value: '+50' },
      { trait: '防御力', value: '+30' },
      { trait: '耐久度', value: '100/100' },
    ];
    
    const attrText = attributes.map(a => `${a.trait}: ${a.value}`).join('\n');
    alert(`${nft.name} 属性:\n\n${attrText}`);
  };

  // 市场出售
  const handleSellOnMarket = () => {
    alert('市场出售功能开发中\n\n您可以在 OpenSea 等 NFT 市场出售此道具');
  };

  // 在线播放
  const handlePlayMusic = () => {
    alert('在线播放功能开发中\n\n音乐文件将在 IPFS 上托管，敬请期待');
  };

  // 下载音频
  const handleDownloadAudio = () => {
    alert('下载音频功能开发中\n\n您的音乐 NFT 包含独家音频下载权益');
  };

  // 查看证书
  const handleViewCertificate = () => {
    alert('数字证书功能开发中\n\n您的购买证书已永久记录在区块链上');
  };

  // 查看资产
  const handleViewAsset = () => {
    window.open(explorerUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* 成功提示 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            购买成功！
          </h1>
          <p className="text-gray-600">
            交易已确认，您的资产已到账
          </p>
        </div>

        {/* 主卡片 */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-6">
          {/* 商品展示 */}
          <div className="relative h-64 bg-gradient-to-br from-purple-500 to-pink-500">
            <img
              src={nft.image}
              alt={nft.name}
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
              <h2 className="text-2xl font-bold text-white mb-1">
                {nft.name}
              </h2>
              <p className="text-purple-100">
                {nft.collection}
              </p>
            </div>
          </div>

          {/* 使用指南 */}
          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-purple-100 rounded-xl">
                {guide.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {guide.title}
                </h3>
                <p className="text-gray-600">
                  {guide.description}
                </p>
              </div>
            </div>

            {/* 快捷操作 */}
            <div className="grid grid-cols-1 gap-3 mb-6">
              {guide.actions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => handleActionClick(action.label)}
                  className={`flex items-center justify-between p-4 rounded-xl font-semibold transition-all ${
                    action.primary
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {action.icon}
                    <span>{action.label}</span>
                  </div>
                  <ChevronRight className="w-5 h-5" />
                </button>
              ))}
            </div>

            {/* 资产详情 */}
            <div className="border-t pt-6">
              <h4 className="font-semibold text-gray-800 mb-4">资产详情</h4>
              <div className="space-y-3">
                {guide.details.map((detail, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-sm text-gray-600">{detail.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        {detail.value.length > 20
                          ? `${detail.value.slice(0, 10)}...${detail.value.slice(-8)}`
                          : detail.value}
                      </span>
                      {detail.value.startsWith('0x') && (
                        <button
                          onClick={() => handleCopy(detail.value)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="复制"
                        >
                          <Copy className="w-4 h-4 text-gray-400" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {/* 交易哈希 */}
                {result.txHash && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-600">交易哈希</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-gray-800">
                        {result.txHash.slice(0, 10)}...{result.txHash.slice(-8)}
                      </code>
                      <a
                        href={explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="在区块浏览器查看"
                      >
                        <ExternalLink className="w-4 h-4 text-blue-500" />
                      </a>
                    </div>
                  </div>
                )}

                {/* 区块号 */}
                {result.blockNumber && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-600">区块高度</span>
                    <span className="text-sm font-semibold text-gray-800">
                      #{result.blockNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 提示卡片 */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Wallet className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-blue-900 mb-1">
                资产安全提示
              </h4>
              <p className="text-sm text-blue-800">
                您的资产已保存在区块链上，由您的钱包私钥控制。请妥善保管私钥，切勿泄露给他人。
              </p>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex gap-4">
          <button
            onClick={onBackHome}
            className="flex-1 px-6 py-4 bg-white text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors shadow-lg flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            返回首页
          </button>
          <button
            onClick={() => window.open(explorerUrl, '_blank')}
            className="flex-1 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-5 h-5" />
            查看交易
          </button>
        </div>

        {/* 复制提示 */}
        {copied && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg">
            已复制到剪贴板
          </div>
        )}

        {/* 电子票弹窗 */}
        {showTicket && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
              {/* 头部 */}
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold">电子门票</h3>
                  <button
                    onClick={() => setShowTicket(false)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-purple-100">{nft.name}</p>
              </div>

              {/* 二维码区域 */}
              <div className="p-8">
                <div className="bg-white border-4 border-purple-500 rounded-2xl p-6 mb-6">
                  {/* 模拟二维码 */}
                  <div className="aspect-square bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center">
                    <QrCode className="w-32 h-32 text-purple-500" />
                  </div>
                  <p className="text-center text-sm text-gray-500 mt-4">
                    请在演唱会当天出示此二维码
                  </p>
                </div>

                {/* 门票信息 */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">演出时间</span>
                    <span className="font-semibold">2024-12-31 19:30</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">演出地点</span>
                    <span className="font-semibold">上海体育场</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">座位信息</span>
                    <span className="font-semibold">VIP A区 5排 8座</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">票号</span>
                    <span className="font-mono text-sm">#{nft.tokenId}</span>
                  </div>
                </div>

                {/* 提示 */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm text-amber-800">
                    📱 请保持手机电量充足，并提前下载保存截图
                  </p>
                </div>
              </div>

              {/* 底部按钮 */}
              <div className="p-6 pt-0">
                <button
                  onClick={() => setShowTicket(false)}
                  className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
