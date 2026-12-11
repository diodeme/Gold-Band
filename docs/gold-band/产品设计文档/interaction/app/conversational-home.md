# 会话式主页

## 信息架构

会话式主页是 Gold Band 的新主入口，以 chat bot 为核心心智，替代传统工作台的任务编排心智。

### 页面结构
- **左侧栏**：会话列表、快捷入口、置顶区、工作空间分组
- **右侧主区域**：新建会话输入框（home）或当前 session 对话（runtime）
- **右侧工作区**：文件变更、文件/资产查看、源码管理和其他可持续操作的 Tab。区块与资源类型图标属于静态功能标识，统一使用 `foreground` 随主题反色；新增入口、文件标题和源码管理标题不得使用 `primary` 充当通用图标色。增删行、冲突、运行中和选中态继续使用对应语义色。

### 视觉层级与信息分组

- 会话侧栏（2026-11-05 分组结构起；2026-11-06 对齐与悬停修订；2026-11-07 导航列级联修复）使用三级缩进 + 语义排版：一级组头（置顶 / 工作空间 / 近期会话）是侧栏分组锚点，UI 基准字号、500 字重、左缘 8px（`px-2`，与固定导航按钮（含「更多」）对齐成同一列，chevron 与导航图标同为 3.5 档），悬停使用半透明 `sidebar-accent/60` 底色——2026-11-06 前仅文字变色不显眼；**2026-11-07 修复两处从未真正生效的对齐**：固定导航紧凑行的图标尺寸此前由 span 级 `[&_svg]:size-3.5` 声明，但输给 shadcn Button 基类 `[&_svg:not([class*='size-'])]:size-4` 的优先级，实际渲染 16px；「更多」行因 svg 是按钮直连子节点，命中基类 `has-[>svg]:px-3`，实际内边距 12px、整行右移 4px。修复契约：导航图标一律在调用点写显式 `size-*` 类，按钮内的 svg 一律经 span 隔离（兼作 `has-[>svg]` 防线），实测 Agent/上下文/运行模式/更多四行同列（图标 14px、文字距侧栏左缘 42px），契约见 `web/tests/conversation-visual-hierarchy.test.ts`；二级工作空间行头（含置顶区工作空间小组头）左缘缩进 20px、500 字重、`sidebar-foreground/80`，悬停与任务行同款 `sidebar-accent` 底色；三级会话列表项左缘 28px，保持略小一档的紧凑字号和 400 字重，当前选中项 500；**选中态下沉**（2026-11-07）：run 列表展开且当前 run 行实际渲染在内时，accent 底色只落在该 run 行、任务行仅保留 500 字重（此前任务行 `sidebar-accent/70` 与 run 行 `sidebar-accent` 双底色常驻，70%/100% 的强弱区分用户读不出，被反馈为“两栏同时选中”）；run 列表折叠、run 历史未加载或当前 run 不在已加载页时，任务行恢复底色兜底——任何时刻恰好一处 accent，判定函数 `doesConversationSidebarRunListOwnSelection`；近期会话行（2026-11-06 起）复用完整任务行（28px 对齐，支持 run 展开/重命名/置顶），行尾以「工作空间名 · 相对时间」标注来源；run 嵌套列表引导线自 28px（与任务行文本对齐）起、run 行内容约 36px，且悬停/选中底色**贯穿整行**（负边距拉回全宽，与父任务行一致，2026-11-06 前缩进悬停不一致）。会话标题与消息正文仍使用 UI 基准字号（会话标题 500、正文 400），session、run ID、相对时间、用量与计时使用约 10–12px、400 字重和更低前景对比。层级必须同时由**缩进**、字号、字重和对比关系表达，禁止让会话标题压过正文，也禁止让任何子级标题在字重或对比上反超其父级。
- 颜色层级固定为标题 `foreground`、正文 `foreground/90`、辅助标签 `muted-foreground`、ID/时间等元信息 `muted-foreground/55~75`；选中态可恢复完整可读前景，但不得用 primary 色替代文字层级。
- 间距遵循“同组紧、跨组松”：标签与值保持 4–8px，组件内部保持 8–12px，相邻信息组保持约 16px，不同消息保持约 20px。空白必须用于标记信息边界，不以大块无内容区域代替分组。
- 会话顶栏、消息流、底部运行统计与 composer 使用同一 20px 水平主轴；标题与 session 切换属于同一顶栏组，统计与 composer 属于同一底部操作组。调整只影响排版，不改变信息数量、入口、选中状态或会话生命周期。
- 消息流、底部运行统计与 composer 共用居中的阅读轨道，最大宽度为 56rem；可用宽度不足时退化为全宽并保留 20px 安全边距。该宽度在默认 14px 中文正文下约对应 50–60 个汉字的有效行长。会话顶栏仍保持桌面工具栏心智，不强制进入正文轨道。

### 入口路径
- `/chat` — 会话主页（新会话输入框）
- `/chat/projects/:projectId/tasks/:taskId/runs/:runId` — 会话运行时
- `/chat/agents` — Agent 管理
- `/chat/contexts` — 上下文管理
- `/chat/settings` — 设置

### 默认入口与工作台观察期
- 桌面根路径 `/` 与显式 `/chat` 都进入会话主页，会话主页是当前唯一产品主入口
- 共享自定义顶栏不展示 Workbench / Conversation toggle，侧边栏也不提供工作台入口
- 不读取历史 `gold-band-ui-mode` 偏好覆盖启动入口，避免曾使用工作台的用户继续默认落入旧形态
- 旧工作台页面与 `/tasks` 等显式 deep link 暂时保留，观察期结束后再决定是否删除，不增加兼容层或新的隐藏切换机制

## 新建会话流程

### 时段欢迎标题
- 新会话主页不展示系统状态式的“新会话”大标题，改为依据桌面系统本地时区显示邀请式欢迎语：05:00–08:59“早上好，今天想一起做点什么？”；09:00–11:29“上午好，今天想一起做点什么？”；11:30–13:59“中午好，今天想一起做点什么？”；14:00–18:29“下午好，今天想一起做点什么？”；18:30–23:29“晚上好，今天想一起做点什么？”；23:30–04:59“夜深了，想一起做点什么？”。
- 欢迎语是页面的视觉锚点，统一使用主题 `title` 语义色与 `text-3xl` 标题字号，不得通过 `foreground` 透明度弱化。浅色主题必须呈现接近墨黑的标题，与石墨正文、中灰辅助文字和浅灰边界形成明确层级，避免页面灰蒙蒙一片。
- 浅色主页主内容面固定使用纯白背景；灰色只用于左侧栏、选中面、用户消息和少量输入控件。不得通过半透明 card/background 在主内容中铺出新的大面积灰阶。
- 英文欢迎语使用更短的自然表达，不强行区分英语中不存在的“早上 / 上午”和“中午 / 下午”问候：早上与上午统一为 `Good morning. What shall we work on?`，中午与下午统一为 `Good afternoon. What shall we work on?`，晚上为 `Good evening. What shall we work on?`，夜深为 `It's late. What shall we work on?`。
- 欢迎标题统一消费 `title` 语义 token；浅色主题使用接近墨黑的标题建立视觉锚点，深色主题由各自色板提供高对比标题色。不得在组件中通过前景色透明度削弱标题，也不得为不同主题硬编码颜色。
- 欢迎标题的时间状态由独立组件管理，首次进入时计算一次，并仅为下一个时段边界安排一个单次定时器；禁止使用按秒或按分钟轮询。
- 应用从休眠或后台恢复、页面重新可见、窗口重新获得焦点时，必须按当前系统本地时间重新校准，以覆盖 WebView 后台定时器暂停和系统时区变化。
- 跨时段只替换标题文本节点，不刷新页面，不重置 composer 正文、附件、workspace、Agent、模型、权限或运行模式状态。
- 侧边栏展开或收起时，欢迎标题与 composer 始终按右侧可用主区做横向几何居中，不根据顶栏品牌或 composer 内部控件重量做水平偏移。纵向由欢迎标题、输入框、处理模式与当前模式操作栏组成同一个正常文档流内容组，使用 64–80px 响应式底部留白做光学居中；不拆成底部停靠区，也不使用 fixed、absolute 或 transform 位移。

### 输入区域

- 会话壳、侧栏、阅读区与 prompt-kit composer 通过稳定主题角色消费主题包 recipe；不得在会话业务组件中根据 `themeId` 分支。
- 左侧栏存在时，主工作区表面的圆角左边与上边必须连续显示同一条 1px 主题 `sidebar-border` 边界；快速对话与会话详情的 prompt-kit composer 外轮廓统一显示 1px 完整主题 `border` 边界，不得降低透明度或由页面变体取消。两类颜色均由当前主题及深浅模式提供，不得硬编码固定色值。
- `data-theme-role` 只标记真正拥有对应视觉 surface 的元素，不能因为内容逻辑上位于 composer 内就把状态行再次标为 `composer`。ACP usage/processing 行继承外层 composer，不单独产生背景、边框、圆角或 elevation；普通 activity 保持无边框，tool 审计行只保留既有下分隔线，普通 tool card 才保留完整卡片边界。主题 recipe 是 role 的组件层默认值，不能抹掉 prompt-kit/shadcn 显式变体已有的 focus ring、透明背景、局部阴影、单边分隔或 transition。
- 会话标题中的 session 切换列表使用统一 `popover` 主题角色；当前 Gold Band 与技术中性均由各自包提供实底 popover，业务组件不得写固定透明度。
- 主题、明暗或视觉质量切换只触发 CSS 样式重算，不读取会话数据、不重播 Markdown、不改变 composer 草稿、会话选中态或右侧工作区资源身份。
1. 文本输入框：用户输入任意需求文本
   - 主页 composer 与会话追问统一复用 prompt-kit 自动尺寸输入能力，不维护独立的原生 textarea 高度逻辑，也不开放浏览器原生手工拖拽调高角标；两处都只随内容增长到 320px 上限，超过后转为输入区内部滚动。
   - prompt-kit textarea 本体在所有主题下保持透明并继承 composer 外层表面色；主页发起会话与会话追问不得出现独立的内层灰色输入色块。
   - 主页主内容使用较紧凑的 `max-w-3xl` 可读宽度；正文输入区初始最小高度为 56px，随文字换行和内容增加同步增高，最高增长到 320px。未达到上限时隐藏正文区滚动条；超过上限后固定正文区高度并仅在正文区内部滚动，顶部工作空间信息区、底部提示、附件、模型、权限和发送操作不随正文滚动。输入框及其后的处理模式、Direct Agent / Workflow / AUTO 对应操作栏继续作为同一 composer 内容组参与页面光学居中。
   - Composer 高度变化属于会话滚动容器的几何变化，不是独立视觉事件。变化前用户已贴底时，footer 高度更新必须同步重算 `scrollTop`，变化后仍距底部 0px；用户正在阅读历史时保持原 `scrollTop` 和可见内容不动，不得因输入框增高被拉到底部。该规则同时覆盖快速对话与会话详情，不能依赖延迟 follow recovery 或额外定时器。
   - 自动测高使用 prompt-kit 输入组件内部不可见、不可聚焦、不参与表单提交的测量副本，按可见输入框的实际宽度、正文和排版计算高度，只向可见输入框提交最终高度；禁止先将可见 textarea 设为 `height:auto/0`，避免测量过程重置输入框自身的滚动位置。快速对话与会话追问的 textarea 均有高度上限并自身滚动：输入前已在底部则保持贴底，正在查看草稿中段则保持原滚动位置。两种模式均保持焦点和光标，输入区宽度变化时同步重测，高度变化本身不重复测量；组件临时测量及滚动数据不进入业务状态或持久化。
2. 工作空间信息与工作位置：普通快速对话和定时任务创建模式的发起 composer 都在输入面上方复用同一条 28px 低矮信息栏；该区域不进入会话详情 composer。包含左右侧边在内的顶部操作栏总宽固定为输入框宽度的 80%，整体居中；中间实体宽度按总宽扣除左右各 48px 侧边计算，不得通过压缩侧边本身实现收窄。背景在明暗主题中统一消费比页面底色更高一层的 `surface-high` 语义材质，使轮廓始终可辨，不得回退到 `conversation-background` 或用单一 `muted` 透明度造成层级消失、反转。信息栏与输入面在正常文档流中紧邻但不重叠；左右侧各使用一个 48×28px 的镜像 SVG 侧边，从输入框上边缘内侧端点直接以直线斜边向上收窄，只在斜边接近顶部时用保持切线连续的圆角过渡接入主体顶边，形成顶部圆润、底部无回弯的圆角梯形；斜边按约 50° 上升，使梯形顶部内角约为 130°。侧边不得再使用从底部水平起步的 Bézier 曲线，不得出现“S”或“∫”轮廓、竖直脖子、圆角拼缝或折点。侧边不得伸入半透明 composer；输入框保留完整上圆角，半透明区域下方只允许存在会话背景，避免壁纸场景透出横向色带。禁止使用负 margin、z-index 叠放、阴影扩散或重叠透明填充。信息栏在窄宽度下继续以输入框宽度为上限，内部名称允许截断，不得造成横向滚动或遮挡欢迎标题。
   - 信息区复用现有工作空间选择器，工作空间入口统一从 composer 底栏移入此处；80% 宽的完整圆角梯形是信息栏布局根节点，中间矩形表面左右各内收 48px，两侧 SVG 位于根节点内部。普通快速对话的工作空间与工作位置两个触发器作为一个连续操作组从完整外轮廓左侧 32px 的安全平顶位置开始排列，比中间矩形左边缘再提前 16px；组间距为 0，两个触发器使用 6px 紧凑水平内边距与图标文字间距，在保持 28px 高点击热区的前提下进一步靠左。定时任务创建模式复用同一布局根节点和工作空间触发器，但不渲染工作位置触发器。不得用负 margin 或 transform 移动交互控件。超长名称只在真实截断时通过 shadcn/Radix Tooltip 展示完整名称，不使用原生 `title`；该说明层及其 Radix Popper 定位壳默认不接收指针，避免边沿反复开关。触发器静态时必须透明并继承信息栏背景，只在 hover、键盘 focus 或菜单展开时共享主题 `accent / accent-foreground` 交互态；菜单关闭且指针离开后必须恢复透明，不显示常驻选中色块。
   - 工作空间和工作位置菜单关闭后的焦点归还都按输入方式处理：鼠标或触控选择、再次点击触发器或点击外部关闭后，不把焦点重新放回触发器，也不保留误导性的选中描边；键盘选择或关闭后仍由 Radix 将焦点归还触发器并显示 `focus-visible`，保证后续键盘导航连续。禁止通过删除共享 focus ring 或强制 blur 所有输入方式掩盖该差异。
   - 普通快速对话当前选择的工作空间属于应用运行期的 draft 上下文：用户切换后，无论进入设置还是查看其他工作空间的会话详情，再点击全局“快速对话”都必须恢复该 draft。只有 draft 尚不存在时，才先使用当前会话所属工作空间，非会话页再回退最近会话工作空间。只有在某个工作空间下显式点击“新会话”，才将 draft 切换为该工作空间。draft 选择不得写入或重排 `lastConversationWorkspace`，左侧工作空间置顶仍只由最近实际创建、重跑或进入的会话驱动。
   - 同一区域提供工作位置选择器，仅包含“主工作区”和“新工作树 / New worktree”。“新工作树”使用 Git fork 图标，悬浮或键盘聚焦提示“创建副本，以便并行工作 / Create a copy for parallel work”。工作位置触发器与工作空间触发器统一使用 28px 高度、相同圆角、水平内边距、图标和箭头规格，宽度仅随各自内容自然收缩；不得让 shadcn `SelectTrigger` 的默认 size variant 把工作空间控件撑高。工作位置偏好按 `projectId` 记忆，切换工作空间后恢复该工作空间最后一次选择，不使用跨工作空间的单一全局值。
   - 快速对话顶部上下文栏必须按自身容器宽度渐进收缩，不依赖窗口 viewport：宽档展示工作空间、工作位置和分支的图标与当前值；中档只保留工作空间当前值，工作位置与分支收为 28px 图标触发器；窄档三个控件都收为 28px 图标触发器。三个选择器保持各自一步直达，不合并进“更多”，也不得因档位变化重复挂载控件、清空焦点/菜单状态或重复读取分支 snapshot。图标态通过项目 Tooltip 在悬浮或键盘聚焦时展示“领域：当前值”，同时提供包含当前值的 `aria-label`；打开对应 Select、DropdownMenu 或 Popover 时必须在同一次 open 状态提交中关闭 Tooltip，不能在 Popover 的 click 打开之前先于 pointerdown 单独关闭而制造按压态回闪；菜单出现后触发器持续使用 Popover 自身受控 open 投影的强调态，不能依赖 TooltipTrigger 与 PopoverTrigger 竞争写入的共享 `data-state`。分支 Popover 关闭后的焦点归还必须区分输入方式：鼠标或触控选择分支、再次点击触发器或点击外部关闭时，不把焦点还给紧凑图标，并收起其 Tooltip；键盘选择或关闭后继续由 Radix 归还触发器焦点，保留键盘导航连续性。容器重新变宽后按同一 CSS 投影恢复标签。
   - 普通快速对话的信息栏最右侧提供当前工作目录的分支选择器，复用 shadcn `Popover + Command` 与源码管理 Git 能力，读取轻量 branch snapshot，不加载 status numstat、历史或 Diff。选择已有本地分支以及“创建并检出新分支”都是真实 Git checkout；主工作区与用户选中的普通工作树遵循相同规则，Git 拒绝即返回结构化错误，不伪造选择态。Popover 默认与分支触发按钮左边缘对齐；搜索框固定在顶部，分支列表独立滚动，“创建并检出新分支”作为左对齐 action 固定在底部，不进入滚动列表。搜索框占位文案使用与会话栏/工作空间选择器相同的 `ConversationWorkspaceVm.name` 显示名，不得展示 `projectId`。列表支持搜索；分支名在触发器中单行截断，只有真实溢出时才在鼠标悬浮或键盘聚焦后通过项目 Tooltip 查看全称。切换期间禁用发送，成功后只使用后端返回的当前分支更新本次 draft 的分支选择；snapshot 中的 `HEAD` 与 revision 只服务选择器展示、缓存校准和后续 Git mutation CAS，不进入会话创建意图。已读取 snapshot 按 `projectId + workspacePath` 进入 App 会话期最多 24 项的有界 Store；切换 workspace、进入会话再返回时先同步恢复已有 snapshot，不显示 loading spinner，同时后台读取轻量 snapshot 校准。缓存不持久化、不替代后端 revision，LRU 淘汰后按首次加载处理。
   - 分支、工作空间、ACP 配置与文件名的截断 Tooltip 统一由 Radix 处理 hover/focus 打开、延迟与关闭，共享 hook 只在打开请求时判断真实溢出或图标态显示条件，不再用 pointerenter 提前打开。非 `focus-visible` 的程序返焦在触发器事件阶段阻止 Tooltip 打开，键盘焦点仍可查看全文；TooltipTrigger 必须覆盖整颗控件。首次悬停及连续鼠标移动后提示应持续可见，移出、Escape、祖先滚动或打开菜单时按原交互收起，不得因重复打开通知自行消失。
   - 分支 snapshot 加载 effect 只允许由 `projectId + workspacePath + readOnlyBranch` 等语义作用域变化触发；父级通知 callback 的引用变化不得重新读取 snapshot 或产生 Git IPC。通知始终调用最新 callback，同一 `projectId + branch` 写回 draft 必须幂等。
   - 非 Git 工作空间仍展示“新工作树”；用户选择时先复用 AI-DYNAMIC 的 Git capability preflight，并通过既有 `GitRequirementDialog` 展示结构化错误与恢复动作。校验失败不得保存 worktree 偏好、创建 task/run 或静默回退主工作区。
   - 定时任务创建模式在与普通快速对话一致的顶部信息栏展示工作空间选择器；定时任务固定使用主工作区，不展示或继承快速对话的工作位置选择，也不向定时任务定义提交 `workLocation`。
   - composer 底栏必须按自身可用宽度而不是整窗 viewport 响应。普通快速对话底栏只承载附件、配置与发送，并与会话详情 command bar 共用紧凑尺寸基线：附件入口为 28px，模型、权限和发送为 32px；正文与底栏之间只使用留白，不绘制额外顶部分割线。WORKFLOW / AUTO 没有内联模型与权限控件时，附件与发送 split-button 在紧凑的 `xs` composer 容器档位即直接同排。Direct 保留配置型布局：最窄容器下附件独立占据操作起点，模型、权限按可用宽度换行；中等宽度中模型与权限等宽并列、发送位于下一行末列；达到桌面宽度后再恢复完整单行。模型与权限等配置选择器必须允许布局层覆盖为 `w-full / max-w-none`，禁止组件内部最小宽度决定偶然换行结果。
   - 桌面单行工具栏中，附件入口保持固有宽度；模型、权限和发送所在配置列使用剩余空间，内部固定使用 `模型 minmax(0,1fr) / 权限 minmax(0,1fr) / 发送 auto` 三列，模型与权限保持等宽，发送末列的右边缘必须与工具栏内容区右边缘对齐。
   - 处理模式与 Direct Agent 选择区使用同一 composer 容器断点：最窄容器中标签置于控件上方，处理模式三项等宽，Agent 列表始终保持单行；内容超出可用宽度时保留横向滚动能力，但不显示可见滚动条，并必须显式禁止纵向溢出。鼠标滚轮、触控板和键盘焦点导航不得因隐藏滚动条而失效。composer 主区块间距统一为 6px；处理模式、Workflow 与 AUTO 外层采用 4px 上下内边距，处理模式 Tabs、Workflow / AUTO 选择器使用 28px 紧凑桌面高度。Direct Agent 行最小高度为 40px、外层不增加上下内边距，滚动容器内部保留 4px 安全空间以完整容纳 32px Agent 药丸及焦点边缘。AUTO 目标输入初始最小高度为 36px。宽度足够后再恢复标签与控件同排。发送 split-button 继续使用 32px 操作基线和内容宽度，独立换行时右对齐。
   - 发送与定时创建属于同一个提交模式状态机，两种模式复用同背景的紧凑 split-button 和同一 payload 提交资格。正文或附件至少有一项时允许提交；正文与附件均为空时，发送与“创建定时任务”主按钮均使用 shadcn Button 原生禁用态。ChevronDown 与定时配置按钮不随 payload 禁用。ChevronDown 仅承担模式切换，24px 箭头区与主操作之间不显示分割线；定时配置通过右侧工作区 Tab 编辑，不以模态遮罩打断 composer 与工作空间上下文。管理页通过 `/chat/scheduled-tasks/new` 进入主页时，Composer 必须消费该类型化导航意图并直接呈现定时创建态；普通 `/chat` 仍初始化为会话模式。
   - 主导航选中态按当前承载页面归属计算：`conversation-home` 与 `scheduled-task-create` 都使用会话主页 Composer，因此统一选中“快速对话”；`scheduled-tasks` 与 `scheduled-task-detail` 才选中“定时任务”。创建入口来源不得覆盖目标页面的导航归属。
   - 2026-08-11 实现验收：从管理页点击“创建定时任务”后进入 `/chat/scheduled-tasks/new`，Composer 自动呈现定时创建态并打开右侧“定时任务设置”Tab，同时侧栏从“定时任务”切换为选中“快速对话”；通过 ChevronDown 切回“发送”后返回 `/chat`。直接刷新 `/chat` 仍初始化为普通发送态，且右侧定时配置不残留。
   - 左侧栏的手动展开/折叠意图与窗口宽度导致的临时自动折叠分开管理。窄屏不得改写或持久化手动折叠值；再次拉宽时自动恢复，右侧工作区与左侧栏同时折叠时固定先恢复右侧、再恢复左侧。
3. 处理模式选择：WORKFLOW / AUTO 切换；Workflow 模式操作栏的前导图标统一使用运行模式入口的 `Route` 图标，不再使用另一套 `Workflow` 图标。
4. AUTO 模式：
   - 固定 Agent 策略下显示 agent、模型、权限模式下拉；agent 可以覆盖 AUTO tab 当前配置，模型可为空；权限下拉叠加 Auto Accept
   - agent 下拉的触发器和选项都展示 registry 中的 icon 与 display name，与 Direct 药丸、侧栏、工作流 Inspector 共用同一身份投影，不得只显示名称或改用通用 Bot 图标；Select 身份槽按 SVG viewBox 原样绘制，会话栏 / 搜索 / 会话头继续使用视觉重量缩放
   - 不可用 Agent 的原因与 Agent 管理横幅共用 compact raw 首行，不得把 `acp.session-request-failed` 显示成没有具体原因的「请重试」
   - 动态 Agent 策略下显示 Dynamic Agent 标识；控制面与候选 worker 的权限下拉同样叠加 Auto Accept
   - 显示非必填全局 Goal 输入框
   - 全局 Goal 输入框必须保留用户原始输入，包括词间空格、连续空格、开头空格和输入末尾的临时空格；创建会话 payload 边界只把纯空白输入规范化为未设置，不裁剪非空文本
   - 提供跳转 AUTO tab 的快速入口
5. WORKFLOW 模式：显示工作流模板下拉，并提供跳转工作流 tab 的快速入口；内置“默认完整工作流”展示需求采访开关，内置“默认轻量工作流”展示需求拷问开关，自定义模板不展示可选入口开关

### 创建规则
- 标题 = 输入内容首行前 N 个 Unicode 字符；N 由项目级 `configs/app-config.toml` 的 `conversationAutoTitleMaxChars` 控制，默认 12
- 无文字时使用 i18n "New Task / 新任务"
- 自动标题仅在首次创建时生成
- 调整 `conversationAutoTitleMaxChars` 只影响之后新建会话的自动标题，不回写历史 task，也不影响用户手动重命名
- 描述为空，内容为完整输入
- 会话标题属于 Task 领域，`TaskState.title` 及其 `ConversationTaskRowVm` 投影是唯一权威事实；`ConversationRunVm`、run 缓存和 ACP session title 不保存或覆盖会话标题。侧边栏、会话页头和 Direct 组合页头都按完整 `projectId + taskId` 读取同一 Task 投影。
- 创建命令返回 `{ task, run }`，重命名命令返回持久化后的 `ConversationTaskRowVm`；前端只在收到权威 Task 快照后同时更新 workspace 列表与置顶副本。写入失败保持当前标题并展示结构化错误，不做乐观改名或静默刷新兜底。

### 工作树创建与运行目录

- `RunState.worktree { path, branch, fork_commit }` 是会话运行工作位置的 canonical fact；缺少该字段表示主工作区。会话 metadata 中的 `work_location` 只保存创建与重跑意图，详情页和执行路径不得从偏好反推当前 run 的事实。
- 选择 worktree 后，用户选中的分支先在发起 composer 所绑定的真实工作目录完成 checkout；选择阶段只保留分支名这一用户意图，不提前保存 `HEAD`、revision 或 `forkCommit`。点击发送后，创建命令必须在同一 repository/workspace Git 写锁内校验当前检出的仍是用户所选分支，并读取该时刻的最新 `HEAD`，随后立即把它固化为本次 Run 的 `forkCommit`。因此发送前在同一分支发生任意次数 commit 都合法；若工作目录已切换到其他分支则以结构化 `git.ref-changed` 失败，不能从隐藏的新分支派发。run 随后进入既有 `PreparingWorkspace` 阶段，在当前产品通道用户数据目录的受管 `worktrees/` 下从固定 `forkCommit` 创建 Run 专属分支和独立目录；锁释放后的新 commit 不得改变已创建 Run 的 fork 点。路径和分支使用 `projectId + taskUuid + runUuid` canonical identity 的稳定 BLAKE3 短哈希生成；不得使用会在数据目录重建、产品通道切换或历史迁移后重复的 `task-006/run-001` 顺序编号。不同产品通道可以操作同一 Git repository，但独立创建的 run 必须获得不同分支；同一 run 重试必须稳定复用原 identity。不把 worktree 写入源仓库，也不使用名称反查身份。
- `PreparingWorkspace` 是 Runtime 的 canonical 工作区阶段，可同时覆盖初始环境准备和 AI-DYNAMIC leaf 成功后的 checkpoint、fork、release 等后置转换。Composer 根据已有 graph/leaf lifecycle 事实区分展示语义：初始阶段继续显示“正在准备开发环境…”，只有 graph 正在执行 workspace transition 且拥有的 leaf 已 `completed/success` 时显示“正在处理工作区…”。该区别只属于 ViewModel 展示投影，不新增持久状态，也不改变 Direct 和普通 Workflow 的阶段映射。
- Agent 的 `workspace_dir` 使用该 run worktree；adapter 的 `adapter_workspace_dir` 继续指向原项目工作空间，以保持配置和能力发现边界。AI-DYNAMIC 的 main workspace 使用外层 run 的实际工作目录，因此可以在会话 worktree 内继续按现有 fanout 机制创建子 worktree。
- 创建工作树沿用 AI-DYNAMIC 已有的 Git helper、结构化错误、创建清理和停止 UI。创建边界失败必须返回 `workspace.worktree-create-failed` 等稳定 `RuntimeErrorInfo`，后台启动统一持久化与当前 pause timestamp 对齐的 `run_paused.controlFailure.runtimeError`；会话页按错误码显示本地化恢复文案，原始 Git diagnostic 只用于日志与诊断，不得只落入旁路文本文件或通用系统通知。Git 命令本身不强制中断；若用户在创建期间停止，外层 run 先持久化 Paused，创建完成后重新读取 durable run，禁止启动 Agent，并保留已创建工作树供检查。重跑 worktree 会话时从当时新的 `HEAD` 创建新的 run worktree，不复用旧 run 目录。

### 会话产物查看

- 点击会话中的产物，直接在当前会话作用域的右侧工作区打开只读 Tab；同一产物已打开时激活已有 Tab，不重复创建。
- 产物资源沿用完整来源 locator 与名称作为身份。不同节点、attempt 或动态节点的同名产物可分别查看；已打开产物的来源固定，切换会话执行分支时仍读取原资源。
- 复用现有 `conversation-asset`、工作区 Tab 管理、`showArtifact` 与产物查看器。先激活目标 Tab，再在 Tab 内加载并展示内容或失败状态；旧请求不得覆盖新资源，仅激活 Tab 请求正文。
- 2026-10-27 确认本次需求为直接查看产物；运行目录树定位、目录根范围调整与新增系统文件管理器入口均不属于本次交付范围。
- 2026-10-27 实施复用现有产物 Tab，组件与资源管理测试覆盖来源 locator、同资源再次激活、不同 attempt 同名资源隔离及旧响应失效；真实 EXE 产物文件路径尚未执行端到端验证。

### 附件上传

新建会话支持用户附带文件作为 task 初始输入：

- **入口**：纸夹按钮选择文件、拖拽文件到 composer、粘贴图片/文件；桌面端必须在基础 Tauri 配置和 channel overlay 中关闭原生 WebView file-drop，让文件拖拽进入前端 HTML5 drop zone，拖入 composer 时稳定显示可投放状态
- **统一功能区**：快速对话与会话详情复用 composer 内部的上下文功能区；该区域与输入区共用同一背景、外边框和 focus ring，没有独立附件面板。无附件时不占高度，宽度不足自动换行，最多两行后内部滚动。
- **预览**：图片附件只显示带 1px 完整主题 `border` 边界的固定方形缩略图，不展示文件名，hover/focus Tooltip 显示名称与大小；边界颜色必须随主题及深浅模式切换。非图片文件显示图标和截断文件名。两类附件点击后统一创建当前草稿作用域下的 `draft-attachment` 右侧工作区 Tab，不再按媒体类型分流到 Dialog。图片缩略图和图片查看 Tab 均复用 shadcn/ui Context Menu 提供“复制图片”和“图片另存为”；菜单只绑定图片命中区，不扩展到非图片附件或删除按钮。复制写入系统图片剪贴板，另存为使用系统文件保存对话框并保留原始编码格式。图片查看 Tab 复用工作区图片画布；缩放组件会令内容图片本身不参与 pointer hit-test，Context Menu Trigger 必须使用与图片同尺寸的包装层承接命中，且显式关闭缩放组件默认的右键平移；左键仍由缩放画布执行平移，右键由图片 Context Menu 接管。普通文本复用只读源码查看器；`.md/.markdown` 复用现有 Markdown 查看器，默认渲染并允许切换到只读源码。
- **按需读取与边界**：附件 chip 和草稿工作区状态只保存稳定附件 identity、名称、MIME、路径及短期读取 locator，不保存正文。浏览器 `File` 在打开 Tab 后读取；桌面文件选择器只为用户已经选择的可预览文本签发绑定精确路径与 revision 的短期只读 URL，正文同样在打开 Tab 后读取。文件变化或授权过期后旧 URL 不得继续返回内容；不得因为附件进入草稿就预读全部正文。
- **图片动作边界**：缩略图和查看 Tab 共用同一附件图片动作接口。有本地路径的附件执行复制或另存为时只传路径，图片字节由桌面后台按需读取、校验和处理；粘贴等内存附件只在用户选择动作后传输当前单张图片，并继续受 25 MB 单文件上限约束。前后端内存来源 DTO 固定使用 `kind: "bytes"` 与 camelCase `dataBase64`，并由反序列化契约测试固化。Windows 复制 PNG 时直接复用原始编码字节写入 `PNG` 剪贴板格式，同时生成标准 `CF_DIBV5` 保持跨应用兼容，不得把 RGBA 再次压缩为 PNG；其他平台继续使用成熟系统剪贴板实现。图片解码、系统剪贴板调用和原子文件写入不得阻塞 WebView 事件线程；取消另存为是正常结果，不展示错误。复制/保存成功反馈显示 1.8 秒后必须回到附件名称与大小等原始信息，不得成为永久 Tooltip 状态。
- **操作**：每项支持删除；图片删除按钮在 hover/focus 显示，触摸设备常显。旧的 composer 外部附件区域和工具栏文件数量标签删除，不保留双入口。
- **校验**：最多 10 个文件，单文件 ≤ 25 MB，总大小 ≤ 100 MB；支持常见文本/代码/文档/图片类型
- **超长粘贴**：仅在用户执行粘贴动作时检查本次剪贴板的 `text/plain`；粘贴文本超过 6,400 字符时阻止默认文本插入，在当前 composer 草稿中生成一个可见的 `pasted-text-<timestamp>-<suffix>.txt` 文本附件。输入框已有正文保持不变，普通键盘输入、程序化草稿恢复和提交阶段均不按正文总长度转换；不超过阈值的粘贴继续按输入框默认行为插入。用户可在发送前查看或删除生成附件；不得插入“详细内容见附件”等占位文案。生成项继续走现有附件数量、总大小、格式和物化校验；超限时按普通附件错误处理。
- **临时物化**：浏览器 `File` 和上述生成文本仅在用户实际提交时，经既有桌面附件命令写入系统临时目录 `%TEMP%/gold-band/conversation-attachments/<uuid>/`；未提交时不创建本地文件。物化成功后的路径与用户自行选择的文本附件或图片使用完全相同的初始会话、ACP、队列和 Runtime Continue 链路，不建立超长正文专用的后续处理分支。

附件生命周期：

- 初始附件绑定 task，保存在 `authoring/inputs/`
- 重跑复用 task 级初始附件，无需重新选择
- 继续对话新增附件走 ACP 输入内容，不混入 agent 输出附件目录

### 发送前校验

- 新会话与定时创建只允许提交侧栏已知的真实工作区 ID，不提交显示用的占位 ID。工作区加载中禁用提交；加载失败提供重试；确认没有工作区时复用侧栏的添加动作。状态切换不清除正文或附件，后端仍负责最终校验。
- 校验 workspace、运行模式、agent、模型、AUTO 设置、workflow 模板有效性
- 创建新会话时必须要求发起用的 workflow 合法；WORKFLOW 模式校验指定模板，AUTO 模式校验运行时生成的 `AI-DYNAMIC -> end` 工作流
- 校验附件路径、类型、大小、数量
- 通过：创建 task + run，进入该 run 的当前 session
- 失败：展示缺失项和恢复路径
- WORKFLOW 模式发起前必须复用运行模式管理页的工作流模板合法性校验；非法模板不创建 task/run，不清空输入，错误展示在 composer 下方
- AUTO 配置和 WORKFLOW 模板阻断错误展示在 composer 下方，保留修复按钮跳转运行模式管理；Direct 校验错误同样内联展示，但不提供“去配置 / 修复”跳转，因为 Direct 的全部会话配置都在当前 composer 内完成。错误不自动消失，直到用户重新发送或页面重新加载

### 草稿保留
- composer 的未发送正文与已选附件作为 App 层共享草稿统一管理，存活期独立于 composer 组件挂载；从主页跳转运行模式管理（去配置 / 修改 AUTO / 修改工作流）、打开其他会话窗口、进入设置等普通离开会话主页后再返回时，正文与附件原样保留
- 草稿状态由会话 composer 局部 boundary 拥有并通过 context 下发，App 只保留 `reset` 窄接口用于创建成功或切换目标工作空间；输入每个字符不得触发 App 大树重新 render。
- 附件草稿中的浏览器图片预览 URL 由 App 层草稿 owner 统一管理，普通页面离开不释放；仅在显式移除/清空附件、创建会话成功、切换目标工作空间或应用卸载时释放
- 草稿仅在创建会话成功或切换目标工作空间时清空，普通跨页面导航不清空
- 右侧工作区的 Tab、活动 Tab、展开状态和显式打开 revision 统一归属于草稿或完整会话 identity；任一会话打开或关闭右栏不得影响其他会话。右栏宽度属于用户布局偏好，继续跨会话复用。
- 快速会话创建成功时，右侧工作区只把该草稿作用域下的上述完整状态和资源 locator 一次性移交给本次新建出的目标会话；资源的 `scopeKey` 及依赖作用域生成的 key 必须同步重绑定，随后删除草稿条目。其他既有或后续会话不得读取或复制这次继承的状态。
- 创建 task + run 属于阻塞型本地文件/运行时操作，桌面端命令必须放入后台 blocking task，前端发送按钮进入 busy 状态，避免快速会话创建期间整窗卡死或重复提交

### 运行模式持久化
- 快速会话复用上一次会话的运行模式选择
- 运行模式状态以 workspace 为一级作用域，不使用跨 workspace 共享的单一前端快照；切换草稿目标时先展示该 workspace 的内存快照，并重新读取其持久化配置。
- Direct 在 workspace 内再以 `agentType` 为二级作用域保存模型和权限。选择 Agent、模型或权限时，保存请求必须显式携带当前 composer 的 `projectId`，不能依赖切换中的默认 workspace 闭包。
- 同一 workspace 的运行模式写入必须按用户操作顺序串行提交；切回 workspace 重新加载前必须等待该 workspace 已排队的写入完成，避免较早的 Agent 默认配置晚到并覆盖后续模型/权限选择。不同 workspace 的写入可以并行，互不阻塞。
- 如果上一次选择 AUTO，则复用 composer 中的会话级 AUTO 配置，包括固定策略下的 agent / 模型、权限模式、Auto Accept 和全局 Goal
- 会话级 AUTO 全局 Goal 的持久化编辑态不在每次按键时 trim，避免受控输入框反灌时吞掉空格；创建会话时也不裁剪非空文本，只把纯空白值折叠为未设置
- AUTO tab 模板另行持久化，只保存模板级 AI-DYNAMIC 配置

### 首次使用引导
- 首次进入时若运行模式配置不完整，优先引导配置运行模式

## 工作流中断与恢复

- 正常节点完成后由 Runtime 自动消费该节点现有的验证结果并推进控制决策；无 artifact 的节点继续按其验证类型走既有结果读取，不要求补造产物。
- 未完成节点因 `process-interrupted / runtime-abnormal` 暂停时，composer 操作区显示“继续工作流”，恢复当前 attempt 与 ACP session 的 Runtime 控制。
- 当前节点已经 `completed/success`、但节点完成到工作流转换之间发生中断时，在同一互斥位置显示“恢复工作流”。该操作直接从已持久化的完成结果执行下一步控制决策，不重新调用当前节点 provider；若决策为 `$end` 则完成 run，否则进入下一节点。
- “继续工作流”与“恢复工作流”语义和后端入口独立，不同时展示。manual check、artifact repair、验证失败和 `ErrorBlocked` 继续使用各自既有流程，不进入完成节点恢复分支。
- Runtime execution 的 durable revision 是权威事实。provider 回调与 orchestrator 在节点边界写入时必须按同一 execution identity 单调合并 revision，旧内存快照不得覆盖更新的 phase。恢复请求携带 revision，并在 attempt 短锁与 per-run lease 内校验当前 locator，保证双击、迟到请求和并发状态变化不会重复推进。
- 性能边界：正常完成和显式恢复只增加节点边界常数次小型状态 JSON 读取/写入，不新增轮询、历史扫描、缓存、队列或依赖；锁范围只覆盖当前 attempt 的校验与 claim，不跨下一节点执行。

## 侧边栏

### 结构
1. 顶栏承载品牌区（icon + Gold Band 标题）
2. 快捷入口：快速对话、搜索
   - `Ctrl+K`（macOS 同时支持 `Cmd+K`）打开同一个会话搜索弹窗并聚焦输入；已打开时再次触发只聚焦并选中关键词，保留查询和结果，`Esc` 关闭。
   - `Ctrl+F` / `Cmd+F` 不占用，留给编辑器的文件内搜索；编辑器已经处理的快捷键不再触发会话搜索。输入法组合、额外的 `Shift` / `Alt` 修饰键不触发会话搜索。选用 `Ctrl+K` 是沿用聊天类应用的搜索习惯，并避开微软拼音 `Ctrl+Shift+F` 简繁切换与 `Ctrl+Alt`（AltGr）字符输入。其他 Dialog / Sheet、菜单或选择器浮层活动时不再叠加搜索弹窗。
   - 快捷键仅增加搜索入口，查询仍由搜索弹窗按需发起，沿用 300ms 防抖和最多 20 条结果。
   - 选择搜索结果后关闭弹窗，通过现有统一会话导航直接打开对应会话，同时在左侧栏展开所属工作区、选中对应会话行，并将其滚动到可见位置；已可见时不移动。会话打开不等待侧栏数据加载，定位止于会话行，不附带展开或定位运行记录。
   - 搜索定位以所属工作区下的会话行为目标，不受置顶副本影响。目标尚未加载时只补齐该会话的轻量行数据，不逐页加载全部历史；不更新最近活跃工作区或会话活动排序，保留其他工作区展开状态。
   - 每次搜索选择只触发一次侧栏定位，同一结果再次选择可重新定位；后台刷新、重命名和身份补全不重复滚动。连续选择以最新意图为准；用户中途切换、主动滚动或手动收起目标工作区后，迟到数据不得抢回位置。
   - 2026-10-27 实施验收：相关前端测试与生产构建通过；实际 App 的浏览器 API 夹具验证跨工作区、120 行窗口外目标和重复选择，目标正确选中并可见，新增摘要请求 1 次、Run 历史请求 0 次；侧栏收放不重放已消费定位。真实 EXE 与真实会话数据尚未执行端到端验证。
3. 功能入口：Agent 管理、上下文管理、运行模式管理、定时任务
4. 近期会话区（2026-11-01 引入；2026-11-03 曾定稿固定尾区；**2026-11-05 并入统一滚动树；2026-11-06 行升级 + 仅按钮加载**）：跨工作空间的自动最近会话列表，无论工作空间数量默认显示（单工作空间下与该工作空间列表内容一致）。位于侧栏会话树末尾（置顶 → 工作空间组 → 近期会话），与置顶区、工作空间组共用同一主滚动容器；标题 sticky 吸附于主滚动容器顶部且支持折叠/展开。2026-11-05 推翻 2026-11-03 的「固定高度尾区 + 内部滚动 + 稳定占比」定稿：固定占比在多工作空间下压缩工作空间区、造成整体阅读割裂，现改为普通组随整栏滚动，组间不使用结构分隔线，由 sticky 组头承担视觉边界。2026-11-06 近期行**升级为完整任务行**（复用工作空间任务行组件）：支持展开 run 历史、重命名、置顶、常驻等全部行内操作，行尾以「工作空间名 · 相对时间」标注来源，点击行为与工作空间区一致（workflow 行展开 run、direct 行直达最近 run）；跨区 scope 独立，从近期区交互不会展开工作空间区的同款行。首批 7 条 + 「显示更多」按钮每次追加 7 条（2026-11-05 由 10 下调，全侧栏统一），合并上限 100 条；**2026-11-06 移除哨兵自动加载**（推翻 2026-11-05 的滚动武装语义）：滚动永不触发翻页，任何列表只能通过「显示更多」按钮逐页加载——用户反馈滚动加载使导航树「越加载越多」产生失控感，导航树需要确定性体量；**折叠即重置**：折叠近期组把已加载内容重置回首屏（page 置 not-loaded、行清空），重新展开经 not-loaded 路径重新请求首页 7 条，不再回放上次翻过的全部页。全局 run 终态事件与 `taskActivityAt` session update 按完整 locator 同步更新近期行，活动时间严格前进时重排到列表最前；新建会话的权威 task 快照会把新行插到最前。工作空间增删后近期页整体作废重载，已移除工作空间的行不保留。任何列表在数据耗尽或到达合并上限（Task 120 / 近期 100 / Run 100）后「显示更多」按钮必须消失，并在已合并行数达到一页（7 条）时于列表尾部显示一条低对比「已显示全部」提示，告知用户到底；不足一页的短列表静默结束，不显示提示。
5. 侧栏分组结构（2026-11-05；2026-11-06 修订）：会话侧栏为单棵滚动树——置顶（行为不变）→「工作空间」组 →「近期会话」组，组间无结构分隔线；**固定导航区（快捷入口/功能入口/「更多」）与会话树之间保留一条结构分隔线**（2026-11-06 恢复：IA 改版时误删，两个区域的边界必须可见）。「工作空间」组默认折叠（偏好键 `workspaces.collapsed` 持久化，缺省 true；折叠状态跨会话记忆，与 `pinned.collapsed` 同机制）；组头行右侧提供「+」按钮 = 添加工作空间（hover/键盘聚焦显现，Tooltip 复用 `conversation.sidebar.addWorkspace`；readOnly 不显示），替代原滚动区尾部整行按钮，使一级入口不因目录层级下移而变深；原尾部按钮删除。组内二级为各工作空间（hover 操作不变：记忆 / 新建会话 / 移除），三级为会话列表（分页契约同上）。2026-11-06 视觉修订：一级组头与固定导航按钮对齐（`px-2`/`gap-2`/chevron 3.5，消除「更多」图标与组锚点的错位）；一级组头悬停半透明底色、工作空间行头悬停与任务行同款底色（此前仅文字变色不明显）；「+」图标 12→14px（不改行高）。2026-11-07 右缘对齐修订：组头与工作空间行头的悬浮操作簇 `right-1`→`right-2`，与「更多」chevron 的行内右缘统一为 8px（实测两者均距侧栏右缘 20px；修订前 chevron 24px、操作簇 16px，相差 8px）；标题 hover 预留同步 `pr-17`→`pr-18`，截断名称不与操作簇重叠。**折叠即重置（工作空间区同语义）**：折叠工作空间行或折叠「工作空间」组（重置组内全部已展开工作空间）都会把对应分页重置回首屏，重新展开重新请求 7 条首页；二级展开状态本身保留（折叠组再展开仍记得哪些工作空间开着，只是各自回到首屏数据）。搜索定位 / 导航 reveal 属显式用户意图：自动展开「工作空间」组与目标工作空间，但**不写回折叠偏好**（下次打开仍按偏好折叠）；挂载时的初始工作空间展开只更新组内状态，不强制展开组。无任何工作空间时组内展示 `conversation.sidebar.noWorkspaces` 空态，添加入口仍在组头。
6. 置顶区：用户置顶的会话，支持折叠/展开；与工作空间列表共用会话滚动区。分区边界表达（2026-11-05 调整）：相邻分区之间不再使用结构分隔线（推翻 2026-11-03 的「每边界恰好一条分隔线」约定），由 sticky 组头与组间距承担视觉边界；快捷入口与功能入口之间的弱分隔线属于固定导航区内部，不受影响。展开后“置顶”标题 sticky 吸附在滚动区顶部，吸附范围受置顶容器约束，首个 workspace 标题到达时自然接替
7. 工作空间区：多 workspace 并列，每个下含 task 列表；位于「工作空间」组内（二级，见第 5 条侧栏分组结构），与置顶区连续滚动，标题 sticky 吸附；hover 显示 +（新建对话）和删除按钮
   - 普通工作空间分组标题与置顶区中的工作空间标题都必须在鼠标悬浮或键盘聚焦时通过项目 Tooltip 展示 canonical absolute path；名称继续作为视觉标题，禁止使用原生 `title`，也不得用展示名反查路径。

顶部快捷入口与功能入口组成固定导航区，设置入口固定在侧栏底部；两者不随会话列表滚动。固定导航区采用紧凑但可呼吸的间距，优先把垂直空间留给置顶和工作空间会话列表，同时避免入口按钮被压得过紧。
- 快捷入口、功能入口、“置顶”、“添加工作空间”和设置入口使用 UI 基准字号；快捷与功能入口使用统一的紧凑按钮高度。workspace 标题使用同档字号与半粗体建立分组层级，会话项通过字重和元信息颜色继续表达层级
- 快捷入口与功能入口之间仅保留弱分隔线，不再依赖大空白制造层级；功能入口应更直接地承接快捷入口组
- “置顶”与功能入口使用同一 UI 基准字号和 `sidebar-foreground` 前景色，不能降级为辅助 `muted-foreground`；分区层级由相邻分区间的单条分隔线、chevron 和字重表达。workspace 名称使用正文基准字号和半粗体，不强制全大写；置顶区与首个 workspace 分组之间保留更明确的换组留白
- 侧边栏 section 间距优先由局部 margin 控制，避免根容器全局 gap 与 separator margin 叠加后，把“搜索 → 功能入口”这类相邻分组撑得过空
- 功能入口四项（Agent 管理、上下文管理、运行模式管理、定时任务）与快捷入口组使用同一档紧凑组内间距；通过分隔线与图标语义区分分组，不再用额外垂直高度制造层级
- 功能入口统一使用现有 Lucide 线性图标并保持同一尺寸与描边重量；上下文管理使用 `Library` 表达角色、MCP、SKILL 等可复用资源库，运行模式管理使用 `Route` 表达工作流 / AUTO 的执行路径选择。禁止为这两个入口恢复多立方体或密集节点连线图标，避免与同组单主体图标形成视觉重量落差
- 定时任务会话的 `AlarmClock` 标识属于静态来源标识，侧边栏与会话标题统一使用 `foreground` 随主题反色；会话标题中的说明提示复用 shadcn Tooltip，视觉提示不得使用浏览器原生 `title`。
- 侧边栏宽度拖拽的交互热区与视觉分隔必须解耦：热区可以保留便于命中的透明宽度，但侧边栏与主内容区之间只显示主内容圆角边界自身的 1px 主题 `sidebar-border` 中性分隔线；hover / 拖动时不得把整段热区染成 primary 色带。

### 渐进加载契约

- 会话侧栏启动分为四层接口：`get_conversation_sidebar_bootstrap` 只返回工作空间 identity、置顶 locator、最近工作空间和偏好；当前或用户展开的工作空间再通过 `get_conversation_task_page` 读取首批 Task 摘要；置顶区通过独立 `get_conversation_pinned_task_page` 读取有界摘要；只有 Workflow/AUTO Task 被展开时，才通过 `get_conversation_run_summary_page` 读取 Run 历史。基础身份、首批可见数据和逐项历史不得重新合并成一个原子接口。
- 置顶 Task 摘要必须独立完成会话导航：点击 Task 使用当前摘要携带的 `projectId + taskUuid/taskId + latestRun.runId`，点击 Run 使用对应 `runId`，统一提交完整 `ConversationPage` locator；不得先从 workspace Task 页反查，也不得要求对应 workspace 已展开或加载。置顶区与 workspace 区的交互 scope 继续独立，导航 locator 只改变 canonical 页面，不合并两处列表的展开或高亮状态。交互 scope 与任务身份绑定（2026-11-07 修复）：用户交互标记必须携带任务 key；同一任务的后续数据刷新（run 历史加载、分页、活动更新）重跑激活 effect 时不得被改判为外部激活——此前标记在首次 effect 运行即被消费，刷新后按空标记误夺 scope 回工作空间副本，表现为“从近期点击却高亮工作空间里的同款 run"。外部激活改判只允许发生在激活任务与最近交互任务不同的时候（搜索/deep link 跨任务场景仍由工作空间副本接管）。
- Task 页默认 7 项、Run 页默认 7 项（2026-11-01 起统一分页；2026-11-03 起置顶区与近期会话区同页大小；**2026-11-05 全侧栏由 10 下调为 7**），Task 页使用 `updatedAt + taskId` 稳定 cursor，Run 页继续使用递减 `runId` cursor；「显示更多」每次追加同尺寸下一页。前端已合并 Task 最多保留 120 项、单 Task 已合并 Run 最多保留 100 项。继续加载只能追加去重后的下一页，不得形成无界 DOM、缓存或历史数组。**2026-11-06：侧栏一律仅按钮加载**——滚动/哨兵永不触发翻页（导航树要确定性体量，滚动加载被反馈为失控感）；**折叠即重置**——工作空间行折叠、工作空间组折叠或近期组折叠都会把对应分页与已合并行重置回首屏（not-loaded），下次展开经 not-loaded 路径重新请求首页，Run 历史列表不受折叠影响（跟随所属任务行）。
- 近期会话区使用独立接口 `get_conversation_recent_task_page`：后端按 workspace source 枚举各工作空间 canonical task 目录、以活动时间为全局排序合并分页（cursor 含 `projectId`，因为 `task-00x` 跨工作空间同名）；单个工作空间枚举失败或单条 task 读取失败只产生结构化 error 行，不吞掉其他工作空间。该请求在 bootstrap 之后并行发起，不进入侧栏身份关键路径，失败只影响近期区并支持原位重试；single-flight 与 generation 失效规则与 Task 页一致。
- 搜索定位的目标不在普通 Task 分页窗口时，最多额外呈现一个当前定位会话的轻量行投影，沿用现有稳定身份与活动时间排序，不改变普通页 cursor；普通页包含目标后去重合一，离开当前会话或删除目标时清理，同一会话内导航保留，不积累历史定位行。当权威 `lastActivityAt` 前进使目标进入普通排序窗口时，目标立即转普通行并清理临时定位引用，普通行仍最多 120 条；重命名或未前进的活动状态不改变临时归属。该投影不加载运行历史列表，也不阻塞会话内容打开。
- 额外目标仍由既有会话行集合统一管理，普通分页、活动事件、终态事件和任务快照都保持普通行最多 120 + 额外目标最多 1 的上限；其中活动时间前进是目标转普通行的唯一触发事实。目标已加载时不另读摘要，未加载时只按完整身份定点补读一行；重命名和状态变化复用普通行更新入口。
- 每个层级必须独立表达 `not-loaded / loading / ready / ready-empty / error`。加载状态只存 `not-loaded / loading / ready / error`；`ready-empty` 在渲染时由 `ready`、当前集合为空且无后续 cursor 派生，不单独持久为状态，确保新建、删除、事件推送等任一写入集合的入口都能即时反映空态。尚未请求不得显示“暂无会话/暂无运行”，已有可用数据的后台刷新不得清空内容或把侧栏降回全局 loading；错误只影响对应 workspace、置顶区或 Run 历史，并在原位置提供重试。
- App 级 `bootstrap` 是混合袋。语言、浏览器、外观等 preference 补丁和 updater 状态只更新对应偏好投影，不得重新触发会话侧栏 bootstrap，也不得重订会话事件订阅。侧栏身份加载只在会话壳首次就绪或用户显式重试时发生。
- 同一资源同时只允许一个请求；所有异步提交都按资源 generation 校验。删除 Task、移除 workspace、置顶关系变化或 bootstrap 重置必须在发起 mutation 时作废相关 generation，迟到页不得把已删除实体或旧 pin 投影写回。Task 合并按 `projectId + taskUuid` 去重，只有历史缺少 UUID 时才退回 `taskId`；Run 合并在 Task identity 内按 `runId` 去重。
- 单条损坏 Task/Run 通过结构化 `errors` 隔离，不能阻断同页其他条目。反馈会话选择器等非侧栏消费者也只能组合轻量 bootstrap 与每个 workspace 的有界首批 Task 摘要，不得借用全量历史接口。
- Task 页从 SQLite `tasks.updated_at` 读取轻量活动投影，按活动时间递减、再按递减 `taskId` 稳定分页；canonical Task 目录身份仍由文件系统枚举，索引缺行或不可用不得隐藏 Task，缺少活动投影的历史 Task 暂按递减 `taskId` 排在已有活动时间之后。Task 摘要只读取当前页 `task.json` 和各项最新序号 Run，不扫描页外 `run.json`。Run 分页继续只按递减 `runId`，不建立 Run 活动索引。

### 工作空间管理
- "添加工作空间"入口位于「工作空间」组头右侧「+」（hover/键盘聚焦显现；2026-11-05 前为侧边栏底部整行按钮，已删除），通过系统目录选择器添加
- 添加时校验不重复，已有历史对话的工作空间自动加载 task 列表
- `conversationWorkspaces` 是会话模式工作空间列表的唯一事实源；侧边栏、搜索、运行模式、置顶和会话命令都只能解析该列表中的工作空间。`DesktopContext.repo_root` 仅用于桌面启动上下文和构造指定工作空间的 `App.paths.repo_root`，不得作为隐式工作空间注入侧边栏。**工作空间排序 =「最近使用的那一个置顶，其余保持注册序」（非完整 MRU）**；「最近使用」的语义是**发起**而非打开（2026-11-06 定稿）：仅点开查看/对比不计入；计入的路径=新建会话、继续旧会话（当前打开的会话出现新回合活动，经 App 级会话事件标记）、重新运行、队列**实际派发**（入队不计，派发后的首批会话事件计入）。标记为静默式（本地即时置顶 + 持久化 `last_conversation_workspace`，重启后 Rust bootstrap 按同序返回），不带新建路径的 reveal/草稿工作空间切换副作用；其它工作空间的后台任务（定时/编排）不打扰排序。
- 桌面 Runtime 启动恢复必须遍历 `conversationWorkspaces` 的全部规范工作空间，而不是只扫描 `DesktopContext.repo_root` 或 `lastConversationWorkspace`。相同规范路径只扫描一次，单个工作空间损坏只记录结构化失败并继续其他工作空间；列表为空时不回退扫描桌面启动上下文。
- 从当前 App 派生其他 workspace App 时，必须继承当前 App 已冻结的 storage path config，再只替换 repo root；不得重新读取进程级可变配置或环境变量后形成另一存储域。workspace 的 canonical `projectId` 继续由目标规范路径计算，用户级状态、运行目录和产品通道边界沿用来源 App。
- 启动恢复只在桌面初始化时执行一次，逐 workspace 扫描 task/run 的 durable 状态并收敛仍为 running 的执行；不轮询、不缓存 workspace，也不调用 provider。复杂度为 `O(workspaces + Σ(tasks + runs))`，工作空间数量和本地历史规模下属于有界文件读取。
- 工作空间身份由规范路径生成 `projectId`，Windows 下解析历史 ID 时忽略盘符/路径大小写；持久化迁移按规范化路径去重，并同步迁移 `lastConversationWorkspace`、`conversationRunModes` 和 `conversationPins`。若旧状态同时存在规范 key 与历史大小写 key，规范 key 的配置优先。
- 用户状态使用 `stateSchemaVersion` 执行一次性迁移；达到当前版本后启动直接跳过迁移扫描和写盘。迁移函数同时保持幂等，重复调用不得继续改变状态。
- `stateSchemaVersion` 是共享 `StateConfig` 数据契约的一部分，按 camelCase 持久化；历史 `state.json` 缺失该字段时反序列化为 `0`，零值不额外写盘。桌面迁移模块不得声明或维护第二份影子版本字段。
- 置顶区内的工作空间名与工作空间区标题保持同一套正文基准字号、半粗体和前景色层级，避免同层级标题视觉不一致或全大写造成额外噪声
- 置顶标题、置顶区工作空间标题和工作空间区标题的文字起点与会话行标题列对齐；层级主要通过 chevron 和字重表达，不再额外增加标题左缩进
- 工作空间标题行与“添加工作空间”入口之间保持紧凑连续关系，添加入口更像工作空间区内的末尾动作，而不是远离分组的独立按钮
- 相邻工作空间分组使用 8px 的紧凑纵向间距；折叠态标题不再使用 16px 的大段留白，展开态则在完整会话列表结束后再保留同一分组间距。标题行高、会话行高和组内紧凑间距保持不变
- 工作空间标题行 hover 或键盘聚焦时显示 +（新建对话草稿目标设为该工作空间）和移除按钮；只有成功发起新会话后，该工作空间才提升为最后活跃工作空间
- 置顶区与工作空间区共用唯一 shadcn `ScrollArea`；置顶标题和 workspace 标题均使用原生 CSS sticky，不增加滚动监听，前一分组标题在下一分组标题到达时完成接替。overlay 滚动条不额外预留右侧占位，滚动时连续显示且不被 sticky 标题背景截断
- 移除前必须使用 shadcn/ui `AlertDialog` 二次确认，标题明确展示工作空间名称，正文明确说明磁盘文件和历史会话不会删除；弹窗使用紧凑确认规格（最大宽度约 480px、24px 内边距、小号正文与按钮），避免在桌面主界面中过度抢占视觉；请求完成前禁止重复确认、取消和关闭，侧边栏列表只在后端成功返回后更新。
- 移除仅删除会话侧栏持久化记录及其运行模式、置顶和最后活跃引用，不删除 task/run/session 或工作空间磁盘文件；若当前打开的会话属于被移除工作空间，成功后返回会话主页并选择后端返回的下一个活跃工作空间。
- 工作空间列表和最后活跃工作空间持久化到 state.json；最后活跃工作空间在列表中置顶；应用启动后自动展开最后活跃工作空间，成功新建/重跑会话后通过显式 reveal 请求自动定位、置顶并展开对应工作空间；仅查看历史会话或切换 composer 草稿目标不改变最后活跃工作空间。工作空间展开状态属于侧栏瞬时用户意图：composer 草稿切换、追问生命周期事件和侧栏 VM 刷新只更新各自领域数据，不得覆盖用户手动收起状态
- 工作台观察期不提供产品内模式切换；会话侧工作空间状态继续独立管理，显式 deep link 进入旧工作台时沿用旧 UI 的单 workspace 状态

### 会话行展示
- 标题（自动生成或手动修改）
- Workflow/AUTO 使用状态小圆点（绿/红/黄）；Direct 使用 Agent icon。两种标识必须占用相同宽度的身份槽位，使标题文字起点严格对齐；Direct icon 使用紧凑尺寸，不得挤占标题空间。Direct 存在当前活跃 turn 时，让既有 Agent icon 使用低强度呼吸效果，不因系统 reduced-motion 停止；结束后立即恢复静态 icon；不增加旋转环，也不使用成功/暂停/失败颜色表达单轮结果。
- 相对时间统一来自 task 行的 `lastActivityAt`（分/时/天/周/月/年；Workflow/AUTO 运行中不显示）。该字段只取 Task 创建时间或会话元数据 `lastActivityAt`，不再聚合 Run `updatedAt`。紧凑时间区间必须连续：不足 1 分钟显示“刚刚”，1–59 分钟显示 `m`，1–23 小时显示 `h`，1–6 天显示 `d`，7–29 天显示 `w`，30–364 天显示 `mo`，365 天起显示 `y`；不得在周/月或月/年边界产生 `0mo`、`0y`。
- hover 时在行尾显示重命名 / 置顶 / 删除操作；未 hover 时不为操作按钮预留占位，长标题只占用标题和时间可用区域
- 重命名、置顶、取消置顶和删除等纯图标操作必须同时提供 `aria-label` 与项目 shadcn Tooltip；只读或禁用状态继续通过可命中的外层 trigger 展示说明，不使用浏览器原生 `title`
- 删除会话前必须弹出不可撤销确认；确认文案明确说明将删除 `~/.gold-band` 下对应 task 目录，并在系统支持时优先移入回收站
- 如果会话仍有运行中的 run，后端拒绝删除并提示用户先停止
- 滚动容器必须约束内部内容宽度，长标题只允许在会话行内部截断，不允许把相对时间或 hover 操作撑出侧边栏视口
- Workflow/AUTO 展开某个会话的 run 历史时，侧边栏只保留一个会话处于展开状态；展开新会话会自动收起旧会话，避免多个会话下相同 `run-00x` 编号同时出现造成误读。Direct 是一个持续对话，不展示或展开 run 子列表。
- run 选中态必须使用 `projectId + taskId + runId` 组合身份判断，不能只比较 `runId`；不同会话中同名 run 只允许当前会话对应项显示选中态

### 排序规则
- 最近对话活动排序：同一 workspace 内所有 Direct、Workflow、AUTO Task 按 `updatedAt DESC, taskId DESC` 分页。Task 创建成功时初始化活动时间；用户 Prompt 成功写入持久队列或 durable turn admission 后更新一次；Agent Turn 正常结束、失败、异常中断或用户停止并成功写入 terminal canonical 状态后再更新一次；保留 Direct 会话每条新后台回复写入未读记录后更新一次，并经 terminal-result 事件的 `taskActivityAt` 实时重排侧栏。重复提交、校验/持久化失败、仅查看、标题更新、Run 启动/恢复、流式 delta、工具进度、诊断、迁移和启动恢复不得推进活动时间。
- `authoring/conversation.json.lastActivityAt` 是 Task 最近对话活动的 canonical 字段，SQLite `tasks.updated_at` 是其可重建排序投影。写入顺序固定为先成功写 canonical，再以单调时间更新 SQLite；迟到事件不得把两者任一时间回退。索引失败只造成排序暂时陈旧，不改变 Prompt/终态操作的成功事实。
- durable accepted 或 terminal 写入后的轻量 ACP session update 可携带 `taskActivityAt`；前端仅在该时间严格前进时更新 Task 相对时间并把工作空间内该 Task 移到首位，置顶区仍保持手动顺序。普通 timeline/stream event 不读取 Task 元数据且不携带该字段，同值 session update 不重排、不扩大渲染范围。
- Run 历史继续按稳定递减 `runId` 分页，`latestRun` 指向最新序号 Run；Run `updatedAt` 不参与 Task 排序。时间展示、SQLite 投影合并和 cursor 生成必须先把内部 Unix 秒时间戳（如 `1780000000Z`）、RFC 3339 和历史本地日期时间归一化为时间值，禁止直接比较原始字符串。
- 置顶排序：手动拖拽可调
- 置顶会话在原工作空间下重复展示

## 状态规则
- Workflow/AUTO 状态 = 最新 run 的最终状态；成功 = 绿色，失败/异常/停止 = 红色，暂停 = 黄色，运行中不显示时间
- Direct 不用 run outcome 表达会话身份，不展示成功/暂停/失败色点。呼吸效果必须消费后端 task 级 canonical activity：同时覆盖首轮 runtime active、completed run 上的 same-session ACP follow-up 和 cancel requested；禁止只判断 `latestRun.status`，因为 Direct 后续追问期间底层 run 仍可能保持 completed。
- 高频 ACP session update 必须直接携带从 task 根目录聚合所有 per-attempt prompt control registry 后投影的轻量 `activity`，包括 `starting / accepted / running / cancel-requested`；只有该 task 已无活动 prompt 时，终态事件才用显式 `null` 清除。`session/new` 尚未返回即停止的 prompt 也必须在 control 释放后发布该清除事件；run 因可恢复语义保持 `paused / process-interrupted` 不得阻止呼吸效果收敛。该投影只读内存控制状态，不得为侧边栏动效重建完整 session 或 timeline。前端在事件缺少 lifecycle 时消费显式 `activity`（包括 `null`）；同一事件同时包含 lifecycle 与 activity 时，canonical lifecycle 的静止态拥有终态优先级，必须压制迟到的非空轻量 activity，禁止终态会话重新出现呼吸效果。
- App shell 必须跨当前页面与工作空间全局监听 run lifecycle 终态事件，并使用完整 `projectId + taskId + runId` locator 只更新普通工作空间区和置顶副本中命中的 `status/outcome`；后台 run 完成不得因为用户正在查看另一工作空间而遗漏。该事件不得重新请求或替换完整 `ConversationSidebarVm`，也不得加载后台 run 的 session tree、timeline 或正文；只有事件命中当前打开 run 时才局部刷新当前 `ConversationRunVm`。已投影的 terminal 状态不得被迟到的非终态更新回退。
- App shell 同样必须建立唯一全局 ACP session update 订阅，并使用完整 `projectId + taskId` 只更新普通工作空间区和置顶副本中命中的 task `activity`；不得把该订阅绑定到当前打开 run。当前 run 的 session/detail 更新通过稳定回调消费同一事件，后台 task 不加载详情。重复的同 phase activity 必须保持侧栏及非目标对象 identity，不得让 token 级事件持续重渲染整棵侧栏。

## 性能与后台刷新

- 会话主页与消息流分别消费 Theme Contract v2 的 `panel`、`composer`、`message-user`、`message-assistant`、`message-disclosure`、`runtime-control`、`activity`、`tool-card` 和 `permission-card` role；Markdown 标题密度与 ACP 卡片结构仍由产品交互规则约束，主题不能改变 DOM、信息层级或业务状态。
- 用户消息中的系统提示/运行上下文折叠块统一使用 `message-disclosure`，AI 输出判定与控制产物统一使用 `runtime-control`。两者的背景、前景、完整边框、圆角、材质和 elevation 由主题 recipe 声明；展开状态、内容分隔、joined artifact 操作、focus ring 与 invalid/destructive 变体仍由共享组件负责，组件不得读取 `themeId` 或写死正常态主题色。
- 思考、工具审计批次和上下文压缩等非正文结构行消费 `activity`；两个内置主题的折叠 Activity 摘要统一呈现为无背景、无边框、无圆角的一行文本，静态态使用 `muted-foreground` 弱化文字，hover、键盘 focus 或展开态只切换为普通 `foreground`，不得使用主题强调色或重新增加整行背景。权限申请与 Elicitation 等等待用户介入的表面消费 `permission-card`，外层统一使用透明底、hairline 边界和零 elevation，状态强调限制在选项、按钮、错误或选中局部，不允许铺满整张决策卡；权限卡中的 Allow 系列选项静态文字使用 `accent-foreground`，hover/focus 复用 Elicitation 选项的 `accent/60` 背景与强调边界，Reject 保持中性；每轮文件变更摘要复用 shadcn `Card` 的 `card` role。会话树弹层与选择器分别复用 `popover`、`input`，不得在业务组件重新声明完整背景、perimeter、圆角或 elevation。
- AI 正文后的复制操作属于消息级次要动作，使用 prompt-kit `MessageActions` 与 shadcn `Button` 的紧凑图标尺寸；不得以空白操作行拉大正文与下一条 Activity 之间的垂直间距，同时保留 Tooltip、键盘焦点和复制完成反馈。复制按钮右侧显示该消息的详细时间，并跟随同一 `hover / focus-within` 状态出现：基础格式为 `HH:MM  相对时间`，超过一周追加 `MM/DD`，不同年份追加 `MM/DD/YYYY`。时间来自消息已有 timestamp 和共享时间解析函数，不新增后端字段、消息级定时器或缓存；头像下方时间继续保持既有 `HH:MM`。
- 会话内容区标记稳定 `conversation` wallpaper surface。运行时只预加载当前可见槽，资源失败或 performance 档关闭壁纸时回退语义背景色；overlay 位于内容下方，不在每条消息重复创建合成层。
- `ThemeAssetsContext` 只提供低频图标 descriptor，不保存二进制资源，也不承载流式消息状态；主题或明暗切换不得导致已完成 Markdown 重新解析。

- Conversation 模式是桌面端主路径，输入与会话流式渲染期间不得启动旧 Workbench 的任务/工作流/round detail 周期刷新。
- 旧 Workbench 的 10 秒可见窗口刷新与 30 秒隐藏窗口刷新只在 Workbench 模式启用；切回 Conversation 时必须清理该 interval，避免周期性文件扫描、Tauri IPC 与 React 大状态更新抢占会话输入主线程。

## Direct 快速会话

- 快速会话模式固定按 `Direct / 工作流 / AUTO` 排列；三种模式各自保留配置，切换模式不清空正文和附件。各界面语言都保留英文 `Direct` 和 `AUTO`；`工作流` 按当前语言翻译，英文界面仍显示 `Workflow`。
- Direct 配置区使用 Agent icon 列表。当前 Agent 展示 icon + 名称，其他 Agent 只展示 icon；可用 Agent 与不可用 Agent 分别保持其注册表内的既有顺序并连续排列，两组同时存在时使用一条低对比竖线分隔。不可用 Agent 保留诊断提示但不能选中。
- Direct 没有任何可选 Agent 时，空状态在提示文案旁展示紧凑的“+”按钮；按钮使用现有会话导航进入 Agent 管理页，用户添加完成后可返回继续当前快速会话草稿。
- Direct 的模型和权限模式位于 composer 右下角、发送按钮之前，不复用 AUTO 的大配置面板；两者的空选项统一显示为“不指定”，发起会话前允许在具体值与“不指定”之间切换。权限下拉同时叠加 Auto Accept 复选框，默认关闭，可与原生 mode 同时选中。
- composer 主体宽度随右侧内容区增长，但保留桌面端可读上限和响应式左右 gutter；底部附件/工作空间组与 Direct 模型/权限/发送组按组参与换行，选择器允许在合理最小宽度内弹性收缩。窗口变窄、侧边栏展开、系统字体或显示缩放增大时，后组应完整下移到下一行，禁止与工作空间控件重叠或溢出输入框。
- Direct 不在运行模式管理页出现，也不展示指向该页的“去配置 / 修复”按钮；Agent、模型、权限、Auto Accept 和对应校验均在快速会话 composer 内闭环。
- Direct 的模型、权限和 Auto Accept 记忆范围是 `workspace + agentType`；切换 Agent 时恢复该 Agent 在当前 workspace 上一次使用的模型、权限和 Auto Accept。`thought_level` / `model_config` 的已选值按 `(agent, modelId)` 记在 `modelBoundOverrides[modelId]`：离开模型时覆盖写入当时状态；第一次访问某模型从当前已选值种子；该模型已有空槽则还原为空，不得拿别的模型回填。Grok Extra High 切到 Mini 再切回 Grok 必须还原 Extra High。Mini 目录留不下的档位置空槽，不得拿 Grok 的值回填 Mini。
- 切换 workspace 后再返回时，必须恢复该 workspace 当前 Direct Agent 及其模型/权限/Auto Accept；其他 workspace 的选择不得覆盖当前 workspace。切换期间 composer 的 workspace 与运行模式配置由同一个 App 层 workspace key 驱动，不保留组件内第二份 workspace 选择状态。
- 快速对话 composer 切换 workspace 属于导航上下文切换，不结束未提交草稿生命周期；无论从 composer 工作空间选择器还是左侧工作空间“新会话”入口切换，正文、图片及其他附件都必须原样保留。只有提交成功或用户明确执行清空/放弃操作时才清理草稿。
- Direct 会话创建后 Agent 身份不可修改；更换 Agent 等价于创建新的 Direct 会话。会话内模型与权限模式分别使用独立显式 override：未指定时不干预 Agent 当前配置，选择具体值后不再允许回到“不指定”，但可以继续切换其他具体值。会话内切模型使用本会话 snapshot 上的 `modelBoundOverrides`，规则与作者态相同，但只属于该 session，不得写回主页 Direct 记忆。会话内改 Auto Accept 同样只写该 ACP session。
- 发起 Direct 会话时以 `session/new` 活目录为准：作者态思考强度若只是 option id 变了、档位还在，则 remap 后下发；活目录没有的 `thought_level` / `model_config`，或档位不在可选列表中，都回滚为不指定并继续发送，timeline 分割线写「当前Agent暂不支持配置：{{names}}。系统已将其回滚为不指定。可停止对话后修改。」两侧横线使用主题 `border`、最低 1.5rem，文案先占用横线空间，横线到最低长度后才换行。`names` 带 option id，例如「思考强度（effort） · 深度思考（thinking） · 上下文（context）」。作者态 `model_config` 来自所选模型最后一次观测（`modelBoundCatalogs[modelId]`，由 Doctor 或正式会话活目录写入）。已观测的 Grok 展示 Grok 的 Fast，Luna 展示 Luna 的 Context / Fast；从未观测过的模型先复用当前这份配置（最后一次 Doctor 或会话观测）去发起，返回后再写入该模型缓存。工作流绑定注入不得因作者态当前表缺少这些绑定项而 fail-closed；工作流编辑器保存校验与 Inspector 菜单共用所选模型投影目录，不得用 Doctor 当前表把 Grok 的 effort / Fast 报成不属于当前 Agent。不支持的项带进 executable，由 `session/new` 回滚。AUTO / 工作流 runtime continue 只传 snapshot 显式覆盖，不得把冻结 `config_options` 再 apply 进已回滚的会话；新节点按已观测 `modelBoundCatalogs[modelId]` 静默 retain。已建立会话的 composer：活目录属于所选模型且带了绑定行时用活目录；否则先本会话 `modelBoundCatalogs[modelId]`，再读同一 Agent 共用的作者态 `modelBoundCatalogs[modelId]`。点选绑定项按同一份投影目录校验并写入 snapshot，不得用上一模型活目录报配置不可用。`set_acp_session_model` 不改挂 live `configOptions.model.currentValue`。真正 apply 模型时 runtime 还原本会话或作者态 catalog，不把省略表写成目标模型。较新 Doctor 的当前表不得盖住本会话活目录。已选值仍只在本会话 `modelBoundOverrides`，不写回主页。会话内切模型由 Rust snapshot 收敛 override，前端只乐观改模型 id。
- Direct 侧边栏 task 行使用 Agent icon 代替 run 成功/暂停/失败状态点；当前 turn 活跃时由 task 级 activity 驱动 icon 低强度呼吸，相对时间来自 `lastActivityAt`。工作流和 AUTO 继续使用 run 状态点。
- Direct task 行点击后直接进入最近会话，不渲染 `run-00x` 子列表；底层 run 仅作为内部执行与存储结构。
- Direct 的置顶区、workspace 区和搜索结果使用同一 Agent identity VM，不允许前端组件自行从 metadata 重复推断。
