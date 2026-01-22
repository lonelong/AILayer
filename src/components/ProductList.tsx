import type { NFT } from '@/types/nft';
import { ProductCard } from './ProductCard';
import { PackageSearch, Mic } from 'lucide-react';

interface ProductListProps {
  products: NFT[];
  onSelect: (nft: NFT) => void;
  onVoiceCommand?: () => void;
  isListeningForCommand?: boolean;
}

export const ProductList = ({ products, onSelect, onVoiceCommand, isListeningForCommand }: ProductListProps) => {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
        <PackageSearch className="w-24 h-24 text-gray-300 mb-4" />
        <h3 className="text-2xl font-bold text-gray-700 mb-2">
          未找到匹配的商品
        </h3>
        <p className="text-gray-500">
          试试调整您的搜索条件或预算
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">找到 {products.length} 个商品</h2>
          <p className="text-gray-600">选择您想要购买的商品</p>
        </div>
        
        {/* 语音命令按钮 */}
        {onVoiceCommand && (
          <button
            onClick={onVoiceCommand}
            disabled={isListeningForCommand}
            className={
              `flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                isListeningForCommand
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105'
              }`
            }
          >
            <Mic className="w-5 h-5" />
            {isListeningForCommand ? '🎤 正在监听...' : '语音选择'}
          </button>
        )}
      </div>

      {/* 提示信息 */}
      {onVoiceCommand && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-sm">
            🎤 <strong>语音提示：</strong>点击“语音选择”按钮，然后说“选择第一个”、“购买第二个”等
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((nft, index) => (
          <div key={nft.id} className="relative">
            {/* 商品序号 */}
            <div className="absolute -top-2 -left-2 z-10 w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
              {index + 1}
            </div>
            <ProductCard
              nft={nft}
              onSelect={() => onSelect(nft)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
