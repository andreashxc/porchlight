const words=`
sysHelp|Start asks for microphone access. The selected system input may change with USB routing. No direct monitoring.|При старте потребуется доступ к микрофону. Система может сменить вход при подключении USB. Прямой мониторинг выключен.|启动时请求麦克风权限。连接 USB 时系统可能切换输入。不直接监听。|시작 시 마이크 권한을 요청합니다. USB 연결 시 입력이 바뀔 수 있습니다. 직접 모니터링은 꺼져 있습니다.|開始時にマイクの許可を求めます。USB 接続時にシステム入力が変わることがあります。直接モニターはオフです。
phones|I’m using headphones|Я в наушниках|已戴耳机|헤드폰을 착용했습니다|ヘッドホンを使用中
systemAsk|Start Live Guitar with the current system input? This may open the microphone. Input monitoring is off.|Запустить Live Guitar с текущим системным входом? Может включиться микрофон. Мониторинг входа отключён.|用当前系统输入启动 Live Guitar？可能会开启麦克风。输入监听已关闭。|현재 시스템 입력으로 Live Guitar를 시작할까요? 마이크가 켜질 수 있습니다. 입력 모니터링은 꺼져 있습니다.|現在の入力で Live Guitar を開始しますか？マイクがオンになる場合があります。入力モニターはオフです。
system|Microphone / system input|Микрофон / системный вход|麦克风 / 系统输入|마이크 / 시스템 입력|マイク / システム入力
settings|Tempo & sound|Темп и звук|速度与音色|템포 및 사운드|テンポと音色
rec|Record WAV · 60 s|Запись WAV · 60 с|录制 WAV · 60 秒|WAV 녹음 · 60초|WAV 録音 · 60 秒
takes|Mix + DI and virtual tracks · save before leaving|Микс, вход и виртуальные дорожки · скачай до выхода|混音、直录和虚拟分轨 · 退出前保存|믹스, 원음 및 가상 트랙 · 종료 전 저장|ミックス、原音と仮想トラック · 終了前に保存
send|Play on FM-1 via USB|Играть на FM-1 через USB|通过 USB 在 FM-1 播放|USB로 FM-1에서 연주|USB で FM-1 を演奏
failed|Live stopped. Check USB and stop FM-1 playback before restarting.|Live остановлен. Проверь USB и останови FM-1 перед повторным запуском.|Live 已停止。请检查 USB 并停止 FM-1 后重试。|Live 중지됨. USB 확인 후 FM-1 재생을 멈추고 다시 시도하세요.|Live 停止。USB を確認し FM-1 を止めてから再開してください。
local|Play here with an interface or microphone. Use headphones.|Играй здесь через интерфейс или микрофон. Используй наушники.|可使用声卡或麦克风，请戴耳机。|인터페이스나 마이크로 연주하세요. 헤드폰을 사용하세요.|インターフェイスやマイクで演奏できます。ヘッドホンを使用してください。
reveal|Allow microphone & rescan|Разрешить микрофон и повторить поиск|允许麦克风并重新扫描|마이크 허용 후 재검색|マイクを許可して再検索
ask|Briefly open the system input, possibly the microphone, only to reveal names? No analysis, playback or recording.|На мгновение открыть системный вход, возможно микрофон, только для показа имён? Без анализа, воспроизведения и записи.|仅为显示名称短暂开启系统输入（可能是麦克风）？不分析、不播放、不录音。|이름 표시를 위해 시스템 입력(마이크일 수 있음)을 잠깐 열까요? 분석, 재생, 녹음 없음.|名前の表示だけのため一瞬システム入力（マイクの場合あり）を開きますか？解析・再生・録音なし。
finish|Take ready|Запись готова|录音就绪|녹음 완료|録音完了
test|Test phrase|Тестовая фраза|测试乐句|테스트 프레이즈|テストフレーズ
interface|Guitar interface|Гитарный интерфейс|吉他音频接口|기타 인터페이스|ギター入力
manual|Chords only|Только аккорды|仅手动和弦|수동 코드만|手動コードのみ
intro|Play the lead. Bass follows stable roots, guitar 2 answers in gaps. Drums keep 4/4. Local audio only.|Ты играешь партию первой гитары. Бас следует за устойчивыми нотами, вторая гитара отвечает в паузах. Барабаны держат 4/4. Звук обрабатывается на этом устройстве.|你弹主音，贝斯跟随稳定的根音，第二把吉他在间隙回应。鼓保持 4/4。音频仅在本地处理。|직접 리드를 연주하세요. 베이스는 안정된 근음을 따르고 세컨드 기타는 빈 곳에서 응답합니다. 드럼은 4/4를 유지합니다. 오디오는 로컬에서만 처리됩니다.|主旋律は自分で演奏します。ベースは安定した根音に追従し、ギター2は休符で応答します。ドラムは4/4拍子です。音声は端末内で処理します。
scan|List inputs|Найти входы|列出输入|입력 찾기|入力一覧
choose|Choose a named interface|Выбери интерфейс по имени|选择指定接口|이름으로 장치 선택|入力機器を選択
help|Connect your Hi-Z interface. If it has no name here, try Microphone / system input.|Подключи Hi-Z интерфейс. Если его имени нет в списке, попробуй «Микрофон / системный вход».|连接 Hi-Z 声卡。未显示名称时，请选择麦克风 / 系统输入。|Hi-Z 인터페이스를 연결하세요. 이름이 안 보이면 마이크 / 시스템 입력을 선택하세요.|Hi-Z インターフェイスを接続します。名前が表示されなければマイク / システム入力をお試しください。
safe|Headphones on, loopback off, guitar input verified|Наушники надеты, loopback выключен, выбран вход гитары|已戴耳机、关闭回送并确认吉他输入|헤드폰 착용, 루프백 끄기, 기타 입력 확인|ヘッドホン使用、ループバック無効、ギター入力確認済み
monitor|Dry monitor · low level|Сухой мониторинг · тихо|低音量干声监听|낮은 음량으로 원음 듣기|小音量で原音をモニター
gate|Gate|Порог|门限|게이트|しきい値
key|Key|Тональность|调性|조성|キー
major|Major|Мажор|大调|장조|メジャー
minor|Minor|Минор|小调|단조|マイナー
feel|Groove|Ритм|律动|그루브|グルーヴ
adapt|Follow tempo ±4 BPM|Следовать за темпом ±4 BPM|跟随速度 ±4 BPM|템포 추적 ±4 BPM|テンポ追従 ±4 BPM
auto|Auto|Авто|自动|자동|自動
play|Start|Старт|开始|시작|開始
listen|Open input and analyse|Открыть вход и анализировать|打开输入并分析|입력 열기 및 분석|入力を開いて解析
stop|Stop|Стоп|停止|정지|停止
band|Band|Группа|乐队|밴드|バンド
reply|Reply|Ответ|回应|응답|応答
waiting|Listening|Слушаю|聆听中|듣는 중|解析中
rest|Rest|Пауза|休止|쉼|休符
note|Note|Нота|音符|음|音
low|Uncertain|Нет уверенности|不确定|불확실|判定保留
power|Turn off the FM-1 demo first. Live Guitar plays separately.|Сначала выключи эмулятор FM-1. Live Guitar играет отдельно.|请先关闭 FM-1 演示。Live Guitar 单独播放。|먼저 FM-1 데모를 끄세요. Live Guitar는 별도로 재생됩니다.|先に FM-1 デモの電源を切ってください。Live Guitar は独立して動作します。
api|Audio could not start. Check access, HTTPS or localhost and 44.1/48 kHz audio.|Не удалось запустить звук. Проверь разрешение, HTTPS или localhost и поддержку 44,1/48 кГц.|无法启动音频。请用桌面 Chrome 打开本地页面并检查权限。|오디오 시작 실패. 데스크톱 Chrome의 로컬 페이지와 권한을 확인하세요.|音声を開始できません。PC の Chrome でローカルページと権限を確認してください。
gone|Input lost or changed. Select the interface and channel again.|Вход недоступен или изменился. Выбери интерфейс и канал заново.|输入断开或已更改，请重选接口和通道。|입력 변경 또는 끊김. 장치와 채널을 다시 선택하세요.|入力が切断または変更されました。機器とチャンネルを再選択してください。
loud|Stopped. Reduce input gain and check routing.|Остановлено. Уменьши усиление и проверь маршрутизацию.|已停止。请降低增益并检查路由。|정지했습니다. 게인과 라우팅을 확인하세요.|停止しました。ゲインと経路を確認してください。
tip|Try single notes or clean triads. Choose a chord to override Auto. Stop closes the input. Chords only uses no input.|Играй по одной ноте или чистыми трезвучиями. Кнопка аккорда заменяет Авто. Стоп закрывает вход. «Только аккорды» работает без входа.|请弹单音或清晰的三和弦。点击和弦可覆盖自动识别。停止时关闭输入。仅手动和弦无需输入。|단음이나 깨끗한 3화음을 연주하세요. 코드 선택 시 자동 인식을 대체합니다. 정지하면 입력이 닫힙니다. 수동 코드 모드는 입력이 없습니다.|単音または明瞭な三和音を演奏します。コード指定で自動判定を上書きします。停止で入力を閉じます。手動コードのみでは入力を使用しません。
`.trim().split('\n').map(s=>s.split('|'))
export const t=k=>words.find(r=>r[0]===k)?.[1+Math.max(0,['en','ru','zh-cn','ko','ja'].indexOf(document.documentElement.lang.toLowerCase()))]??k
export {words}
