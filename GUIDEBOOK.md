# IQR Asset Manager — Guidebook

This guide explains how to use the platform for day-to-day project and asset management.

## Table of Contents

- [Getting Started](#getting-started)
- [Navigation](#navigation)
- [Projects](#projects)
- [Hardware Catalog](#hardware-catalog)
- [Software Catalog](#software-catalog)
- [Task / Progress Management](#task--progress-management)
- [Weekly Reports](#weekly-reports)
- [Phase View](#phase-view)
- [User Management](#user-management)
- [FAQ](#faq)

---

## Getting Started

### First Login

After deployment, the system seeds a default admin account. Log in at `http://<your-host>:3000/login`.

The first admin should:
1. Log in with the seeded credentials
2. Go to **成员管理** (User Management) to create accounts for team members
3. Assign roles: **管理员** (Admin), **技术人员** (Editor), or **只读** (Viewer)

### Roles

| Role | Chinese | Permissions |
|------|---------|------------|
| ADMIN | 管理员 | Full access: create/edit/delete everything + manage users |
| EDITOR | 技术人员 | Create/edit projects, hardware, software, tasks, reports |
| VIEWER | 只读 | Read-only access to all data |

---

## Navigation

The left sidebar provides access to all modules:

| Menu Item | Description |
|-----------|-------------|
| **项目共享** | Project list and management |
| **进度管理** | Kanban-style task board |
| **周报** | Weekly reports (project-level and personal) |
| **硬件目录** | Hardware catalog |
| **软件目录** | Software catalog |
| **阶段视图** | Browse documents by project phase |
| **成员管理** | User accounts (admin only) |

The **global search** bar in the header searches across projects, hardware, and software simultaneously.

---

## Projects

### Project List

- **Year sidebar**: Click a year to filter projects by their start date. Shows project count per year.
- **Search**: Search by project number, name, client, or engineer.
- **Status filter**: Filter by Active (进行中), Completed (已完成), Archived (已归档), or On Hold (暂停).

### Creating a Project

Click **新建项目** and fill in:
- **项目编号** (required): e.g., `2025-042`
- **项目名称** (required): e.g., `焊接机器人 V3`
- **客户名称**, **销售负责人**: optional
- **开始日期**, **结束日期**: optional

### Project Detail Page

Click any project to see its full detail. The detail page contains:

#### Phase Documents (阶段文档)

Documents organized by 5 project phases:

| Phase | Chinese | Typical Documents |
|-------|---------|-------------------|
| REQUIREMENT | 项目需求对接和启动 | Proposals, requirements analysis, feasibility studies, component selection reports |
| EXECUTION | 项目执行 | Design docs, API docs, implementation notes |
| JOINT_TEST | 项目联合测试和内部验收 | Integration plans, test plans, test reports |
| DEPLOYMENT | 现场部署和用户验收 | Deployment manuals, acceptance reports |
| SUMMARY | 总结 | Project summary, lessons learned |

Each document can be a link (Docmost/external URL) or an uploaded file.

#### Hardware & Software Links

- **关联硬件**: Link hardware items from the catalog to this project, with quantity and notes.
- **关联软件**: Link software with a specific version pinned to the project.

---

## Hardware Catalog

### Browsing

- Search by name, brand, or model
- Filter by category using the checkbox group
- Click any row to see the hardware detail page

### Adding Hardware

**Manual**: Click **添加硬件** — provide name, brand, model, category, specifications, and datasheet/manual URLs.

**Excel Import**: Click **导入 Excel** — upload an `.xlsx` file with a sheet named "物料价格表" containing columns: 物料类型, 供应商, 物料型号.

### Hardware Detail Page

- **Basic Info**: Name, brand, model, category, specifications
- **Documents**: Upload datasheets, manuals, or link external docs
- **Drivers**: Upload driver packages or link GitHub repos (with version tracking)
- **Compatible Software**: Shows software versions tested with this hardware
- **Used in Projects**: Lists all projects using this hardware

### Category Management

Click **管理分类** to add, rename, or delete hardware categories. Categories are created automatically during Excel import.

---

## Software Catalog

### Category Cards

The software page starts with a card grid showing all categories (color-coded). Click a category to see its software list.

### Adding Software

Click **添加软件** — provide name, category, description, and GitHub URL.

### Software Detail Page

- **Version History**: Add new versions with version number, release date, release notes, and changelog. Tag GitHub releases.
- **Documents**: Upload or link documentation per software.
- **Compatible Hardware**: Shows which hardware has been tested with which version.
- **Used in Projects**: Lists projects and their pinned version.

### Category Management

Click **管理分类** to add categories with custom colors, rename, or delete.

---

## Task / Progress Management

### Kanban Board

The progress page shows a **Kanban board** with configurable stages (columns). Tasks are displayed as cards that can be dragged between stages.

### View Modes

- **Board view**: Drag-and-drop Kanban columns
- **List view**: Table with sorting and filtering

### Tasks

Each task has:
- **Title and description**
- **Priority**: 紧急 (Urgent), 高 (High), 中 (Medium), 低 (Low)
- **Assignee**: Team member responsible
- **Progress**: 0–100% slider
- **Dates**: Start and end date
- **Subtasks**: Nested child tasks
- **Dependencies**: Link predecessor tasks
- **Attachments**: Upload files or link phase documents

### Stage Management

Click the settings icon to configure Kanban stages:
- Add/rename/delete stages
- Set custom colors
- Mark a stage as "final" (completed tasks)
- Reorder by drag

### Filtering

Filter tasks by project, assignee, or priority.

---

## Weekly Reports

### Project Weekly Report (项目周报)

Auto-generated from task activity and phase document changes.

Each report covers one week and lists all active projects with:
- **本周工作** (This week's work): auto-collected from completed tasks + manual additions
- **下周计划** (Next week's plan): auto-collected from upcoming tasks + manual additions
- **风险等级**: Normal (正常) / Warning (警告) / Critical (严重)

Navigate between weeks using the arrow buttons. Click **生成/更新** to refresh data.

### Personal Weekly Report (个人周报)

Per-engineer reports with:
- **上周回顾** (Last week review): What was done
- **本周计划** (This week plan): What's planned
- **备注** (Notes): Additional comments

---

## Phase View

The **阶段视图** menu expands to show all 5 phases. Click a phase to see all documents across all projects for that phase. Useful for cross-project reviews (e.g., seeing all test reports across projects).

---

## User Management

*Admin only.* Access via **成员管理** in the sidebar.

- Create new user accounts (name, email, password, role)
- Edit existing users
- Delete users
- Email domain is restricted to the configured company domain

---

## FAQ

**Q: How do I reset a forgotten password?**
A: Ask an admin to reset it via the User Management page.

**Q: Can I export data?**
A: Hardware can be imported from Excel. Export features are planned for future releases.

**Q: Where are uploaded files stored?**
A: In the `public/uploads/` directory on the server.

**Q: How do I back up the database?**
A: Use `pg_dump` on the PostgreSQL database:
```bash
pg_dump -U postgres iqr_asset_manager > backup.sql
```

**Q: Can I change the Kanban stages?**
A: Yes, click the settings icon on the progress page to add, rename, reorder, or delete stages.
