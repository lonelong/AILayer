// 测试意图解析
const testInputs = [
  "周杰伦演唱会门票预算零点一eth",
  "我想买一张周杰伦演唱会门票，预算 0.1 个以太坊",
  "找一下五月天的演唱会门票",
  "买个 Bored Ape，预算 15 ETH",
];

// 辅助函数：将中文数字转换为阿拉伯数字
const chineseToNumber = (text) => {
  const chineseNumbers = {
    '零': 0, '一': 1, '二': 2, '三': 3, '四': 4,
    '五': 5, '六': 6, '七': 7, '八': 8, '九': 9,
    '十': 10, '百': 100, '千': 1000, '万': 10000,
  };
  
  // 处理"零点一"、"零点五"等小数
  const decimalMatch = text.match(/零点([一二三四五六七八九])/)
    || text.match(/0点([一二三四五六七八九])/);
  if (decimalMatch) {
    const decimal = chineseNumbers[decimalMatch[1]] || 0;
    return decimal / 10;
  }
  
  return null;
};

// 测试
testInputs.forEach((input) => {
  console.log(`\n测试输入: "${input}"`);
  const lowerInput = input.toLowerCase();
  
  // 测试关键词匹配
  const keywords = [];
  const keywordPatterns = [
    '演唱会', '门票', '周杰伦', '五月天',
    'bored ape', 'cryptopunk'
  ];
  
  keywordPatterns.forEach((pattern) => {
    if (lowerInput.includes(pattern.toLowerCase())) {
      keywords.push(pattern);
    }
  });
  
  console.log('  关键词:', keywords);
  
  // 测试预算匹配（阿拉伯数字）
  const budgetMatch = lowerInput.match(/(\d+\.?\d*)\s*(eth|以太坊|以太币|usdc|usdt)/i);
  if (budgetMatch) {
    console.log('  预算 (阿拉伯):', budgetMatch[1], budgetMatch[2]);
  }
  
  // 测试预算匹配（中文数字）
  const chineseBudgetMatch = lowerInput.match(/([零一二三四五六七八九十百千万点]+)\s*(eth|以太坊|以太币|个?以太|usdc|usdt)/i);
  if (chineseBudgetMatch) {
    const amount = chineseToNumber(chineseBudgetMatch[1]);
    console.log('  预算 (中文):', chineseBudgetMatch[1], '->', amount, chineseBudgetMatch[2]);
  }
});
