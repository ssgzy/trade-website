// 演示配置开关。

/**
 * 是否启用本地演示账号表（IndexedDB，非真 SQL/无后端）。
 * 默认 false：登录/注册直接走演示用户（localStorage 持久化 currentUser）。
 * 改为 true：注册写入本地账号表、登录按邮箱匹配，实现"注册→同邮箱登录"连续体验。
 * 仍然纯本机、不出网络、不存密码明文。
 */
export const DEMO_LOCAL_ACCOUNTS = false;
