#!/usr/bin/env node

import * as readline from 'readline';
import * as path from 'path';
import { collectConfiguration, loadConfigFromFile } from './config-collector';
import { ProjectConfig } from './types';
import { updatePackageJson, verifyPackageJsonUpdate } from './package-modifier';
import { updateReadme, verifyReadmeUpdate } from './readme-modifier';
import { createGitManager } from './git-manager';

/**
 * 提问并获取用户确认
 */
function confirm(question: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      const normalized = answer.trim().toLowerCase();
      resolve(normalized === 'y' || normalized === 'yes' || normalized === '');
    });
  });
}

/**
 * 执行文件更新操作
 */
async function performUpdates(config: ProjectConfig): Promise<boolean> {
  try {
    const projectRoot = process.cwd();
    const packageJsonPath = path.join(projectRoot, 'package.json');
    const readmePath = path.join(projectRoot, 'README.md');

    console.log('\n📝 开始更新文件...\n');

    // 1. 更新 package.json
    console.log('1️⃣  更新 package.json...');
    await updatePackageJson(packageJsonPath, config);
    const packageVerified = await verifyPackageJsonUpdate(packageJsonPath, config);
    if (!packageVerified) {
      throw new Error('package.json 验证失败');
    }

    // 2. 更新 README.md
    console.log('\n2️⃣  更新 README.md...');
    // 从当前 package.json 读取旧配置
    const { readJsonFile } = await import('./package-modifier');
    const oldPackageJson = await readJsonFile(packageJsonPath);
    const oldRepoUrl = oldPackageJson.repository?.url || '';
    const oldMatch = oldRepoUrl.match(/github\.com[/:]([\w-]+)\/([\w-]+)/);
    
    if (oldMatch) {
      const oldConfig = {
        username: oldMatch[1],
        repo: oldMatch[2].replace(/\.git$/, ''),
        title: oldPackageJson.description,
        description: oldPackageJson.description
      };

      await updateReadme(readmePath, config, oldConfig);
      const readmeVerified = await verifyReadmeUpdate(readmePath, config, oldConfig);
      if (!readmeVerified) {
        console.warn('⚠️  README.md 验证未完全通过，请手动检查');
      }
    } else {
      console.warn('⚠️  无法从 package.json 获取旧仓库信息，跳过 README 更新');
    }

    return true;
  } catch (error) {
    console.error(`\n❌ 文件更新失败: ${error instanceof Error ? error.message : '未知错误'}`);
    return false;
  }
}

/**
 * 执行 Git 操作
 */
async function performGitOperations(config: ProjectConfig): Promise<boolean> {
  try {
    const gitManager = createGitManager();

    // 检查是否是 Git 仓库
    const isRepo = await gitManager.isGitRepository();
    if (!isRepo) {
      console.warn('⚠️  当前目录不是 Git 仓库，跳过 Git 操作');
      return true;
    }

    console.log('\n3️⃣  更新 Git 配置...');

    // 显示当前状态
    await gitManager.showStatus();

    if (config.clearHistory) {
      // 清理历史
      console.log('\n4️⃣  清理 Git 历史...');
      const confirmClear = await confirm('确认要清理 Git 历史吗？这将删除所有提交记录 (y/N): ');
      
      if (confirmClear) {
        await gitManager.clearHistory(config);
      } else {
        console.log('已跳过历史清理');
        // 仅更新远程仓库
        const newRepoUrl = `https://github.com/${config.githubUsername}/${config.repositoryName}.git`;
        await gitManager.updateRemote(newRepoUrl);
        await gitManager.verifyRemote(newRepoUrl);
      }
    } else {
      // 仅更新远程仓库
      const newRepoUrl = `https://github.com/${config.githubUsername}/${config.repositoryName}.git`;
      await gitManager.updateRemote(newRepoUrl);
      await gitManager.verifyRemote(newRepoUrl);
    }

    return true;
  } catch (error) {
    console.error(`\n❌ Git 操作失败: ${error instanceof Error ? error.message : '未知错误'}`);
    return false;
  }
}

/**
 * 显示完成摘要
 */
function showCompletionSummary(config: ProjectConfig): void {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                  ✨ 转移完成！                            ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  console.log('📋 操作摘要：');
  console.log(`  ✅ 项目名称: ${config.projectName}`);
  console.log(`  ✅ GitHub 仓库: ${config.githubUsername}/${config.repositoryName}`);
  console.log(`  ✅ 应用 ID: ${config.appId}`);
  console.log(`  ✅ 产品名称: ${config.productName}`);

  console.log('\n📝 下一步操作：\n');
  console.log('1. 检查修改的文件，确保一切正常');
  console.log('2. 在 GitHub 上创建新仓库（如果还没有）');
  console.log('3. 推送代码到新仓库：');
  
  if (config.clearHistory) {
    console.log('   git push -u origin main --force');
  } else {
    console.log('   git push -u origin main');
  }
  
  console.log('\n4. 更新项目图标和其他资源文件（如需要）');
  console.log('5. 测试构建：npm run electron:build');
  console.log('\n🎉 祝你的项目顺利！\n');
}

/**
 * 主函数
 */
async function main() {
  try {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║        项目所有权转移工具 v1.0.0                          ║');
    console.log('║   将克隆的项目转换为你自己的项目                          ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // 检查命令行参数
    let config: ProjectConfig;
    const args = process.argv.slice(2);
    const configFileIndex = args.indexOf('--config');

    if (configFileIndex !== -1 && args[configFileIndex + 1]) {
      // 从配置文件加载
      const configFilePath = args[configFileIndex + 1];
      console.log(`📄 从配置文件加载: ${configFilePath}\n`);
      config = await loadConfigFromFile(configFilePath);
    } else {
      // 交互式收集配置
      config = await collectConfiguration();
    }

    console.log('\n📝 配置收集完成！');
    console.log('\n下一步将执行以下操作：');
    console.log('  1. 更新 package.json 配置');
    console.log('  2. 更新 README.md 文档');
    console.log('  3. 更新 Git 远程仓库');
    if (config.clearHistory) {
      console.log('  4. 清理 Git 历史记录');
    }
    console.log('\n⚠️  注意：这些操作将修改项目文件，建议先备份！\n');

    // 确认执行
    const shouldProceed = await confirm('确认继续？(Y/n): ');
    if (!shouldProceed) {
      console.log('\n已取消操作。');
      process.exit(0);
    }

    // 执行文件更新
    const filesUpdated = await performUpdates(config);
    if (!filesUpdated) {
      throw new Error('文件更新失败');
    }

    // 执行 Git 操作
    const gitUpdated = await performGitOperations(config);
    if (!gitUpdated) {
      console.warn('⚠️  Git 操作未完全成功，请手动检查');
    }

    // 显示完成摘要
    showCompletionSummary(config);

  } catch (error) {
    if (error instanceof Error) {
      console.error(`\n❌ 错误: ${error.message}`);
    } else {
      console.error('\n❌ 发生未知错误');
    }
    process.exit(1);
  }
}

// 运行主函数
main();

export { main };
