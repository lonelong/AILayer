# 🚀 唤醒词模式 - 快速参考

## ✅ 已创建的文件清单

```
src/
├── services/
│   └── wakeWordService.ts          ✅ 唤醒词服务（新建）
├── components/
│   ├── WakeWordIndicator.tsx       ✅ 状态指示器（新建）
│   └── WelcomeScreen.tsx           ✅ 已更新

文档/
├── WAKE_WORD_COMPLETE_SUMMARY.md      完整总结
├── WAKE_WORD_IMPLEMENTATION_GUIDE.md  实现指南
└── APP_UPDATE_INSTRUCTIONS.md         App.tsx 修改指南
```

## 🔧 还需要做什么

### 唯一任务：修改 App.tsx

打开 `APP_UPDATE_INSTRUCTIONS.md`，按照 9 个步骤修改 `/Volumes/ZHITAI_7100/web-dome/AILayer/src/App.tsx`

### 核心修改点
1. 添加 2 个导入
2. 添加 2 个状态变量
3. 添加 1 个 useEffect
4. 添加 3 个新函数
5. 修改 3 个现有函数
6. 更新 WelcomeScreen 调用
7. 添加 WakeWordIndicator 组件

**预计时间**: 15-20 分钟

## 🎯 功能说明

### 工作原理
```
1. 点击"唤醒词模式" → 后台持续监听
2. 说"小智" → 唤醒（8秒内有效）
3. 说出命令 → 处理命令
4. 2秒静默 or 8秒超时 → 回到步骤1
```

### 支持的命令
- **购物**: "小智，我想买演唱会门票，预算 0.05 ETH"
- **选择**: "小智，选择第一个"
- **确认**: "小智，确认支付"
- **取消**: "小智，返回"

### 状态指示
- 🔵 蓝色脉冲 = 监听唤醒词
- 🟢 绿色跳动 = 已唤醒（等待命令）
- 🟣 紫色旋转 = 处理中

## 🧪 测试步骤

### 快速测试（2分钟）
```bash
1. npm run dev  # 启动项目
2. 打开浏览器
3. 点击"唤醒词模式"
4. 说："小智，我想买演唱会门票"
5. 查看是否正确显示商品
```

### 完整测试（5分钟）
```bash
1. 测试唤醒词识别
2. 测试商品选择命令
3. 测试 8 秒超时
4. 测试 2 秒静默
5. 测试与传统模式切换
```

## 📝 常见问题

**Q: 唤醒词无响应？**
A: 检查麦克风权限、使用 Chrome 浏览器

**Q: 识别不准确？**
A: 在安静环境测试、说话清晰一点

**Q: 如何更改唤醒词？**
A: 修改 `wakeWordService.ts` 中的 `wakeWords` 数组

**Q: 如何调整监听时长？**
A: 修改 `listenDuration` (默认8000ms) 和 `silenceTimeout` (默认2000ms)

## 🎨 配置示例

### 更改唤醒词
```typescript
// src/services/wakeWordService.ts
this.config = {
  wakeWords: ['Hey AI', 'Hello', '你好'],  // 自定义
  listenDuration: 10000,  // 改为10秒
  silenceTimeout: 3000,   // 改为3秒
  continuous: true,
};
```

### 更改状态指示器位置
```typescript
// src/components/WakeWordIndicator.tsx
// 修改 className
<div className="fixed top-4 right-4 z-50">  // 右上角
<div className="fixed bottom-4 left-4 z-50"> // 左下角
```

## 📦 文件说明

| 文件 | 大小 | 说明 |
|------|------|------|
| wakeWordService.ts | ~8KB | 核心服务 |
| WakeWordIndicator.tsx | ~2KB | UI 组件 |
| WelcomeScreen.tsx | ~3KB | 已更新 |

## 🚀 快速命令

```bash
# 查看文档
ls -la *WAKE*.md

# 检查文件是否创建成功
ls -la src/services/wakeWordService.ts
ls -la src/components/WakeWordIndicator.tsx

# 启动项目
cd /Volumes/ZHITAI_7100/web-dome/AILayer
npm run dev
```

## ⭐ 核心代码片段

### 启动唤醒词
```typescript
await wakeWordService.startWakeWordListening(async (command) => {
  await handleWakeWordCommand(command);
});
```

### 处理命令
```typescript
const handleWakeWordCommand = async (command: string) => {
  switch (currentState) {
    case 'welcome':
      await processShoppingIntent(command);
      break;
    case 'showing_products':
      await processProductSelection(command);
      break;
  }
};
```

### 状态显示
```typescript
{wakeWordMode && (
  <WakeWordIndicator
    state={wakeWordState}
    wakeWords={['小智']}
  />
)}
```

## 📞 需要帮助？

查看这些文档：
1. `WAKE_WORD_COMPLETE_SUMMARY.md` - 完整总结
2. `APP_UPDATE_INSTRUCTIONS.md` - 修改指南
3. `WAKE_WORD_IMPLEMENTATION_GUIDE.md` - 技术细节

---

**版本**: 1.0.0  
**最后更新**: 2026-01-23  
**状态**: 准备集成 🚀
