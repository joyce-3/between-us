<p align="center">
  <img src="./docs/cover.webp" width="100%" alt="Between Us · 把回忆，写成一张贺卡。Joyce Dong 的贺卡工作室">
</p>

<p align="center">
  <a href="https://github.com/joyce-3/between-us/archive/refs/heads/main.zip"><b>↓ 下载项目 ZIP（含互动展示页）</b></a> &nbsp; · &nbsp; <b>简体中文</b> &nbsp; · &nbsp; <a href="./README.en.md">English</a>
</p>
<p align="center">
  <a href="#story">三封冬日来信</a> &nbsp; / &nbsp;
  <a href="#gallery">十种画风</a> &nbsp; / &nbsp;
  <a href="#start">本地运行</a> &nbsp; / &nbsp;
  <a href="#design">设计与实现</a>
</p>

<p align="center">解压后，用浏览器打开 <code>docs/Between-Us.html</code>，就能试写和下载明信片。</p>

<a id="story"></a>

## 三封冬日来信

我做 **Between Us**，是想在圣诞节和新年，认认真真给每个朋友写一张卡。

> 如果把收件人的名字遮住，**读到哪一句，朋友就会知道这张卡是写给自己的？**

<p align="center">
  <img src="./docs/letters.webp" width="100%" alt="给小满，下一碗我请。给爸爸，老地方见。给小舟，明年想和你站在同一片烟花下面。">
</p>

对第一封信里的小满来说，四个字就够了。大学时，每到期末她就发来一句「下楼，馄饨」。毕业后再写新年卡，阿宁想把这四个字还给她。

<details>
<summary><b>拆开阿宁写给小满的卡</b></summary>

<p align="center">
  <img src="./docs/letter.webp" width="100%" alt="示例贺卡。封面是两个人在雪里吃馄饨。阿宁写给小满，毕业后，最想收到的还是你那句“下楼，馄饨”。以前总是你喊我。今年换我来问，等下雪了，要不要一起下楼吃碗馄饨？新年快乐，下一碗我请。">
</p>

</details>

<details>
<summary><b>拆开阿宁写给爸爸的卡</b></summary>

<p align="center">
  <img src="./public/intro/train-front.webp" width="43%" alt="拆开阿宁写给爸爸的卡">
  &nbsp;
  <img src="./public/intro/train-inside.webp" width="43%" alt="每次都说不用来接，出站的时候，还是一眼就能看见你。今年不说那句话了。爸，老地方见！">
</p>

</details>

<details>
<summary><b>拆开阿宁写给小舟的卡</b></summary>

<p align="center">
  <img src="./public/intro/midnight-front.webp" width="43%" alt="拆开阿宁写给小舟的卡">
  &nbsp;
  <img src="./public/intro/midnight-inside.webp" width="43%" alt="今年最后十秒，我们在电话两头一起倒数。明年，想和你站在同一片烟花下面。新年快乐！">
</p>

</details>

Between Us 是一个中文贺卡编辑器。可以从一句口头禅、一张照片或一封写好的信开始。选封面、写内页、画几笔，再把它存成一张长图，或者印在纸上。

**[试做一张明信片](#start)**　翻开三张样卡，换一款画风，写给你想到的那个人。

**浏览器内就能完成整张卡。** 不用注册，不用配置 API 密钥。编辑、预览、存稿和导出都不会调用模型。

<a id="gallery"></a>

## 同一间湖边小屋，十种画法

<p align="center">
  <img src="./docs/styles.webp" width="100%" alt="湖边红屋的十张样卡。上排为珐琅、微缩、水彩、抽象和线框。下排为剪纸、光影、绘本、解构和丙烯，上半幅保留原照。">
</p>

**单幅插画** 用一整页画一个地方。珐琅徽章、纸上微缩、水彩明信片、抽象杂志页和数字线框都用 5∶7 竖幅，输出 1200 × 1680 像素。

**上下双联** 让照片和画留在同一张卡上。上半幅保留照片，下半幅选剪纸、光影、绘本、解构或丙烯。浏览器把两幅 3∶2 横图拼成 1200 × 1600 像素的竖卡。

这些是随项目提供的画风样张。换上自己的照片，可以保留原照、调整取景，或试用十种本机滤镜。**本机滤镜不会把新照片自动重画成样张。** 如果想重新绘制，可以打开「转绘提示词与画稿导入」，下载参考图、复制提示词，自行交给绘图工具，再导入无字画稿。双联只需画下半幅。题字和手绘始终可以单独改。

<a id="start"></a>

## 在本机打开

准备 Node.js 22.13 或更新版本和 npm。克隆私有仓库需要访问权限。如果拿到的是源码压缩包，解压并进入项目目录，从 `npm ci` 开始。

```sh
git clone https://github.com/joyce-3/between-us.git
cd between-us
npm ci
npm run dev
```

打开 [贺卡工作室](http://localhost:3000/) 制作完整贺卡。想先拆一封信，可以打开 [互动展示页](http://localhost:3000/intro/index.html)，换一张封面，写下最多 72 字的短笺，存成 1800 × 1200 像素的明信片。试写区只使用当前页面的输入，刷新后会清空。

**离线体验**　解压后，直接打开 `docs/Between-Us.html` 就能试写和下载，无需 npm。修改 [展示页源码](./public/intro/index.html) 后，运行 `npm run intro` 重新打包，生成的独立文件仍在该位置。浏览器直接打开源码时可能会限制图片导出。

### 第一次试做，不用上传照片

1. 点「用照片做贺卡」→「用样片试做」，选「上下双联」里的「剪纸」。再切换到「单幅插画」里的「水彩」，看看同一间小屋的两种画法。
2. 点「用这张，写祝福」。有现成的信就选「我写好了」。也可以点「试试示例」，把愿意提到的那句话标为「写进贺卡」，再看三种本机写法。
3. 编辑内页，锁住想原样保留的句子。检查称呼、时间和引语，预览字有没有排下，再导出。

也可以直接「从故事开始」，或从 16 张内置插画里挑封面。照片支持 JPG、PNG 和 WebP，单张不超过 20 MB，读入后长边最多 1800 像素。正文最多 700 字，实际能排下的字数随字号和换行而变。

### 把卡送出去

- **发给朋友**　下载 PNG 长图，或分别保存封面和内页。支持文件分享的设备可以打开系统分享菜单，由你选择收件人。
- **印在纸上**　下载 3508 × 2480 像素的 A4 横版 PNG，沿虚线裁开，得到封面和内页两张单面卡。
- **再写一张**　沿用封面时保留画面和排版，清空上一个人的名字、题字、故事、正文、签名和手绘。

程序没有代发邮件、实体印刷或邮寄服务。

<a id="design"></a>

## 设计与实现

### 哪些话可以写进信里

故事会先拆成一条条细节。「仅供理解」的内容可以提醒写卡人选择语气，原文不会进入起草或配图。勾选「写进贺卡」后才可引用。改动细节要重新确认，撤回后相关旧稿也会失效。日期、称呼和引语检查会提示可能的出入，仍需写卡人亲自核对。

### 改一个字，为什么不用重画

本机用规则组织三种写法，独立保存文字、底图和排版。最近两张照片底图可复用，预览和打印也可以共享同一次处理。修改落款不必再画一遍湖边小屋。切回已经导入画稿的画风可以继续使用原稿。

可选的外部写作提示词最多带三条已确认的细节。绘图提示词只取画风和手动填写的画面描述。外部工具需要你自行操作，其数据处理和费用取决于所选服务。仓库里的 `/api/studio` 只返回关闭状态，拒绝生成请求。未来费用控制方案见 [架构说明](./CARD-STUDIO.md)。

### 作品存在哪里

未保存的编辑停留在当前页面。存草稿会把输入内容和所用照片放入当前浏览器的 IndexedDB，包括暂时只作背景的文字。定稿只保留确认过的故事和当前使用的画面。收藏保存在 localStorage。可以在「我的贺卡」中删除作品，清理浏览器数据前请先导出。跨设备不会自动同步。

### 从哪里读代码

- [编辑器入口](./app/page.tsx) 串起选图、写信、预览和导出。[数据模型](./app/model.ts) 管理草稿版本与封面复用，[文字校对](./app/review.ts) 负责细节授权和逐句检查。
- [照片画室](./app/PhotoStudio.tsx) 区分样张、滤镜和导入的画稿。[画稿管理](./app/artwork.ts) 组织转绘提示词，[本机滤镜](./app/pigments.ts) 处理像素。
- [Canvas 渲染](./app/render.ts) 统一预览和出图。[测试](./tests/cards.test.ts) 覆盖素材撤回、隐私边界、画稿切换和跨收件人复用等场景。

程序使用 Next.js App Router、React 和 TypeScript。开发服务器停止后，可以在项目根目录执行以下命令检查并运行生产版本。

```sh
npm test
npm run typecheck
npm run build
npm run start
```

---

[版式库](./app/styles.json) 保留了清秋 Ai 与冯小夏分享的原始提示词及贺卡改写。插画与湖边小屋系列为项目示例素材，样卡中的人名和故事仅用于演示。

介绍页使用 [Playfair Display](./public/fonts/playfair.txt)、[Noto Serif 和 Noto Sans 简体中文字体](./public/fonts/noto.txt) 的本地子集。工作室另附 [Cormorant Garamond](./public/fonts/display.txt) 和 [Caveat](./public/fonts/script.txt)。

<p align="center">写给一个人，留住一件小事。</p>
