import type { RecoverySuggestion, RecoveryAction } from '@/services/recoveryService';
import { AlertCircle, Info, CheckCircle, ExternalLink } from 'lucide-react';

interface Props {
  suggestion: RecoverySuggestion;
  onAction: (action: RecoveryAction) => void;
}

export const RecoverySuggestionPanel = ({ suggestion, onAction }: Props) => {
  // 根据严重程度选择颜色
  const colorClasses = {
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'text-red-600',
      title: 'text-red-900',
      text: 'text-red-800',
      primaryBtn: 'bg-red-500 hover:bg-red-600',
      secondaryBtn: 'border-red-300 text-red-700 hover:bg-red-50',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      icon: 'text-amber-600',
      title: 'text-amber-900',
      text: 'text-amber-800',
      primaryBtn: 'bg-amber-500 hover:bg-amber-600',
      secondaryBtn: 'border-amber-300 text-amber-700 hover:bg-amber-50',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-600',
      title: 'text-blue-900',
      text: 'text-blue-800',
      primaryBtn: 'bg-blue-500 hover:bg-blue-600',
      secondaryBtn: 'border-blue-300 text-blue-700 hover:bg-blue-50',
    },
  };

  const colors = colorClasses[suggestion.severity];

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-2xl p-6 shadow-lg`}>
      <div className="flex gap-4">
        {/* 图标 */}
        <div className="flex-shrink-0">
          <div className={`w-12 h-12 ${colors.bg} rounded-full flex items-center justify-center`}>
            <AlertCircle className={`w-7 h-7 ${colors.icon}`} />
          </div>
        </div>

        {/* 内容 */}
        <div className="flex-1">
          {/* 标题 */}
          <h3 className={`text-xl font-bold ${colors.title} mb-2`}>
            {suggestion.title}
          </h3>

          {/* 消息 */}
          <p className={`${colors.text} mb-6 leading-relaxed`}>
            {suggestion.message}
          </p>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-3 mb-4">
            {suggestion.actions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => onAction(action)}
                className={`
                  px-5 py-2.5 rounded-xl font-semibold transition-all
                  flex items-center gap-2
                  ${action.primary 
                    ? `${colors.primaryBtn} text-white shadow-md hover:shadow-lg` 
                    : `bg-white ${colors.secondaryBtn} border-2`
                  }
                `}
              >
                {action.label}
                {action.url && <ExternalLink className="w-4 h-4" />}
              </button>
            ))}
          </div>

          {/* 操作说明 */}
          {suggestion.actions.some(a => a.description) && (
            <div className="space-y-2 pt-4 border-t border-current/10">
              <p className={`text-sm font-semibold ${colors.title} mb-3`}>
                📋 详细步骤:
              </p>
              {suggestion.actions
                .filter(a => a.description)
                .map((action, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <CheckCircle className={`w-5 h-5 ${colors.icon} flex-shrink-0 mt-0.5`} />
                    <div>
                      <span className="font-semibold">{action.label}:</span>{' '}
                      <span className={colors.text}>{action.description}</span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
