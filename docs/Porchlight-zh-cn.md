# porchlight

M-VAVE FM-1 上的 Midwest Emo  /  演奏指南  /  0.6.3 Lab 4

## 01 / 快速上手

Porchlight 是为 M-VAVE FM-1 设计的第三方固件。弹一段 Riff，听两把吉他在贝斯和鼓的节奏中互相呼应。你可以边演奏边切换声部的演奏方式，录下自己的旋律，再把主歌和副歌串成一首歌。

调低 MASTER。上下两排分别从左向右数。下排 16 个键，上排 11 个键。请从一首空白歌曲开始。

![FM-1 · PLAY / OCT +](controls.svg)

### 第一次即兴演奏

1. 按 HOME。用 PRESETS 选择 Urbana 的 A 组。按 PLAY/STOP，听两把吉他以 70 BPM 奏出 6/8 拍。

2. 按一次 OCT +。实心卡片表示当前组。带下划线的 B 在下一小节开始。听两小节，留意小号。

3. 按下排 1，用乐句接替主旋律。按 HOME 恢复原旋律。按 PLAY/STOP 停止乐队。

### Try / 试弹第一小节

**1  7  6  5  ·  2  /  ·  3  ·  5  ·  ·**

停止播放，回到 Urbana A、Gtr 1、变奏 1 和 Oct 0。按 ARP 进入 Keys。Try 显示下排键号。每格是一个十六分音符，圆点处无需再按键。按 REC 开始录音（第 3 页）。

## 02 / 演奏时的操作

MASTER 调总音量，SELECT 调速度（55–205 BPM）。按 SEL 依次选择音轨。GLO 切换音轨组，保留组内位置。K1、K2 控制上面两格，K3、K4 控制下面两格。

| 混音器 | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| GLO 关 | Gtr 1 | Gtr 2 | Bass | Drums |
| GLO 开 | Trumpet | Brush | Vibes | Str |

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

### OCT 与 ALGORITHM

在 Easy 中，OCT −/+ 同时切换 PLAY 编曲和 16 个乐句。停止时立即切换。STOP 会取消待切换项。SEQ 循环选择 ONE SHOT、LOOP、HOLD（按住时演奏）。

**A** Riffs  /  **B** Euclid  /  **C** Phase  /  **D** Mirror

OCT−/+ 切换下排 16 个琴键的乐句组。RIFFS 演奏旋律乐句，EUCLID 均匀分布起音，PHASE 让重复音型相对小节线移位，MIRROR 则倒转音符顺序并反转音程方向。

按 ARP 进入 Keys。OCT 调八度（−1、0、+1）。ALGORITHM 按半音移调（−5 到 +6）。从 0 左转两格到 −2，即降低一个全音。再按 ARP 返回。

在 Urbana B 或 Oak Park D 听小号。其他组按 HOME，再按 GLO，先把 K1 调到 40–45。主歌和副歌的音量分别设置。

## 03 / 编曲与保存

按 HOME，长按 EDIT 略超过半秒，看到 Song 后松开。数下排键。已选项高亮，其他选项微亮。

![Song · 9 / 10 / 11 / 12](song.svg)

**9** Verse  **10** Chorus  **11** Auto  **12** Fill  /  **13** Follow  **14** Scale  **15** Vary  **16** Undo

9 循环主歌，10 循环副歌，11 从头播放 Auto 编排，12 加花。Song 的 A/B 是主歌与副歌，和 OCT 的 A–D 分开选择。

每段 4 小节，每小节一个和弦。Song 最多可排列 8 段 A 或 B。编辑一段会影响它的所有重复。试试 A A B A B B，共 24 小节。下排第 11 键从头启动 Auto，第 12 键触发鼓过门。播放时会在下一小节切换段落。

### 录制与回放循环

停止时在 Song 按 9。按 HOME，短按三次 EDIT 进入 Amp。用 ENV 选 Rec 4 bars。按 HOME，再用 SEL 选轨，按 REC。乐队开始演奏，进入 Keys。弹下排键。

若 REC 仍亮，再按一次。按 HOME，等主歌循环。PLAY/STOP 停止。音符对齐十六分音符。Rec 4 bars 只替换弹过的小节。Rec 1 bar 的第一个音会将本段整条音轨替换为单小节循环。

### 保存或载入歌曲 / Memory

停止播放，按 SAVE 打开 Memory。用下排第 1–8 键或 SELECT 选存储位。编号下方的圆点表示已有歌曲。按 HOME 退出。

**保存** · 再按 SAVE。若出现 SAVE AGAIN TO REPLACE，确认要覆盖时再按 SAVE。等到显示 SONG SAVED。若显示 SAVE ERROR，请保持开机并尝试空白存储位。

**载入** · 先保存当前作品。在 Memory 中选存储位，按 PLAY/STOP。显示 SONG LOADED 后再按一次 PLAY/STOP 试听。

## 04 / 声部与变奏

在乐句主屏，ALGORITHM 改变全乐队。试试 1（原版）、2（切分）、3（延音）、4（留白）。从 1 左转一格是 256。

要改变单轨，进入 FX、ENV 或 LFO，用 SEL 选轨并转动 ALGORITHM。在 Part 页用 K1 选轨。变奏作用于两段的自动声部。录制的步进优先。

OCT 保留各轨变奏，换城市会重置。乐句主屏转动 ALGORITHM 会统一各轨。将 Band 设为 1 可重置。若已是 1，转到 2 再转回。

### 调整音色 / FX、ENV、LFO

在混音器界面按 FX、ENV 或 LFO，再按同一按钮返回。K1 和 K2 的设置对两个段落都生效。在 ENV 中转动 K2，封面会暂时换成衰减曲线（Decay），约 1.2 秒后恢复。

| 页面 | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| FX | Drive · 饱和度 | Dark · 低通 | Level | Part |
| ENV | Rise · 减慢起音 | Damp · 加快衰减 | Level | Part |
| LFO | Rate · 颤音速率 | Depth · 深度 | Level | Part |

K3 调当前段落的音量。播放时转动 K4，新声部进入队列（Queued），从下一小节（Next bar）开始替换当前声部（Now），即使跨越段落也一样。停止时转动 K4 会启动播放。

### 选择 EDIT 页面

先按 HOME，再根据左栏的数字按相应次数的 EDIT。各页的按键功能不同，请以屏幕上的提示为准。

| EDIT | K1 | K2 | K3 | K4 |
| --- | --- | --- | --- | --- |
| 1  Part | Track · 音轨 | Pattern · 节奏型 | Rate · 密度 | Pan · 50 居中 |
| 2  Chords | Bar 1 | Bar 2 | Bar 3 | Bar 4 |
| 3  Amp | Gain | Tone | Palm | Room |
| 4  Steps | Bar | Note | Vel | Art |
| 5  Song | Len · 长度 | Pos · 位置 | A/B · 段落 | Swng · 摇摆 |
| 6  Generator | Var | Morph · 变化量 | Turn · 循环移位 | Bars · 间隔 |

**固定 Riff** 趁乐句还在播放，从主界面按 6 次 EDIT 进入 Generator。按 FX 把乐句固定到当前段的全部 4 小节，按 SEL 解除。PHRASE SAVED 表示编辑成功。歌曲还要另行保存。

**修改单步** 在 Steps 中用 K1 选小节，下排键选步，上排键输入音符。K2 还可选 Rest（休止）或 Auto（自动生成的声部）。现场演奏的 Riff 会取代 Gtr 1 的步进音符，按 HOME 即可解除。

## 05 / 16 座城市，64 种编曲

PRESETS 选择城市并回到 A 组及其预设速度。播放中在下一小节切换。BPM 以四分音符计。6/8 和 3/4 每小节 12 步，7/8 为 14 步，4/4 为 16 步。

| PRESETS | BPM | 拍号 | 声音特点 | 音乐参考 |
| --- | ---: | :---: | --- | --- |
| 01 Urbana | 70 | 6/8 | 两把清音吉他在空弦余音中交替。切到 B 听小号。 | American Football |
| 02 Kansas City | 113 | 4/4 | 闷音下扫接上敞亮的和弦，第二把吉他给主旋律留出空间。 | The Get Up Kids |
| 03 Champaign | 107 | 7/8 | 按 3 + 2 + 2 数拍，听吉他分解和弦间的切分贝斯。 | Braid |
| 04 Oak Park | 108 | 4/4 | 两把吉他的短句同时收住。切到 D 听小号回应。 | Cap'n Jazz |
| 05 Seattle | 113 | 4/4 | 主歌留白，副歌拉长和弦，军鼓更密。 | Sunny Day Real Estate |
| 06 Austin | 78 | 6/8 | 让琶音先走几小节，鼓会逐渐加入。 | Mineral |
| 07 Milwaukee | 76 | 4/4 | 跟着慢拍打拍子，吉他在上面轻快地扫出八分音符。 | The Promise Ring |
| 08 Denver | 101 | 4/4 | 清音和弦在轻柔的鼓声上方延展。 | Christie Front Drive |
| 09 Westport | 113 | 4/4 | 偏暗的短和弦给切分贝斯留出空隙。 | Boys Life |
| 10 Madison | 92 | 4/4 | 旋律起伏，贝斯跳高八度。 | Rainer Maria |
| 11 Chicago | 85 | 7/8 | 留意明亮吉他重音与踩镲之间的空隙。 | Joan of Arc |
| 12 Brooklyn | 93 | 4/4 | 低音强力和弦在稳定的反拍上延展。 | Texas Is the Reason |
| 13 Berwyn | 88 | 3/4 | 拇指拨低音的圆舞曲。A 中贝斯和轻打击乐到副歌才进入。 | Owen |
| 14 Logan Square | 110 | 4/4 | 试试 C，贝斯和第二把吉他交替弹奏切分音。 | Into It. Over It. |
| 15 Wicker Park | 101 | 7/8 | 棱角分明的吉他乐句与底鼓在七个八分音符中交错。 | Owls |
| 16 Elgin | 94 | 4/4 | 短促的弱起推动旋律，贝斯稳住节拍。 | Tuesday |

换城市会保留录音、固定乐句和声部修改。短网格可能无法播放末尾几步。第 13–16 步有录音时，Urbana 保留 16 步。

## 06 / 安装与恢复

**FM-1_8973000603  /  0.6.3 Lab 4  /  E5D35056**

实验版本。已在一台 FM-1（B36014）上验证安装与播放，完整实机测试尚未完成。写入前请完整备份。 Lab 4 可按已存速度读取 v3–v8 乐曲。第 5 轨改用小号。请另存到空槽。Lab 3 和更早版本可能将 v9 乐曲显示为空槽。回退时请勿覆盖这些槽。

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
