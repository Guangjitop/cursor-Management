import simpleGit, { SimpleGit } from 'simple-git';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ProjectConfig } from './types';

/**
 * Git 操作管理器类
 */
export class GitManager {
  private git: SimpleGit;
  private repoPath: string;

  constructor(repoPath: string = process.cwd()) {
    this.repoPath = repoPath;
    this.git = simpleGit(repoPath);
  }

  /**
   * 检查是否是有效的 Git 仓库
   */
  async isGitRepository(): Promise<boolean> {
    try {
      await this.git.status();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * 获取当前远程仓库 URL
   * @param remoteName 远程名称（默认 'origin'）
   */
  async getCurrentRemote(remoteName: string = 'origin'): Promise<string | null> {
    try {
      const remotes = await this.git.getRemotes(true);
      const remote = remotes.find(r => r.name === remoteName);
      return remote?.refs.fetch || null;
    } catch (error) {
      console.error(`获取远程仓库失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return null;
    }
  }

  /**
   * 更新远程仓库 URL
   * @param newUrl 新的远程仓库 URL
   * @param remoteName 远程名称（默认 'origin'）
   */
  async updateRemote(newUrl: string, remoteName: string = 'origin'): Promise<void> {
    try {
      // 检查远程是否存在
      const remotes = await this.git.getRemotes();
      const remoteExists = remotes.some(r => r.name === remoteName);

      if (remoteExists) {
        // 更新现有远程
        await this.git.remote(['set-url', remoteName, newUrl]);
      } else {
        // 添加新远程
        await this.git.addRemote(remoteName, newUrl);
      }

      console.log(`✅ 远程仓库已更新: ${remoteName} -> ${newUrl}`);
    } catch (error) {
      throw new Error(`更新远程仓库失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 验证远程仓库配置
   * @param expectedUrl 期望的 URL
   * @param remoteName 远程名称（默认 'origin'）
   */
  async verifyRemote(expectedUrl: string, remoteName: string = 'origin'): Promise<boolean> {
    try {
      const currentUrl = await this.getCurrentRemote(remoteName);
      
      if (!currentUrl) {
        console.error(`❌ 未找到远程仓库: ${remoteName}`);
        return false;
      }

      // 规范化 URL 进行比较（移除 .git 后缀，统一协议）
      const normalizeUrl = (url: string) => {
        return url
          .replace(/\.git$/, '')
          .replace(/^git@github\.com:/, 'https://github.com/')
          .replace(/^git\+https:\/\//, 'https://');
      };

      const normalizedCurrent = normalizeUrl(currentUrl);
      const normalizedExpected = normalizeUrl(expectedUrl);

      if (normalizedCurrent === normalizedExpected) {
        console.log(`✅ 远程仓库验证通过: ${remoteName}`);
        return true;
      } else {
        console.error(`❌ 远程仓库 URL 不匹配:`);
        console.error(`   期望: ${normalizedExpected}`);
        console.error(`   实际: ${normalizedCurrent}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ 验证失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    }
  }

  /**
   * 删除 .git 目录
   */
  async removeGitDirectory(): Promise<void> {
    try {
      const gitDir = path.join(this.repoPath, '.git');
      await fs.rm(gitDir, { recursive: true, force: true });
      console.log('✅ .git 目录已删除');
    } catch (error) {
      throw new Error(`删除 .git 目录失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 重新初始化 Git 仓库
   */
  async reinitializeRepository(): Promise<void> {
    try {
      await this.git.init();
      console.log('✅ Git 仓库已重新初始化');
    } catch (error) {
      throw new Error(`初始化仓库失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 创建初始提交
   * @param message 提交消息
   */
  async createInitialCommit(message: string = 'Initial commit'): Promise<void> {
    try {
      // 添加所有文件
      await this.git.add('.');
      
      // 创建提交
      await this.git.commit(message);
      
      console.log(`✅ 已创建初始提交: ${message}`);
    } catch (error) {
      throw new Error(`创建提交失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 清理 Git 历史（删除 .git 并重新初始化）
   * @param config 项目配置
   * @param createInitialCommitFlag 是否创建初始提交
   */
  async clearHistory(config: ProjectConfig, createInitialCommitFlag: boolean = true): Promise<void> {
    try {
      console.log('\n⚠️  警告: 即将清理 Git 历史记录！');
      console.log('这将删除所有提交历史，此操作不可逆。\n');

      // 删除 .git 目录
      await this.removeGitDirectory();

      // 重新初始化
      await this.reinitializeRepository();

      // 设置远程仓库
      const newRepoUrl = `https://github.com/${config.githubUsername}/${config.repositoryName}.git`;
      await this.updateRemote(newRepoUrl);

      // 创建初始提交
      if (createInitialCommitFlag) {
        await this.createInitialCommit(`Initial commit - ${config.productName}`);
      }

      console.log('✅ Git 历史已清理完成！');
    } catch (error) {
      throw new Error(`清理历史失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 获取当前分支名称
   */
  async getCurrentBranch(): Promise<string> {
    try {
      const status = await this.git.status();
      return status.current || 'main';
    } catch (error) {
      return 'main';
    }
  }

  /**
   * 显示 Git 状态摘要
   */
  async showStatus(): Promise<void> {
    try {
      const status = await this.git.status();
      const remote = await this.getCurrentRemote();

      console.log('\n=== Git 状态 ===');
      console.log(`当前分支: ${status.current || '(无)'}`);
      console.log(`远程仓库: ${remote || '(未设置)'}`);
      console.log(`修改的文件: ${status.modified.length}`);
      console.log(`未跟踪的文件: ${status.not_added.length}`);
      console.log('================\n');
    } catch (error) {
      console.error('无法获取 Git 状态');
    }
  }
}

/**
 * 创建 Git 管理器实例
 * @param repoPath 仓库路径（默认当前目录）
 */
export function createGitManager(repoPath?: string): GitManager {
  return new GitManager(repoPath);
}

