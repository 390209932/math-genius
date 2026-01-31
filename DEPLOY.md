# Math Genius 部署指南

## 方式一：通过 GitHub + Vercel 部署（推荐）

### 步骤 1：创建 GitHub 仓库

1. 访问 [GitHub](https://github.com/new)
2. 创建新仓库，命名为 `math-genius`
3. **不要**勾选 "Initialize this repository with a README"
4. 点击 "Create repository"

### 步骤 2：推送代码到 GitHub

在项目目录运行以下命令：

```bash
cd "D:\月雅河工作\AI应用\math-genius"
git remote add origin https://github.com/你的用户名/math-genius.git
git branch -M main
git push -u origin main
```

### 步骤 3：在 Vercel 部署

1. 访问 [Vercel](https://vercel.com/signup)
2. 使用 GitHub 账号登录
3. 点击 "Add New Project"
4. 导入你的 `math-genius` 仓库
5. Vercel 会自动检测到 Vue 项目并配置构建设置：
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. 点击 "Deploy" 开始部署

### 步骤 4：等待部署完成

- 部署大约需要 1-2 分钟
- 完成后会得到一个 `https://your-project.vercel.app` 的域名

## 方式二：通过 Vercel CLI 部署

如果解决了 CLI 兼容性问题，可以直接运行：

```bash
cd "D:\月雅河工作\AI应用\math-genius"
vercel login
vercel --prod
```

## 方式三：本地预览生产版本

使用 `serve` 包在本地预览：

```bash
npm install -g serve
cd "D:\月雅河工作\AI应用\math-genius"
npm run build
serve dist
```

访问：http://localhost:3000

## 部署后的配置

### PWA 配置

应用已配置为 PWA，部署后：
- 在 Chrome/Edge 中可以"安装到桌面"
- 支持离线访问
- 可以添加到主屏幕

### 自定义域名（可选）

在 Vercel 项目设置中：
1. 进入 "Settings" → "Domains"
2. 添加自定义域名
3. 按照提示配置 DNS

## 环境变量（如需要）

如果将来需要添加环境变量：

1. 在 Vercel 项目中进入 "Settings" → "Environment Variables"
2. 添加变量名和值
3. 重新部署项目

## 常见问题

### Q: 如何更新应用？
A:
```bash
git add .
git commit -m "更新说明"
git push
```
Vercel 会自动检测推送并重新部署。

### Q: 如何查看部署日志？
A: 在 Vercel 项目的 "Deployments" 页面查看。

### Q: 如何回滚到之前的版本？
A: 在 Vercel 项目的 "Deployments" 页面找到之前的版本，点击 "Promote to Production"。
