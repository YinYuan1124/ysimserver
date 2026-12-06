import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

export type Language = "en" | "zh"

const STORAGE_KEY = "app_language"

const en = {
  "common.appName": "Full Stack FastAPI Template",
  "common.language": "Language",
  "common.english": "English",
  "common.chinese": "中文",
  "common.appearance": "Appearance",
  "common.toggleTheme": "Toggle theme",
  "common.light": "Light",
  "common.dark": "Dark",
  "common.system": "System",
  "common.close": "Close",
  "common.actions": "Actions",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.na": "N/A",
  "common.you": "You",
  "common.userDefault": "User",
  "common.copyId": "Copy ID",
  "common.showPassword": "Show password",
  "common.hidePassword": "Hide password",
  "common.success": "Success!",
  "common.error": "Something went wrong!",
  "common.somethingWentWrong": "Something went wrong.",
  "common.toggleSidebar": "Toggle Sidebar",
  "common.collapseSidebar": "Collapse Sidebar",
  "common.openSidebar": "Open Sidebar",
  "common.sidebar": "Sidebar",
  "common.sidebarDescription": "Displays the mobile sidebar.",

  "auth.email": "Email",
  "auth.password": "Password",
  "auth.fullName": "Full Name",
  "auth.confirmPassword": "Confirm Password",
  "auth.newPassword": "New Password",
  "auth.currentPassword": "Current Password",
  "auth.setPassword": "Set Password",
  "auth.login": "Log In",
  "auth.logout": "Log Out",
  "auth.signup": "Sign Up",
  "auth.forgotPassword": "Forgot your password?",

  "validation.invalidEmail": "Invalid email address",
  "validation.passwordRequired": "Password is required",
  "validation.passwordMin": "Password must be at least 8 characters",
  "validation.confirmRequired": "Password confirmation is required",
  "validation.passwordMismatch": "The passwords don't match",
  "validation.fullNameRequired": "Full Name is required",
  "validation.confirmYourPassword": "Please confirm your password",
  "validation.titleRequired": "Title is required",

  "pageTitle.login": "Log In - FastAPI Template",
  "pageTitle.signup": "Sign Up - FastAPI Template",
  "pageTitle.recover": "Recover Password - FastAPI Template",
  "pageTitle.reset": "Reset Password - FastAPI Template",
  "pageTitle.dashboard": "Dashboard - FastAPI Template",
  "pageTitle.items": "Items - FastAPI Template",
  "pageTitle.admin": "Admin - FastAPI Template",
  "pageTitle.settings": "Settings - FastAPI Template",

  "login.title": "Login to your account",
  "login.noAccount": "Don't have an account yet?",
  "login.signupLink": "Sign up",
  "signup.title": "Create an account",
  "signup.haveAccount": "Already have an account?",
  "signup.loginLink": "Log in",
  "recover.title": "Password Recovery",
  "recover.success": "Password recovery email sent successfully",
  "recover.continue": "Continue",
  "recover.remember": "Remember your password?",
  "reset.title": "Reset Password",
  "reset.success": "Password updated successfully",
  "reset.submit": "Reset Password",

  "nav.dashboard": "Dashboard",
  "nav.items": "Items",
  "nav.admin": "Admin",

  "user.settings": "User Settings",
  "user.logout": "Log Out",

  "dashboard.greeting": "Hi, {name} 👋",
  "dashboard.welcome": "Welcome back, nice to see you again!!!",

  "items.title": "Items",
  "items.subtitle": "Create and manage your items",
  "items.emptyTitle": "You don't have any items yet",
  "items.emptyDescription": "Add a new item to get started",
  "items.add": "Add Item",
  "items.edit": "Edit Item",
  "items.delete": "Delete Item",
  "items.addDescription": "Fill in the details to add a new item.",
  "items.editDescription": "Update the item details below.",
  "items.deleteDescription":
    "This item will be permanently deleted. Are you sure? You will not be able to undo this action.",
  "items.created": "Item created successfully",
  "items.updated": "Item updated successfully",
  "items.deleted": "The item was deleted successfully",
  "items.titleLabel": "Title",
  "items.descriptionLabel": "Description",
  "items.noDescription": "No description",
  "items.titlePlaceholder": "Title",
  "items.descriptionPlaceholder": "Description",

  "admin.title": "Users",
  "admin.subtitle": "Manage user accounts and permissions",
  "admin.addUser": "Add User",
  "admin.addDescription":
    "Fill in the form below to add a new user to the system.",
  "admin.editUser": "Edit User",
  "admin.editDescription": "Update the user details below.",
  "admin.deleteUser": "Delete User",
  "admin.deleteDescription":
    "All items associated with this user will also be permanently deleted. Are you sure? You will not be able to undo this action.",
  "admin.created": "User created successfully",
  "admin.updated": "User updated successfully",
  "admin.deleted": "The user was deleted successfully",
  "admin.isSuperuser": "Is superuser?",
  "admin.isActive": "Is active?",
  "admin.fullName": "Full Name",
  "admin.email": "Email",
  "admin.role": "Role",
  "admin.status": "Status",
  "admin.roleSuperuser": "Superuser",
  "admin.roleUser": "User",
  "admin.statusActive": "Active",
  "admin.statusInactive": "Inactive",
  "admin.emailPlaceholder": "Email",
  "admin.fullNamePlaceholder": "Full name",

  "settings.title": "User Settings",
  "settings.subtitle": "Manage your account settings and preferences",
  "settings.tabProfile": "My profile",
  "settings.tabPassword": "Password",
  "settings.tabDanger": "Danger zone",
  "settings.userInfo": "User Information",
  "settings.changePassword": "Change Password",
  "settings.deleteAccount": "Delete Account",
  "settings.deleteAccountDesc":
    "Permanently delete your account and all associated data.",
  "settings.updatePassword": "Update Password",
  "settings.confirmTitle": "Confirmation Required",
  "settings.confirmDeleteDesc":
    'All your account data will be permanently deleted. If you are sure, please click "Confirm" to proceed. This action cannot be undone.',
  "settings.accountDeleted": "Your account has been successfully deleted",

  "table.noResults": "No results found.",
  "table.showing": "Showing {from} to {to} of {total} entries",
  "table.rowsPerPage": "Rows per page",
  "table.pageOf": "Page {page} of {total}",
  "table.goFirst": "Go to first page",
  "table.goPrevious": "Go to previous page",
  "table.goNext": "Go to next page",
  "table.goLast": "Go to last page",
  "table.title": "Title",
  "table.description": "Description",

  "notFound.oops": "Oops!",
  "notFound.message": "The page you are looking for was not found.",
  "notFound.goBack": "Go Back",
  "errorComponent.label": "Error",
  "errorComponent.message": "Something went wrong. Please try again.",
  "errorComponent.goHome": "Go Home",
} as const

export type TranslationKey = keyof typeof en

const zh: Record<TranslationKey, string> = {
  "common.appName": "全栈 FastAPI 模板",
  "common.language": "语言",
  "common.english": "English",
  "common.chinese": "中文",
  "common.appearance": "外观",
  "common.toggleTheme": "切换主题",
  "common.light": "浅色",
  "common.dark": "深色",
  "common.system": "跟随系统",
  "common.close": "关闭",
  "common.actions": "操作",
  "common.cancel": "取消",
  "common.save": "保存",
  "common.delete": "删除",
  "common.edit": "编辑",
  "common.na": "暂无",
  "common.you": "你",
  "common.userDefault": "用户",
  "common.copyId": "复制 ID",
  "common.showPassword": "显示密码",
  "common.hidePassword": "隐藏密码",
  "common.success": "成功！",
  "common.error": "出错了！",
  "common.somethingWentWrong": "出错了，请重试。",
  "common.toggleSidebar": "切换侧边栏",
  "common.collapseSidebar": "收起侧边栏",
  "common.openSidebar": "展开侧边栏",
  "common.sidebar": "侧边栏",
  "common.sidebarDescription": "显示移动端侧边栏。",

  "auth.email": "邮箱",
  "auth.password": "密码",
  "auth.fullName": "姓名",
  "auth.confirmPassword": "确认密码",
  "auth.newPassword": "新密码",
  "auth.currentPassword": "当前密码",
  "auth.setPassword": "设置密码",
  "auth.login": "登录",
  "auth.logout": "退出登录",
  "auth.signup": "注册",
  "auth.forgotPassword": "忘记密码？",

  "validation.invalidEmail": "邮箱地址无效",
  "validation.passwordRequired": "请输入密码",
  "validation.passwordMin": "密码至少需要 8 个字符",
  "validation.confirmRequired": "请确认密码",
  "validation.passwordMismatch": "两次输入的密码不一致",
  "validation.fullNameRequired": "请输入姓名",
  "validation.confirmYourPassword": "请确认你的密码",
  "validation.titleRequired": "请输入标题",

  "pageTitle.login": "登录 - FastAPI 模板",
  "pageTitle.signup": "注册 - FastAPI 模板",
  "pageTitle.recover": "找回密码 - FastAPI 模板",
  "pageTitle.reset": "重置密码 - FastAPI 模板",
  "pageTitle.dashboard": "仪表盘 - FastAPI 模板",
  "pageTitle.items": "条目 - FastAPI 模板",
  "pageTitle.admin": "管理员 - FastAPI 模板",
  "pageTitle.settings": "设置 - FastAPI 模板",

  "login.title": "登录你的账号",
  "login.noAccount": "还没有账号？",
  "login.signupLink": "注册",
  "signup.title": "创建账号",
  "signup.haveAccount": "已有账号？",
  "signup.loginLink": "登录",
  "recover.title": "找回密码",
  "recover.success": "密码找回邮件已发送",
  "recover.continue": "继续",
  "recover.remember": "想起密码了？",
  "reset.title": "重置密码",
  "reset.success": "密码修改成功",
  "reset.submit": "重置密码",

  "nav.dashboard": "仪表盘",
  "nav.items": "条目",
  "nav.admin": "管理员",

  "user.settings": "用户设置",
  "user.logout": "退出登录",

  "dashboard.greeting": "你好，{name} 👋",
  "dashboard.welcome": "欢迎回来，很高兴再次见到你！",

  "items.title": "条目",
  "items.subtitle": "创建和管理你的条目",
  "items.emptyTitle": "你还没有任何条目",
  "items.emptyDescription": "新增一个条目开始使用",
  "items.add": "新增条目",
  "items.edit": "编辑条目",
  "items.delete": "删除条目",
  "items.addDescription": "填写以下信息以新增条目。",
  "items.editDescription": "更新下面的条目信息。",
  "items.deleteDescription":
    "该条目将被永久删除。确定要继续吗？此操作无法撤销。",
  "items.created": "条目创建成功",
  "items.updated": "条目更新成功",
  "items.deleted": "条目删除成功",
  "items.titleLabel": "标题",
  "items.descriptionLabel": "描述",
  "items.noDescription": "暂无描述",
  "items.titlePlaceholder": "标题",
  "items.descriptionPlaceholder": "描述",

  "admin.title": "用户",
  "admin.subtitle": "管理用户账号和权限",
  "admin.addUser": "新增用户",
  "admin.addDescription": "填写以下信息，向系统添加新用户。",
  "admin.editUser": "编辑用户",
  "admin.editDescription": "更新下面的用户信息。",
  "admin.deleteUser": "删除用户",
  "admin.deleteDescription":
    "该用户关联的所有条目也将被永久删除。确定要继续吗？此操作无法撤销。",
  "admin.created": "用户创建成功",
  "admin.updated": "用户更新成功",
  "admin.deleted": "用户删除成功",
  "admin.isSuperuser": "超级用户？",
  "admin.isActive": "启用？",
  "admin.fullName": "姓名",
  "admin.email": "邮箱",
  "admin.role": "角色",
  "admin.status": "状态",
  "admin.roleSuperuser": "超级用户",
  "admin.roleUser": "普通用户",
  "admin.statusActive": "启用",
  "admin.statusInactive": "停用",
  "admin.emailPlaceholder": "邮箱",
  "admin.fullNamePlaceholder": "姓名",

  "settings.title": "用户设置",
  "settings.subtitle": "管理你的账号设置和偏好",
  "settings.tabProfile": "我的资料",
  "settings.tabPassword": "密码",
  "settings.tabDanger": "危险操作",
  "settings.userInfo": "用户信息",
  "settings.changePassword": "修改密码",
  "settings.deleteAccount": "删除账号",
  "settings.deleteAccountDesc": "永久删除你的账号及所有关联数据。",
  "settings.updatePassword": "更新密码",
  "settings.confirmTitle": "需要确认",
  "settings.confirmDeleteDesc":
    "你的所有账号数据将被永久删除。如确认无误，请点击“确认”继续。此操作无法撤销。",
  "settings.accountDeleted": "你的账号已成功删除",

  "table.noResults": "未找到结果。",
  "table.showing": "显示第 {from} 至 {to} 条，共 {total} 条",
  "table.rowsPerPage": "每页行数",
  "table.pageOf": "第 {page} 页，共 {total} 页",
  "table.goFirst": "跳到第一页",
  "table.goPrevious": "跳到上一页",
  "table.goNext": "跳到下一页",
  "table.goLast": "跳到最后一页",
  "table.title": "标题",
  "table.description": "描述",

  "notFound.oops": "哎呀！",
  "notFound.message": "你访问的页面不存在。",
  "notFound.goBack": "返回",
  "errorComponent.label": "错误",
  "errorComponent.message": "出了点问题，请重试。",
  "errorComponent.goHome": "返回首页",
}

const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  zh,
}

export type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string

function interpolate(
  text: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return text
  let result = text
  for (const [key, value] of Object.entries(params)) {
    result = result.split(`{${key}}`).join(String(value))
  }
  return result
}

function detectLanguage(): Language {
  if (typeof window === "undefined") return "en"
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "en" || stored === "zh") return stored
  } catch {
    // ignore storage access errors
  }
  return window.navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en"
}

/** Translate outside of React components (e.g. utility functions). */
export function translate(
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  return interpolate(dictionaries[detectLanguage()][key] ?? key, params)
}

interface LanguageContextValue {
  language: Language
  setLanguage: (language: Language) => void
  t: Translate
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectLanguage)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // ignore storage access errors
    }
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en"
  }, [language])

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
  }, [])

  const t = useCallback<Translate>(
    (key, params) =>
      interpolate(
        dictionaries[language][key] ?? dictionaries.en[key] ?? key,
        params,
      ),
    [language],
  )

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useTranslation must be used within a LanguageProvider")
  }
  return context
}

/** Update the browser tab title and keep it in sync with the language. */
export function usePageTitle(key: TranslationKey) {
  const { t } = useTranslation()
  useEffect(() => {
    document.title = t(key)
  }, [t, key])
}
