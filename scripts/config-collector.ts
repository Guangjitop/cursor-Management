import * as readline from 'readline';
import { ProjectConfig } from './types';
import { validateConfiguration } from './validator';

/**
 * 创建 readline 接口
 */
function createInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

/**
 * 提问并获取用户输入
 */
function question(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
}

/**
 * 显示当前配置
 */
function displayConfig(config: Partial<ProjectConfig>): void {
  console.log('\n=== 当前配置 ===');
  console.log(`项目名称: ${config.projectName || '(未设置)'}`);
  console.log(`项目描述: ${config.description || '(未设置)'}`);
  console.log(`GitHub 用户名: ${config.githubUsername || '(未设置)'}`);
  console.log(`仓库名称: ${config.repositoryName || '(未设置)'}`);
  console.log(`应用 ID: ${config.appId || '(未设置)'}`);
  console.log(`产品名称: ${config.productName || '(未设置)'}`);
  console.log(`版本号: ${config.version || '(未设置)'}`);
  console.log(`作者: ${config.author || '(未设置)'}`);
  console.log(`许可证: ${config.license || '(未设置)'}`);
  console.log(`清理 Git 历史: ${config.clearHistory ? '是' : '否'}`);
  console.log('================\n');
}

/**
 * 交互式收集配置信息
 */
export async function collectConfiguration(): Promise<ProjectConfig> {
  const rl = createInterface();
  
  console.log('\n🚀 项目所有权转移配置向导\n');
  console.log('请提供以下信息以配置你的新项目：\n');
  
  try {
    // 收集基本信息
    const projectName = await question(rl, '项目名称 (package.json name): ');
    const description = await question(rl, '项目描述: ');
    
    // 收集 GitHub 信息
    const githubUsername = await question(rl, 'GitHub 用户名: ');
    const repositoryName = await question(rl, '仓库名称: ');
    
    // 收集应用配置
    const appId = await question(rl, '应用 ID (如 com.yourname.app): ');
    const productName = await question(rl, '产品名称 (显示名称): ');
    
    // 收集可选信息
    const version = await question(rl, '版本号 (默认 1.0.0): ') || '1.0.0';
    const author = await question(rl, '作者 (可选): ');
    const license = await question(rl, '许可证 (默认 MIT): ') || 'MIT';
    
    const clearHistoryInput = await question(rl, '是否清理 Git 历史？(y/N): ');
    const clearHistory = clearHistoryInput.toLowerCase() === 'y' || clearHistoryInput.toLowerCase() === 'yes';
    
    // 构建配置对象
    const config: ProjectConfig = {
      projectName,
      description,
      githubUsername,
      repositoryName,
      appId,
      productName,
      version,
      author,
      license,
      clearHistory
    };
    
    // 显示配置
    displayConfig(config);
    
    // 验证配置
    const validation = validateConfiguration(config);
    
    if (!validation.success) {
      console.log('❌ 配置验证失败：\n');
      validation.errors.forEach(error => console.log(`  - ${error}`));
      console.log('');
      rl.close();
      throw new Error('配置验证失败');
    }
    
    if (validation.warnings.length > 0) {
      console.log('⚠️  警告：\n');
      validation.warnings.forEach(warning => console.log(`  - ${warning}`));
      console.log('');
    }
    
    // 确认配置
    const confirm = await question(rl, '确认使用此配置？(Y/n): ');
    if (confirm.toLowerCase() === 'n' || confirm.toLowerCase() === 'no') {
      console.log('已取消配置。');
      rl.close();
      throw new Error('用户取消配置');
    }
    
    console.log('\n✅ 配置已确认！\n');
    rl.close();
    
    return config;
    
  } catch (error) {
    rl.close();
    throw error;
  }
}

/**
 * 从命令行参数或环境变量加载配置（用于自动化）
 */
export function loadConfigFromEnv(): Partial<ProjectConfig> {
  return {
    projectName: process.env.PROJECT_NAME,
    description: process.env.PROJECT_DESCRIPTION,
    githubUsername: process.env.GITHUB_USERNAME,
    repositoryName: process.env.REPOSITORY_NAME,
    appId: process.env.APP_ID,
    productName: process.env.PRODUCT_NAME,
    version: process.env.VERSION,
    author: process.env.AUTHOR,
    license: process.env.LICENSE,
    clearHistory: process.env.CLEAR_HISTORY === 'true'
  };
}

/**
 * 从 JSON 文件加载配置
 */
export async function loadConfigFromFile(filePath: string): Promise<ProjectConfig> {
  const fs = await import('fs/promises');
  const content = await fs.readFile(filePath, 'utf-8');
  const config = JSON.parse(content) as ProjectConfig;
  
  // 验证配置
  const validation = validateConfiguration(config);
  if (!validation.success) {
    throw new Error(`配置文件验证失败：\n${validation.errors.join('\n')}`);
  }
  
  return config;
}
