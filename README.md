GAS Utility Library — Drive 画像分類振り分け

概要
- 建築現場の工程写真を Google Drive の監視フォルダから取得し、Gemini（gemini-3-flash-preview）で解析して自動分類・自動移動します。
- Gemini が解析結果として現場名、業種、面、項目名、工程順、工程名を抽出。
- 設定（監視フォルダID、移動先フォルダID、業種一覧、しきい値等）は CONFIG により管理可能。
- ログは G ドライブ内に {program名}_logs/ に出力します。

構成（Apps Script 用ソース）
- [src/main.gs](src/main.gs): エントリポイント（定期トリガーで実行）。フォルダ構造自動生成・ファイル移動。
- [src/config.gs](src/config.gs): 設定管理（PropertiesService/CONFIG.json）。
- [src/driveWatcher.gs](src/driveWatcher.gs): フォルダ監視、未処理画像抽出、フィルタリング。
- [src/genai.gs](src/genai.gs): Gemini API 呼び出し（JSON 解析結果）。
- [src/prompt.gs](src/prompt.gs): 解析プロンプト生成（JSON 返却要求）。
- [src/router.gs](src/router.gs): フォルダ構造の自動生成（`現場名/業種/面/項目`）、ファイル移動。
- [src/logger.gs](src/logger.gs): ログフォルダ作成と Spreadsheet 出力。
- [src/utils.gs](src/utils.gs): 日本語名の正規化、工程ファイル名生成、日付整形。

命名仕様（基本）
- 画像ファイル名: `{n-工程名}-{yymmdd}.jpg`
- 例: `3-施工完了-20250120.jpg`
- フォルダ構造（自動生成）: `{現場名}/{業種}/{面}/{項目名}/{ファイル}`
  - 例: `TokyoTower/電気/屋内配線/照明/3-施工完了-20250120.jpg`
- 日本語名の弊害対策: Unicode 正規化(NFC)、半角統一（数字/ASCII）、禁止文字置換（Drive 名制約対応）。

カテゴリ（業種）と工程リスト
- システムは以下の業種と工程を標準で定義しています（`PROCESSES_BY_INDUSTRY_JSON` で上書き可能）
- 各業種の工程順（processOrder）と工程名（processName）は Gemini が解析結果として判定します

**標準工程リスト**:

| 業種 | 工程順 | 工程名 |
|-----|-------|--------|
| 共通仮設 | 1-4 | 計画、手配、施工、完了 |
| 足場 | 1-5 | 計画、手配、組立、安全検査、完了 |
| 下地調査 | 1-3 | 調査準備、調査実施、報告書作成 |
| 下地補修 | 1-4 | 補修計画、補修材手配、補修施工、補修完了 |
| タイル | 1-6 | 下地確認、タイル手配、接着剤施工、タイル貼付、目地施工、完了 |
| クリーニング | 1-4 | 清掃計画、粗掃除、仕上げ掃除、チェック |
| シーリング | 1-5 | シーリング計画、バックアップ材施工、プライマー塗布、シーリング施工、完了 |
| 塗装 | 1-8 | 下地調査、下地補修、下地処理、養生、下塗、中塗、上塗、完了 |
| 改質アスファルトシート防水 | 1-6 | 下地確認、シート手配、プライマー塗布、シート施工、接合部処理、完了 |
| ウレタン防水 | 1-6 | 下地確認、下地処理、プライマー塗布、ウレタン塗工、トップコート、完了 |
| 端末シール | 1-4 | 計画、材料手配、施工、検査 |
| 現場状況 | 1-4 | 施工前、施工中、施工後、検査状況 |
| 安全 | 1-5 | 安全教育、朝礼、危険作業、事故防止対策、完了検査 |
| 清掃 | 1-5 | 清掃計画、粗掃除、中掃除、仕上げ掃除、完了確認 |
| 検査 | 1-4 | 工事前検査、中間検査、工事完了検査、引渡検査 |
| 引渡 | 1-4 | 引渡準備、最終確認、お客様確認、引渡完了 |

セットアップ手順（Apps Script）
1) Apps Script プロジェクトを作成し、本リポジトリの [src] 以下のファイルを貼り付けます。
2) スクリプトプロパティを設定（例）:
	- `PROGRAM_NAME` = `SiteSorter`
	- `WATCH_FOLDER_ID` = 監視フォルダXのID
	- `UNKNOWN_FOLDER_ID` = 振り分け不明の退避フォルダID（オプション）
	- `LOGS_FOLDER_NAME` = `SiteSorter_logs`
	- `GENAI_MODEL` = `gemini-3-flash-preview`
	- `GENAI_API_KEY` = Google AI Studio の API キー
	- `CONFIDENCE_THRESHOLD` = `0.6`（推奨）
	- `UNKNOWN_NAME_KEYWORD` = `unknown`
	- `DRY_RUN` = `true`（テスト時）
	- （任意）`PROCESSES_BY_INDUSTRY_JSON` = 標準工程リストをカスタマイズする場合のみ指定
	- （任意）`CONFIG_DRIVE_FILE_ID` = Drive 上の CONFIG.json ファイルID
3) トリガーを設定: 時間主導型（5〜15分間隔）で `run` を起動。
4) テスト: `DRY_RUN` を `true` で実行し、ログと判定のみ確認。フォルダ構造が自動生成されることを確認。
5) 本番稼働: `DRY_RUN` を `false` に変更してトリガーを設定。

権限と注意
- Drive 操作は `DriveApp` を使用（親フォルダ付け替え）。大量移動の前にドライランで確認。
- Gemini 呼び出しは `UrlFetchApp` を使用。API 名やモデル名は変更される可能性あり。最新のドキュメントに合わせて更新してください。

ログ出力
- G ドライブに `{PROGRAM_NAME}_logs` フォルダを自動作成し、`run_logs` Spreadsheet に処理結果を追記します。
- 失敗時はエラーメッセージとスタック風情報を残します。

運用のポイント
- **標準工程リスト**: DEFAULT_PROCESSES_BY_INDUSTRY（config.gs 参照）が標準です。
- **工程リスト変更**: 工程を追加・変更する場合は `PROCESSES_BY_INDUSTRY_JSON` をスクリプトプロパティで設定するか、Drive の CONFIG.json に記述してください。
- 判定しきい値未満は `UNKNOWN_FOLDER_ID` に移動（要確認）。無指定の場合は監視フォルダ直下。
- `unknown` を含むファイル名は無条件で退避フォルダへ移動（`UNKNOWN_NAME_KEYWORD` で変更可）。
- フォルダ構造（`現場名/業種/面/項目`）は Gemini 解析結果から自動生成。存在しなければ新規作成。
- ファイル名は自動的に `{n-工程名}-{yymmdd}.jpg` に変更。
- プロンプトは設定から自動生成されるため、工程リスト変更時はプロンプトも自動的に更新されます。
# GAS_Utility_Library
GASの汎用ライブラリ
