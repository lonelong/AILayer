import { useState } from 'react';
import { transactionService } from '@/services/transactionService';
import type { Transaction } from '@/types/transaction';
import type { NFT } from '@/types/nft';
import {
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Trash2,
  TrendingUp,
  Package,
  QrCode,
} from 'lucide-react';

interface TransactionHistoryProps {
  onClose: () => void;
}

export const TransactionHistory = ({ onClose }: TransactionHistoryProps) => {
  const [history] = useState(transactionService.getHistory());
  const [stats] = useState(transactionService.getStats());
  const [filter, setFilter] = useState<'all' | 'success' | 'failed' | 'pending'>('all');
  const [showTicket, setShowTicket] = useState(false);
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null);

  const filteredTransactions = history.transactions.filter((tx) => {
    if (filter === 'success') return tx.status === 'success';
    if (filter === 'failed') return tx.status === 'failed';
    if (filter === 'pending') return tx.status === 'pending';
    return true;
  });

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这条交易记录吗？')) {
      transactionService.deleteTransaction(id);
      window.location.reload();
    }
  };

  const handleClearAll = () => {
    if (confirm('确定要清空所有交易记录吗？此操作不可恢复。')) {
      transactionService.clearHistory();
      window.location.reload();
    }
  };

  // 查看电子票
  const handleViewTicket = (nft: NFT) => {
    setSelectedNFT(nft);
    setShowTicket(true);
  };

  // 判断是否是演唱会门票
  const isTicket = (nft: NFT): boolean => {
    return nft.category === 'nft' && 
           (nft.collection.includes('Ticket') || nft.collection.includes('演唱会'));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* 标题栏 */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">交易历史</h2>
                <p className="text-purple-100 text-sm">
                  共 {history.total} 笔交易
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <span className="text-2xl">×</span>
            </button>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 border-b">
          <div className="bg-green-50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-800 font-semibold">
                成功
              </span>
            </div>
            <div className="text-2xl font-bold text-green-600">
              {stats.successful}
            </div>
          </div>

          <div className="bg-red-50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-800 font-semibold">失败</span>
            </div>
            <div className="text-2xl font-bold text-red-600">
              {stats.failed}
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <span className="text-sm text-amber-800 font-semibold">处理中</span>
            </div>
            <div className="text-2xl font-bold text-amber-600">
              {stats.pending}
            </div>
          </div>
        </div>

        {/* 总花费 */}
        {/* <div className="px-6 pb-6 border-b">
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-purple-800 font-semibold">
                总花费
              </span>
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {stats.totalSpent.toFixed(4)} ETH
            </div>
          </div>
        </div> */}

        {/* 筛选按钮 */}
        <div className="p-6 border-b flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filter === 'all'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              全部 ({history.total})
            </button>
            <button
              onClick={() => setFilter('success')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filter === 'success'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              成功 ({stats.successful})
            </button>
            <button
              onClick={() => setFilter('failed')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filter === 'failed'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              失败 ({stats.failed})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filter === 'pending'
                  ? 'bg-amber-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              处理中 ({stats.pending})
            </button>
          </div>

          {history.total > 0 && (
            <button
              onClick={handleClearAll}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-semibold hover:bg-red-200 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              清空全部
            </button>
          )}
        </div>

        {/* 交易列表 */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <Package className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                暂无交易记录
              </h3>
              <p className="text-gray-500">开始购物后，交易记录会显示在这里</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="bg-gray-50 rounded-xl p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4">
                    {/* NFT 图片 */}
                    <img
                      src={tx.nft.image}
                      alt={tx.nft.name}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />

                    {/* 交易信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-lg truncate">
                            {tx.nft.name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {new Date(tx.createdAt).toLocaleString('zh-CN')}
                          </p>
                        </div>
                        <div
                          className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold flex-shrink-0 ml-2 ${
                            tx.status === 'success'
                              ? 'bg-green-100 text-green-700'
                              : tx.status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {tx.status === 'success' ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              成功
                            </>
                          ) : tx.status === 'pending' ? (
                            <>
                              <Clock className="w-4 h-4" />
                              处理中
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" />
                              失败
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm mb-2">
                        <span className="text-purple-600 font-semibold">
                          {tx.nft.price.amount} {tx.nft.price.currency}
                        </span>
                        <span className="text-gray-500 capitalize">
                          {tx.nft.chain}
                        </span>
                      </div>

                      {tx.txHash && (
                        <div className="mb-2">
                          <code className="block text-xs bg-white p-2 rounded border border-gray-200 truncate">
                            {tx.txHash}
                          </code>
                        </div>
                      )}

                      {!tx.result.success && tx.result.error && (
                        <p className="text-xs text-red-600 bg-red-50 p-2 rounded">
                          {tx.result.error}
                        </p>
                      )}
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {/* 查看电子票按钮 (仅演唱会门票且成功) */}
                      {tx.status === 'success' && (
                        <button
                          onClick={() => handleViewTicket(tx.nft)}
                          className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors flex items-center gap-1"
                          title="查看电子票"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                      )}
                      {tx.txHash && (
                        <a
                          href={transactionService.getExplorerUrl(tx.txHash, tx.nft.chain)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-1"
                          title="在 Etherscan 查看"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        title="删除记录"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 电子票弹窗 */}
      {showTicket && selectedNFT && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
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
              <p className="text-purple-100">{selectedNFT.name}</p>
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
                  <span className="font-mono text-sm">#{selectedNFT.tokenId}</span>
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
  );
};
