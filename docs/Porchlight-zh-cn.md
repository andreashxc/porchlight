# porchlight

M-VAVE FM-1 上的 Midwest Emo  /  演奏指南  /  0.5.3 RC1

## 01 / 快速上手

Porchlight 是为 M-VAVE FM-1 设计的第三方固件。弹一段 Riff，听两把吉他在贝斯和鼓的节奏中互相呼应。你可以边演奏边切换声部的演奏方式，录下自己的旋律，再把主歌和副歌串成一首歌。

### 第一次即兴演奏

先调低音量，从 Urbana 的默认设置开始（94 BPM、Easy、RIFFS、LOOP）。两排琴键都从左往右数，下排 16 个，上排 11 个。

1. 按下排第 1 键，启动 TAPPING 乐句和伴奏。
2. 两小节后按一次 SEL。下划线移到 Gtr 2，屏幕底部显示 RHYTHM。
3. 按上排第 3 键选择 Pick，听第二把吉他如何回应主音吉他。按 PLAY/STOP 停止。

### Urbana / 主歌第 2 小节 / 切换到 Pick 之前

| 音轨 | 第 1 拍 | 第 2 拍 | 第 3 拍 | 第 4 拍 |
| --- | --- | --- | --- | --- |
| Gtr 1 | ● ● ● ● | · ● ● · | ● ● · · | · · · · |
| Gtr 2 | ● · · · | · · · · | ● · · · | ● · · · |
| Bass | ● · · · | · · · · | · ● · · | · · · · |
| Drums | ● · ● · | ● · ● ● | ● · ● · | ● · ● · |

每个位置代表一个十六分音符，大圆点表示起音。第 4 拍主音吉他留出空隙，Gtr 2 和军鼓同时响起，用一个 A 音作答。

### 音色是怎么来的

两把吉他的声音都结合了起音采样和琴弦模型，各有独立的放大器和音箱。Gtr 2 的音色稍暗。休止时能听到共用的立体声房间混响。全部声音都由 FM-1 本机生成。

## 02 / 演奏时的操作

### 音量与速度 / Easy

![Easy 界面示意图（0.5.3 RC1）](Porchlight-0.5.3-RC1-Urbana-Easy.png)

MASTER 调总音量，SELECT 调速度（55–205 BPM）。按 SEL 依次选择音轨。GLO 切换音轨组，保留组内位置。K1、K2 控制上面两格，K3、K4 控制下面两格。

| 混音器 | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| GLO 关 | Gtr 1 | Gtr 2 | Bass | Drums |
| GLO 开 | Sax | Brush | Vibes | Str |

数字是当前段落的音量，下划线标出所选音轨。M 表示静音或音量为零，S 表示独奏，> 表示等待切换。HOME 选回 Gtr 1，取消独奏、结束录音并停止现场演奏的 Riff。上排琴键的模式不变。

### 切换声部 / Easy 上排琴键

上排第 1–8 键切换当前段落中所选音轨的声部，从下一个音符或鼓点开始生效。所选键会亮起。第 1 键恢复原有风格的节奏型。在第二组音轨中，第 2–8 键将节奏型移位 1–7 步。

| 音轨 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Gtr 1 | Melody | Space | Thirds | Low | Invert | Pedal | Octaves | Legato |
| Gtr 2 | Backing | Ring | Pick | Offbeat | Group | Palm | Down | Build |
| Bass | Bassline | Hold | Fifth | Sync | Group | Octave | Pulse | Walk |
| Drums | Groove | Rim | Half | Sync | Group | Toms | Punk | Ride |

第 9 键切换 SOLO，独奏跟随 SEL 所选的音轨。再按一次恢复合奏。第 10、11 键分别撤销和重做整首歌的编辑。如有待切换的声部，第一次按其中任一键会先清空队列。

在 Riff 主界面按住 GLO，连续按 HOME，依次切换 Easy → Band → Chords → Easy。在 Band 中，上排琴键同时切换 Gtr 2、贝斯和鼓的声部。在 Chords 中，上排琴键弹奏短促的和弦。

### 调整音色 / FX、ENV、LFO

在混音器界面按 FX、ENV 或 LFO，再按同一按钮返回。K1 和 K2 的设置对两个段落都生效。在 ENV 中转动 K2，封面会暂时换成衰减曲线（Decay），约 1.2 秒后恢复。

| 页面 | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| FX | Drive · 饱和度 | Dark · 低通 | Level | Part |
| ENV | Rise · 减慢起音 | Damp · 加快衰减 | Level | Part |
| LFO | Rate · 颤音速率 | Depth · 深度 | Level | Part |

K3 调当前段落的音量。播放时转动 K4，新声部进入队列（Queued），从下一小节（Next bar）开始替换当前声部（Now），即使跨越段落也一样。停止时转动 K4 会启动播放。

### 演奏 Riff 或单音

OCT−/+ 切换下排 16 个琴键的乐句组。RIFFS 演奏旋律乐句，EUCLID 均匀分布起音，PHASE 让重复音型相对小节线移位，MIRROR 则倒转音符顺序并反转音程方向。

按 SEQ 切换播放方式。ONE SHOT 演奏一次完整乐句，LOOP 循环演奏，HOLD 在松键时停止。若用 PLAY/STOP 启动，ONE SHOT 结束后伴奏会继续。按 ARP 进入 Keys 演奏单音，此时 OCT−/+ 切换八度，ALGORITHM 给整首歌移调。在 Riff 模式中，ALGORITHM 改变生成乐句的种子值。

## 03 / 编曲与保存

### 选择 EDIT 页面

先按 HOME，再根据左栏的数字按相应次数的 EDIT。各页的按键功能不同，请以屏幕上的提示为准。

| EDIT | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| 1  Part | Part · 音轨 | Var · 节奏型 | Rate · 密度 | Pan · 50 居中 |
| 2  Chords | Bar 1 | Bar 2 | Bar 3 | Bar 4 |
| 3  Amp | Gain | Tone | Palm | Room |
| 4  Steps | Bar | Note | Vel | Art |
| 5  Song | Len · 长度 | Pos · 位置 | A/B · 段落 | Swng · 摇摆 |
| 6  Generator | Seed | Var · 变化量 | Turn · 循环移位 | Bars · 间隔 |

### 两种即兴玩法

**让副歌更有动感** 在 Urbana 的 Riff 模式打开 Song。按下排第 9 键选主歌（A）。开始播放，依次按 HOME、SEL 选中 Gtr 2，在 Easy 中按上排第 2 键（Ring）。回到 Song，按下排第 10 键切到副歌（B）。显示 Chorus 后，按 HOME、SEL，再按上排第 8 键（Build）。节奏吉他的音符会更密集。

**移动重音** 先保存歌曲，再用 PRESETS 选 Champaign。按 3+2+2 数 7/8 拍。在 Easy 中用 SEL 选 Drums，按上排第 5 键（Group）。用 SEQ 选 LOOP，用 OCT−/+ 选 PHASE，再按下排第 14 键。听听这个 5 步音型如何在每小节 14 步的节奏中不断移位。

演奏时用 PRESETS 切换风格，速度、调性、和弦和放大器设置会从下一小节起重置。12 种风格中，4/4 拍每小节 16 步，7/8 拍 14 步，6/8 拍 12 步。

### 串联主歌与副歌 / Song

每段 4 小节，每小节一个和弦。Song 最多可排列 8 段 A 或 B。编辑一段会影响它的所有重复。试试 A A B A B B，共 24 小节。下排第 11 键从头启动 Auto，第 12 键触发鼓过门。播放时会在下一小节切换段落。

**固定 Riff** 趁乐句还在播放，从主界面按 6 次 EDIT 进入 Generator。按 FX 把乐句固定到当前段的全部 4 小节，按 SEL 解除。PHRASE SAVED 表示编辑成功。歌曲还要另行保存。

**录制声部** 用 SEL 选音轨，在 Amp 页用 ENV 切换 Rec 1 bar 或 Rec 4 bars。按 REC 进入 Keys 演奏。起音对齐到十六分音符。单小节模式下，第一个音会把该轨整段替换成循环的一小节。四小节模式只覆盖弹过的小节。若 REC 仍亮着，再按一次结束。

**修改单步** 在 Steps 中用 K1 选小节，下排键选步，上排键输入音符。K2 还可选 Rest（休止）或 Auto（自动生成的声部）。现场演奏的 Riff 会取代 Gtr 1 的步进音符，按 HOME 即可解除。

### 保存或载入歌曲 / Memory

停止播放，按 SAVE 打开 Memory。用下排第 1–8 键或 SELECT 选存储位。编号下方的圆点表示已有歌曲。按 HOME 退出。

**保存** · 再按 SAVE。若出现 SAVE AGAIN TO REPLACE，确认要覆盖时再按 SAVE。等到显示 SONG SAVED。若显示 SAVE ERROR，请保持开机并尝试空白存储位。

**载入** · 先保存当前作品。在 Memory 中选存储位，按 PLAY/STOP。显示 SONG LOADED 后再按一次 PLAY/STOP 试听。

## 04 / 安装与恢复

**固件包 ID** `FM-1_8973000503` · **候选发行版** 0.5.3 RC1

### 用 M-Flasher 备份和安装

请先确认兼容性。写入中断可能导致无法启动。

1. **核对设备。** 用 USB 数据线直连一台 FM-1。如果 M-Flasher 提示，请选 DOWNLOAD MODE。对照固件包说明，核对型号、当前固件、引导程序和闪存型号。如有不符或信息不全，请停止。
2. **完整备份。** 选择 BACKUP FULL FLASH → SAVE FULL BACKUP。在 BACKUPS 中检查 1 MiB 镜像及其元数据。标明备份日期和设备编号，离线单独保管。
3. **检查写入范围。** 使用已确认适用于本机的固件包。在 FLASH FIRMWARE → CHOOSE FILE 中选择解压出的 .fwsc，再到 REVIEW & FLASH 查看写入区域。如有警告、涉及引导程序变更或意外写入用户数据，请停止。
4. **写入并校验。** 核对后选择 WRITE … SECTORS。校验完成前不要断开 USB 或电源。成功后拔下数据线，调低音量并关机重启。检查播放功能，在空白存储位测试保存和载入。

### 恢复 / FM-1 无法启动时

**能进下载模式** · 选择 RESTORE FULL FLASH，使用这台 FM-1 自己的备份。在 REVIEW & RESTORE 核对日期和写入区域。恢复可能覆盖较新的歌曲。确认后选择 WRITE … SECTORS，等待校验完成。

**无法连接** · 等写入结束后，换用确认可传数据的线缆，直连 USB 端口。仅在已装有 m-bootloader 时，开机时按住 REC 进入下载模式。若仍检测不到设备，请停止并查阅恢复指南。不要擦除整片闪存或更换引导程序。

[M-Flasher 使用指南](https://jvitkauskas.github.io/m-apps/flasher/guide/) · [FM-1 恢复指南](https://fm1-dev.github.io/wiki/Recovery.html)

## 05 / 12 种预设

转动 PRESETS 旋钮选择编曲。每种编曲都有自己的速度、和弦、鼓点和吉他音色。播放中切换时，新编曲从下一小节开始。

| PRESETS | BPM | 拍号 | 声音特点 | 音乐参考 |
| --- | ---: | :---: | --- | --- |
| Urbana | 94 | 4/4 | 两把清音吉他交替弹奏开放式琶音，为彼此留出空间。 | American Football（首张专辑） |
| Kansas City | 168 | 4/4 | 掌根闷音、过载强力和弦和有力的小军鼓推动主歌向前。 | The Get Up Kids (Four Minute Mile) |
| Champaign | 142 | 7/8 | 3+2+2 的节拍，吉他分解和弦与切分贝斯交错。 | Braid |
| Oak Park | 181 | 4/4 | 简短而不对称的吉他乐句留出突兀的停顿，主歌小军鼓为半拍感。 | Cap’n Jazz |
| Seattle | 113 | 4/4 | 主歌吉他低沉而疏朗，副歌展开为延音强力和弦。 | Sunny Day Real Estate |
| Austin | 78 | 6/8 | 缓慢而宽阔的琶音，鼓组逐渐加入。 | Mineral |
| Milwaukee | 154 | 4/4 | 明亮微脏的吉他，乐句紧凑，部分音使用掌根闷音。 | The Promise Ring |
| Denver | 101 | 4/4 | 开阔的清音和弦、轻柔的鼓和偶尔出现的三连音式吉他回应。 | Christie Front Drive |
| Westport | 129 | 4/4 | 偏暗的过载音色、短促的扫弦与切分贝斯。 | Boys Life |
| Madison | 148 | 4/4 | 主音旋律起伏，贝斯跳升八度，小军鼓反拍稳定。 | Rainer Maria |
| Chicago | 126 | 7/8 | 明亮的低增益吉他，鼓点错开并留出空间。 | Joan of Arc |
| Brooklyn | 161 | 4/4 | 重度掌根闷音与高增益；主歌为半拍感，副歌扫弦更饱满。 | Texas Is the Reason |
