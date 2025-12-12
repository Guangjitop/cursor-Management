# 项目所有权转移工具

这个工具帮助你将克隆的项目转换为你自己的项目，包括更新所有配置文件和 Git 仓库信息。

## 功能特性

✅ 交互式配置收集
✅ 自动验证配置格式
✅ 更新 package.json 元数据
✅ 更新 README.md 文档
✅ 更新 Git 远程仓库
✅ 可选的 Git 历史清理

## 使用方法

### 方法 1: 交互式配置（推荐）

运行以下命令，按照提示输入配置信息：

```bash
npm run transfer
```

### 方法 2: 使用配置文件

1. 复制并编辑示例配置文件：

```bash
cp scripts/example-config.json scripts/my-config.json
```

2. 编辑 `my-config.json` 文件，填入你的项目信息

3. 运行转移脚本：

```bash
npm run transfer:config -- --config scripts/my-config.json
```

## 配置说明

### 必填字段

- **projectName**: 项目名称（package.json 中的 name）
  - 格式：小写字母、数字、连字符、下划线
  - 示例：`cursor-account-manager`

- **description**: 项目描述
  - 示例：`Cursor 账号管理器`

- **githubUsername**: GitHub 用户名
  - 格式：字母、数字、连字符
  - 示例：`Guangjitop`

- **repositoryName**: 仓库名称
  - 可以包含中文
  - 示例：`cursor-账号管理器`

- **appId**: 应用 ID
  - 格式：反向域名格式
  - 示例：`com.guangjitop.cursor-manager`

- **productName**: 产品名称（显示名称）
  - 可以包含中文和空格
  - 示例：`Cursor账号管理器`

### 可选字段

- **version**: 版本号（默认：1.0.0）
  - 格式：语义化版本
  - 示例：`1.0.0`

- **author**: 作者信息
  - 示例：`Guangjitop`

- **license**: 许可证类型（默认：MIT）
  - 示例：`MIT`

- **clearHistory**: 是否清理 Git 历史（默认：false）
  - 值：`true` 或 `false`

## 配置示例

```json
{
  "projectName": "cursor-account-manager",
  "description": "Cursor 账号管理器 - 管理你的 Cursor Token",
  "githubUsername": "Guangjitop",
  "repositoryName": "cursor-账号管理器",
  "appId": "com.guangjitop.cursor-manager",
  "productName": "Cursor账号管理器",
  "version": "1.0.0",
  "author": "Guangjitop",
  "license": "MIT",
  "clearHistory": false
}
```

## 转移步骤

工具将执行以下步骤：

1. **收集配置** - 通过交互式问答或配置文件收集项目信息
2. **验证配置** - 验证所有配置字段的格式是否正确
3. **更新 package.json** - 更新项目元数据和构建配置
4. **更新 README.md** - 替换项目名称、描述和仓库链接
5. **更新 Git 远程仓库** - 将远程仓库指向你的新仓库
6. **清理历史（可选）** - 如果选择，将清理原项目的 Git 历史

## 注意事项

⚠️ **重要提示**：

1. 在运行此工具前，建议先备份整个项目
2. 确保你已经在 GitHub 上创建了新的仓库
3. 如果选择清理 Git 历史，原有的提交记录将被删除
4. 转移完成后，需要手动推送代码到新仓库

## 转移后的操作

转移完成后，执行以下命令将代码推送到新仓库：

```bash
# 如果清理了历史
git push -u origin main --force

# 如果保留了历史
git push -u origin main
```

## 故障排除

### 问题：配置验证失败

**解决方案**：检查错误消息，确保所有字段格式正确

### 问题：Git 操作失败

**解决方案**：
1. 确保已安装 Git
2. 确保在 Git 仓库目录中运行
3. 检查网络连接

### 问题：文件权限错误

**解决方案**：确保对项目目录有写入权限

## 技术实现

- **语言**: TypeScript
- **运行时**: Node.js
- **依赖**: 
  - readline (内置) - 交互式输入
  - fs/promises (内置) - 文件操作
  - simple-git - Git 操作（后续任务）

## 开发状态

当前已完成：
- ✅ 配置数据结构定义
- ✅ 配置验证逻辑
- ✅ 交互式配置收集

待实现：
- ⏳ package.json 修改
- ⏳ README.md 修改
- ⏳ Git 操作
- ⏳ 完整流程集成

## 测试工具

在实际转移前，可以运行测试脚本验证工具是否正常：

```bash
npx tsx scripts/test-transfer.ts
```

这将测试：
- 配置验证功能
- package.json 读取
- Git 仓库检测

## 许可证

MIT
