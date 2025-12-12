/**
 * 项目配置接口
 * 用于存储项目所有权转移所需的所有配置信息
 */
export interface ProjectConfig {
  // 基本信息
  projectName: string;           // 新项目名称（package.json 中的 name）
  description: string;           // 项目描述
  
  // GitHub 信息
  githubUsername: string;        // GitHub 用户名
  repositoryName: string;        // 仓库名称
  
  // 应用配置
  appId: string;                 // 应用 ID (如 com.yourname.app)
  productName: string;           // 产品名称（显示名称）
  
  // 可选配置
  clearHistory?: boolean;        // 是否清理 Git 历史
  version?: string;              // 初始版本号
  author?: string;               // 作者信息
  license?: string;              // 许可证类型
}

/**
 * 验证结果接口
 * 用于返回配置验证的结果
 */
export interface ValidationResult {
  success: boolean;              // 验证是否成功
  errors: string[];              // 错误信息列表
  warnings: string[];            // 警告信息列表
}

/**
 * 文件变更记录接口
 * 用于跟踪文件修改历史
 */
export interface FileChange {
  filePath: string;              // 文件路径
  changeType: 'modify' | 'create' | 'delete';  // 变更类型
  oldContent?: string;           // 原始内容
  newContent?: string;           // 新内容
  timestamp: Date;               // 时间戳
}
