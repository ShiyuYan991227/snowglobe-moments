# 落雪之间 · Snowglobe Moments

一个水彩风格的互动水晶雪球网页。纯 HTML、CSS、JavaScript，无依赖、无构建步骤。

## 功能

- 六款水晶雪球，点击翻转，切换款式保留计时进度。
- 自由赏雪与全屏模式。
- 5 分钟、25 分钟、自定义倒计时；雪量从上方逐渐转移到底部。
- 白天、朦胧星夜、落日与粉色梦境四种背景。
- 本地合成八音盒轻音乐与翻转沙沙声，点击音乐开关后播放。
- 自适应一屏布局。

## 本地预览

```sh
python3 -m http.server 8080
```

打开 http://localhost:8080 。直接打开 `index.html` 也可以运行。

## GitHub Pages

仓库 Settings → Pages → Source 选择 Deploy from a branch，分支选择 main，目录选择 / (root)。无需安装依赖或设置密钥。

## 文件

- `index.html`：页面与控件。
- `style.css`：自适应布局、背景和装饰遮罩。
- `app.js`：粒子、计时与款式切换。
- `audio.js`：浏览器 Web Audio 音乐与音效。
- `*.png`：雪球插画，来自项目提供的图片及生成素材。

计时与声音在页面打开时运行；关闭页面后不会触发系统提醒。
