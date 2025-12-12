# 快速开始 - 项目所有权转移

这是一个快速指南，帮助你在 5 分钟内将这个项目转换为你自己的项目。

## 🚀 快速步骤

### 1. 准备工作（2 分钟）

```bash
# 克隆项目（如果还没有）
git clone https://github.com/Yuan-ZiWeiXing/cursor-token-manager.git
cd cursor-token-manager

# 安装依赖
npm install
```

### 2. 在 GitHub 创建新仓库（1 分钟）

1. 访问 https://github.com/new
2. 输入仓库名称（例如：`my-cursor-manager`）
3. 选择公开或私有
4. **不要**初始化 README
5. 点击 "Create repository"

### 3. 运行转移工具（2 分钟）

```bash
npm run transfer
```

按照提示输入：

| 提示 | 示例输入 | 说明 |
|------|---------|------|
| 项目名称 | `my-cursor-manager` | 小写，用连字符 |
| 项目描述 | `我的 Cursor 账号管理器` | 简短描述 |
| GitHub 用户名 | `YourUsername` | 你的 GitHub 用户名 |
| 仓库名称 | `my-cursor-manager` | 刚创建的仓库名 |
| 应用 ID | `com.yourname.cursor-manager` | 反向域名格式 |
| 产品名称 | `我的Cursor管理器` | 显示名称 |
| 版本号 | `1.0.0` | 直接回车使用默认值 |
| 作者 | `Your Name` | 你的名字 |
| 许可证 | `MIT` | 直接回车使用默认值 |
| 清理历史 | `N` | 建议选择 N |

### 4. 推送到新仓库（30 秒）

```bash
# 推送代码
git push -u origin master

# 或者如果你的默认分支是 main
git branch -M main
git push -u origin main
```

## ✅ 完成！

现在你的项目已经完全属于你了！

## 📝 后续步骤

### 可选：更新图标

替换以下文件为你自己的图标：
- `build/icon.ico` (Windows)
- `build/icon.icns` (macOS)
- `build/icon.png` (Linux)

### 可选：测试构建

```bash
# 开发模式
npm run electron:dev

# 构建应用
npm run electron:build
```

构建完成后，安装包会在 `release/` 目录中。

## 🆘 遇到问题？

### 问题：Git 推送失败

```bash
# 确保远程仓库已设置
git remote -v

# 如果没有，手动添加
git remote add origin https://github.com/你的用户名/你的仓库名.git
```

### 问题：配置验证失败

检查输入格式：
- 项目名称：只能小写字母、数字、连字符
- GitHub 用户名：不能以连字符开头或结尾
- 应用 ID：必须是 `com.xxx.xxx` 格式

### 问题：需要重新运行

工具会自动创建备份文件，可以安全地多次运行。

## 📚 更多信息

- 详细指南：查看 `TRANSFER_GUIDE.md`
- 工具文档：查看 `scripts/README.md`
- 配置示例：查看 `scripts/example-config.json`

---

**祝你使用愉快！** 🎉
