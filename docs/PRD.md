# PRD: yfanspace 个人网站

## Problem Statement

作为一名程序员，我需要一个个人网站来同时承载两个核心需求：
1. **技术博客** — 用 Markdown/MDX 写作，支持代码高亮和数学公式，具备良好的 SEO 和 RSS 订阅能力
2. **作品集展示** — 展示跨引擎（Godot/Unity/Unreal）的游戏项目和技术美术交互演示，需要支持视频嵌入、截图画廊和实时 WebGL/Canvas 交互组件

现有方案（如 WordPress、Notion 博客）无法满足"完全可定制代码 + 高交互性作品展示 + 自托管部署"的组合需求。需要一个基于 React 生态的全栈方案，部署在自己的 Linux VPS 上。

## Solution

使用 Next.js 14+ (App Router) 搭建全站，Velite 管理内容，Tailwind CSS 样式，Framer Motion + GSAP + Three.js 处理动画和 3D 交互。博客通过 Velite + MDX 实现静态生成，作品集通过"元数据 + 独立展示组件"分离架构实现高度定制化。全站 Docker 化，Nginx 反向代理 + Let's Encrypt SSL 部署在单台 VPS 上。

## User Stories

### 博客系统

1. As a 访客, I want 在首页看到最新文章列表, so that 我能快速了解博主最近在写什么
2. As a 访客, I want 通过标签筛选文章, so that 我能找到特定主题的内容
3. As a 访客, I want 阅读带有语法高亮的代码块的文章, so that 我能轻松理解代码示例
4. As a 访客, I want 在文章中看到数学公式的渲染, so that 我能阅读包含数学内容的技术文章
5. As a 访客, I want 通过 RSS 订阅博客更新, so that 我能在 RSS 阅读器中跟踪新文章
6. As a 访客, I want 文章页面有目录导航, so that 我能快速跳转到感兴趣的章节
7. As a 访客, I want 在暗黑模式下阅读文章, so that 我在夜间阅读时更舒适
8. As a 访客, I want 文章有 Open Graph 标签, so that 分享到社交媒体时有预览卡片
9. As a 访客, I want 文章页面加载速度快, so that 我有良好的阅读体验
10. As a 访客, I want 文章支持 Callout/提示框组件, so that 重要信息能被突出展示
11. As a 访客, I want 文章有上一篇/下一篇导航, so that 我能连续阅读
12. As a 访客, I want 文章显示阅读时间估算, so that 我能合理安排阅读时间
13. As a 访客, I want 文章页面有相关文章推荐, so that 我能发现更多感兴趣的内容
14. As a 访客, I want 文章支持图片放大查看, so that 我能看清细节
15. As a 访客, I want 通过 sitemap 和 robots.txt 被搜索引擎正确索引, so that 文章能被更多人发现
16. As a 访客, I want 文章 URL 简洁语义化, so that 链接易于分享和记忆

### 作品集系统

17. As a 访客, I want 在作品集列表页看到所有项目的卡片展示, so that 我能一览博主的作品
18. As a 访客, I want 通过标签和分类筛选项目, so that 我能找到特定类型的项目
19. As a 访客, I want 点击项目卡片进入项目详情页, so that 我能了解项目的完整信息
20. As a 访客, I want 在项目详情页看到 B站视频嵌入, so that 我能观看项目演示视频
21. As a 访客, I want 在项目详情页浏览截图画廊, so that 我能看到项目的视觉效果
22. As a 访客, I want 在项目详情页直接体验交互式技术演示, so that 我能实时感受技术效果
23. As a 访客, I want 交互式演示有加载状态提示, so that 我知道内容正在加载
24. As a 访客, I want 交互式演示支持全屏查看, so that 我能获得更好的体验
25. As a 访客, I want 项目详情页显示项目的技术栈和使用引擎, so that 我能快速了解技术背景
26. As a 访客, I want 项目详情页有 GitHub/下载/在线试玩等外部链接, so that 我能进一步探索项目
27. As a 访客, I want 精选项目在首页有突出展示, so that 我能看到博主最好的作品
28. As a 访客, I want 作品集列表有动画效果, so that 浏览体验更生动
29. As a 访客, I want 项目详情页的布局根据项目类型自适应, so that 不同类型的项目有不同的最佳展示方式

### 全局功能

30. As a 访客, I want 网站有响应式布局, so that 我在手机/平板/桌面端都有良好体验
31. As a 访客, I want 网站有暗黑模式切换, so that 我能选择偏好的主题
32. As a 访客, I want 网站主题偏好被记住, so that 下次访问时无需重新切换
33. As a 访客, I want 导航栏在所有页面都能访问, so that 我能方便地在各模块间切换
34. As a 访客, I want 页面切换有过渡动画, so that 体验更流畅自然
35. As a 访客, I want 网站在 JavaScript 加载失败时仍能显示基本内容, so that 我不会看到空白页面

### 部署与运维

36. As a 开发者, I want 通过 Docker 一键部署, so that 我不需要手动配置服务器环境
37. As a 开发者, I want SSL 证书自动续期, so that 网站始终支持 HTTPS
38. As a 开发者, I want Nginx 配置包含安全头和缓存策略, so that 网站安全且性能好
39. As a 开发者, I want 静态资源有长缓存, so that 回访用户加载更快
40. As a 开发者, I want 通过 git push + 脚本完成部署更新, so that 部署流程简单可靠
41. As a 开发者, I want 开发环境支持热更新, so that 我能高效开发
42. As a 开发者, I want Velite 内容变更能触发热更新, so that 写文章时能实时预览

## Implementation Decisions

### 1. 内容管理：Velite + MDX

- 使用 Velite 管理所有内容（博客文章 + 作品集元数据）
- 两个 collection：`posts`（博客）和 `projects`（作品集）
- Velite 使用 Zod schema 做类型安全验证
- MDX body 通过 Velite 的 `s.mdx()` 处理，支持自定义组件
- 内容文件存放在 `content/` 目录，构建时由 Velite 生成类型安全的数据层

### 2. 博客内容 Schema

```
posts collection:
  title: string (max 99)
  slug: string (auto from filename)
  date: iso date
  updated: iso date (optional)
  description: string (max 999, optional)
  cover: image (optional)
  tags: string array (default [])
  draft: boolean (default false)
  body: mdx
```

- 支持草稿模式（`draft: true` 的文章不在生产环境显示）
- 标签用于分类和筛选
- 封面图用于列表卡片和 OG 预览

### 3. 作品集内容 Schema

```
projects collection:
  title: string (max 99)
  slug: string (auto from filename)
  description: string (max 999)
  cover: image
  tags: string array (default [])
  category: enum [game, tech-art, interactive, other]
  engine: enum [godot, unity, unreal, web, other] (optional)
  links:
    github: url (optional)
    play: url (optional)
    download: url (optional)
    bilibili: url (optional)
  featured: boolean (default false)
  date: iso date
  body: mdx
```

- `category` 决定列表页的筛选分类
- `engine` 标记游戏引擎，用于显示标签
- `links` 集中管理所有外部链接
- `featured` 标记精选项目，首页展示

### 4. 项目页面架构：元数据 + 独立展示组件分离

- 每个项目详情页由两部分组成：通用元数据模板 + 可选的专属展示组件
- 通用模板渲染：标题、描述、标签、链接、B站视频、截图画廊、MDX 正文
- 专属展示组件通过 slug 映射，使用 `next/dynamic` + `ssr: false` 动态加载
- 没有专属组件的项目（如纯截图展示）只走通用模板
- 专属组件放在 `components/portfolio/projects/` 下
- 组件卸载时必须清理 WebGL 上下文（`dispose()` Three.js 对象）

### 5. 交互式展示容器（GameCanvas）

- 通用容器组件，处理：全屏切换、加载状态、WebGL 上下文管理、resize 响应、DPR 处理
- 使用 React Suspense 包裹，配合 loading 组件
- 子组件通过 render props 或 children 传入

### 6. 动画方案分层

- **Framer Motion**：页面过渡（AnimatePresence）、组件 mount/unmount 动画、hover/点击微交互
- **GSAP**：作品集列表页的滚动驱动动画、首页 Hero 区域的时间线动画
- **Three.js / R3F**：技术美术展示的 3D 场景、Shader 演示、粒子系统

### 7. 暗黑模式

- 使用 `next-themes` 包
- Tailwind `dark:` 变体实现样式
- 系统偏好自动检测 + 手动切换
- 偏好持久化到 localStorage
- 通过 `<script>` 注入在 `<head>` 中防止闪烁

### 8. 博客增强功能

- 代码高亮：Shiki（Velite 内置支持）
- 数学公式：rehype-katex + remark-math
- 目录生成：自定义 remark/rehype 插件从标题提取
- RSS：使用 `feed` 包生成，Next.js Route Handler 输出
- Sitemap：Next.js `MetadataRoute.Sitemap` 动态生成
- OG 图片：使用 `next/og` 或预生成

### 9. 部署架构

- **Dockerfile**：多阶段构建（deps → build → runner），使用 Next.js standalone 输出模式
- **docker-compose.yml**：两个服务（app + nginx）
  - app：Node.js standalone server，端口 3000
  - nginx：反向代理，SSL 终止，静态资源服务
- **Nginx 配置**：
  - Gzip 压缩
  - `/_next/static/` 长缓存（1年）
  - `/_next/image/` 适度缓存
  - `/.well-known/acme-challenge/` 用于 Let's Encrypt 验证
  - HTTP → HTTPS 301 重定向
  - Security headers（X-Frame-Options, CSP, HSTS 等）
- **SSL**：Let's Encrypt 证书，通过 certbot 或 acme.sh 申请，挂载到 Nginx 容器
- **部署脚本**：`git pull → docker compose build → docker compose up -d`

### 10. 项目初始化

- 使用 `pnpm` 作为包管理器
- TypeScript 严格模式
- 路径别名 `@/` 指向项目根目录
- ESLint + Prettier 代码规范

## Testing Decisions

由于这是一个全新的个人网站项目（空仓库），测试策略如下：

### 测试原则

- 测试外部可观察行为，不测实现细节
- 优先测试核心用户路径：文章渲染、项目展示、路由导航
- 组件测试覆盖交互行为（主题切换、筛选、动画触发）

### 测试分层

1. **内容层**：验证 Velite schema 配置正确，内容能被正确解析和类型化
2. **页面层**：验证关键页面能正确渲染（博客列表、文章详情、项目列表、项目详情）
3. **组件层**：验证交互组件行为正确（主题切换、标签筛选、视频嵌入）
4. **E2E**（可选后续）：关键用户路径的端到端验证

### 暂不测试

- 动画效果的视觉正确性（手动验证）
- Three.js/WebGL 渲染结果（依赖运行时环境）
- Docker 部署流程（在实际服务器验证）

## Out of Scope

1. **评论系统** — 不在本次范围内，后续可集成 Giscus 或其他方案
2. **CMS 后台管理界面** — 内容通过 Git + MDX 文件管理，不需要 Web 管理后台
3. **用户认证/注册** — 纯静态展示站，无用户系统
4. **搜索功能** — 首版不实现全文搜索，后续可加 Pagefind 或 Algolia
5. **国际化（i18n）** — 首版只支持中文，后续可扩展
6. **Web 游戏引擎** — 不嵌入 Godot/Unity Web 导出，交互展示用原生 Web 技术实现
7. **自建视频托管** — 视频使用 B站嵌入，不自建视频服务
8. **CI/CD 自动化** — 首版使用手动部署脚本，后续可加 GitHub Actions
9. **性能监控** — 不集成 Sentry 或其他监控服务
10. **多服务器/负载均衡** — 单 VPS 部署，不需要水平扩展方案

## Further Notes

### 技术风险与缓解

1. **Velite 生态较小** — 如果遇到问题，可回退到 Contentlayer 2 或纯 MDX + gray-matter 方案
2. **Three.js 包体积大** — 使用动态导入 + code splitting，确保不影响博客页面加载
3. **WebGL 兼容性** — 交互展示组件需要检测 WebGL 支持，不支持时显示降级内容
4. **B站 iframe 嵌入** — B站播放器 iframe 在移动端可能有兼容问题，需要测试和适配

### 后续扩展方向

- 全文搜索（Pagefind）
- 评论系统（Giscus）
- 国际化（next-intl）
- CI/CD 自动部署（GitHub Actions）
- 性能监控（Vercel Analytics / 自建）
- Newsletter 订阅
