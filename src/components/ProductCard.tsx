import type { NFT } from '@/types/nft';
import { ExternalLink, Shield, CheckCircle2 } from 'lucide-react';

interface ProductCardProps {
  nft: NFT;
  onSelect: () => void;
}

export const ProductCard = ({ nft, onSelect }: ProductCardProps) => {
  const getRarityColor = (rarity?: string) => {
    switch (rarity) {
      case 'legendary':
        return 'text-yellow-600 bg-yellow-100';
      case 'epic':
        return 'text-purple-600 bg-purple-100';
      case 'rare':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 card-hover">
      {/* 图片 */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={nft.image}
          alt={nft.name}
          className="w-full h-full object-cover"
        />
        {nft.verified && (
          <div className="absolute top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <Shield className="w-4 h-4" />
            已验证
          </div>
        )}
        {nft.rarity && (
          <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-semibold ${getRarityColor(nft.rarity)}`}>
            {nft.rarity.toUpperCase()}
          </div>
        )}
      </div>

      {/* 内容 */}
      <div className="p-6">
        <h3 className="text-xl font-bold mb-2 line-clamp-1">{nft.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {nft.description}
        </p>

        {/* 属性 */}
        {nft.attributes && nft.attributes.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {nft.attributes.slice(0, 3).map((attr, idx) => (
              <span
                key={idx}
                className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
              >
                {attr.trait_type}: {attr.value}
              </span>
            ))}
          </div>
        )}

        {/* 价格和链 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500">价格</p>
            <p className="text-2xl font-bold text-purple-600">
              {nft.price.amount} {nft.price.currency}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">链</p>
            <p className="text-sm font-semibold capitalize">{nft.chain}</p>
          </div>
        </div>

        {/* 操作按钮 */}
        <button
          onClick={onSelect}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5" />
          选择购买
        </button>

        {/* 合约地址 */}
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500">
          <span>合约:</span>
          <code className="bg-gray-100 px-2 py-1 rounded">
            {nft.contractAddress.slice(0, 6)}...{nft.contractAddress.slice(-4)}
          </code>
          <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </div>
  );
};
