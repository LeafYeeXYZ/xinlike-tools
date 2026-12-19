# xinlike-tools

[中学心理健康教育课堂互动工具箱](https://xinlike-tools.leaf.place/), 和 [xinlike-skills](https://github.com/LeafYeeXYZ/xinlike-skills) 配套使用

![小森在教室里和小猫一起看心情卡](./src/assets/classroom.webp)

## 1 课堂使用

打开工具后, 点「玩法」查看活动步骤和讨论问题, 点全屏按钮投屏. 学生无需登录或使用手机

| 工具                                  | 用法                                                 |
| ------------------------------------- | ---------------------------------------------------- |
| [职业拍卖会](./src/tools/occupation/) | 按霍兰德代码筛选、随机抽取或滚动抽取, 记录出价和余额 |
| [价值观拍卖会](./src/tools/values/)   | 用 13 张职业价值观卡片讨论选择和取舍, 支持撤销成交   |
| [心情气象台](./src/tools/weather/)    | 选择天气和感受强度, 用开放问题引导自愿分享           |
| [概率弹珠台](./src/tools/pachinko/)   | 调整发射位置, 单发或连发 30 颗, 比较预测与实际分布   |
| [随机分组](./src/tools/groups/)       | 按连续学号或自定义名单均衡分组, 不重复抽取汇报组     |
| [课堂计时器](./src/tools/timer/)      | 预设或自定义时长, 暂停、延时并按需开启提示音         |

[专业星云](https://major.leafyee.xyz) 由 [MajorStar](https://github.com/LeafYeeXYZ/MajorStar) 独立维护, 需要联网访问

## 2 离线使用

1. 在首页点击工具旁的下载图标, 或在工具页点击「离线下载」
2. 将下载的单个 `.html` 文件拷贝到教室电脑, 使用浏览器直接打开
3. 导出文件内含该工具的脚本、样式、字体和活动素材. 文件不包含本次课堂输入, 下次活动可重复使用

名单、拍卖结果和感受选择只在当前页面内存中处理, 建议使用代号. 重新载入会清空活动, 需要保留分组结果时可单独复制. 主题偏好保存在本机浏览器

## 3 开发

使用 Node.js >= 24.22、pnpm 12.29 和 Vite Plus, 运行和验证步骤见 [开发指南](./CONTRIBUTING.md)

## 4 来源与许可

- [OccupationAuction](https://github.com/LeafYeeXYZ/OccupationAuction) 和 [ValuesAuction](https://github.com/LeafYeeXYZ/ValuesAuction) 的卡片数据和玩法在这里继续维护. 同名职业的不同代码保留, 成交后按名称去重. 职业介绍来自原项目的 AI 生成文本, 供课堂讨论参考
- [Pachinko](https://github.com/LeafYeeXYZ/Pachinko) 的弹珠计分玩法改编为课堂概率实验, 本项目使用固定时间步长计算碰撞
- 代码采用 [GPL-3.0](./LICENSE). 字体使用 Maple Mono 和寒蝉圆黑体子集, 许可见 [Maple Mono](./public/fonts/OFL-Maple-Mono.txt) 和 [寒蝉圆黑体](./public/fonts/OFL-Chill-Round-Gothic.txt). 组件与图标声明见 [NOTICE](./public/NOTICE.txt)
