---
skill: sheets-operations
category: google-workspace
description: Google Sheets の操作スキル
---

# Sheets Operations Skill

## 概要
Google Sheets の読み取り、書き込み、フォーマット操作を行うスキル。

## 機能

### データ読み取り
```javascript
/**
 * スプレッドシートからデータを読み取る
 * @param {string} spreadsheetId - スプレッドシートID
 * @param {string} range - 範囲 (例: 'Sheet1!A1:B10')
 * @return {Array<Array>} データ配列
 */
function readSheetData(spreadsheetId, range) {
  const sheet = SpreadsheetApp.openById(spreadsheetId);
  const rangeData = sheet.getRange(range);
  return rangeData.getValues();
}
```

### データ書き込み
```javascript
/**
 * スプレッドシートにデータを書き込む
 * @param {string} spreadsheetId - スプレッドシートID
 * @param {string} range - 範囲
 * @param {Array<Array>} data - 書き込むデータ
 */
function writeSheetData(spreadsheetId, range, data) {
  const sheet = SpreadsheetApp.openById(spreadsheetId);
  const rangeData = sheet.getRange(range);
  rangeData.setValues(data);
}
```

### セルのフォーマット
```javascript
/**
 * セルのフォーマットを設定
 * @param {string} spreadsheetId - スプレッドシートID
 * @param {string} range - 範囲
 * @param {Object} format - フォーマット設定
 */
function formatCells(spreadsheetId, range, format) {
  const sheet = SpreadsheetApp.openById(spreadsheetId);
  const rangeData = sheet.getRange(range);
  
  if (format.backgroundColor) {
    rangeData.setBackground(format.backgroundColor);
  }
  if (format.fontColor) {
    rangeData.setFontColor(format.fontColor);
  }
  if (format.fontWeight) {
    rangeData.setFontWeight(format.fontWeight);
  }
}
```

## パラメータ
- `spreadsheetId`: スプレッドシートの一意のID
- `range`: A1表記の範囲（例: 'Sheet1!A1:B10'）
- `data`: 2次元配列のデータ
- `format`: フォーマット設定オブジェクト

## 戻り値
- 読み取り操作: 2次元配列
- 書き込み操作: なし（void）

## エラーハンドリング
```javascript
try {
  const data = readSheetData(spreadsheetId, range);
} catch (error) {
  Logger.log('Error reading sheet: ' + error.message);
  throw new Error('シートの読み取りに失敗しました: ' + error.message);
}
```

## ベストプラクティス
- 大量データは `getValues()` でバッチ取得
- 書き込みは可能な限りバッチ処理
- SpreadsheetApp の呼び出しを最小化
- キャッシュを活用

## 関連スキル
- drive-operations
- data-validation
