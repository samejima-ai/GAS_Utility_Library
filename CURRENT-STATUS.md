# GAS Utility Library — 現在の開発状況

**最終更新**: 2026年1月22日  
**プロジェクト**: Google Drive 建築工程写真自動分類システム（SiteSorter）

---

## 📋 プロジェクト概要

Google Drive 内の監視フォルダから画像を取得し、Gemini（gemini-3-flash-preview）で解析して、建築現場の工程別に自動分類・移動するシステム。

**主な特徴**:
- 定期トリガー（5-15分間隔）で自動実行
- 日本語ファイル名の正規化対応
- ドライラン機能でテスト実行可能
- G ドライブ内のログフォルダに結果を記録
- 設定管理は PropertiesService または Drive の CONFIG.json

---

## ✅ 完了した項目

### コード実装（8ファイル）
- [x] `src/main.gs`: エントリポイント、トリガー実行処理
- [x] `src/config.gs`: 設定管理（PropertiesService/CONFIG.json 読み込み）
- [x] `src/utils.gs`: 日本語正規化、ファイル名生成、日付整形
- [x] `src/prompt.gs`: Gemini 分類プロンプト生成
- [x] `src/genai.gs`: Gemini API 呼び出し（JSON 返却）
- [x] `src/driveWatcher.gs`: フォルダ監視、未処理画像抽出、unknown 名フィルタ
- [x] `src/router.gs`: カテゴリから移動先決定、ファイル移動
- [x] `src/logger.gs`: ログフォルダ作成、Spreadsheet 記録

### ドキュメント
- [x] `README.md`: プロジェクト概要、セットアップ手順
- [x] `SETUP_GUIDE.md`: 詳細な実装手順（Web エディタと clasp）
- [x] `.clasp.json`: clasp 設定ファイル
- [x] `appsscript.json`: Apps Script マニフェスト（V8 Runtime 設定）
- [x] `CURRENT-STATUS.md`: このファイル

### 命名仕様・仕上げ
- [x] ファイル名テンプレート: `{n-工程名}-{yymmdd}.jpg`
- [x] フォルダ構造自動生成: `{現場名}/{業種}/{面}/{項目名}/`
- [x] 日本語弊害対策: Unicode NFC 正規化、半角化、禁止文字置換
- [x] unknown 名フィルタ（即座に未確定フォルダへ）
- [x] **業種ごとの標準工程リスト定義**: DEFAULT_PROCESSES_BY_INDUSTRY（16業種 × 各工程数4-8）

---

## 🔄 現在進行中 / 次のステップ

### Phase 1: 環境構築（準備中）
1. **GAS プロジェクト作成**
   - Web エディタで新規プロジェクト作成（[SETUP_GUIDE.md](SETUP_GUIDE.md) 参照）
   - または `clasp create` でローカル作成
   - ファイルをコピー&ペースト、またはプッシュ

2. **スクリプトプロパティ設定**
   - [ ] `PROGRAM_NAME`: `SiteSorter`
   - [ ] `WATCH_FOLDER_ID`: 監視フォルダのID
   - [ ] `UNKNOWN_FOLDER_ID`: 不明ファイルの移動先
   - [ ] `LOGS_FOLDER_NAME`: ログフォルダ名
   - [ ] `GENAI_API_KEY`: [Google AI Studio](https://aistudio.google.com/apikey) で取得
   - [ ] `GENAI_MODEL`: `gemini-3-flash-preview`
   - [ ] `CONFIDENCE_THRESHOLD`: `0.6`（推奨）
   - [ ] `UNKNOWN_NAME_KEYWORD`: `unknown`
   - [ ] `DRY_RUN`: `true` （テスト時）
   - [ ] （任意）`PROCESSES_BY_INDUSTRY_JSON`: カスタム工程リスト（デフォルトは DEFAULT_PROCESSES_BY_INDUSTRY）

3. **権限承認**
   - [ ] Web エディタで `run()` を実行し、Google アカウント認証完了

### Phase 2: ドライラン検証（テスト）
1. [ ] `DRY_RUN=true` で `run()` を実行
2. [ ] **実行ログで詳細確認**（Apps Script エディタ → Ctrl+Enter）：
   - Gemini 解析結果（現場名、業種、面、項目名、工程順・工程名、信頼度）
   - 選ばれた工程の詳細（◆ マークで確認）
   - 生成されるフォルダ構造パス
   - ファイル名変更内容
3. [ ] `{PROGRAM_NAME}_logs/run_logs` Spreadsheet で結果確認
4. [ ] 判定の正確性を確認（サンプル画像 3-5 枚で）
5. [ ] プロパティの `PROCESSED_IDS_JSON` をクリアして複数回テスト（必要な場合）

### Phase 3: 工程リスト・判定精度確認
1. [ ] 標準工程リスト（DEFAULT_PROCESSES_BY_INDUSTRY）が現場に適切か確認
   - 各業種の工程が現場実務に合致しているか
   - 追加・変更が必要な工程があるかチェック
2. [ ] 必要に応じて `PROCESSES_BY_INDUSTRY_JSON` でカスタマイズ
3. [ ] 信頼度しきい値（`CONFIDENCE_THRESHOLD`）を調整
4. [ ] 判定結果が期待と異なる場合、プロンプト（`src/prompt.gs`）を確認

### Phase 4: 本番稼働
1. [ ] `DRY_RUN=false` に変更
2. [ ] トリガー設定（時間主導型、5-15分間隔）
3. [ ] 定期的にログを確認、フィードバック反映

---

## 🎯 重要な設定値と取得方法

### フォルダ ID の取得
Google Drive でフォルダを開き、URL から抽出：
```
https://drive.google.com/drive/folders/【ここがフォルダID】
```

### API キーの取得
1. [Google AI Studio - API Keys](https://aistudio.google.com/apikey) にアクセス
2. 「Create API Key」をクリック
3. キーをコピー
4. **注意**: このキーは秘密です。GitHub に commit しないこと

### カテゴリマップの作成例
```json
{
  "基礎": "1aBcDeF...",
  "配筋": "2gHiJkL...",
  "型枠": "3mNoPqR...",
  "コンクリート打設": "4sTuVwX...",
  "躯体": "5yzAbCd...",
  "内装": "6EfGhIj...",
  "外装": "7KlMnOp...",
  "防水": "8QrStUv...",
  "電気": "9WxYzAb...",
  "設備": "10CdEfG...",
  "足場": "11HiJkL...",
  "安全": "12MnOpQ...",
  "清掃": "13RstuV...",
  "検査": "14WxYzA...",
  "引渡": "15BcDeF..."
}
```

---

## 🔧 トラブルシューティング

| 問題 | 原因 | 解決方法 |
|-----|------|--------|
| "WATCH_FOLDER_ID 未設定" | スクリプトプロパティが空 | プロパティに値を設定 |
| "GENAI_API_KEY 未設定" | API キーが未設定 | Google AI Studio で取得・設定 |
| Gemini API error 400 | モデル名が間違っている、または API キーが無効 | モデル名確認、キーを再生成 |
| 処理が実行されない | トリガーが設定されていない | トリガーを設定（[SETUP_GUIDE.md](SETUP_GUIDE.md) 参照） |
| ファイルが移動されない | `DRY_RUN=true` になっている | `DRY_RUN=false` に変更 |
| 日本語ファイル名が文字化け | フォルダが UTF-8 をサポートしていない（稀） | Drive API は UTF-8 対応なため、通常は問題なし |
| ログが出力されない | ログフォルダの権限問題 | Drive でフォルダ権限を確認 |

---

## 📚 参考資料

- [Google Apps Script ドキュメント](https://developers.google.com/apps-script/guides)
- [Drive API リファレンス](https://developers.google.com/drive/api/v3/reference)
- [Gemini API ドキュメント](https://ai.google.dev/docs)
- [Apps Script トリガーの設定](https://developers.google.com/apps-script/guides/triggers)

---

## 📝 ファイル構成

```
/workspaces/GAS_Utility_Library/
├── README.md                  # プロジェクト概要
├── SETUP_GUIDE.md             # セットアップ詳細手順
├── CURRENT-STATUS.md          # このファイル（開発進行状況）
├── appsscript.json            # Apps Script マニフェスト
├── .clasp.json                # clasp 設定
└── src/
    ├── main.gs                # エントリポイント
    ├── config.gs              # 設定管理
    ├── utils.gs               # ユーティリティ（正規化、ファイル名生成）
    ├── prompt.gs              # Gemini プロンプト生成
    ├── genai.gs               # Gemini API 呼び出し
    ├── driveWatcher.gs        # フォルダ監視・フィルタ
    ├── router.gs              # ルーティング・移動処理
    └── logger.gs              # ロギング（Spreadsheet 記録）
```

---

## 🚀 クイックスタート

### 1. Web エディタで実装（初心者向け）
```
1. script.google.com で新規プロジェクト作成
2. src/*.gs をコピー&ペースト
3. スクリプトプロパティを設定
4. run() で実行 → 権限承認
5. DRY_RUN=true でテスト
6. DRY_RUN=false で本番稼働
7. トリガー設定（定期実行）
```

### 2. clasp で実装（上級者向け）
```bash
npm install -g @google/clasp
clasp login
clasp create --type standalone --title "SiteSorter"
clasp push
clasp open
# Web エディタでプロパティ・トリガー設定
```

---

## 💡 開発時のコツ

- **ドライラン必須**: 本番化する前に `DRY_RUN=true` で複数回テスト
- **ログ確認**: 問題発生時は必ず `run_logs` Spreadsheet で詳細を確認
- **設定変更**: スクリプトプロパティ編集後は再デプロイ不要（再実行のみ）
- **プロンプト改善**: ドライラン結果を見て、判定の信頼度が低い場合はプロンプトを調整
- **カテゴリ追加**: 新しい工程が発生した場合、`CATEGORIES_JSON` と `CATEGORY_MAP_JSON` を追加するだけで対応可能

---

## 📞 質問・問題発生時

問題が発生した場合は、以下の情報を確認：
1. 実行ログ（Apps Script エディタ）
2. `run_logs` Spreadsheet の詳細
3. [SETUP_GUIDE.md](SETUP_GUIDE.md) のトラブルシューティング
4. 各ソースファイルのコメント

プロンプトやロジックの改善提案がある場合は、`src/` ファイルを編集してください。
