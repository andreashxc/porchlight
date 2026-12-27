const rows=`
mixWav|Record mix · WAV|Записать микс · WAV|录制混音 · WAV|믹스 녹음 · WAV|ミックス録音 · WAV
rawOnly|FM‑1 only|Только FM‑1|仅 FM‑1|FM‑1만|FM‑1 のみ
panelRequired|This FM-1 doesn’t support this panel. Choose Guitar to play in the browser.|Эта прошивка FM-1 не поддерживает панель. Для игры в браузере выбери «Гитара».|此 FM-1 不支持此面板。请选吉他在浏览器中演奏。|이 FM-1은 이 패널을 지원하지 않습니다. 브라우저에서 연주하려면 기타를 선택하세요.|この FM-1 はこのパネルに対応していません。ブラウザで演奏するにはギターを選んでください。
follow|Follow my guitar|Играть со мной|跟随我的吉他|기타 따라 연주|ギターに合わせる
endFollow|Stop following|Отключить|停止跟随|따라 연주 끄기|追従を停止
leadBrief|You play lead. The band follows.|Ты играешь соло. Группа подстраивается.|你弹主音，乐队跟随。|리드를 연주하면 밴드가 맞춰 줍니다.|あなたのリードにバンドが合わせます。
leadPlay|Press PLAY.|Нажми PLAY.|按 PLAY。|PLAY를 누르세요.|PLAY で開始。
leadBusy|Follow is active. Wait a second and retry.|Follow ещё активен. Повтори через секунду.|跟随仍在运行。一秒后重试。|팔로우가 아직 켜져 있습니다. 1초 후 다시 시도하세요.|追従中です。1秒後に再試行してください。
leadHome|Release keys. Tap HOME, then Follow.|Отпусти клавиши. Нажми HOME, затем Follow.|松开琴键，按 HOME，再点跟随。|건반에서 손을 떼고 HOME, 팔로우 순서로 누르세요.|鍵盤を離し、HOME、追従の順に押します。
plugGuitar|Connect a guitar input.|Подключи гитарный вход.|请连接吉他输入。|기타 입력을 연결하세요.|ギター入力を接続してください。
pickGuitar|Select a guitar input.|Выбери вход гитары.|请选择吉他输入。|기타 입력을 선택하세요.|ギター入力を選んでください。
followWait|Checking input…|Проверяем вход…|正在检查输入…|입력 확인 중…|入力を確認中…
substitute|You’re Gtr 1.|Ты играешь вместо Gtr 1.|你接替了 Gtr 1。|Gtr 1을 맡았습니다.|Gtr 1 はあなたです。
waitingTone|Hold a clear note.|Удержи ноту.|请持续弹一个清晰的音。|한 음을 길게 내세요.|一音を伸ばしてください。
keepTime|Following the song.|Идём по песне.|按原曲继续。|원래 흐름대로 연주 중.|曲の流れ通りに進行中。
noMatch|No matching bar.|Нет такого такта.|没有匹配的小节。|맞는 마디가 없습니다.|合う小節がありません。
nextMeasure|Next bar|Дальше такт|下一小节|다음 마디|次の小節
followEnd|Follow stopped. Check input and PLAY.|Подстройка остановлена. Проверь вход и PLAY.|跟随已停止。请检查输入和 PLAY。|따라 연주가 중지됐습니다. 입력과 PLAY를 확인하세요.|追従を停止しました。入力と PLAY を確認してください。
pauseSplit|Restore MASTER to record.|Верни MASTER для записи.|请先恢复 MASTER 再录音。|녹음 전에 MASTER를 복원하세요.|録音前に MASTER に戻してください。
zeroFirst|First, set MASTER on the FM-1 to zero.|Сначала поставь MASTER на FM-1 в ноль.|先将 FM-1 上的 MASTER 调到零。|먼저 FM-1의 MASTER를 0으로 내리세요.|先に FM-1 の MASTER を 0 にしてください。
permission|No named FM-1 input. Check USB and microphone permission.|Вход FM-1 не виден. Проверь USB и разрешение на микрофон.|未找到 FM-1 输入。检查 USB 和麦克风权限。|FM-1 입력 없음. USB와 마이크 권한을 확인하세요.|FM-1 入力が見つかりません。USB とマイクの許可を確認してください。
audioTitle|Audio|Звук|音频|오디오|オーディオ
findBoth|Find inputs|Найти входы|查找输入|입력 찾기|入力を検索
gtr|Guitar|Гитара|吉他|기타|ギター
onPhones|Use headphones. Start low.|Начни с низкой громкости в наушниках.|戴上耳机，从低音量开始。|헤드폰으로 작게 시작하세요.|ヘッドホンで小音量から。
noDouble|Only if you hear no direct signal.|Включи, если гитару ещё не слышно.|仅在没有直通监听时开启。|직접 듣고 있다면 끄세요.|直接聴いている場合はオフに。
fmOnly|Record FM-1 · WAV|Записать FM-1 · WAV|录制 FM-1 · WAV|FM-1 녹음 · WAV|FM-1 録音 · WAV

noFM|FM-1 not detected. Check the USB cable and power.|FM-1 не найден. Проверь USB-кабель и питание.|未检测到 FM-1。请检查 USB 线和电源。|FM-1을 찾을 수 없습니다. USB 케이블과 전원을 확인하세요.|FM-1 が見つかりません。USB ケーブルと電源を確認してください。
tune|Tuner|Тюнер|调音器|튜너|チューナー
tuneStop|Stop tuner|Стоп|停止调音|튜너 끄기|停止
cancelListen|Cancel|Отмена|取消|취소|キャンセル
separate|Speaker off · MASTER 0|Без динамика · MASTER 0|关闭扬声器 · MASTER 0|스피커 끄기 · MASTER 0|スピーカー切 · MASTER 0
normalUSB|USB independent · Undo|USB отдельно · Отменить|USB 独立 · 撤销|USB 독립 · 취소|USB 独立 · 解除
fullAsk|Set MASTER to zero and lower headphone volume. All USB clients will receive full level. Continue?|Поставь MASTER на ноль и убавь громкость в наушниках. Все программы получат полный уровень по USB. Включить?|MASTER 置零并调低耳机音量。所有 USB 应用将收到满电平。继续？|MASTER를 0으로 내리고 헤드폰 음량을 낮추세요. 모든 USB 앱이 최대 레벨을 받습니다. 계속할까요?|MASTER をゼロにしてヘッドホンの音量を下げてください。全 USB アプリにフルレベルで送ります。続けますか？
fullFail|Check firmware, USB and MASTER 0.|Проверь сборку, USB и MASTER 0.|请检查固件、USB 和 MASTER 0。|펌웨어, USB 및 MASTER 0을 확인하세요.|ファームウェア、USB、MASTER 0 を確認してください。
listenFM|Monitor audio|Слушать FM-1|监听 FM-1|FM-1 듣기|FM-1 を聴く
offMon|Stop listening|Не слушать|停止监听|듣기 중지|モニター停止
listenDI|Listen to guitar|Слушать гитару|监听吉他|기타 듣기|ギターを聴く
routeLost|Input lost. Scan again.|Вход отключён. Повтори поиск.|输入已断开，请重新搜索。|입력 연결이 끊겼습니다. 다시 검색하세요.|入力が切れました。再検索してください。
demoOff|Turn off the demo first.|Сначала выключи демо.|请先关闭演示。|데모를 먼저 끄세요.|先にデモを停止してください。
phonesOnly|Choose wired headphones as your output. Start low to avoid feedback. The FM-1 speaker stays on. MASTER also affects USB.|Выбери проводные наушники для вывода. Начни тихо, чтобы избежать свиста. Динамик FM-1 остаётся включённым. MASTER влияет и на USB.|输出选有线耳机。请从低音量开始，防止啸叫。FM-1 扬声器仍开启，MASTER 也控制 USB。|유선 헤드폰 출력을 선택하고 피드백 방지를 위해 낮은 음량에서 시작하세요. FM-1 스피커는 켜져 있으며 MASTER는 USB에도 적용됩니다.|出力は有線ヘッドホンを選び、ハウリング防止のため小音量から。FM-1 のスピーカーは切れず、MASTER は USB にも効きます。
diText|Guitar · MiniFuse|Гитара · MiniFuse|吉他 · MiniFuse|기타 · MiniFuse|ギター · MiniFuse
diNote|Choose the guitar channel. Leave off if monitoring in your DAW. WAV records FM-1 only, before these levels.|Выбери канал гитары. Если слушаешь через DAW, здесь не включай мониторинг. Для записи микса включи оба входа.|选择吉他通道。若已用 DAW 监听，请勿再开启。WAV 只录电平调整前的 FM-1。|기타 채널을 선택하세요. DAW로 듣고 있다면 켜지 마세요. WAV에는 레벨 조절 전 FM-1만 녹음됩니다.|ギターの入力を選択。DAW で聴く時はオフのままに。WAV は音量調整前の FM-1 のみです。
expanded|Hold one key up to 0.85 s. Hold EDIT for Song. Hold GLO and tap HOME, or Shift + HOME on the panel. Edit steps, pin, reset and save on the instrument.|Удержание одной клавиши до 0,85 с. Удержи EDIT для Song. Зажми GLO и нажми HOME или Shift + HOME на панели. Шаги, PIN, сброс и сохранение на устройстве.|单键长按最长 0.85 秒。长按 EDIT 进入 Song。按住 GLO 再按 HOME，或 Shift + HOME。步进、固定、重置和保存请在设备上操作。|한 키를 최대 0.85초간 누르세요. EDIT를 길게 누르면 Song입니다. GLO를 누른 채 HOME 또는 Shift + HOME. 스텝, PIN, 초기화와 저장은 본체에서 합니다.|1鍵を最大0.85秒まで保持。EDIT長押しでSong。GLOを押しながらHOME、またはShift + HOME。ステップ、PIN、リセット、保存は本体で操作します。
localKeys|Use upper keys, mode buttons and holds on the FM-1.|Верхний ряд, режимы и удержания доступны на самом FM-1.|上排键、模式和长按请在 FM-1 上操作。|상단 키, 모드 및 길게 누르기는 본체에서 조작하세요.|上段キー、モードと長押しは本体で操作してください。
protect|SAVE and REC stay on the FM-1 to protect your work. Power and MASTER are physical controls.|SAVE и REC доступны на FM-1 для защиты записей. Питание и MASTER управляются на устройстве.|为保护作品，SAVE 和 REC 仅可在 FM-1 上操作。电源与 MASTER 是实体控件。|작업을 보호하려면 FM-1에서 SAVE와 REC를 사용하세요. 전원과 MASTER는 본체에서 조작합니다.|作品の保護のため SAVE と REC は本体のみ。電源と MASTER も本体で操作します。
physical|Use this control on the FM-1.|Эта кнопка доступна на самом FM-1.|请在 FM-1 上操作。|FM-1에서 조작하세요.|FM-1 本体で操作してください。
connectMine|Connect|Подключить|连接|연결|接続
presetLabel|Preset|Пресет|预设|프리셋|プリセット
backupLabel|Backups|Резервные копии|备份|백업|バックアップ
virtual|Virtual FM-1|Виртуальный FM-1|虚拟 FM-1|가상 FM-1|仮想 FM-1
localExit|Exit|Выйти|退出|나가기|終了
localPlay|Press PLAY on the virtual FM-1.|Нажми PLAY на виртуальном FM-1.|按虚拟 FM-1 的 PLAY。|가상 FM-1에서 PLAY를 누르세요.|仮想 FM-1 の PLAY を押します。
localMissing|Select a named guitar interface. Check browser access.|Выбери гитарный интерфейс. Проверь доступ в браузере.|请选择吉他接口并检查浏览器权限。|기타 인터페이스와 브라우저 권한을 확인하세요.|ギター用の入力とブラウザの許可を確認してください。
dials|HOME · drag up or down for one step. SELECT changes BPM, ALGORITHM changes the band variation and resets track offsets. K1–4 adjust levels on the current page. MASTER is read-only.|HOME · потяни вверх или вниз на один шаг. SELECT меняет BPM, ALGORITHM меняет вариацию группы и сбрасывает смещения партий. K1–4 меняют уровни текущей страницы. MASTER только для чтения.|HOME · 上下拖动一步。SELECT 调整 BPM，ALGORITHM 更改全组变奏并重置各轨偏移。K1–4 调整当前页音量。MASTER 只读。|HOME · 위아래로 한 단계씩 드래그하세요. SELECT는 BPM, ALGORITHM은 전체 변주를 바꾸고 트랙 오프셋을 초기화합니다. K1–4는 현재 페이지의 레벨을 조절합니다. MASTER는 읽기 전용입니다.|HOME · 上下にドラッグして1段階ずつ変更。SELECT は BPM、ALGORITHM は全体の変奏を変えて各パートのオフセットをリセット。K1–4 は現在のページの音量。MASTER は表示のみ。
watch|Turns are visible. Only PRESETS is adjustable here.|Вращение видно. С сайта доступна только PRESETS.|可查看旋钮，仅能操作 PRESETS。|회전이 표시됩니다. PRESETS만 조작할 수 있습니다.|回転を表示します。操作できるのは PRESETS のみです。
legacyDial|This firmware does not report turns.|Эта прошивка не передаёт повороты.|此固件不报告旋钮动作。|이 펌웨어는 회전을 전송하지 않습니다.|このファームウェアは回転を送信しません。
staleTurn|Panel changed. Check the FM-1.|Панель изменилась. Проверь FM-1.|面板已变化，请检查 FM-1。|패널이 바뀌었습니다. FM-1을 확인하세요.|パネルが変わりました。FM-1 を確認してください。
verifyTurn|Check the value on FM-1.|Проверь значение на FM-1.|请在 FM-1 上确认数值。|FM-1에서 값을 확인하세요.|FM-1 で値を確認してください。
sequence|Edit steps|Редактор шагов|编辑步进|스텝 편집|ステップ編集
observe|View mode · PLAY/STOP on the panel, Solo in the menu.|Наблюдение · PLAY/STOP на панели, Solo в меню.|查看模式 · 面板上的 PLAY/STOP 和菜单中的 Solo 可用。|보기 모드 · 패널의 PLAY/STOP 및 메뉴의 Solo만 사용 가능|表示モード · パネルの PLAY/STOP とメニューの Solo のみ操作可能
observeBusy|Recording on FM-1 · view only|Идёт запись на FM-1 · только просмотр|FM-1 录制中 · 仅查看|FM-1 녹음 중 · 보기 전용|FM-1 で録音中 · 表示のみ
midiWait|Allow MIDI access in the browser prompt.|Разреши доступ к MIDI в окне браузера.|请在浏览器提示中允许 MIDI 访问。|브라우저에서 MIDI 접근을 허용하세요.|ブラウザで MIDI へのアクセスを許可してください。
portWait|Opening MIDI ports…|Открываю MIDI-порты…|正在打开 MIDI 端口…|MIDI 포트를 여는 중…|MIDI ポートを開いています…
checkWait|Checking the FM-1…|Проверяю связь с FM-1…|正在检查 FM-1…|FM-1 확인 중…|FM-1 を確認中…
midiLate|No reply. Check MIDI permissions and USB, then retry.|Нет ответа. Проверь разрешение MIDI и USB, затем повтори.|无响应。请检查 MIDI 权限和 USB，然后重试。|응답이 없습니다. MIDI 권한과 USB를 확인하고 다시 시도하세요.|応答がありません。MIDI 権限と USB を確認して再試行してください。
retry|Retry MIDI|Повторить MIDI|重试 MIDI|MIDI 다시 시도|MIDI を再試行
cancelMidi|Cancel|Отмена|取消|취소|キャンセル
helpReset|Reset & Undo on the FM-1|Сброс и Undo на FM-1|在 FM-1 上重置与撤销|FM-1 초기화 및 실행 취소|FM-1 でリセットと取り消し
tools|Tools|Инструменты|工具|도구|ツール

endDemo|Connecting will turn off the demo and discard unsaved demo changes. Continue?|При подключении демо выключится. Несохранённые изменения в демо будут потеряны. Продолжить?|连接将关闭演示并丢失未保存的演示更改。继续吗？|연결 시 데모가 꺼지고 저장하지 않은 데모 변경 사항이 사라집니다. 계속할까요?|接続するとデモが終了し、デモの未保存の変更は失われます。続けますか？
busy|Return to Riffs with HOME on the FM-1.|Вернись в Riffs кнопкой HOME на FM-1.|在 FM-1 按 HOME 返回 Riffs。|FM-1의 HOME으로 Riffs로 돌아가세요.|FM-1 の HOME で Riffs に戻ります。
newer|PLAY / STOP · PRESETS ± · OCT ± · tap a lower key for a riff.|PLAY / STOP · PRESETS ± · OCT ± · риффы на нижних клавишах.|PLAY / STOP · PRESETS ± · OCT ± · 点按下排键演奏乐句。|PLAY / STOP · PRESETS ± · OCT ± · 아래 건반으로 리프를 연주하세요.|PLAY / STOP · PRESETS ± · OCT ± · 下段キーでリフを演奏します。
old|Use PLAY / STOP here. Change presets and riffs on the FM-1.|Здесь доступна PLAY / STOP. Пресеты и риффы выбирай на FM-1.|可用 PLAY / STOP。请在 FM-1 上选择预设和乐句。|PLAY / STOP을 사용할 수 있습니다. 프리셋과 리프는 FM-1에서 선택하세요.|PLAY / STOP が使えます。プリセットとリフは FM-1 で選択してください。
guide|USB state summary. Knob angles are unknown. Use the device to save. Disconnect to play the demo.|Экран показывает сводку по USB. Положения ручек неизвестны. Слоты сохраняются на устройстве. Для демо отключи связь.|屏幕显示 USB 状态摘要，旋钮位置未知。请在设备上保存，断开后可试用演示。|USB 상태 요약 화면입니다. 노브 위치는 알 수 없습니다. 저장은 기기에서 하세요. 연결 해제 후 데모가 가능합니다.|USB 状態の要約です。ノブの位置は取得できません。保存は本体で行い、デモは切断してからお試しください。
notes|About the mirror|Как работает зеркало|关于镜像|미러 사용법|ミラーについて
full|FM-1 · Mirror|FM-1 · Зеркало|FM-1 · 镜像|FM-1 · 미러|FM-1 · ミラー
mode|FM-1 · State|FM-1 · Состояние|FM-1 · 状态|FM-1 · 상태|FM-1 · 状態
route|Browser input|Вход браузера|浏览器输入|브라우저 입력|ブラウザ入力
anonymous|Name unavailable|Имя недоступно|未提供名称|이름 없음|名前なし
tip|iPhone · Control Center → Safari → Input. Try PLAY and STOP with speakers muted.|iPhone · Пункт управления → Safari → Вход. Проверь PLAY и STOP без звука из колонок.|iPhone · 控制中心 → Safari → 输入。静音扬声器，按 PLAY、STOP。|iPhone · 제어 센터 → Safari → 입력. 스피커를 끄고 PLAY, STOP을 누르세요.|iPhone · コントロールセンター → Safari → 入力。スピーカーを消音して PLAY、STOP を試してください。
found|Named FM-1 found. Select it to enable WAV capture.|Найден именованный FM-1. Выбери его для записи WAV.|已找到 FM-1，请选择后录制 WAV。|FM-1을 찾았습니다. 선택한 뒤 WAV를 녹음하세요.|FM-1 が見つかりました。選択して WAV 録音を開始できます。
meterStop|Stop|Стоп|停止|중지|停止
meterInfo|Current system input · may be the microphone · level only|Системный вход · возможен микрофон · только уровень|当前系统输入 · 可能是麦克风 · 仅电平|시스템 입력 · 마이크일 수 있음 · 레벨만 표시|システム入力 · マイクの可能性あり · レベルのみ
meterAsk|Check the current input for 30 seconds? It could be your microphone. Level only, no recording or playback. This does not identify an FM-1.|Проверить текущий вход 30 секунд? Это может быть микрофон. Только уровень, без записи и воспроизведения. Тест не определяет FM-1.|测试当前输入 30 秒？可能是麦克风。只显示电平，不录音或回放，不能确认是 FM-1。|현재 입력을 30초 동안 확인할까요? 마이크일 수 있습니다. 녹음이나 재생 없이 레벨만 확인하며 FM-1 여부는 알 수 없습니다.|現在の入力を30秒間確認しますか？マイクの場合があります。録音や再生はせず、レベルのみ表示します。FM-1 の識別はできません。
meter|Test input · 30 s|Проверить вход · 30 с|测试输入 · 30 秒|입력 테스트 · 30초|入力テスト · 30 秒
rTitle|0.6.7 · Reset this preset|0.6.7 · Сброс текущего пресета|0.6.7 · 重置当前预设|0.6.7 · 현재 프리셋 초기화|0.6.7 · 現在のプリセットをリセット
rHow|Finish recording first. Press HOME, hold EDIT until Song appears, then release EDIT. Hold SEL alone for 1.2 seconds. Release early to cancel. In the emulator, wait for RESET or NEXT BAR.|Сначала заверши запись. Нажми HOME, удерживай EDIT до появления Song и отпусти EDIT. Удерживай только SEL 1,2 секунды. Чтобы отменить, отпусти раньше. В эмуляторе дождись надписи RESET или NEXT BAR.|请先结束录音。按 HOME，长按 EDIT 直到出现 Song，然后松开 EDIT。单独按住 SEL 1.2 秒。提前松开即可取消。 在模拟器中请等到出现 RESET 或 NEXT BAR。|먼저 녹음을 마치세요. HOME을 누르고 Song이 표시될 때까지 EDIT를 길게 누른 다음 놓으세요. SEL만 1.2초간 누르세요. 일찍 놓으면 취소됩니다. 에뮬레이터에서는 RESET 또는 NEXT BAR가 표시될 때까지 기다리세요.|録音を終えてから HOME を押し、Song が表示されるまで EDIT を長押しして離します。SEL だけを1.2秒間押し続けます。途中で離すとキャンセルできます。 エミュレーターでは RESET または NEXT BAR の表示を待ちます。
rUndo|When stopped, the reset is immediate. During playback, arrangement A starts on the next bar. In Song, press lower key 16 before the bar to cancel or just after the reset to undo it.|При остановленном воспроизведении сброс сработает сразу. Во время игры со следующего такта зазвучит аранжировка A. В Song нажми клавишу 16 нижнего ряда до смены такта для отмены или сразу после сброса для Undo.|停止时立即重置。播放时，从下一小节开始播放编曲 A。在 Song 中，按下排第 16 键可在下一小节前取消，或在重置后立即撤销。|정지 중에는 즉시 초기화됩니다. 재생 중이면 다음 마디부터 편곡 A가 시작됩니다. Song에서 아래쪽 16번 건반을 다음 마디 전에 누르면 취소되고 초기화 직후에 누르면 이전 상태로 돌아갑니다.|停止中はすぐにリセットされます。再生中は次の小節からアレンジ A が始まります。Song で下段の16番キーを押すと、小節が変わる前ならキャンセル、リセット直後なら元に戻せます。
rScope|Resets patterns, offsets, effects, tempo and notes in RAM. Slots and device settings stay intact.|Сбрасывает паттерны, смещения, эффекты, темп и ноты в оперативной памяти. Слоты и настройки устройства сохраняются.|重置内存中的音型、偏移、效果、速度和音符。保留存档和设备设置。|메모리의 패턴, 오프셋, 효과, 템포와 음표를 초기화합니다. 저장 슬롯과 기기 설정은 유지됩니다.|メモリ上のパターン、オフセット、エフェクト、テンポ、音符を初期化します。保存スロットと本体設定は保持されます。
intro|Connect via USB-C to see the FM-1 here.|Подключи FM-1 по USB-C, чтобы увидеть его состояние.|通过 USB-C 连接 FM-1 查看状态。|USB-C로 FM-1을 연결해 상태를 확인하세요.|USB-C で FM-1 を接続すると状態を確認できます。
link|Connect MIDI|Подключить MIDI|连接 MIDI|MIDI 연결|MIDI 接続
unlink|Disconnect|Отключить|断开|연결 해제|切断
ports|Connect exactly one Porchlight FM-1 and check its MIDI ports.|Подключи один Porchlight FM-1 и проверь его MIDI-порты.|请仅连接一台 Porchlight FM-1 并检查 MIDI 端口。|Porchlight FM-1 한 대만 연결하고 MIDI 포트를 확인하세요.|Porchlight FM-1 を1台だけ接続し、MIDI ポートを確認してください。
version|No compatible FM-1 response.|Нет совместимого ответа FM-1.|未收到兼容的 FM-1 响应。|호환되는 FM-1 응답이 없습니다.|対応する FM-1 からの応答がありません。
api|For FM‑1 connection, we recommend using a Chromium-based browser on your computer.|Для подключения FM‑1 рекомендуем использовать на компьютере браузер на базе Chromium.|建议在电脑上使用基于 Chromium 的浏览器连接 FM‑1。|FM‑1을 연결할 때는 컴퓨터에서 Chromium 기반 브라우저를 사용하는 것을 권장합니다.|FM‑1 の接続には、パソコンで Chromium ベースのブラウザを使うことをおすすめします。
denied|Access denied. Check site permissions.|Нет доступа. Проверь разрешения сайта.|请检查网站权限。|사이트 권한을 확인하세요.|サイトの権限を確認してください。
lost|Connection lost. Reconnect and read again.|Связь потеряна. Подключись и прочитай заново.|连接断开。请重新连接并读取。|연결 끊김. 다시 연결하고 읽으세요.|切断されました。再接続して読み直してください。
audioAPI|AudioWorklet unavailable. Use HTTPS or localhost in desktop Chrome.|Нет AudioWorklet. Открой через HTTPS или localhost в Chrome на компьютере.|无 AudioWorklet。请用桌面 Chrome 和 HTTPS 或 localhost。|AudioWorklet 미지원. PC Chrome의 HTTPS 또는 localhost를 이용하세요.|AudioWorklet 非対応。PC の Chrome で HTTPS または localhost を使用してください。
allow|No input named Porchlight FM-1. Check the cable and power or test the system input below. Safari may show only the current input.|Вход Porchlight FM-1 не найден. Проверь кабель и питание или проверь системный вход ниже. Safari может показать только текущий вход.|未找到名为 Porchlight FM-1 的输入。请检查线缆及供电，或测试下方的系统输入。Safari 可能只显示当前输入。|Porchlight FM-1 입력이 없습니다. 케이블과 전원을 확인하거나 아래 시스템 입력을 테스트하세요. Safari는 현재 입력만 표시할 수 있습니다.|Porchlight FM-1 入力が見つかりません。ケーブルや電源を確認するか、下の入力テストをお試しください。Safari では現在の入力しか表示されない場合があります。
scan|Find USB input|Найти USB-вход|查找 USB 输入|USB 입력 검색|USB 入力を検索
choose|Select input|Выбери вход|选择输入|입력 선택|入力を選択
record|Record WAV|Записать WAV|录制 WAV|WAV 녹음|WAV 録音
end|Finish WAV|Завершить WAV|完成 WAV|녹음 완료|録音終了
limit|10 minute limit reached|Достигнут предел 10 минут|已达到 10 分钟上限|10분 제한 도달|10 分の上限です
partial|Audio interrupted. Check the partial take.|Звук прерван. Проверь фрагмент записи.|音频中断，请检查片段。|오디오 중단. 녹음 파일을 확인하세요.|音声が中断しました。録音を確認してください。
stereo|Cannot verify the FM-1 stereo stream. Check the selected input.|Не удалось подтвердить стереосигнал FM-1. Проверь вход.|无法验证 FM-1 立体声输入。|FM-1 스테레오 입력을 확인하세요.|FM-1 のステレオ入力を確認してください。
audio|WAV requires a named stereo FM-1 input. iPhone USB audio is unverified.|Для WAV нужен стереовход с именем FM-1. Работа USB-аудио на iPhone пока не проверена.|WAV 需具名 FM-1 立体声输入。iPhone USB 音频尚未验证。|WAV에는 이름이 표시된 FM-1 스테레오 입력이 필요합니다. iPhone USB 오디오는 미검증입니다.|WAV には名前のある FM-1 ステレオ入力が必要です。iPhone の USB オーディオは未検証です。
play|Play|Пуск|播放|재생|再生
halt|Stop|Стоп|停止|정지|停止
mix|Mix|Микс|混音|믹스|ミックス
read|Read song|Прочитать песню|读取歌曲|곡 읽기|曲を読む
save|Save file|Сохранить файл|保存文件|파일 저장|ファイル保存
open|Open file|Открыть файл|打开文件|파일 열기|ファイルを開く
backup|Download backup|Скачать копию|下载备份|백업 다운로드|バックアップを保存
write|Send to RAM|Передать в RAM|发送至 RAM|RAM으로 보내기|RAM に転送
confirm|Replace the stopped song in FM-1 RAM? A backup stays in this browser. Flash slots are untouched.|Заменить остановленную песню в RAM FM-1? Копия останется в этом браузере. Слоты не затрагиваются.|替换 FM-1 内存中的歌曲？备份保留在浏览器中。闪存槽不受影响。|FM-1 RAM의 곡을 교체할까요? 브라우저에 백업합니다. 슬롯은 유지됩니다.|FM-1 の RAM の曲を置き換えますか？ブラウザーにバックアップします。保存スロットは変更しません。
discard|Replace the unsaved draft?|Заменить несохранённый черновик?|替换未保存的草稿？|저장하지 않은 초안을 교체할까요?|未保存の下書きを置き換えますか？
project|Project|Проект|项目|프로젝트|プロジェクト
stop|Stop playback and recording and leave the Save screen.|Останови воспроизведение и запись, закрой экран Save на FM-1.|请停止播放与录音并关闭保存界面。|재생과 녹음을 멈추고 저장 화면을 닫으세요.|再生と録音を止め、保存画面を閉じてください。
changed|Song changed on FM-1. Save the draft and read again.|Песня на FM-1 изменилась. Сохрани черновик и прочитай песню заново.|设备上的歌曲已变更。保存草稿并重新读取。|곡이 변경되었습니다. 초안을 저장하고 다시 읽으세요.|曲が変更されました。下書きを保存し再読み込みしてください。
verify|Transfer unconfirmed. Inspect RAM before retrying.|Перенос не подтверждён. Проверь RAM до повтора.|未确认传输。重试前请检查 RAM。|전송 미확인. 재시도 전 RAM을 확인하세요.|転送未確認。再試行前に RAM を確認してください。
ok|Verified · 2,224 bytes · RAM only|Сверено 2 224 байта · только RAM|已验证 2224 字节 · 仅 RAM|2224바이트 확인 · RAM 전용|2224 バイト照合済み · RAM のみ
format|Invalid data or checksum|Ошибка данных или контрольной суммы|数据或校验错误|데이터 또는 체크섬 오류|データまたはチェックサムが不正です
tone|Sound|Тембр|音色|음색|音色
pin|Pinned|Закреплено|已固定|고정|固定
oldPin|Old riff|Прежний рифф|旧乐句|이전 리프|旧リフ
pinMismatch|This device cannot open this song format. Keep a local copy.|Устройство не поддерживает формат песни. Сохрани копию на компьютере.|设备不支持此歌曲格式，请保存本地副本。|기기에서 이 곡 형식을 지원하지 않습니다. 사본을 저장하세요.|この形式は非対応です。手元にコピーを保存してください。
schema|Editor supports Porchlight song v9/v10/v11 only.|Редактор поддерживает только песни Porchlight v9/v10/v11.|仅支持 Porchlight v9/v10/v11 歌曲。|Porchlight v9/v10/v11 곡만 지원합니다.|Porchlight v9/v10/v11 の曲のみ対応。
storage|Backup unavailable. Transfer cancelled.|Копия недоступна. Передача отменена.|无法备份，已取消。|백업 불가. 전송 취소.|バックアップ不可。転送を中止しました。
bar|Bar|Такт|小节|마디|小節
step|Step|Шаг|步|스텝|ステップ
note|Note|Нота|音符|음표|音符
vel|Velocity|Сила|力度|세기|強さ
auto|Pattern|Партия|自动|패턴|自動
rest|Rest|Пауза|休止|쉼표|休符
chain|Chain|Порядок|顺序|순서|順序
level|Level|Уровень|电平|레벨|音量
edit|Local draft · dots follow the generated part, dashes silence it. Read the song before sending. Save to a slot on the FM-1 itself.|Черновик · точки оставляют партию генератора, тире ставят паузу. Перед отправкой прочитай песню. Сохранение в слот — на самом FM-1.|本地草稿 · 点为自动，横线为休止。发送前读取歌曲。在 FM-1 上保存至槽位。|로컬 초안 · 점은 자동, 선은 쉼표입니다. 전송 전 곡을 읽으세요. 슬롯 저장은 FM-1에서 하세요.|下書き · 点は自動、横線は休符。転送前に曲を読み、スロット保存は FM-1 で行います。
new|New draft|Новый черновик|新建草稿|새 초안|新規下書き
undo|Undo|Отменить|撤销|실행 취소|元に戻す
`.trim().split('\n').map(r=>r.split('|'))
export function translate(key){
 const lang=document.documentElement.lang.toLowerCase()
 const row=rows.find(r=>r[0]===key)
 return row?.[1+Math.max(0,['en','ru','zh-cn','ko','ja'].indexOf(lang))]??key
}
