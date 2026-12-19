# 心理课工具箱开发指南

## 1 本地开发

仓库使用 SHA-256 Git 对象格式, 克隆时由 Git 协商. 使用支持该格式的 Git 版本

```bash
vp install
vp config --hooks --no-agent
vp dev
```

开发服务器在点击下载时按需构建单个工具. 首次导出需等待构建完成

## 2 添加工具

1. 在 `shared/tools.ts` 登记唯一的短横线小写 ID、名称、简介和玩法
2. 新建 `src/tools/<id>/index.tsx`, 默认导出无参数 React 组件. 教师的重置操作会重新挂载组件, 定时器和动画在卸载时清理
3. 在 `src/components/ToolIcon.tsx` 中添加图标. 数据和仅供该工具使用的素材放在所属目录, 可复用的纯函数放在 `src/lib/`
4. 同一组件由网站和离线版共用. 避免依赖网络、远程字体或相邻文件. 课上数据无需上报或持久化, 用虚构代号验证功能
5. 更新 README 的工具列表, 补充对应的回归测试

## 3 检查与构建

```bash
vp run check
vp run test
vp build
vp run verify:offline
vp preview
```

- `vp run check` 生成 Workers 类型, 再用 Vite Plus 执行格式化、类型感知的 lint 和类型检查
- `vp build` 构建 Worker 和静态资源, `scripts/offlinePlugin.ts` 将每个工具编译为独立 HTML. 文件位于 `.cloudflare/output/v1/workers/default/assets/offline/`
- `vp run verify:offline` 检查输出文件的入口、内联字体和脚本, 以及是否混入其他工具的数据
- 浏览器分别检查首页和 `/tools/<id>` 直达链接. 从 `/download/<id>` 下载文件, 再断网用 `file://` 打开, 验证核心操作、玩法、重置、明暗主题和窄屏布局
- 组件用 PascalCase, 普通模块用 camelCase. 提交消息采用英文类型前缀和中文正文, 例如 `feat(tools): 新增课堂计时器`

## 4 Cloudflare Workers

`cloudflare.config.ts` 定义 Worker `xinlike-tools`. 静态资源优先, `/tools/*` 和 `/download/*` 由 Hono 处理. 仅绑定 `ASSETS`, 无需数据库、API 密钥或博客资源

```bash
# 使用刚构建的产物预检, 不发布
pnpm exec cf deploy --dry-run --prebuilt --mode production
```

生产环境使用 [xinlike-tools.leaf.place](https://xinlike-tools.leaf.place/), 由 `cloudflare.config.ts` 中的 `worker.domains` 管理, 关闭 `workers.dev`

Workers Builds 只监听 `main` 分支, 在仓库根目录运行 `pnpm run ci`. 该命令检查格式、类型和 lint, 执行测试, 构建网站并验证每个工具的独立 HTML. 全部通过后, 使用 `pnpm exec cf deploy --prebuilt --mode production` 发布同一份构建产物. 其他分支不自动发布预览版
