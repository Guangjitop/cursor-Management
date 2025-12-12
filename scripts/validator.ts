import { ProjectConfig, ValidationResult } from './types';

/**
 * 验证项目名称格式
 * npm 包名规则：小写字母、数字、连字符、下划线，不能以点或下划线开头
 */
function validateProjectName(name: string): string[] {
  const errors: string[] = [];
  
  if (!name || name.trim().length === 0) {
    errors.push('项目名称不能为空');
    return errors;
  }
  
  // npm 包名规则
  const npmNameRegex = /^(?!\.)[a-z0-9@\-_\.\/]+$/;
  if (!npmNameRegex.test(name)) {
    errors.push('项目名称格式无效。应使用小写字母、数字、连字符或下划线');
  }
  
  if (name.length > 214) {
    errors.push('项目名称过长（最多 214 个字符）');
  }
  
  return errors;
}

/**
 * 验证 GitHub 用户名格式
 * GitHub 用户名规则：字母、数字、连字符，不能以连字符开头或结尾，最多 39 个字符
 */
function validateGithubUsername(username: string): string[] {
  const errors: string[] = [];
  
  if (!username || username.trim().length === 0) {
    errors.push('GitHub 用户名不能为空');
    return errors;
  }
  
  const githubUsernameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
  if (!githubUsernameRegex.test(username)) {
    errors.push('GitHub 用户名格式无效。应使用字母、数字或连字符，不能以连字符开头或结尾');
  }
  
  if (username.length > 39) {
    errors.push('GitHub 用户名过长（最多 39 个字符）');
  }
  
  return errors;
}

/**
 * 验证仓库名称格式
 * GitHub 仓库名规则：字母、数字、连字符、下划线、点，不能为空
 */
function validateRepositoryName(repoName: string): string[] {
  const errors: string[] = [];
  
  if (!repoName || repoName.trim().length === 0) {
    errors.push('仓库名称不能为空');
    return errors;
  }
  
  // GitHub 允许中文等 Unicode 字符，所以这里放宽限制
  if (repoName.length > 100) {
    errors.push('仓库名称过长（建议不超过 100 个字符）');
  }
  
  return errors;
}

/**
 * 验证应用 ID 格式
 * 应用 ID 格式：反向域名格式，如 com.example.app
 */
function validateAppId(appId: string): string[] {
  const errors: string[] = [];
  
  if (!appId || appId.trim().length === 0) {
    errors.push('应用 ID 不能为空');
    return errors;
  }
  
  const appIdRegex = /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/;
  if (!appIdRegex.test(appId)) {
    errors.push('应用 ID 格式无效。应使用反向域名格式，如 com.example.app');
  }
  
  return errors;
}

/**
 * 验证产品名称
 * 产品名称可以包含空格和特殊字符，但不能为空
 */
function validateProductName(productName: string): string[] {
  const errors: string[] = [];
  
  if (!productName || productName.trim().length === 0) {
    errors.push('产品名称不能为空');
    return errors;
  }
  
  if (productName.length > 100) {
    errors.push('产品名称过长（建议不超过 100 个字符）');
  }
  
  return errors;
}

/**
 * 验证版本号格式（可选）
 * 使用语义化版本格式：major.minor.patch
 */
function validateVersion(version?: string): string[] {
  const errors: string[] = [];
  
  if (!version) {
    return errors; // 版本号是可选的
  }
  
  const versionRegex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/;
  if (!versionRegex.test(version)) {
    errors.push('版本号格式无效。应使用语义化版本格式，如 1.0.0');
  }
  
  return errors;
}

/**
 * 验证完整的项目配置
 * @param config 项目配置对象
 * @returns 验证结果
 */
export function validateConfiguration(config: ProjectConfig): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // 验证必填字段
  errors.push(...validateProjectName(config.projectName));
  errors.push(...validateGithubUsername(config.githubUsername));
  errors.push(...validateRepositoryName(config.repositoryName));
  errors.push(...validateAppId(config.appId));
  errors.push(...validateProductName(config.productName));
  
  // 验证描述
  if (!config.description || config.description.trim().length === 0) {
    warnings.push('建议提供项目描述');
  }
  
  // 验证可选字段
  errors.push(...validateVersion(config.version));
  
  // 检查作者信息
  if (!config.author || config.author.trim().length === 0) {
    warnings.push('建议提供作者信息');
  }
  
  // 检查许可证
  if (!config.license || config.license.trim().length === 0) {
    warnings.push('建议指定许可证类型');
  }
  
  return {
    success: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * 创建默认配置（用于示例）
 */
export function createDefaultConfig(): Partial<ProjectConfig> {
  return {
    projectName: '',
    description: '',
    githubUsername: '',
    repositoryName: '',
    appId: 'com.example.app',
    productName: '',
    clearHistory: false,
    version: '1.0.0',
    license: 'MIT'
  };
}
