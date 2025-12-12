import * as fs from 'fs/promises';
import * as path from 'path';
import { ProjectConfig } from './types';
import { createBackup } from './package-modifier';

/**
 * 读取文本文件
 * @param filePath 文件路径
 * @returns 文件内容
 */
export async function readTextFile(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`读取文件失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 写入文本文件
 * @param filePath 文件路径
 * @param content 文件内容
 */
export async function writeTextFile(filePath: string, content: string): Promise<void> {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`写入文件失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 替换 README 中的项目标题
 * @param content README 内容
 * @param oldProjectName 旧项目名称（用于匹配）
 * @param newTitle 新标题
 * @returns 更新后的内容
 */
function replaceTitle(content: string, oldProjectName: string, newTitle: string): string {
  // 匹配第一个 # 标题
  const titleRegex = /^#\s+.+$/m;
  return content.replace(titleRegex, `# ${newTitle}`);
}

/**
 * 替换 README 中的项目描述
 * @param content README 内容
 * @param newDescription 新描述
 * @returns 更新后的内容
 */
function replaceDescription(content: string, oldDescription: string, newDescription: string): string {
  // 如果找到旧描述，直接替换
  if (oldDescription && content.includes(oldDescription)) {
    return content.replace(oldDescription, newDescription);
  }
  
  // 否则，替换标题后的第一段文本
  const lines = content.split('\n');
  let titleFound = false;
  let descriptionReplaced = false;
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('# ')) {
      titleFound = true;
      continue;
    }
    
    if (titleFound && lines[i].trim() !== '' && !lines[i].startsWith('#') && !descriptionReplaced) {
      lines[i] = newDescription;
      descriptionReplaced = true;
      break;
    }
  }
  
  return lines.join('\n');
}

/**
 * 替换 README 中的所有仓库链接
 * @param content README 内容
 * @param oldUsername 旧 GitHub 用户名
 * @param oldRepo 旧仓库名称
 * @param newUsername 新 GitHub 用户名
 * @param newRepo 新仓库名称
 * @returns 更新后的内容
 */
function replaceRepositoryLinks(
  content: string,
  oldUsername: string,
  oldRepo: string,
  newUsername: string,
  newRepo: string
): string {
  // 替换 GitHub 链接
  const oldRepoUrl = `https://github.com/${oldUsername}/${oldRepo}`;
  const newRepoUrl = `https://github.com/${newUsername}/${newRepo}`;
  
  // 全局替换所有出现的旧链接
  let updatedContent = content;
  
  // 替换完整 URL
  updatedContent = updatedContent.replace(new RegExp(oldRepoUrl, 'g'), newRepoUrl);
  
  // 替换 Markdown 链接格式 [text](url)
  const markdownLinkRegex = new RegExp(`\\[([^\\]]+)\\]\\(${oldRepoUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^)]*?)\\)`, 'g');
  updatedContent = updatedContent.replace(markdownLinkRegex, `[$1](${newRepoUrl}$2)`);
  
  // 替换用户名/仓库名格式
  const userRepoPattern = new RegExp(`${oldUsername}/${oldRepo}`, 'g');
  updatedContent = updatedContent.replace(userRepoPattern, `${newUsername}/${newRepo}`);
  
  return updatedContent;
}

/**
 * 验证 Markdown 结构完整性
 * @param originalContent 原始内容
 * @param updatedContent 更新后的内容
 * @returns 结构是否保持完整
 */
function verifyMarkdownStructure(originalContent: string, updatedContent: string): boolean {
  // 检查标题数量
  const originalHeadings = originalContent.match(/^#{1,6}\s+.+$/gm) || [];
  const updatedHeadings = updatedContent.match(/^#{1,6}\s+.+$/gm) || [];
  
  if (originalHeadings.length !== updatedHeadings.length) {
    console.warn(`⚠️  标题数量变化: ${originalHeadings.length} -> ${updatedHeadings.length}`);
    return false;
  }
  
  // 检查代码块数量
  const originalCodeBlocks = originalContent.match(/```/g) || [];
  const updatedCodeBlocks = updatedContent.match(/```/g) || [];
  
  if (originalCodeBlocks.length !== updatedCodeBlocks.length) {
    console.warn(`⚠️  代码块数量变化: ${originalCodeBlocks.length} -> ${updatedCodeBlocks.length}`);
    return false;
  }
  
  // 检查列表项数量（粗略检查）
  const originalListItems = originalContent.match(/^[\s]*[-*+]\s+/gm) || [];
  const updatedListItems = updatedContent.match(/^[\s]*[-*+]\s+/gm) || [];
  
  if (originalListItems.length !== updatedListItems.length) {
    console.warn(`⚠️  列表项数量变化: ${originalListItems.length} -> ${updatedListItems.length}`);
    return false;
  }
  
  return true;
}

/**
 * 更新 README.md 文件
 * @param filePath README.md 文件路径
 * @param config 项目配置
 * @param oldConfig 旧配置（用于查找和替换）
 * @param createBackupFile 是否创建备份（默认 true）
 */
export async function updateReadme(
  filePath: string,
  config: ProjectConfig,
  oldConfig: { username: string; repo: string; title?: string; description?: string },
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
    
    // 读取 README
    let content = await readTextFile(filePath);
    const originalContent = content;
    
    // 替换标题
    if (oldConfig.title) {
      content = replaceTitle(content, oldConfig.title, config.productName);
    }
    
    // 替换描述
    if (oldConfig.description) {
      content = replaceDescription(content, oldConfig.description, config.description);
    }
    
    // 替换所有仓库链接
    content = replaceRepositoryLinks(
      content,
      oldConfig.username,
      oldConfig.repo,
      config.githubUsername,
      config.repositoryName
    );
    
    // 验证结构完整性
    const structureIntact = verifyMarkdownStructure(originalContent, content);
    if (!structureIntact) {
      console.warn('⚠️  警告: README 结构可能发生了变化，请手动检查');
    }
    
    // 写入文件
    await writeTextFile(filePath, content);
    
    console.log('✅ README.md 更新成功！');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`更新 README.md 失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 验证 README 更新结果
 * @param filePath README.md 文件路径
 * @param config 项目配置
 * @param oldConfig 旧配置
 * @returns 验证是否通过
 */
export async function verifyReadmeUpdate(
  filePath: string,
  config: ProjectConfig,
  oldConfig: { username: string; repo: string }
): Promise<boolean> {
  try {
    const content = await readTextFile(filePath);
    
    // 检查是否还包含旧的仓库链接
    const oldRepoUrl = `https://github.com/${oldConfig.username}/${oldConfig.repo}`;
    if (content.includes(oldRepoUrl)) {
      console.error(`❌ README 中仍包含旧的仓库链接: ${oldRepoUrl}`);
      return false;
    }
    
    // 检查是否包含新的仓库链接
    const newRepoUrl = `https://github.com/${config.githubUsername}/${config.repositoryName}`;
    if (!content.includes(newRepoUrl)) {
      console.error(`❌ README 中未找到新的仓库链接: ${newRepoUrl}`);
      return false;
    }
    
    console.log('✅ README.md 验证通过！');
    return true;
  } catch (error) {
    console.error(`❌ 验证失败: ${error instanceof Error ? error.message : '未知错误'}`);
    return false;
  }
}

