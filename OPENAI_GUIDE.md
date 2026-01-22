# 🤖 OpenAI API 配置指南

## 为什么使用 OpenAI？

✅ **更广泛的可用性** - OpenAI 账号更容易注册  
✅ **更多模型选择** - 支持 GPT-4o, GPT-4-turbo, GPT-3.5-turbo 等  
✅ **更成熟的生态** - 丰富的文档和社区支持  
✅ **灵活的定价** - 按使用量付费，有免费额度  

---

## 🚀 快速开始

### 1. 获取 OpenAI API Key

#### 方法一：官方渠道（推荐）

1. **访问 OpenAI 官网**
   - 打开 https://platform.openai.com/

2. **注册/登录账号**
   - 如果没有账号，点击 "Sign up" 注册
   - 使用邮箱或 Google 账号登录

3. **创建 API Key**
   - 登录后，点击右上角头像
   - 选择 "View API keys"
   - 或直接访问 https://platform.openai.com/api-keys
   - 点击 "Create new secret key"
   - 给密钥命名（如 "Voice Web3 Pay"）
   - 复制生成的密钥（**只显示一次，请保存好！**）

4. **充值（可选）**
   - 新账号通常有 $5 免费额度
   - 如需更多，访问 https://platform.openai.com/account/billing
   - 最低充值 $5

#### 方法二：国内镜像服务（备选）

如果无法访问 OpenAI 官网，可以使用以下服务：
- **OpenAI-SB**: https://openai-sb.com/
- **API2D**: https://api2d.com/
- **CloseAI**: https://close.ai/

⚠️ **注意**: 使用第三方服务需要修改 `baseURL`（见下文）

---

### 2. 配置项目

#### 步骤 1: 创建 .env 文件

```bash
cd /Volumes/ZHITAI_7100/web-dome/AILayer
cp .env.example .env
```

#### 步骤 2: 编辑 .env 文件

```env
# OpenAI API Key（必需）
VITE_OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx

# OpenAI 模型（可选，默认 gpt-4o）
VITE_OPENAI_MODEL=gpt-4o

# 其他配置保持不变...
```

#### 步骤 3: 重启开发服务器

```bash
pnpm dev
```

---

## 🎯 模型选择指南

| 模型 | 速度 | 智能程度 | 成本 | 推荐场景 |
|------|------|---------|------|---------|
| **gpt-4o** | ⚡⚡⚡ | 🧠🧠🧠🧠🧠 | 💰💰 | **推荐**：最佳平衡 |
| gpt-4-turbo | ⚡⚡ | 🧠🧠🧠🧠🧠 | 💰💰💰 | 需要最高智能度 |
| gpt-3.5-turbo | ⚡⚡⚡⚡ | 🧠🧠🧠 | 💰 | 预算有限 |

**配置示例**：

```env
# 推荐：GPT-4o（最新，性价比高）
VITE_OPENAI_MODEL=gpt-4o

# 经济：GPT-3.5-turbo（便宜，速度快）
VITE_OPENAI_MODEL=gpt-3.5-turbo

# 高级：GPT-4-turbo（最强，最贵）
VITE_OPENAI_MODEL=gpt-4-turbo
```

---

## 💰 费用说明

### 定价（截至 2024）

| 模型 | 输入价格 | 输出价格 | 单次解析成本 |
|------|---------|---------|-------------|
| gpt-4o | $2.50/1M tokens | $10/1M tokens | ~$0.001 |
| gpt-4-turbo | $10/1M tokens | $30/1M tokens | ~$0.003 |
| gpt-3.5-turbo | $0.50/1M tokens | $1.50/1M tokens | ~$0.0002 |

### 估算

**使用 gpt-4o 的情况**：
- 每次语音识别解析：~100-200 tokens
- 1000 次解析约 $1-2
- $5 免费额度可用于 2500-5000 次解析

**节省成本的建议**：
1. 使用 `gpt-3.5-turbo` 进行开发测试
2. 生产环境使用 `gpt-4o`
3. 设置 `max_tokens` 限制（已设置为 500）
4. 使用规则解析作为备选（见下文）

---

## 🔧 高级配置

### 1. 使用国内镜像服务

如果需要使用第三方服务，修改 `src/services/openaiService.ts`：

```typescript
constructor() {
  this.apiKey = API_CONFIG.openai.apiKey;
  this.model = API_CONFIG.openai.model;
  
  // 修改这里的 baseURL
  // this.baseURL = 'https://api.openai.com/v1';  // 官方
  this.baseURL = 'https://api.openai-sb.com/v1';   // OpenAI-SB
  // this.baseURL = 'https://oa.api2d.net/v1';     // API2D
}
```

### 2. 自定义提示词

编辑 `src/services/openaiService.ts` 中的 `getSystemPrompt()` 方法：

```typescript
private getSystemPrompt(): string {
  return `你是一个专业的 Web3 购物助手...
  
  // 在这里添加更多指令
  `;
}
```

### 3. 调整温度参数

温度越低，回答越稳定；温度越高，回答越创意。

```typescript
// 在 openaiService.ts 中
temperature: 0.3,  // 当前设置
// temperature: 0,    // 最稳定
// temperature: 0.7,  // 更有创意
```

---

## 🆚 OpenAI vs Claude 对比

| 特性 | OpenAI | Claude |
|------|--------|--------|
| 注册难度 | ⭐⭐ 简单 | ⭐⭐⭐ 稍难 |
| 中文支持 | ⭐⭐⭐⭐ 优秀 | ⭐⭐⭐⭐⭐ 极好 |
| 响应速度 | ⭐⭐⭐⭐ 快 | ⭐⭐⭐ 中等 |
| 智能程度 | ⭐⭐⭐⭐⭐ 极强 | ⭐⭐⭐⭐⭐ 极强 |
| 价格 | ⭐⭐⭐⭐ 合理 | ⭐⭐⭐ 稍贵 |
| 生态 | ⭐⭐⭐⭐⭐ 丰富 | ⭐⭐⭐ 发展中 |

**建议**：
- 🌟 首选 OpenAI：更容易获取，生态成熟
- 🎯 备选 Claude：中文理解更好
- 📋 兜底方案：规则解析（无需 API）

---

## 🧪 测试配置

### 验证 API Key 是否有效

```bash
# 方法 1: 使用 curl
curl https://api.openai.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "你好"}],
    "max_tokens": 10
  }'

# 方法 2: 启动项目测试
pnpm dev
# 然后说一句话，查看浏览器控制台
# 应该看到 "🤖 使用 OpenAI 解析意图"
```

---

## ❓ 常见问题

### Q1: API Key 无效？
**A**: 
- 检查是否正确复制（包括 `sk-` 前缀）
- 确认 API Key 未过期
- 检查是否有余额
- 访问 https://platform.openai.com/api-keys 验证

### Q2: 提示 "insufficient_quota" 错误？
**A**: 
- 免费额度已用完
- 需要充值：https://platform.openai.com/account/billing
- 或使用规则解析（不需要 API）

### Q3: 中国大陆无法访问？
**A**: 
- 使用国内镜像服务（OpenAI-SB、API2D 等）
- 配置代理
- 使用规则解析

### Q4: 如何不使用 API？
**A**: 
```env
# .env 文件中不配置或留空
VITE_OPENAI_API_KEY=
VITE_ANTHROPIC_API_KEY=
```
系统会自动降级到规则解析！

### Q5: 可以同时配置两个 API 吗？
**A**: 
可以！系统优先级：OpenAI > Claude > 规则解析

```env
# 两个都配置，优先使用 OpenAI
VITE_OPENAI_API_KEY=sk-xxx
VITE_ANTHROPIC_API_KEY=sk-ant-xxx
```

---

## 📊 使用监控

### 查看 API 使用情况

1. 访问 https://platform.openai.com/usage
2. 查看每日使用量和费用
3. 设置使用限额

### 设置费用提醒

1. 访问 https://platform.openai.com/account/billing/limits
2. 设置每月使用限额
3. 配置邮件通知

---

## 🎓 最佳实践

### 开发阶段
```env
# 使用便宜的模型或规则解析
VITE_OPENAI_MODEL=gpt-3.5-turbo
# 或直接不配置，使用规则解析
```

### 演示阶段
```env
# 使用最佳性价比模型
VITE_OPENAI_MODEL=gpt-4o
```

### 生产阶段
```env
# 根据实际需求选择
VITE_OPENAI_MODEL=gpt-4o  # 推荐
# 配置使用限额和监控
```

---

## 📚 相关资源

- **OpenAI 官网**: https://openai.com/
- **API 文档**: https://platform.openai.com/docs/
- **定价**: https://openai.com/pricing
- **使用限制**: https://platform.openai.com/docs/guides/rate-limits
- **最佳实践**: https://platform.openai.com/docs/guides/production-best-practices

---

## 🆘 获取帮助

如遇问题：
1. 查看浏览器控制台日志
2. 检查 API Key 是否正确配置
3. 访问 OpenAI 状态页：https://status.openai.com/
4. 查看项目 GitHub Issues

---

**配置完成后，重启项目即可使用 OpenAI 进行智能解析！** 🎉
