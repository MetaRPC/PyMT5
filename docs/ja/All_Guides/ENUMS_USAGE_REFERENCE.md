# ENUM 使用リファレンス - MT5Account (Python)

> すべての MT5Account 低レベルメソッドの ENUM 有無ルックアップテーブル

---

## ✅ 統計サマリー

| メソッドグループ | ENUM あり | 合計 | 割合 |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. Account Information（4 メソッド）

### 4/4 メソッドが ENUM を使用（100%）

| メソッド | ENUM 数 | 説明 | 入力 ENUM | 出力 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>合計: 1 ENUM（3 値） | 全口座データを 1 回の呼び出しで取得（推奨） | - | `MrpcEnumAccountTradeMode`（3 値） - 口座タイプ: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（14 値） | double プロパティを取得（残高、Equity、証拠金 など） | `AccountInfoDoublePropertyType`（14 値）: ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（11 値） | integer プロパティを取得（Login、レバレッジ など） | `AccountInfoIntegerPropertyType`（11 値）: ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（4 値） | string プロパティを取得（通貨、会社 など） | `AccountInfoStringPropertyType`（4 値）: ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information（13 メソッド）

### 7/13 メソッドが ENUM を使用（54%）

| メソッド | ENUM 数 | 説明 | 入力 ENUM | 出力 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | 全シンボル/選択済みシンボルを数える | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | シンボルが存在するか確認する | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | インデックスからシンボル名を取得する | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | Market Watch へのシンボルの追加/削除 | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | サーバーとの同期ステータスを確認する | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（60 値） | double プロパティを取得（Bid, Ask, Point など） | `SymbolInfoDoubleProperty`（60 値） - プロパティセレクター | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（37 値） | integer プロパティを取得（Digits, Spread など） | `SymbolInfoIntegerProperty`（37 値） - プロパティセレクター | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（15 値） | string プロパティを取得（Description など） | `SymbolInfoStringProperty`（15 値） - プロパティセレクター | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（9 値） | 注文タイプの証拠金要件を取得する | `ENUM_ORDER_TYPE`（9 値） - 注文タイプ | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | タイムスタンプ付きの最新 tick データを取得する | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（7 値） | 気配値セッションの時間を取得する | `BMT5_ENUM_DAY_OF_WEEK`（7 値） - 曜日 | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（7 値） | 取引セッションの時間を取得する | `BMT5_ENUM_DAY_OF_WEEK`（7 値） - 曜日 | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>合計: 14 ENUM | 複数シンボルの詳細パラメータを取得する | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`（4 値） - ソートモード | **SymbolParameters 内の 13 ENUM:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information（6 メソッド）

### 3/6 メソッドが ENUM を使用（50%）

| メソッド | ENUM 数 | 説明 | 入力 ENUM | 出力 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | オープンポジションを数える | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>合計: 7 ENUM | すべてのオープン注文とポジションを取得する | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`（4 値） - ソートモード | **6 ENUM:**<br>**PositionInfo 内:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo 内:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | チケット番号のみを取得する（軽量） | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>合計: 8 ENUM | ページネーション付きで注文履歴を取得する | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`（6 値） - ソートモード | **7 ENUM:**<br>**OrderHistoryData 内:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData 内:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>合計: 2 ENUM | P&L 付きでポジション履歴を取得する | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`（4 値） - ソートモード | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`（9 値） - 注文タイプ |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | シンボルの tick 値とサイズを取得する | - | - |

---

## 📚 4. Market Depth / DOM（3 メソッド）

### 1/3 メソッドが ENUM を使用（33%）

| メソッド | ENUM 数 | 説明 | 入力 ENUM | 出力 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | Depth of Market の更新を購読する | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | DOM の購読を解除する | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>合計: 1 ENUM（4 値） | 現在のマーケットデプスのスナップショットを取得する | - | `BookType`（4 値） - ブック内の注文タイプ: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations（6 メソッド）

### 6/6 メソッドが ENUM を使用（100%）

| メソッド | ENUM 数 | 説明 | 入力 ENUM | 出力 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>合計: 2 ENUM（13 値） | 成行注文または待機注文を送信する | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE`（9 値） - 注文タイプ<br>`TMT5_ENUM_ORDER_TYPE_TIME`（4 値） - 注文の有効期間 | - |
| **order_modify** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（4 値） | 既存注文のパラメータを変更する | `TMT5_ENUM_ORDER_TYPE_TIME`（4 値） - 注文の有効期間 | - |
| **order_close** | **[In: 0, Out: 1]**<br>合計: 1 ENUM（3 値） | 成行注文または待機注文をクローズする | - | `MRPC_ORDER_CLOSE_MODE`（3 値）: MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>合計: 4 ENUM（23 値） | 送信前に注文を検証する | **MrpcMqlTradeRequest 内の 4 ENUM:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS`（6 値） - 取引アクションのタイプ<br>`ENUM_ORDER_TYPE_TF`（9 値） - 注文タイプ<br>`MRPC_ENUM_ORDER_TYPE_FILLING`（4 値） - 注文の約定ポリシー<br>`MRPC_ENUM_ORDER_TYPE_TIME`（4 値） - 注文の有効期間 | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（9 値） | 必要証拠金を計算する | `ENUM_ORDER_TYPE_TF`（9 値） - 注文タイプ | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>合計: 1 ENUM（9 値） | 潜在的な利益/損失を計算する | `ENUM_ORDER_TYPE_TF`（9 値） - 注文タイプ | - |

---

## 📡 6. Streaming Methods（5 メソッド）

### 3/5 メソッドが ENUM を使用（60%）

| メソッド | ENUM 数 | 説明 | 入力 ENUM | 出力 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | tick データをストリーム（Bid/Ask 更新） | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>合計: 11 ENUM（75 値） | 取引イベントをストリーム | - | **直接 1 個 + ネスト構造内に 10 個:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE`（2 値） - OnTradeData.type<br>2-11. **event_data のネスト構造内:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>合計: 1 ENUM（2 値） | ポジションの P&L 更新をストリーム | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE`（2 値） - OnPositionProfitData.type フィールドのイベントタイプ |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>合計: 0 ENUM | チケットの変更をストリーム | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>合計: 9 ENUM（107 値） | 取引トランザクションイベントをストリーム | - | **9 個のユニークな型からの 11 個の ENUM フィールド:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE`（2 値） - OnTradeTransactionData.type<br>2-6. **MqlTradeTransaction 内:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 値), SUB_ENUM_ORDER_TYPE (9 値), SUB_ENUM_ORDER_STATE (10 値), SUB_ENUM_DEAL_TYPE (18 値), SUB_ENUM_ORDER_TYPE_TIME (4 値)<br>7-10. **MqlTradeRequest 内:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 値), SUB_ENUM_ORDER_TYPE (9 値), SUB_ENUM_ORDER_TYPE_FILLING (4 値), SUB_ENUM_ORDER_TYPE_TIME (4 値)<br>11. **MqlTradeResult 内:** MqlErrorTradeCode (42 値) |

---

## 重要な注意事項

### Python での ENUM アクセス

Python は protobuf モジュールを通して ENUM にアクセスします。

**正しい:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM の使用
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**誤り:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### 特殊なケース

**1. AccountInfoInteger と SymbolInfoInteger:**

- 一部のプロパティは **ENUM を表す**値を返しますが、`int64` として返されます

- これらは**型付き ENUM ではなく**、単なる数値です！

**2. ReturnedCode:**

- 取引操作の ReturnedCode フィールドは **ENUM ではありません**

- 単なる uint32 の操作リターンコードです

---

## 関連項目

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — グループ化されたすべての低レベルメソッド（Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming）。
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — 取引リターンコード（ENUM ではない）。
- [Glossary → Enums](GLOSSARY.md) — protobuf モジュールから ENUM にアクセスする方法。
