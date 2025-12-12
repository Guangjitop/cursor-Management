#!/usr/bin/env node

import { validateConfiguration, createDefaultConfig } from './validator';
import { ProjectConfig } from './types';

/**
 * 测试配置验证功能
 */
function testValidation() {
  console.log('🧪 测试配置验证功能\n');
  
  // 测试 1: 有效配置
  console.log('测试 1: 有效配置');
  const validConfig: ProjectConfig = {
    projectName: 'cursor-account-manager',
    description: 'Cursor 账号管理器',
    githubUsername: 'Guangjitop',
    repositoryName: 'cursor-账号管理器',
    appId: 'com.guangjitop.cursor-manager',
    productName: 'Cursor账号管理器',
    version: '1.0.0',
    author: 'Guangjitop',
    license: 'MIT',
    clearHistory: false
  };
  
  const result1 = validateConfiguration(validConfig);
  console.log(`  结果: ${result1.success ? '✅ 通过' : '❌ 失败'}`);
  if (result1.errors.length > 0) {
    console.log('  错误:', result1.errors);
  }
  if (result1.warnings.length > 0) {
    console.log('  警告:', result1.warnings);
  }
  console.log('');
  
  // 测试 2: 无效的项目名称
  console.log('测试 2: 无效的项目名称（包含大写字母）');
  const invalidConfig1: ProjectConfig = {
    ...validConfig,
    projectName: 'CursorManager'  // 包含大写字母
  };
  
  const result2 = validateConfiguration(invalidConfig1);
  console.log(`  结果: ${result2.success ? '✅ 通过' : '❌ 失败（预期）'}`);
  if (result2.errors.length > 0) {
    console.log('  错误:', result2.errors);
  }
  console.log('');
  
  // 测试 3: 无效的 GitHub 用户名
  console.log('测试 3: 无效的 GitHub 用户名（以连字符开头）');
  const invalidConfig2: ProjectConfig = {
    ...validConfig,
    githubUsername: '-invalid'  // 以连字符开头
  };
  
  const result3 = validateConfiguration(invalidConfig2);
  console.log(`  结果: ${result3.success ? '✅ 通过' : '❌ 失败（预期）'}`);
  if (result3.errors.length > 0) {
    console.log('  错误:', result3.errors);
  }
  console.log('');
  
  // 测试 4: 无效的应用 ID
  console.log('测试 4: 无效的应用 ID（格式错误）');
  const invalidConfig3: ProjectConfig = {
    ...validConfig,
    appId: 'invalid-app-id'  // 不是反向域名格式
  };
  
  const result4 = validateConfiguration(invalidConfig3);
  console.log(`  结果: ${result4.success ? '✅ 通过' : '❌ 失败（预期）'}`);
  if (result4.errors.length > 0) {
    console.log('  错误:', result4.errors);
  }
  console.log('');
  
  // 测试 5: 无效的版本号
  console.log('测试 5: 无效的版本号');
  const invalidConfig4: ProjectConfig = {
    ...validConfig,
    version: 'v1.0'  // 不是语义化版本
  };
  
  const result5 = validateConfiguration(invalidConfig4);
  console.log(`  结果: ${result5.success ? '✅ 通过' : '❌ 失败（预期）'}`);
  if (result5.errors.length > 0) {
    console.log('  错误:', result5.errors);
  }
  console.log('');
  
  // 测试 6: 缺少可选字段（应该有警告）
  console.log('测试 6: 缺少可选字段');
  const configWithWarnings: ProjectConfig = {
    projectName: 'test-project',
    description: '',  // 空描述
    githubUsername: 'testuser',
    repositoryName: 'test-repo',
    appId: 'com.test.app',
    productName: 'Test App'
  };
  
  const result6 = validateConfiguration(configWithWarnings);
  console.log(`  结果: ${result6.success ? '✅ 通过' : '❌ 失败'}`);
  if (result6.warnings.length > 0) {
    console.log('  警告:', result6.warnings);
  }
  console.log('');
  
  console.log('✨ 测试完成！\n');
}

// 运行测试
testValidation();
