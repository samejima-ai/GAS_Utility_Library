# GAS プロジェクト セットアップ手順

## 方法1: Apps Script Web エディタ（推奨・最も簡単）

### 1. プロジェクト作成
1. [Google Apps Script](https://script.google.com) にアクセス
2. 「新しいプロジェクト」をクリック
3. プロジェクト名を `SiteSorter` に変更

### 2. ファイル追加とコードコピー
以下の順序でファイルを追加し、コードをコピー&ペーストします：

1. **config.gs**: 左側の「＋」→「スクリプト」→名前を `config` に変更
   - `src/config.gs` の内容をコピー&ペースト

2. **utils.gs**: 同様に追加
   - `src/utils.gs` の内容をコピー&ペースト

3. **prompt.gs**: 同様に追加
   - `src/prompt.gs` の内容をコピー&ペースト

4. **genai.gs**: 同様に追加
   - `src/genai.gs` の内容をコピー&ペースト

5. **driveWatcher.gs**: 同様に追加
   - `src/driveWatcher.gs` の内容をコピー&ペースト

6. **router.gs**: 同様に追加
   - `src/router.gs` の内容をコピー&ペースト

7. **logger.gs**: 同様に追加
   - `src/logger.gs` の内容をコピー&ペースト

8. **main.gs**: 同様に追加（デフォルトの `コード.gs` を削除可）
   - `src/main.gs` の内容をコピー&ペースト

### 3. プロジェクト設定

#### V8 ランタイム有効化（既に有効の場合はスキップ）
1. 左側メニュー「プロジェクトの設定」（歯車アイコン）
2. 「Chrome V8 ランタイムを有効にする」にチェック

#### スクリプトプロパティ設定
1. 左側メニュー「プロジェクトの設定」
2. 下にスクロールして「スクリプト プロパティ」セクション
3. 「スクリプト プロパティを追加」をクリックし、以下を設定：

| プロパティ名 | 値（例） | 説明 |
|-------------|---------|------|
| `PROGRAM_NAME` | `SiteSorter` | プログラム名 |
| `WATCH_FOLDER_ID` | `1AbC...XyZ` | 監視するフォルダのID（URLから取得） |
| `UNKNOWN_FOLDER_ID` | `2DeF...UvW` | 不明ファイルの移動先フォルダID |
| `LOGS_FOLDER_NAME` | `SiteSorter_logs` | ログフォルダ名 |
| `GENAI_MODEL` | `gemini-3-flash-preview` | 使用するGeminiモデル |
| `GENAI_API_KEY` | `AIza...` | [Google AI Studio](https://aistudio.google.com/apikey) で取得 |
| `CONFIDENCE_THRESHOLD` | `0.6` | 信頼度しきい値（0.0〜1.0） |
| `UNKNOWN_NAME_KEYWORD` | `unknown` | ファイル名フィルタキーワード |
| `DRY_RUN` | `true` | テスト実行（実際には移動しない） |
| `PROCESSES_BY_INDUSTRY_JSON` | 省略推奨 | 工程リストをカスタマイズする場合のみ指定（デフォルト値は config.gs の DEFAULT_PROCESSES_BY_INDUSTRY）|

**標準工程リスト** (DEFAULT_PROCESSES_BY_INDUSTRY):
- 共通仮設、足場、下地調査、下地補修、タイル、クリーニング、シーリング、塗装、改質アスファルトシート防水、ウレタン防水、端末シール、現場状況、安全、清掃、検査、引渡
- 詳細は [README.md](README.md) の「カテゴリ（業種）と工程リスト」を参照

**フォルダIDの取得方法**:
- Google Drive でフォルダを開く
- URL: `https://drive.google.com/drive/folders/【これがフォルダID】`

**APIキーの取得方法**:
1. [Google AI Studio](https://aistudio.google.com/apikey) にアクセス
2. 「Create API Key」をクリック
3. 生成されたキーをコピー

### 4. トリガー設定（本番運用時）
1. 左側メニュー「トリガー」（時計アイコン）
2. 右下「＋トリガーを追加」
3. 以下のように設定：
   - 実行する関数: `run`
   - イベントのソース: `時間主導型`
   - 時間ベースのトリガー: `分ベースのタイマー`
   - 間隔: `5分おき` または `15分おき`
4. 「保存」

### 5. テスト実行（ドライラン）
1. スクリプトプロパティで `DRY_RUN` を **`true`** に設定（重要：実際には移動しません）
2. エディタで `main.gs` を開く
3. 上部のドロップダウンで `run` 関数を選択
4. 「実行」ボタンをクリック
5. 初回実行時は権限の承認が必要：
   - 「権限を確認」→ Googleアカウント選択
   - 「Advanced」→「Go to SiteSorter (unsafe)」
   - 「Allow」
6. **実行ログで詳細を確認**（Ctrl+Enter で表示）：
   - 実行開始時刻と監視対象ファイル数
   - 各ファイルに対する Gemini 解析結果（現場名、業種、面、項目名、工程、カテゴリ、信頼度）
   - 生成されるフォルダ構造パス
   - ファイル名変更内容
   - エラーがあれば詳細表示
7. Google Drive の `SiteSorter_logs` フォルダ内の `run_logs` スプレッドシートでも確認

**ドライランのポイント**：
- ファイルは移動されません（ログと判定のみ）
- 複数回実行しても処理済みとしてマークされるため、必要に応じてプロパティの `PROCESSED_IDS_JSON` をクリアして再テスト
- Gemini の判定結果が期待と異なる場合は、工程リストの確認や信頼度しきい値の調整を検討

**工程リストのカスタマイズ**：
- 標準工程リスト（DEFAULT_PROCESSES_BY_INDUSTRY）を使用します
- 工程を追加・変更する場合、`PROCESSES_BY_INDUSTRY_JSON` をスクリプトプロパティで設定してください
- JSON 形式:
```json
{
  "業種名": [
    { "order": 1, "name": "工程1" },
    { "order": 2, "name": "工程2" }
  ]
}
```
- 変更後はプロンプトが自動的に更新されます

### 6. 本番稼働
1. ドライラン結果が満足できたら、`DRY_RUN` を **`false`** に変更
2. トリガーを設定（上記手順4）
3. 定期的に `run_logs` スプレッドシートで結果を確認
4. 移動されたファイルと Google Drive のフォルダ構造を目視確認

---

## 方法2: clasp CLI（上級者向け）

### 前提条件
- Node.js と npm がインストール済み
- ローカルにブラウザでGoogle認証可能

### 手順

```bash
# 1. clasp インストール（グローバル）
npm install -g @google/clasp

# 2. Google アカウントでログイン
clasp login

# 3. 新規プロジェクト作成
cd /workspaces/GAS_Utility_Library
clasp create --type standalone --title "SiteSorter"

# 4. .clasp.json を確認・編集（rootDir が src になっているか）
# {
#   "scriptId": "自動生成されたID",
#   "rootDir": "/workspaces/GAS_Utility_Library/src"
# }

# 5. コードをプッシュ
clasp push

# 6. Webエディタを開く
clasp open

# 7. Webエディタでスクリプトプロパティとトリガーを設定（方法1の手順3〜4）
```

**注意**: dev container 環境では `clasp login` がブラウザを起動できないため、ホストマシンで実行するか、方法1（Webエディタ）を推奨します。

---

## トラブルシューティング

### エラー: "WATCH_FOLDER_ID 未設定"
- スクリプトプロパティで `WATCH_FOLDER_ID` を設定してください

### エラー: "GENAI_API_KEY 未設定"
- Google AI Studio で API キーを取得し、スクリプトプロパティに設定

### エラー: "Gemini API error 400"
- モデル名が正しいか確認（`gemini-3-flash-preview` など）
- API キーが有効か確認
- 画像ファイルが破損していないか確認

### 処理が実行されない
- トリガーが正しく設定されているか確認
- `DRY_RUN` が `true` の場合は移動は行われません（ログのみ）
- 実行ログでエラーを確認

### 日本語のファイル名が文字化け
- `utils.gs` の正規化関数が適用されます
- Drive API は UTF-8 をサポートしているため、通常は問題ありません

---

## CONFIG.json での管理（オプション）

スクリプトプロパティの代わりに、Google Drive に `CONFIG.json` を配置することも可能です：

1. テキストエディタで `CONFIG.json` を作成：

```json
{
  "programName": "SiteSorter",
  "watchFolderId": "YOUR_FOLDER_ID",
  "unknownFolderId": "YOUR_UNKNOWN_FOLDER_ID",
  "logsFolderName": "SiteSorter_logs",
  "model": "gemini-3-flash-preview",
  "apiKey": "YOUR_API_KEY",
  "confidenceThreshold": 0.6,
  "unknownNameKeyword": "unknown",
  "dryRun": false,
  "categories": ["基礎", "配筋", "型枠", "コンクリート打設", "躯体", "内装", "外装", "防水", "電気", "設備", "足場", "安全", "清掃", "検査", "引渡"],
  "categoryMap": {
    "基礎": "FOLDER_ID_FOR_FOUNDATION",
    "電気": "FOLDER_ID_FOR_ELECTRIC"
  }
}
```

2. Google Drive にアップロード
3. ファイルのIDを取得（URLから）
4. スクリプトプロパティに `CONFIG_DRIVE_FILE_ID` を追加し、そのIDを設定

この方法では、CONFIG.json を編集するだけで設定変更でき、スクリプトの再デプロイは不要です。
