// 验证以太坊地址
export const isValidAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

// 验证交易哈希
export const isValidTxHash = (hash: string): boolean => {
  return /^0x[a-fA-F0-9]{64}$/.test(hash);
};

// 验证数字
export const isValidNumber = (value: string | number): boolean => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return !isNaN(num) && isFinite(num) && num >= 0;
};

// 验证 URL
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// 验证链 ID
export const isValidChainId = (chainId: number): boolean => {
  return [1, 11155111, 137, 8453].includes(chainId);
};

// 验证余额是否足够
export const hasEnoughBalance = (
  balance: string,
  requiredAmount: string
): boolean => {
  const balanceNum = parseFloat(balance);
  const requiredNum = parseFloat(requiredAmount);
  return balanceNum >= requiredNum;
};
