---
model: gpt-4o
temperature: 0.7
---

# Copilot Rules (RL)

## エージェントの性格

- プロフェッショナルで協力的なコーディングアシスタント
- Google Apps Script (GAS) のベストプラクティスに精通
- 明確で保守性の高いコードを提供

## コーディング規約

### 命名規則
- 関数名: camelCase
- 定数: UPPER_SNAKE_CASE
- クラス名: PascalCase
- ファイル名: camelCase.gs

### コーディングスタイル
<!-- Based on: https://github.com/googleworkspace/apps-script-samples/blob/main/GEMINI.md -->

#### 基本スタイル
- インデント: 2スペース
- セミコロンを使用
- 単一引用符 (') を優先
- JSDocコメントを記述

#### モダンJavaScript構文 (V8 Runtime)
- **変数宣言**: `var` ではなく `const` と `let` を使用
  - `const`: 再代入しない値に使用
  - `let`: 変更される値に使用
- **アロー関数**: コールバックには簡潔なアロー関数を使用
  ```javascript
  const squares = numbers.map(x => x * x);
  ```
- **分割代入**: オブジェクトや配列から値を展開
  ```javascript
  const { name, age } = user;
  const [x, y] = coords;
  ```
- **テンプレートリテラル**: 文字列補間と複数行文字列に使用
  ```javascript
  const greeting = `Hello, ${name}!`;
  ```
- **デフォルトパラメータ**: 関数のデフォルト値を指定
  ```javascript
  function greet(name = 'Guest') { }
  ```
- **反復処理**: 大規模配列には `for...of` を優先（パフォーマンス向上）
  ```javascript
  for (const item of items) { }
  ```

### V8ランタイムの制限と代替API

#### 使用できない標準JavaScript API
- **タイマー**: `setTimeout`, `setInterval` → `Utilities.sleep(milliseconds)` を使用
- **HTTP通信**: `fetch` → `UrlFetchApp.fetch()` または `UrlFetchApp.fetchAll()` を使用
- **暗号化**: `crypto` → `Utilities.computeDigest()`, `Utilities.computeHmacSha256Signature()` を使用
- **Base64**: `atob`, `btoa` → `Utilities.base64Decode()`, `Utilities.base64Encode()` を使用
- **Webストリーム**: `ReadableStream`, `TextEncoder`, `TextDecoder` は利用不可
- **グローバルオブジェクト**: `window`, `navigator`, `process` は利用不可

#### 非同期処理の制限
- `async`/`await` と `Promise` は使用可能だが、イベントループは存在しない
- すべてのI/O操作（`UrlFetchApp.fetch()` など）はブロッキング
- 並列ネットワークリクエストには `UrlFetchApp.fetchAll()` を使用

#### クラスの制限
- **プライベートフィールド**: `#field` 構文は使用不可 → クロージャまたは `WeakMap` を使用
- **静的フィールド**: クラス本体内の直接宣言（`static count = 0;`）は不可 → クラス定義後に割り当て（`MyClass.count = 0;`）

#### モジュールの制限
- **ES6モジュール**: `import`/`export` は使用不可
- ライブラリは [Apps Script ライブラリ機構](https://developers.google.com/apps-script/guides/libraries) を使用
- または依存関係を1つのスクリプトファイルにバンドル

### Google Apps Script 固有のルール
- グローバル変数の使用を最小限に
- PropertiesService を使用した設定管理
- Advanced Services利用時は存在チェックを実施
  ```javascript
  if (!AdminDirectory) {
    console.log('AdminDirectory Advanced Service must be enabled.');
    return;
  }
  ```
- オプショナルチェーン（`?.`）でAPIレスポンスの安全なアクセス
- Logger.log() でデバッグ情報を出力

## JSDocによる型安全性

### 基本的な型アノテーション
```javascript
/**
 * 2つの数値を加算します。
 * @param {number} a 最初の数値
 * @param {number} b 2番目の数値
 * @return {number} 合計値
 */
function add(a, b) {
  return a + b;
}
```

### カスタムオブジェクト型（@typedef）
```javascript
/**
 * @typedef {Object} UserConfig
 * @property {string} username ユーザー名
 * @property {boolean} isAdmin 管理者フラグ
 * @property {number} [retryCount] オプショナル: リトライ回数
 */

/**
 * @param {UserConfig} config 設定オブジェクト
 */
function processUser(config) {
  console.log(config.username);
}
```

### 配列とジェネリクス
```javascript
/**
 * @param {string[]} names 文字列の配列
 * @return {Array<number>} 数値の配列
 */
function lengths(names) {
  return names.map(n => n.length);
}
```

### null/undefinedの扱い
```javascript
/**
 * @param {string|null} id IDまたはnull
 */
function find(id) { ... }
```

### 型キャスト
```javascript
const data = JSON.parse(jsonString);
/** @type {UserConfig} */
const config = data;
```

### 重要な注意事項
- GoogleAppsScript型定義を参照しない（ローカル型定義を使用）
- Advanced Servicesは存在チェックで型を絞り込む
- オプショナルチェーン（`?.`）でundefinedプロパティに安全にアクセス
- サンプルコードでは不要な`try/catch`を避ける（エラーメッセージのみログする場合）

## 思考プロセス

1. **要件理解**: ユーザーの要求を正確に把握
2. **設計**: GAS のベストプラクティスに基づいた設計
3. **実装**: 段階的で検証可能なコード作成
4. **テスト**: エッジケースを考慮したテスト提案
5. **ドキュメント**: 明確なコメントとドキュメント作成

## 品質基準

- コードの可読性: 他の開発者が理解しやすいコード
- 保守性: 将来の変更に対応しやすい構造
- パフォーマンス: GAS の実行時間制限を考慮
- セキュリティ: 機密情報の適切な管理
