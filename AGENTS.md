# xinlike-tools

功能与目录见 [README](README.md) 和 [开发指南](CONTRIBUTING.md)

- React、TypeScript、Vite Plus、Tailwind CSS、Cloudflare Workers 和 Hono
- 各工具共用在线和离线实现, 保持单文件 HTML 可在断网时直接使用
- 修改后执行 `vp run check`、`vp run test`、`vp build` 和 `vp run verify:offline`
- 格式化、lint 和提交钩子以 `vite.config.ts` 为准, 保持与博客一致
- 提交消息沿用 `<type>(<scope>): <中文正文>`, scope 可省略
