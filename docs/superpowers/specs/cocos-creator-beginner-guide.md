# Cocos Creator 3.8.8 零基础保姆级场景搭建指南

本指南专为 Cocos Creator 初学者设计，将手把手带你使用已编写好的 TypeScript 脚本，在 Cocos Creator 编辑器中拼装出 **SpellBee** 的游戏场景与交互。

请按照以下五个阶段逐步操作，每一步都标明了你在搭建哪一个具体的页面或功能。

---

## 阶段一：准备项目与资源导入
> **目标**：在编辑器中建立好规范的文件夹，并将生成的图片、你搜集的音频放好。

1. **打开或新建项目**：
   - 启动 **Cocos Dashboard**。
   - 点击 **新建 (New)**，选择引擎版本为 **3.8.8**，选择模板为 **Empty(2D)**。
   - 项目名称填写为 `SpellBee`，路径选择你的工作区目录 `d:\ai-code\SpellBee`。
   - 创建并打开项目。（如果提示目录已存在，可以直接选择“导入”或“打开”该目录，Cocos 会自动生成必要的文件）。

2. **了解编辑器的四大核心区域**：
   - **层级管理器 (Hierarchy)**：位于左上方，显示当前场景中所有的节点（Node）和它们的父子层级关系。
   - **资源管理器 (Assets)**：位于左下方，显示项目中的所有本地文件、脚本、图片和音频。
   - **场景编辑器 (Scene)**：位于中间，用来拖拽、排版和预览你的 UI 界面。
   - **属性检查器 (Inspector)**：位于右侧，当你点击某个节点或资源时，这里会显示它的所有组件属性和设置参数。

3. **创建资源文件夹**：
   - 在左下角的 **资源管理器 (Assets)** 中，右键点击 `assets` 文件夹，选择 **新建 (Create) -> 文件夹 (Folder)**。
   - 依次创建以下命名的文件夹（请确保拼写完全一致）：
     - `resources` (引擎特有的动态加载目录，非常关键！)
     - `scripts` (存放刚才为你写好的 TypeScript 脚本)
     - `prefabs` (存放重复使用的 UI 组件预制体)
   - 在 `resources` 文件夹内部，右键点击它，再新建以下文件夹：
     - `configs` (存放 levels.json 配置文件)
     - `textures` (存放图片)
     - `audio` (存放音频)
   - 在 `textures` 文件夹内再新建一个子文件夹：`words` (存放单词卡通图)
   - 在 `audio` 文件夹内再新建一个子文件夹：`words` (存放真人单词发音)

4. **放置你的逻辑和配置代码**：
   - 确认刚才生成的 6 个 TypeScript 文件（`LevelManager.ts` 等）已放置在 `assets/scripts/` 目录下。
   - 确认 `levels.json` 配置文件已放置在 `assets/resources/configs/` 目录下。

5. **设置图片资源类型 (SpriteFrame)**：
   - 确认生成的 `logo_bee.png` 以及刚刚由 Stitch 设计生成的圆角虚线背景图 `slot_dashed.png` 置于 `assets/resources/textures/` 目录下。
   - 确认 8 张单词图（如 `apple.png`, `sun.png`）置于 `assets/resources/textures/words/` 目录下。
   - **重要操作**：在左下角 **资源管理器** 中，按住 Shift 键选中所有的 `.png` 图片文件。
   - 看向右侧的 **属性检查器 (Inspector)**，找到 **Type** 属性（默认可能是 `texture`）。
   - 点击下拉菜单，将其修改为 **sprite-frame**。
   - 点击最下方的绿色 **应用 (Apply)** 按钮。只有这样，这些图片才能被 UI 的 Sprite 组件渲染出来。

6. **导入音频资源**：
   - 将你准备好的背景音乐和界面音效（如美式发音 MP3、点击音效）放入对应的音频文件夹：
     - `assets/resources/audio/bgm.mp3`
     - `assets/resources/audio/click.mp3`
     - `assets/resources/audio/success.mp3`
     - `assets/resources/audio/fail.mp3`
     - `assets/resources/audio/words/apple.mp3`（以及其他 7 个单词的 mp3，名字要和 levels.json 里的 word 字段转为小写后一致）
   - Cocos 会自动识别为 `AudioClip` 资源。

---

## 阶段二：创建游戏 UI 基础组件预制体 (Prefabs)
> **目标**：搭建下方的“字母卡片按钮”和上方的“拼写空槽位”，并将它们制作成可重复生成的模板（Prefab）。

### 步骤 1：创建“字母卡片”模板（对应游戏底部的待选字母块）
1. 在左侧的 **层级管理器 (Hierarchy)** 空白处右键，选择 **创建 (Create) -> 2D 对象 -> 空节点 (Empty Node)**。点击该节点，在右侧属性检查器最上方将其重命名为 `LetterCard`。
2. 点击 `LetterCard` 节点，看向右侧属性检查器，点击最下方的 **添加组件 (Add Component)** 按钮：
   - 输入 `Sprite` 并回车，添加一个贴图渲染组件。在 `Sprite` 组件的 **Sprite Frame** 属性框中，从资源管理器拖入一张可爱的实心彩色卡片图（或者你可以将 `logo_bee` 暂时拖入作为临时背景）。
   - 再次点击 **添加组件**，输入 `Button` 并回车，添加按钮组件。将 Button 组件的 **Transition** 属性从 `COLOR` 改为 `SCALE`（这会让卡片被点击时产生缩小的弹性反馈，非常生动）。
   - 再次点击 **添加组件**，在搜索栏中输入你的自定义脚本名称 `LetterCard` 并回车挂载。
3. 在层级管理器中，右键点击 `LetterCard` 节点，选择 **创建 -> 2D 对象 -> 文本 (Label)**，重命名这个子节点为 `TextLabel`。
   - 点击 `TextLabel`，在右侧 Inspector 中，把 **String** 属性改为 `A`，**Font Size (字号)** 改为 `48`，**Font Color (颜色)** 设为白色 **(Hex: #FFFFFF)**，确保字母清晰。
4. **绑定脚本与制作模板**：
   - 重新点击父节点 `LetterCard`。
   - 看向右侧 `LetterCard` 脚本组件中的 `Letter Label` 槽位（此时显示为 `None`）。
   - 用鼠标将它的子节点 `TextLabel` 从左侧层级管理器中**拖拽**并松开到这个 `Letter Label` 槽位中完成关联。
   - 用鼠标把 `LetterCard` 节点从左侧的 **层级管理器** 直接**拖拽**到左下角的 `assets/prefabs/` 文件夹内。你会发现该节点的图标变成了绿色，这代表 **Prefab 预制体模板制作成功**！
   - 右键点击层级管理器中的 `LetterCard`，选择 **删除 (Delete)**（因为我们已经存为模板了，场景中不需要它了）。

### 步骤 2：创建“拼写卡槽”模板（支持虚线框/实心背景动态切换）
1. 在层级管理器新建一个空节点，命名为 `SpellSlot`。在 `UITransform` 中设置其 Content Size（宽高）为 `80 x 90`。
2. 在 Inspector 中为 `SpellSlot` 添加组件：
   - **`cc.Button`**：添加按钮组件，用于点击撤回。
   - 挂载自定义脚本 **`SpellSlot`**。
3. 在 `SpellSlot` 节点下创建两个 **Sprite** 子节点：
   - 右键点击 `SpellSlot` 选择 **创建 -> 2D 对象 -> 精灵 (Sprite)**，重命名该子节点为 `line`（作为未选字母时的虚线框）。在它的 Sprite 组件中拖入虚线框图片（如 `slot_dashed`）。
   - 再次右键点击 `SpellSlot` 选择 **创建 -> 2D 对象 -> 精灵 (Sprite)**，重命名该子节点为 `bg`（作为已填字母时的背景）。在它的 Sprite 组件中拖入您的实心背景图。
4. 在 `SpellSlot` 节点下创建一个 **Label** 子节点：
   - 右键点击 `SpellSlot` 选择 **创建 -> 2D 对象 -> 文本 (Label)**，重命名为 `TextLabel`。字号设为 `48`，颜色设为深灰色 **(Hex: #3D3D3D)**，String 留空或默认设为 `_`。
5. **绑定脚本与制作模板**：
   - 点击父节点 `SpellSlot`。在右侧挂载的 `SpellSlot` 脚本组件上：
     - 将子节点 `TextLabel` 拖入 `Letter Label` 槽位中。
     - 将子节点 `line` 拖入 `Line` 槽位中（若没有手动拖入，脚本运行时也会自动寻找名为 `line` 的子节点）。
     - 将子节点 `bg` 拖入 `Bg` 槽位中（若没有手动拖入，脚本运行时也会自动寻找名为 `bg` 的子节点）。
   - 将 `SpellSlot` 节点从层级管理器中拖拽到 `assets/prefabs/` 文件夹下生成 Prefab，然后删除场景中的 `SpellSlot`。

---

## 阶段三：搭建主场景 UI 与布局
> **目标**：搭建游戏的三个核心画面（主菜单、游戏玩法面板、通关结算面板）并让它们动态排版。

1. **新建主场景**：
   - 在左下角资源管理器中，右键点击 `assets` 文件夹，选择 **新建 -> 场景 (Scene)**，重命名为 `main`。双击打开这个场景。
2. **创建 Canvas**：
   - 如果层级管理器中没有 Canvas，右键选择 **创建 -> UI -> Canvas**。Cocos 会自动为你创建一个 Canvas 和一个 Camera。
3. **划分三个功能面板**：
   在 Canvas 节点下，右键选择 **创建 -> 空节点**，分别创建三个节点，用来对应游戏的三个不同状态画面，依次命名为：
   - `MenuPanel`（主菜单页面）
   - `GamePanel`（核心拼写关卡页面）
   - `ResultPanel`（通关结算页面）

### 页面 1：主菜单页面 (`MenuPanel`) 搭建
1. 点击 `MenuPanel` 节点，在 Inspector 的 **UITransform** 中，将 Content Size 设为与 Canvas 一致（如 `720 x 1280`）。
2. 在 `MenuPanel` 下右键创建：
   - 一个 **Label** 节点，输入文字 `SpellBee`，字号设为 `72`，颜色设为活泼的金黄色 **(Hex: #F0B90B)**，作为游戏大标题。
   - 一个 **Sprite** 节点，命名为 `BeeLogo`，拖入 `logo_bee.png` 纹理，在场景中调整至合适的大小和中央位置。
   - 一个 **Button** 节点，作为“开始游戏”按钮。子 Label 写上“开始拼写 ▶”，设置一个可爱的卡通果绿色 **(Hex: #4CAF50)** 圆角 Sprite 背景。

### 页面 2：核心玩法页面 (`GamePanel`) 搭建
1. 点击 `GamePanel` 节点，在右侧 Inspector 中，点击右上角的复选框，**取消勾选**（让它默认处于隐藏状态，由 GameManager 动态控制显示）。
2. 在 `GamePanel` 节点下依次创建以下子节点：
   - **顶部进度条**：右键创建 **UI -> ProgressBar**，命名为 `LevelProgressBar`。
   - **进度文本**：右键创建 **Label**，命名为 `levelText`，字号 `28`，放置于进度条旁边，显示如 `Level 1/8`。
   - **单词插图**：右键创建 **Sprite**，命名为 `wordSprite`，大小调整为大约 `250 x 250`，放在屏幕中上部。
   - **发音喇叭按钮**：新建一个 **Button**，拖入一个喇叭 Icon 或者 Label 写上“🔊 播放发音”。
   - **拼写插槽容器（重中之重）**：
     - 在 `GamePanel` 下新建空节点，重命名为 `spellContainer`。
     - **添加组件**：输入 `Layout` 并挂载。
     - **Layout 组件属性设置**：
       - **Type** 改为 `HORIZONTAL`（横向排列插槽）。
       - **Resize Mode** 改为 `CONTAINER`（容器大小根据内部卡槽数量自动缩放）。
       - **Spacing X** 填 `15`（卡槽之间的间距）。
    - **待选卡片容器（重中之重，解决居中与显示不全的问题）**：
      - 在 `GamePanel` 下新建空节点，重命名为 `optionsContainer`。
      - **添加组件 1：添加 Layout 布局组件**
        - 在属性检查器最下方点击“添加组件”，输入 `Layout` 并挂载。
        - **Layout 属性设置**：
          - **Type** 改为 `VERTICAL`（垂直排列子行）。
          - **Resize Mode** 改为 `CONTAINER`（自适应尺寸）。
          - **Spacing Y** 填 `20`（行与行之间的间距）。
      - **添加组件 2：添加 Widget 对齐组件（⚠️ 解决往左偏、偏离屏幕的关键步）**
        - 点击“添加组件”，输入 `Widget` 并挂载。
        - **Widget 属性设置**：
          - 勾选 **Align Horizontal Center**（水平居中），后面的像素偏差值填 `0`。
          - 勾选 **Align Bottom**（对齐底部），后面的像素偏差值填 `100`（避免卡片太低被屏幕边缘或小游戏底边遮挡）。
          - *说明：有了 Widget 之后，optionsContainer 会自适应各种手机屏幕宽度，永远居中挂在底部上方！*
      - *注：我们已在 `UIManager.ts` 代码中实现了“动态智能行排版”。当待选字母较多时（>6张），它会自动在内部将字母拆分为上下两行，并在各行中自动水平居中。您不需要在编辑器里去手动限制或拉大它的宽度，它将完美适配 80x80 或其他尺寸的 LetterCard。*
   - **辅助控制按钮**：
     - 新建两个按钮，分别命名为 `BtnReset` (Label写 "🔄 重置") 和 `BtnHint` (Label写 "💡 提示")。

### 页面 3：通关结算页面 (`ResultPanel`) 搭建
1. 点击 `ResultPanel` 并**取消勾选**隐藏它。
2. 在其下右键创建：
   - 一个大背景 Sprite 作为奖状。
   - 一个 Label 命名为 `scoreLabel`，字号 `36`，显示得分。
   - 一个“重新开始”按钮，绑定返回主菜单的逻辑。

---

## 4. 阶段四：挂载控制器与属性拖拽绑定
> **目标**：用 GameManager 脑部将上面搭建的所有肉体节点（UI）连结在一起。

1. **创建全局 Global 控制节点**：
   - 在场景层级管理器最外层，右键选择 **创建 -> 空节点**，重命名为 `Global`。
   - 点击 `Global`，在 Inspector 中添加组件：
     - `AudioSource`（挂载引擎的发声源，用来播放音乐音效）。
     - 挂载自定义脚本 `GameManager`。
2. **将脚本绑定至 Canvas**：
   - 点击 **Canvas** 根节点，在右侧 Inspector 最下方点击 **添加组件**，输入你的自定义脚本 `UIManager` 并挂载。
3. **连线！进行 Inspector 属性拖拽绑定**：
   - 保持选中 **Canvas** 节点，看向右侧的 `UIManager` 脚本组件。你会看到一堆空（`None`）的属性槽位。
   - 按照以下对应关系，**用鼠标从左侧层级管理器中，将对应节点拖入右侧的输入框中**：
     - `Progress Bar` ➡️ 拖入 `LevelProgressBar`
     - `Level Text` ➡️ 拖入 `levelText`
     - `Word Sprite` ➡️ 拖入 `wordSprite`
     - `Spell Container` ➡️ 拖入 `spellContainer`
     - `Options Container` ➡️ 拖入 `optionsContainer`
     - `Menu Panel` ➡️ 拖入 `MenuPanel`
     - `Game Panel` ➡️ 拖入 `GamePanel`
     - `Result Panel` ➡️ 拖入 `ResultPanel`
     - `Score Label` ➡️ 拖入 `scoreLabel`
     - `Logo Node` ➡️ 拖入 `MenuPanel` 下创建的 `BeeLogo` 节点
    - 接着，从左下角的 **资源管理器（Assets Panel）的 `prefabs/` 目录中**，拖入预制体模板：
     - `Spell Slot Prefab` ➡️ 拖入 `SpellSlot.prefab`
     - `Letter Card Prefab` ➡️ 拖入 `LetterCard.prefab`
4. **绑定 GameManager**：
   - 点击 **Global** 节点，在右侧 `GameManager` 脚本组件的属性框中：
     - `Ui Manager` ➡️ 拖入 **Canvas** 节点。
     - `Audio Source` ➡️ 拖入 **Global** 节点本身（因为它上面挂了 AudioSource 组件）。

---

## 5. 阶段五：配置按钮交互点击事件
> **目标**：让界面上的按钮点击能够真正触发代码中的逻辑方法。

Cocos Creator 的 Button 事件绑定方式完全一致：
1. **绑定主菜单“开始游戏”按钮**：
   - 在层级管理器中展开 `MenuPanel`，点击其中的 `开始按钮`。
   - 看向右侧 Inspector 中的 **Button** 组件，找到 **Click Events** 属性（目前是 `0`），将其改为 `1`。
   - 在出现的新输入栏中：
     - 第一栏（Node 拖入框）：把左侧的 **Global** 节点拖入。
     - 第二栏（组件选择）：下拉选择 `GameManager`。
     - 第三栏（方法选择）：下拉选择 `startGame`。
2. **绑定玩法页面的“重置”按钮**：
   - 点击 `GamePanel/BtnReset` 节点。
   - 在 Button 组件的 Click Events 设为 `1`。
   - 将 **Global** 节点拖入，选择 `GameManager -> resetSpelling`。
3. **绑定玩法页面的“提示”按钮**：
   - 点击 `GamePanel/BtnHint` 节点。
   - 在 Button 组件的 Click Events 设为 `1`。
   - 将 **Global** 节点拖入，选择 `GameManager -> triggerHint`。
4. **绑定玩法页面的“发音喇叭”按钮**：
   - 点击 `GamePanel` 中的发音喇叭按钮（如 `BtnAudio` 或 `喇叭按钮`）节点。
   - 在 Button 组件的 Click Events 设为 `1`。
   - 将 **Global** 节点拖入，选择 `GameManager -> playCurrentWordAudio`。
5. **绑定结算页面的“重新挑战”按钮**：
   - 点击 `ResultPanel/重新挑战按钮` 节点。
   - 在 Button 组件的 Click Events 设为 `1`。
   - 将 **Global** 节点拖入，选择 `GameManager -> showMainMenu`。

---
🎉 **大功告成！**
现在点击 Cocos Creator 编辑器正上方中部的 **“预览运行 (Play)”** 按钮，游戏就会在浏览器中跑起来。你可以完全体验点击选择、拼写判断、发音播放、撤销修改以及重置和提示的全部流程了！
