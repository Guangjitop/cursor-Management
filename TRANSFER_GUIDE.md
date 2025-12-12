# 项目所有权转移完整指南

本指南将帮助你将克隆的 Yuan-cursor 账号管理器项目转换为你自己的项目。

## 📋 目录

- [准备工作](#准备工作)
- [使用方法](#使用方法)
- [配置说明](#配置说明)
- [转移步骤](#转移步骤)
- [常见问题](#常见问题)
- [故障排除](#故障排除)

## 准备工作

### 1. 确保已安装必要工具

- **Node.js**: 版本 16 或更高
- **Git**: 用于版本控制
- **npm**: Node.js 包管理器

### 2. 在 GitHub 上创建新仓库

1. 登录 GitHub
2. 点击右上角的 "+" 按钮，选择 "New repository"
3. 填写仓库名称（例如：`cursor-account-manager`）
4. 选择公开或私有
5. **不要**初始化 README、.gitignore 或 license（我们已经有了）
6. 点击 "Create repository"

### 3. 备份项目（推荐）

在执行转移前，建议备份整个项目：

```bash
# Windows
xcopy /E /I cursor-token-manager cursor-token-manager-backup

# macOS/Linux
cp -r cursor-token-manager cursor-token-manager-backup
```

## 使用方法

### 方法 1: 交互式配置（推荐新手）

这是最简单的方法，工具会逐步引导你输入所需信息。

```bash
# 1. 进入项目目录
cd cursor-token-manager

# 2. 安装依赖（如果还没有）
npm install

# 3. 运行转移工具
npm run transfer
```

按照提示输入以下信息：
- 项目名称
- 项目描述
- GitHub 用户名
- 仓库名称
- 应用 ID
- 产品名称
- 版本号（可选）
- 作者（可选）
- 许可证（可选）
- 是否清理 Git 历史

### 方法 2: 使用配置文件（推荐高级用户）

适合需要重复执行或自动化的场景。

```bash
# 1. 复制示例配置文件
copy scripts\example-config.json scripts\my-config.json

# 2. 编辑配置文件
# 使用你喜欢的编辑器打开 scripts/my-config.json
# 填入你的项目信息

# 3. 运行转移工具
npm run transfer:config -- --config scripts/my-config.json
```

## 配置说明

### 必填字段

#### projectName
- **说明**: 项目名称，将用于 package.json 的 name 字段
- **格式**: 小写字母、数字、连字符、下划线
- **示例**: `cursor-account-manager`
- **规则**: 
  - 不能包含大写字母
  - 不能以点或下划线开头
  - 最多 214 个字符

#### description
- **说明**: 项目描述
- **示例**: `Cursor 账号管理器 - 管理你的 Cursor Token`

#### githubUsername
- **说明**: 你的 GitHub 用户名
- **格式**: 字母、数字、连字符
- **示例**: `Guangjitop`
- **规则**:
  - 不能以连字符开头或结尾
  - 最多 39 个字符

#### repositoryName
- **说明**: GitHub 仓库名称
- **示例**: `cursor-account-manager`
- **注意**: 可以包含中文字符

#### appId
- **说明**: 应用 ID，用于 Electron 应用标识
- **格式**: 反向域名格式
- **示例**: `com.guangjitop.cursor-manager`
- **规则**: 必须是反向域名格式（如 com.example.app）

#### productName
- **说明**: 产品显示名称
- **示例**: `Cursor账号管理器`
- **注意**: 可以包含中文和空格

### 可选字段

#### version
- **说明**: 初始版本号
- **默认值**: `1.0.0`
- **格式**: 语义化版本（major.minor.patch）
- **示例**: `1.0.0`, `2.1.3`

#### author
- **说明**: 作者信息
- **示例**: `Guangjitop`

#### license
- **说明**: 许可证类型
- **默认值**: `MIT`
- **常见选项**: `MIT`, `Apache-2.0`, `GPL-3.0`, `BSD-3-Clause`

#### clearHistory
- **说明**: 是否清理 Git 历史记录
- **默认值**: `false`
- **选项**: `true` 或 `false`
- **警告**: 设置为 `true` 将删除所有提交历史，不可恢复！

## 转移步骤

工具将自动执行以下步骤：

### 1. 配置收集和验证

- 收集项目配置信息
- 验证所有字段格式
- 显示配置摘要供确认

### 2. 更新 package.json

工具会更新以下字段：

**顶层字段**:
- `name`: 项目名称
- `description`: 项目描述
- `version`: 版本号
- `author`: 作者
- `license`: 许可证
- `repository.url`: 仓库 URL
- `homepage`: 项目主页

**构建配置**:
- `build.appId`: 应用 ID
- `build.productName`: 产品名称
- `build.publish[0].owner`: GitHub 用户名
- `build.publish[0].repo`: 仓库名称
- `build.nsis.shortcutName`: 快捷方式名称

### 3. 更新 README.md

- 替换项目标题
- 替换项目描述
- 更新所有 GitHub 仓库链接
- 保持文档结构不变

### 4. 更新 Git 配置

- 更新远程仓库 URL
- 验证配置正确性

### 5. 清理历史（可选）

如果选择清理历史：
- 删除 `.git` 目录
- 重新初始化 Git 仓库
- 设置新的远程仓库
- 创建初始提交

## 转移后的操作

### 1. 检查修改

转移完成后，检查以下文件：

```bash
# 查看 package.json
type package.json

# 查看 README.md
type README.md

# 查看 Git 配置
git remote -v
```

### 2. 推送到新仓库

```bash
# 如果清理了历史
git push -u origin main --force

# 如果保留了历史
git push -u origin main
```

### 3. 更新其他文件（可选）

你可能还需要手动更新：

- **图标文件**: `build/icon.ico`, `build/icon.icns`, `build/icon.png`
- **应用清单**: `build/app.manifest`
- **截图**: `img/` 目录下的截图
- **其他文档**: 如有其他文档引用了旧项目信息

### 4. 测试构建

```bash
# 开发模式测试
npm run electron:dev

# 构建测试
npm run electron:build
```

### 5. 配置 GitHub Actions（可选）

如果你想使用自动发布功能：

1. 在 GitHub 仓库设置中创建 Personal Access Token
2. 在仓库的 Secrets 中添加 `GH_TOKEN`
3. 推送代码后，GitHub Actions 会自动构建和发布

## 常见问题

### Q: 转移后原项目的提交历史会怎样？

**A**: 取决于你的选择：
- 如果选择**保留历史**：所有提交记录都会保留
- 如果选择**清理历史**：所有提交记录会被删除，从一个干净的初始提交开始

### Q: 我可以撤销转移操作吗？

**A**: 
- 工具会自动创建备份文件（带 `.backup-` 前缀）
- 如果出错，可以从备份恢复
- 建议在转移前手动备份整个项目

### Q: 转移后需要重新安装依赖吗？

**A**: 不需要。转移只修改配置文件，不影响 `node_modules`。

### Q: 我可以多次运行转移工具吗？

**A**: 可以，但每次运行都会覆盖之前的修改。建议只在初次转移时使用。

### Q: 转移后应用图标还是原来的怎么办？

**A**: 需要手动替换 `build/` 目录下的图标文件：
- Windows: `icon.ico`
- macOS: `icon.icns`
- Linux: `icon.png`

### Q: 如何验证转移是否成功？

**A**: 检查以下几点：
1. `package.json` 中的信息已更新
2. `README.md` 中的链接指向新仓库
3. `git remote -v` 显示新的仓库地址
4. 应用可以正常构建和运行

## 故障排除

### 问题：配置验证失败

**错误信息**: "配置验证失败"

**解决方案**:
1. 检查错误消息中指出的具体字段
2. 确保所有必填字段都已填写
3. 验证字段格式是否正确（参考配置说明）

**常见错误**:
- 项目名称包含大写字母
- GitHub 用户名以连字符开头
- 应用 ID 不是反向域名格式
- 版本号不符合语义化版本格式

### 问题：Git 操作失败

**错误信息**: "更新远程仓库失败" 或 "Git 操作失败"

**解决方案**:
1. 确保已安装 Git: `git --version`
2. 确保在 Git 仓库目录中运行
3. 检查网络连接
4. 手动更新远程仓库:
   ```bash
   git remote set-url origin https://github.com/你的用户名/你的仓库名.git
   ```

### 问题：文件权限错误

**错误信息**: "EACCES" 或 "Permission denied"

**解决方案**:
1. 确保对项目目录有写入权限
2. Windows: 以管理员身份运行命令提示符
3. macOS/Linux: 检查文件权限 `ls -la`

### 问题：备份文件太多

**解决方案**:
每次运行都会创建备份，可以手动删除旧备份：

```bash
# Windows
del package.backup-*.json
del README.backup-*.md

# macOS/Linux
rm package.backup-*.json
rm README.backup-*.md
```

### 问题：README 链接未完全替换

**解决方案**:
1. 手动检查 README.md
2. 搜索旧的仓库链接
3. 手动替换遗漏的链接

### 问题：构建失败

**错误信息**: 构建时出现错误

**解决方案**:
1. 清理构建缓存:
   ```bash
   rmdir /s /q dist
   rmdir /s /q dist-electron
   rmdir /s /q release
   ```
2. 重新安装依赖:
   ```bash
   rmdir /s /q node_modules
   npm install
   ```
3. 重新构建:
   ```bash
   npm run electron:build
   ```

## 技术细节

### 文件修改

工具会修改以下文件：
- `package.json`: 项目元数据和构建配置
- `README.md`: 文档和链接
- `.git/config`: Git 远程仓库配置（通过 Git 命令）

### 备份机制

- 每次修改文件前自动创建备份
- 备份文件名格式: `原文件名.backup-时间戳.扩展名`
- 备份文件保存在原文件相同目录

### 验证机制

工具会验证：
- 配置格式正确性
- 文件更新成功性
- Git 配置正确性
- Markdown 结构完整性

## 获取帮助

如果遇到本指南未涵盖的问题：

1. 查看工具输出的错误信息
2. 检查备份文件
3. 查看 GitHub Issues
4. 联系原作者或社区

## 许可证

本工具遵循 MIT 许可证。

---

**祝你的项目顺利！** 🎉
