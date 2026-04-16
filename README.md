# IQR Asset Manager (项目共享平台)

面向机器人/自动化工程团队的内部项目资产管理平台。在一个系统中管理工程项目、硬件目录、软件目录、任务进度和周报。

## 功能概览

- **项目管理** — 按年份/状态搜索和筛选项目。每个项目跟踪阶段文档（需求→执行→联调→部署→总结）、关联硬件和关联软件。
- **硬件目录** — 共享硬件库，记录品牌、型号、规格参数、数据手册、驱动和文档。支持 Excel 批量导入。分类管理与筛选。
- **软件目录** — 按分类（彩色卡片）组织软件。跟踪版本、更新日志、GitHub 链接，以及项目级版本锁定。
- **进度管理** — 看板式任务面板，支持拖拽排序（dnd-kit）。子任务、依赖关系、附件、优先级、负责人和进度跟踪。可自定义阶段。
- **周报** — 自动生成项目级周报（含风险指标）。个人周报（上周回顾 + 本周计划）。
- **全局搜索** — 在顶部搜索栏实时搜索项目、硬件和软件。
- **认证与权限** — 基于 JWT 的认证（管理员 / 技术人员 / 只读）。登录频率限制。

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router) + React 19 |
| 语言 | TypeScript 5 |
| UI | Ant Design 6 + Tailwind CSS 4 |
| ORM | Prisma 7 (driver adapter: `@prisma/adapter-pg`) |
| 数据库 | PostgreSQL 16 |
| 校验 | Zod 4 |
| 认证 | bcryptjs + jose (JWT) |
| 拖拽 | dnd-kit |
| 容器化 | Docker + Docker Compose |

## 快速开始

### Docker（推荐）

```bash
docker compose up
```

自动启动 PostgreSQL 和应用。访问 http://localhost:3000。

### 本地开发

**前置条件：** Node.js 20+、PostgreSQL 16+

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env，填写 DATABASE_URL 和 JWT_SECRET

# 3. 初始化数据库
npm run db:push      # 将 schema 推送到数据库
npm run db:seed      # 导入示例数据（可选）

# 4. 启动开发服务器
npm run dev          # http://localhost:3000
```

### 可用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 (0.0.0.0:3000) |
| `npm run build` | 生产环境构建 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | 运行 ESLint |
| `npm run db:generate` | 重新生成 Prisma 客户端 |
| `npm run db:migrate` | 创建并执行迁移 |
| `npm run db:push` | 推送 schema 到数据库（无迁移文件） |
| `npm run db:seed` | 导入示例数据 |

## 环境变量

| 变量 | 说明 | 示例 |
|------|------|------|
| `DATABASE_URL` | PostgreSQL 连接字符串 | `postgresql://postgres:postgres@localhost:5432/iqr_asset_manager` |
| `JWT_SECRET` | JWT 签名密钥 | （生成一个随机的 32 字节 base64 字符串） |

## 项目结构

```
src/
├── app/
│   ├── api/              # REST API 路由 (Next.js route handlers)
│   │   ├── auth/         # 登录、登出、当前用户
│   │   ├── projects/     # 项目 CRUD + 嵌套硬件/软件/文档
│   │   ├── hardware/     # 硬件 CRUD + 导入 + 嵌套文档/驱动
│   │   ├── software/     # 软件 CRUD + 嵌套版本/文档
│   │   ├── tasks/        # 任务 CRUD + 批量操作 + 排序 + 附件
│   │   ├── reports/      # 项目周报 + 个人周报
│   │   ├── search/       # 全局搜索
│   │   └── upload/       # 文件上传
│   ├── projects/         # 项目列表 + 详情页
│   ├── hardware/         # 硬件列表 + 详情页
│   ├── software/         # 软件分类卡片 + 列表 + 详情页
│   ├── progress/         # 看板任务面板
│   ├── reports/          # 周报页面
│   ├── phases/           # 阶段视图
│   ├── admin/            # 成员管理（仅管理员）
│   └── login/            # 登录页
├── components/
│   ├── layout/           # AppLayout（侧边栏 + 顶栏 + 搜索）
│   └── projects/         # 项目详情子组件
├── lib/
│   ├── prisma.ts         # Prisma 客户端单例
│   ├── auth.ts           # JWT 认证工具
│   ├── auth-context.tsx  # React 认证上下文
│   ├── validators.ts     # Zod 校验 schema
│   ├── constants.ts      # 枚举中文标签 + 颜色
│   └── hooks/            # 共享 React hooks
└── generated/prisma/     # 自动生成的 Prisma 客户端（已 git 忽略）

prisma/
├── schema.prisma         # 数据库 schema（21 个模型）
└── seed.ts               # 示例数据导入脚本
```

## 数据模型

```
Project ──< ProjectHardware >── Hardware
   │                              │
   ├──< ProjectSoftware >─── Software ──< SoftwareVersion
   │                              │              │
   ├──< ProjectPhaseDocument      ├──< SoftwareDocument
   │                              ├──< HardwareDocument
   ├──< Task（支持子任务）         ├──< HardwareDriver
   │     ├──< TaskAttachment      └──< HardwareSoftware >── SoftwareVersion
   │     └──< TaskDependency
   │
   └──< WeeklyReportItem >── WeeklyReport

PersonalWeeklyReport（独立，按工程师按周）
User（管理员 / 技术人员 / 只读）
TaskStage（可配置的看板列）
HardwareCategory / SoftwareCategory
```

## 许可证

专有软件，仅限内部使用。
