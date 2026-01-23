---
skill: gas-testing
category: testing
description: Google Apps Script のテスト実行
---

# GAS Testing Skill

## 概要
Google Apps Script のユニットテスト、統合テストを実行するスキル。

## 機能

### シンプルなアサーション関数
```javascript
/**
 * 値が等しいことをアサート
 * @param {*} actual - 実際の値
 * @param {*} expected - 期待値
 * @param {string} message - エラーメッセージ
 */
function assertEqual(actual, expected, message = '') {
  if (actual !== expected) {
    const error = `Assertion failed: ${message}\nExpected: ${expected}\nActual: ${actual}`;
    Logger.log(error);
    throw new Error(error);
  }
  Logger.log(`✓ ${message || 'Assertion passed'}`);
}

/**
 * 値が真であることをアサート
 * @param {boolean} condition - 条件
 * @param {string} message - エラーメッセージ
 */
function assertTrue(condition, message = '') {
  if (!condition) {
    const error = `Assertion failed: ${message}\nExpected: true\nActual: ${condition}`;
    Logger.log(error);
    throw new Error(error);
  }
  Logger.log(`✓ ${message || 'Assertion passed'}`);
}

/**
 * 配列が等しいことをアサート
 * @param {Array} actual - 実際の配列
 * @param {Array} expected - 期待する配列
 * @param {string} message - エラーメッセージ
 */
function assertArrayEqual(actual, expected, message = '') {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);
  
  if (actualStr !== expectedStr) {
    const error = `Assertion failed: ${message}\nExpected: ${expectedStr}\nActual: ${actualStr}`;
    Logger.log(error);
    throw new Error(error);
  }
  Logger.log(`✓ ${message || 'Array assertion passed'}`);
}
```

### テストランナー
```javascript
/**
 * テストスイートを実行
 * @param {Object} testSuite - テスト関数を含むオブジェクト
 * @return {Object} テスト結果
 */
function runTestSuite(testSuite) {
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  for (const testName in testSuite) {
    if (typeof testSuite[testName] === 'function' && testName.startsWith('test')) {
      results.total++;
      Logger.log(`\n Running: ${testName}`);
      
      try {
        testSuite[testName]();
        results.passed++;
        Logger.log(`✓ ${testName} passed`);
      } catch (error) {
        results.failed++;
        results.errors.push({
          test: testName,
          error: error.message
        });
        Logger.log(`✗ ${testName} failed: ${error.message}`);
      }
    }
  }
  
  Logger.log(`\n========== Test Results ==========`);
  Logger.log(`Total: ${results.total}`);
  Logger.log(`Passed: ${results.passed}`);
  Logger.log(`Failed: ${results.failed}`);
  Logger.log(`==================================\n`);
  
  return results;
}
```

### テスト例
```javascript
/**
 * サンプルテストスイート
 */
const SampleTestSuite = {
  testAddition: function() {
    const result = 2 + 2;
    assertEqual(result, 4, 'Addition test');
  },
  
  testStringConcatenation: function() {
    const result = 'Hello' + ' ' + 'World';
    assertEqual(result, 'Hello World', 'String concatenation test');
  },
  
  testArrayOperations: function() {
    const arr = [1, 2, 3];
    arr.push(4);
    assertArrayEqual(arr, [1, 2, 3, 4], 'Array push test');
  },
  
  testObjectProperty: function() {
    const obj = { name: 'Test', value: 123 };
    assertEqual(obj.name, 'Test', 'Object property test');
    assertEqual(obj.value, 123, 'Object value test');
  }
};

/**
 * テストを実行
 */
function runTests() {
  return runTestSuite(SampleTestSuite);
}
```

### モック・スタブ
```javascript
/**
 * SpreadsheetApp のモック
 */
class MockSpreadsheet {
  constructor(data) {
    this.data = data;
  }
  
  getRange(a1Notation) {
    return {
      getValues: () => this.data,
      setValues: (values) => { this.data = values; }
    };
  }
}

/**
 * モックを使用したテスト例
 */
function testWithMock() {
  const mockData = [['A1', 'B1'], ['A2', 'B2']];
  const mockSheet = new MockSpreadsheet(mockData);
  
  const range = mockSheet.getRange('A1:B2');
  const values = range.getValues();
  
  assertArrayEqual(values, mockData, 'Mock spreadsheet test');
}
```

## テストパターン

### 1. ユニットテスト
個別の関数をテスト
```javascript
function testCalculateTotal() {
  const items = [10, 20, 30];
  const result = calculateTotal(items);
  assertEqual(result, 60, 'Calculate total test');
}
```

### 2. 統合テスト
複数のコンポーネントを組み合わせてテスト
```javascript
function testSheetDataProcessing() {
  // モックデータでシート操作をテスト
  const mockSheet = new MockSpreadsheet([['Header'], [1], [2], [3]]);
  const processor = new SheetDataProcessor(mockSheet);
  const result = processor.processData();
  assertEqual(result.total, 3, 'Data processing integration test');
}
```

### 3. エンドツーエンドテスト
実際のGoogleサービスを使用（テスト用スプレッドシート等）
```javascript
function testRealSheetOperation() {
  const testSheetId = 'YOUR_TEST_SHEET_ID';
  const sheet = SpreadsheetApp.openById(testSheetId);
  // 実際の操作をテスト
}
```

## ベストプラクティス
- テスト関数名は `test` で始める
- 1つのテストは1つの機能をテスト
- テストデータはモックを使用
- 実際のサービスを使う場合は専用のテスト環境を用意
- テスト後はクリーンアップ

## エラーハンドリング
```javascript
function testErrorHandling() {
  try {
    // エラーが期待される操作
    riskyFunction();
    throw new Error('Expected error was not thrown');
  } catch (error) {
    assertTrue(error.message.includes('expected error'), 
               'Error message check');
  }
}
```

## 実行方法
```bash
# Apps Script エディタで直接実行
# または clasp を使用
clasp run runTests
```

## 関連スキル
- gas-deployment
- test-automation
