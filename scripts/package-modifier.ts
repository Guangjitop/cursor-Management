import * as fs from 'fs/promises';
import * as path from 'path';
import { ProjectConfig } from './types';

/**
 * 备份结果接口
 */
interface BackupResult {
  success: boolean;
  backupPath?: string;
  error?: string;
}

/**
 * 读取 JSON 文件
 * @param filePath 文件路径
 * @returns 解析后的 JSON 对象
 */
export async function readJsonFile(filePath: string): Promise<any> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`读取 JSON 文件失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 写入 JSON 文件（保持格式）
 * @param filePath 文件路径
 * @param data JSON 数据
 */
export async function writeJsonFile(filePath: string, data: any): Promise<void> {
  try {
    // 使用 2 空格缩进，保持格式美观
    const content = JSON.stringify(data, null, 2);
    await fs.writeFile(filePath, content + '\n', 'utf-8');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`写入 JSON 文件失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 创建文件备份
 * @param filePath 要备份的文件路径
 * @returns 备份结果
 */
export async function createBackup(filePath: string): Promise<BackupResult> {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = path.dirname(filePath);
    const ext = path.extname(filePath);
    const base = path.basename(filePath, ext);
    const backupPath = path.join(dir, `${base}.backup-${timestamp}${ext}`);
    
    await fs.copyFile(filePath, backupPath);
    
    return {
      success: true,
      backupPath
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '未知错误'
    };
  }
}

/**
 * 更新 package.json 的顶层字段
 * @param packageData package.json 数据对象
 * @param config 项目配置
 */
function updateTopLevelFields(packageData: any, config: ProjectConfig): void {
  // 更新基本字段
  packageData.name = config.projectName;
  packageData.description = config.description;
  
  // 更新版本号（如果提供）
  if (config.version) {
    packageData.version = config.version;
  }
  
  // 更新作者（如果提供）
  if (config.author) {
    packageData.author = config.author;
  }
  
  // 更新许可证（如果提供）
  if (config.license) {
    packageData.license = config.license;
  }
  
  // 更新仓库信息
  const repoUrl = `https://github.com/${config.githubUsername}/${config.repositoryName}`;
  packageData.repository = {
    type: 'git',
    url: repoUrl
  };
  
  // 更新主页
  packageData.homepage = repoUrl;
}

/**
 * 更新 package.json 的嵌套字段（build 配置）
 * @param packageData package.json 数据对象
 * @param config 项目配置
 */
function updateBuildFields(packageData: any, config: ProjectConfig): void {
  // 确保 build 对象存在
  if (!packageData.build) {
    packageData.build = {};
  }
  
  // 更新 appId
  packageData.build.appId = config.appId;
  
  // 更新 productName
  packageData.build.productName = config.productName;
  
  // 更新 artifactName（使用新的 productName）
  packageData.build.artifactName = `\${productName}-setup-\${version}.\${ext}`;
  
  // 更新 publish 配置
  if (!packageData.build.publish) {
    packageData.build.publish = [{}];
  }
  
  if (Array.isArray(packageData.build.publish) && packageData.build.publish.length > 0) {
    packageData.build.publish[0].provider = 'github';
    packageData.build.publish[0].owner = config.githubUsername;
    packageData.build.publish[0].repo = config.repositoryName;
  }
  
  // 更新 nsis 配置中的 shortcutName（如果存在）
  if (packageData.build.nsis && packageData.build.nsis.shortcutName) {
    packageData.build.nsis.shortcutName = config.productName;
  }
}

/**
 * 更新 package.json 文件
 * @param filePath package.json 文件路径
 * @param config 项目配置
 * @param createBackupFile 是否创建备份（默认 true）
 */
export async function updatePackageJson(
  filePath: string,
  config: ProjectConfig,
  createBackupFile: boolean = true
): Promise<void> {
  try {
    // 创建备份
    if (createBackupFile) {
      const backupResult = await createBackup(filePath);
      if (!backupResult.success) {
        throw new Error(`创建备份失败: ${backupResult.error}`);
      }
      console.log(`✅ 已创建备份: ${backupResult.backupPath}`);
    }
    
    // 读取 package.json
    const packageData = await readJsonFile(filePath);
    
    // 更新字段
    updateTopLevelFields(packageData, config);
    updateBuildFields(packageData, config);
    
    // 写入文件
    await writeJsonFile(filePath, packageData);
    
    console.log('✅ package.json 更新成功！');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`更新 package.json 失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 验证 package.json 更新结果
 * @param filePath package.json 文件路径
 * @param config 项目配置
 * @returns 验证是否通过
 */
export async function verifyPackageJsonUpdate(
  filePath: string,
  config: ProjectConfig
): Promise<boolean> {
  try {
    const packageData = await readJsonFile(filePath);
    
    // 验证顶层字段
    if (packageData.name !== config.projectName) {
      console.error(`❌ name 字段不匹配: 期望 ${config.projectName}, 实际 ${packageData.name}`);
      return false;
    }
    
    if (packageData.description !== config.description) {
      console.error(`❌ description 字段不匹配`);
      return false;
    }
    
    // 验证仓库 URL
    const expectedRepoUrl = `https://github.com/${config.githubUsername}/${config.repositoryName}`;
    if (packageData.repository?.url !== expectedRepoUrl) {
      console.error(`❌ repository.url 不匹配`);
      return false;
    }
    
    if (packageData.homepage !== expectedRepoUrl) {
      console.error(`❌ homepage 不匹配`);
      return false;
    }
    
    // 验证 build 字段
    if (packageData.build?.appId !== config.appId) {
      console.error(`❌ build.appId 不匹配`);
      return false;
    }
    
    if (packageData.build?.productName !== config.productName) {
      console.error(`❌ build.productName 不匹配`);
      return false;
    }
    
    // 验证 publish 配置
    if (Array.isArray(packageData.build?.publish) && packageData.build.publish.length > 0) {
      const publishConfig = packageData.build.publish[0];
      if (publishConfig.owner !== config.githubUsername) {
        console.error(`❌ build.publish[0].owner 不匹配`);
        return false;
      }
      if (publishConfig.repo !== config.repositoryName) {
        console.error(`❌ build.publish[0].repo 不匹配`);
        return false;
      }
    }
    
    console.log('✅ package.json 验证通过！');
    return true;
  } catch (error) {
    console.error(`❌ 验证失败: ${error instanceof Error ? error.message : '未知错误'}`);
    return false;
  }
}

