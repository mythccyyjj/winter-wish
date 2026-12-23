# 圣诞星愿 · Winter Wish 🎄✨

> 🌐 **在线体验**：[点击打开圣诞星愿（支持输入名字 / 上传个人 Logo）](https://mythccyyjj.github.io/winter-wish/)

一个零依赖、单文件可运行的 **WebGL2 3D 粒子圣诞树** 交互作品：支持自定义名字或上传个人 Logo 图片，双麋鹿拉着圣诞老人雪橇划过夜空、洒下金色星尘写出专属签名，轻触屏幕还能许愿绽放 3D 粒子爱心，并自带程序合成的八音盒圣诞配乐。

![圣诞星愿预览](assets/preview-sleigh.png)

## 亮点特性

- **单文件即开即用**：直接双击打开 [Winter-Wish.html](Winter-Wish.html) 即可在现代浏览器中运行，无需安装环境或外部 CDN。
- **自定义名字 & 个人 Logo**：开场输入任意名字，或点击输入框右侧图片图标上传透明底 / 纯色底 PNG、JPG、WebP Logo，自动矢量化为金色粒子签名。
- **圣诞老人与双麋鹿雪橇**：骨骼驱动的双麋鹿空中跃起动画 + 红金雕花雪橇 + 挥手的圣诞老人与礼物袋 + 动态下垂缰绳与金色星尘尾迹。
- **3D 粒子圣诞树与许愿特效**：支持拖拽旋转、滚轮/视角微倾，点击画面或按空格/回车键许愿，整棵树瞬间汇聚为跳动的红色粒子爱心。
- **Web Audio 原创配乐 & 备用渲染**：内置纯代码合成的 24 秒无缝循环八音盒配乐；若设备不支持 WebGL2，自动平滑降级为 Canvas 2D 粒子渲染。

![竖屏全流程预览](assets/preview-douyin.png)

## 快速使用

1. 下载或克隆本仓库：
   ```bash
   git clone https://github.com/mythccyyjj/winter-wish.git
   ```
2. 直接用 Chrome / Edge / Safari 打开根目录的 `Winter-Wish.html`。
3. 在欢迎页输入你的名字，或点击右侧图标选择一张 Logo 图片，点击 **点亮圣诞树**。

### 交互与快捷键

| 操作 | 效果 |
|---|---|
| 鼠标拖动 / 单指滑动 | 360° 旋转圣诞树与视角微倾 |
| 轻触画面 / `Space` / `Enter` | 许愿（圣诞树粒子聚合成爱心） |
| 右下角鹿头按钮 / `D` | 重播圣诞老人雪橇飞过动画 |
| 右下角音符按钮 / `M` | 开启 / 关闭背景音乐 |
| `P` | 暂停 / 继续动画 |
| `F` | 进入 / 退出全屏 |
| 左上角铅笔按钮 / `E` | 返回修改名字或更换 Logo 图片 |

## 目录结构

```text
.
├── Winter-Wish.html        # 打包好的单文件成品（直接浏览器打开）
├── PROMPT.md               # 创作与二次定制提示词参考
├── assets/                 # README 预览图
└── work/                   # 模块化源码与构建脚本
    ├── build.js            # 合并源码并生成 ../Winter-Wish.html
    ├── choreo.js           # 双麋鹿腾空步态与雪橇飞行轨迹骨骼解算
    ├── deer.js             # 双麋鹿、雪橇、圣诞老人、礼物袋、缰绳与签名粒子点云
    ├── forest.js           # 3D 圣诞树枝叶、彩球、金丝螺旋灯带与星尘场景
    ├── crystal.js          # WebGL2 顶点与片元着色器
    ├── night.js            # 多级泛光模糊与夜空氛围合成着色器
    ├── gpu.js / soft.js    # WebGL2 渲染器 & Canvas 2D 降级渲染器
    ├── prologue.js         # 开场星空、飘雪与五角星粒子动画
    ├── logo.js             # 自定义文字与上传 Logo 图片的轮廓采样器
    ├── music.js            # Web Audio API 24 秒无缝循环圣诞配乐合成器
    ├── player.js / start.js# 交互控制、输入引导与状态管理
    ├── prepare.js / render.py # 离线高清视频渲染管线（ModernGL + FFmpeg）
    └── *.tpl / *.css       # 页面模板与样式
```

## 二次开发与重新构建

修改 `work/` 下任意模块后，在 `work/` 目录运行（需要 Node.js）：

```bash
cd work
node build.js
```

即可重新打包生成根目录的 `Winter-Wish.html`。

想直接用 AI 复现或基于本项目二次创作（换配色、换角色、加交互等），可以参考 [PROMPT.md](PROMPT.md)。

## License

MIT
