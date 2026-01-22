# DeepSeek API 配置指南

这是一份详细的 DeepSeek API 配置指南，帮助您快速开始使用 DeepSeek 为本项目提供 AI 能力。

## 📋 目录

- [为什么选择 DeepSeek](#为什么选择-deepseek)
- [注册账号](#注册账号)
- [获取 API Key](#获取-api-key)
- [配置项目](#配置项目)
- [验证配置](#验证配置)
- [常见问题](#常见问题)

## 🌟 为什么选择 DeepSeek

### 核心优势

1. **💰 性价比极高**
   - 比 GPT-4 便宜 90% 以上
   - 比 Claude 便宜 80% 以上
   - 适合个人开发者和小团队

2. **🇨🇳 中文能力优秀**
   - 专门针对中文场景优化
   - 理解中文语境和表达习惯
   - 非常适合语音购物等本地化场景

3. **🚀 性能卓越**
   - 推理速度快
   - 响应延迟低
   - 支持长上下文

4. **📝 API 简单易用**
   - 兼容 OpenAI API 格式
   - 文档清晰完善
   - 集成成本低

### 价格对比（仅供参考）

| 模型 | Input (¥/1K tokens) | Output (¥/1K tokens) |
|------|---------------------|---------------------|
| DeepSeek Chat | ¥0.001 | ¥0.002 |
| GPT-4 Turbo | ¥0.075 | ¥0.225 |
| Claude Sonnet | ¥0.024 | ¥0.120 |

*💡 节省成本：使用 DeepSeek 相比 GPT-4 可节省 **90%+** 的成本！*

## 📝 注册账号

### 步骤 1: 访问官网

打开浏览器，访问 DeepSeek 官网：
```
https://platform.deepseek.com/
```

### 步骤 2: 选择注册方式

DeepSeek 支持多种注册方式：

1. **微信登录**（推荐，最快捷）
   - 点击"微信登录"
   - 扫描二维码
   - 确认授权

2. **邮箱注册**
   - 点击"邮箱注册"
   - 输入邮箱地址
   - 设置密码
   - 验证邮箱

3. **手机号注册**
   - 点击"手机号注册"
   - 输入手机号
   - 接收验证码
   - 完成注册

### 步骤 3: 完成注册

- 同意服务条款
- 完成人机验证（如需要）
- 注册成功后自动登录

## 🔑 获取 API Key

### 步骤 1: 进入控制台

注册/登录成功后，进入开发者控制台：
```
https://platform.deepseek.com/api_keys
```

### 步骤 2: 创建 API Key

1. 点击"创建 API Key"按钮
2. 输入 Key 名称（例如：voice-web3-pay）
3. 选择权限范围（通常选择"Chat"即可）
4. 点击"创建"

### 步骤 3: 保存 API Key

⚠️ **重要提示**：
- API Key 只会显示一次，请立即复制保存
- 建议保存在密码管理器中
- 不要分享给他人
- 不要提交到 Git 仓库

复制 API Key，格式类似：
```
sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 步骤 4: 充值（可选）

DeepSeek 通常提供免费额度：
- 新用户赠送一定量的免费额度
- 免费额度用完后需要充值
- 支持支付宝、微信支付

充值方式：
1. 点击控制台右上角"充值"
2. 选择充值金额
3. 选择支付方式
4. 完成支付

💡 **建议**：先用免费额度测试，确认满意后再充值

## ⚙️ 配置项目

### 步骤 1: 创建环境变量文件

在项目根目录下，复制 `.env.example` 创建 `.env` 文件：

```bash
cp .env.example .env
```

### 步骤 2: 添加 API Key

编辑 `.env` 文件，找到这一行：

```env
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

替换为你的真实 API Key：

```env
VITE_DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 步骤 3: 保存文件

- 确保文件名为 `.env`（注意开头的点）
- 确保 API Key 没有多余的空格
- 保存文件

### 完整配置示例

```env
# ====== AI 配置 ======
# DeepSeek API（首选）
VITE_DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# OpenAI API（备选，如果你也有的话）
# VITE_OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Claude API（备选）
# VITE_ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# ====== 区块链 RPC 配置（可选） ======
# 以太坊主网
VITE_ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY

# Sepolia 测试网（推荐用于开发）
VITE_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
```

## ✅ 验证配置

### 步骤 1: 启动项目

```bash
# 安装依赖（如果还没安装）
pnpm install

# 启动开发服务器
pnpm dev
```

### 步骤 2: 打开浏览器

访问 http://localhost:3000

### 步骤 3: 测试语音输入

1. 点击"开始语音购物"
2. 点击麦克风图标
3. 说出测试语句：
   ```
   "我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
   ```

### 步骤 4: 查看控制台

打开浏览器开发者工具（F12），查看控制台输出：

✅ **配置成功**，会看到：
```
🤖 使用 DeepSeek 解析意图
```

❌ **配置失败**，会看到：
```
📋 使用规则解析意图（未配置 AI API）
```

## ❓ 常见问题

### Q1: API Key 无效或认证失败

**可能原因**：
- API Key 复制错误（有多余空格或少了字符）
- API Key 已过期或被删除
- 账户余额不足

**解决方法**：
1. 重新检查 `.env` 文件中的 API Key
2. 确认 API Key 前后没有空格
3. 在 DeepSeek 控制台检查 Key 状态
4. 如有必要，重新生成新的 API Key

### Q2: 提示"余额不足"

**解决方法**：
1. 登录 DeepSeek 控制台
2. 查看账户余额
3. 如需充值，点击"充值"按钮
4. 选择金额完成支付

### Q3: 请求速度慢或超时

**可能原因**：
- 网络连接问题
- API 服务繁忙

**解决方法**：
1. 检查网络连接
2. 稍后重试
3. 考虑使用代理（如有网络限制）

### Q4: 解析结果不准确

**解决方法**：
1. 尝试更明确的语音输入
2. 检查是否正确识别了语音
3. 可以在 `src/services/deepseekService.ts` 中调整 prompt

### Q5: 想要调整模型参数

编辑 `src/utils/constants.ts`：

```typescript
deepseek: {
  apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY || '',
  baseURL: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
  maxTokens: 1024,  // 可以调整这个值
},
```

可调整参数：
- `maxTokens`: 最大生成长度（默认 1024）
- 在 API 调用中可调整 `temperature`（默认 0.3）

### Q6: 如何切换回其他 AI 服务？

在 `.env` 文件中注释掉 DeepSeek Key，启用其他服务：

```env
# 暂时禁用 DeepSeek
# VITE_DEEPSEEK_API_KEY=sk-xxx

# 启用 OpenAI
VITE_OPENAI_API_KEY=sk-xxx
```

优先级顺序：DeepSeek > OpenAI > Claude > 规则解析

## 📚 更多资源

- [DeepSeek 官方文档](https://platform.deepseek.com/docs)
- [DeepSeek API 参考](https://platform.deepseek.com/api-docs)
- [DeepSeek 定价说明](https://platform.deepseek.com/pricing)
- [DeepSeek 使用案例](https://platform.deepseek.com/examples)

## 🆘 获取帮助

如果遇到问题：

1. **查看文档**：先查看本指南和官方文档
2. **检查控制台**：查看浏览器开发者工具的错误信息
3. **提交 Issue**：在项目 GitHub 页面提交问题
4. **联系支持**：DeepSeek 官方客服

## 🎉 开始使用

配置完成后，你就可以：

1. ✅ 使用高性价比的 AI 服务
2. ✅ 享受优秀的中文理解能力
3. ✅ 快速响应的语音购物体验
4. ✅ 节省 90% 以上的 AI API 成本

现在就开始你的 AI 驱动的 Web3 语音购物之旅吧！🚀
