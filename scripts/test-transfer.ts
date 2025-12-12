#!/usr/bin/env node

/**
 * 测试转移工具的各个模块
 */

import { validateConfiguration } from './validator';
import { ProjectConfig } from './types';
import { readJsonFile } from './package-modifier';
import { createGitManager } from './git-manager';

async function testModules() {
  console.log('🧪 测试项目转移工具模块\n');

  // 测试 1: 配置验证
  console.log('测试 1: 配置验证');
  const testConfig: ProjectConfig = {
    projectName: 'test-project',
    description: '测试项目',
    githubUsername: 'testuser',
    repositoryName: 'test-repo',
    appId: 'com.test.app',
    productName: '测试应用',
    version: '1.0.0',
    author: 'Test User',
    license: 'MIT',
    clearHistory: false
  };

  const validation = validateConfiguration(testConfig);
  console.log(`  结果: ${validation.success ? '✅ 通过' : '❌ 失败'}`);
  if (validation.errors.length > 0) {
    console.log('  错误:', validation.errors);
  }
  console.log('');

  // 测试 2: 读取 package.json
  console.log('测试 2: 读取 package.json');
  try {
    const path = await import('path');
    const packagePath = path.join(process.cwd(), 'package.json');
    const packageData = await readJsonFile(packagePath);
    console.log(`  ✅ 成功读取 package.json`);
    console.log(`  当前项目名称: ${packageData.name}`);
    console.log(`  当前版本: ${packageData.version}`);
  } catch (error) {
    console.log(`  ❌ 读取失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
  console.log('');

  // 测试 3: Git 管理器
  console.log('测试 3: Git 管理器');
  try {
    const gitManager = createGitManager(process.cwd());
    const isRepo = await gitManager.isGitRepository();
    console.log(`  Git 仓库: ${isRepo ? '✅ 是' : '❌ 否'}`);

    if (isRepo) {
      const remote = await gitManager.getCurrentRemote();
      console.log(`  当前远程: ${remote || '(未设置)'}`);
      
      const branch = await gitManager.getCurrentBranch();
      console.log(`  当前分支: ${branch}`);
    }
  } catch (error) {
    console.log(`  ❌ Git 操作失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
  console.log('');

  console.log('✨ 模块测试完成！\n');
  console.log('💡 提示: 运行 "npm run transfer" 开始实际的项目转移');
}

// 运行测试
testModules().catch(error => {
  console.error('测试失败:', error);
  process.exit(1);
});

