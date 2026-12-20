# Protobuf Inspector — インタラクティブな型エクスプローラー

> **MT5 gRPC API の MT5 protobuf の型、フィールド、enum、データ構造を調べるためのインタラクティブな開発者向けユーティリティ**

---

## 🏛️ このツールの機能

Protobuf Inspector は、MT5 gRPC API の構造を調べるのに役立つ **インタラクティブなコマンドラインツール** です:

- 型、フィールド、enum のインタラクティブ検索
- protobuf メッセージ構造のリアルタイム検査
- フィールドレベルの探索 — 特定のフィールドを含む型を見つける
- フィールド型の探索 — データ型（double、string、enum など）でフィールドを見つける
- enum 値の探索 — 取り得るすべての enum 値を確認
- enum 使用箇所の追跡 — 特定の enum が使われている場所を見つける
- フィルタ付きの型ブラウジング — カテゴリ別に型を一覧表示
- JSON エクスポート — ドキュメント用に型構造をエクスポート
- 統計分析 — フィールド型、enum 数、包括的なメトリクス

!!! note "このガイドの数値はライブのスナップショットです"
    以下のカウントとサンプル出力は、現在の `MetaRpcMT5` protobuf パッケージから取得したものです。これらは **API の進化とともに増えていく** ため、実行結果の合計値は異なる場合があります — 最新の値を得るには `stats` やコマンドを自分で実行してください。コマンドとワークフローは変わりません。

---

## 🏁 はじめに

### Inspector の実行

```bash
cd examples
python main.py inspect
```

インタラクティブなプロンプトが表示されます:

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 利用可能なコマンド

| コマンド | 説明 | 例 |
|---------|-------------|---------|
| `list` or `ls` | 利用可能なすべての protobuf 型を表示 | `list` |
| `list --request` | Request 型のみ表示 | `list --request` |
| `list --reply` | Reply 型のみ表示 | `list --reply` |
| `list --data` | Data 型のみ表示 | `list --data` |
| `list --info` | Info 型のみ表示 | `list --info` |
| `<TypeName>` | 特定の型の構造を検査 | `PositionInfo` |
| `search <text>` or `find <text>` | テキストを含む型を検索 | `search Order` |
| `field <name>` | 特定のフィールドを持つすべての型を見つける | `field ticket` |
| `findtype <type>` | 特定の型のすべてのフィールドを見つける | `findtype double` |
| `enum <name>` | すべての enum 値を表示 | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | enum が使われている場所を見つける | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | 型構造を JSON にエクスポート | `export PositionInfo` |
| `stats` | 詳細な統計を表示 | `stats` |
| `help` or `?` | ヘルプメッセージを表示 | `help` |
| `exit` or `quit` | inspector を終了 | `exit` |

---

## 実践的な例

### 例1: PositionInfo が持つフィールドを調べる

**コマンド:**
```
> PositionInfo
```

**出力:**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### 例2: "ticket" フィールドを持つ型を見つける

**コマンド:**
```
> field ticket
```

**出力:**
```
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### 例3: すべての ORDER_TYPE enum 値を確認

**コマンド:**
```
> enum ENUM_ORDER_TYPE_TF
```

**出力:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### 例3a: ストリーミングイベントの ORDER_TYPE enum を確認

**コマンド:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**出力:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**注:** ストリーミングイベント（on_trade、on_trade_transaction など）には `SUB_ENUM_*` enum を、トレード関数（order_send、order_modify など）には `ENUM_*_TF` enum を使用してください。

---

### 例4: "Position" に関連するすべての型を見つける

**コマンド:**
```
> search Position
```

**出力:**
```
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### 例5: 利用可能なすべての型を表示

**コマンド:**
```
> list
```

**出力:**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### 例6: すべての double フィールドを見つける

**コマンド:**
```
> findtype double
```

**出力:**
```
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (and more)
```

---

### 例7: enum が使われている場所を見つける

**コマンド:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**出力:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### 例8: 型を JSON にエクスポート

**コマンド:**
```
> export PositionInfo
```

**出力:**
```
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### 例9: 統計を表示

**コマンド:**
```
> stats
```

**出力:**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### 例10: Request 型のみ一覧表示

**コマンド:**
```
> list --request
```

**出力:**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (and more)
```

---

## 📦 よくあるユースケース

### ユースケース1: 「'field not found' エラーが出る」

**問題:** コードで `position.balance` を読んでいるが動作しない

**解決策:**
```
> field balance
```

**結果:** 実際に balance フィールドを持つ型を表示します
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**修正:** 残高（balance）はポジションではなく口座に存在します — `AccountSummaryData.account_balance` を読んでください（`MT5Service.get_account_summary()` または `MT5Sugar.balance` 経由）。

---

### ユースケース2: 「X が持つフィールドは？」

**問題:** `PositionInfo` にどんなデータがあるか分からない

**解決策:**
```
> PositionInfo
```

**結果:** 20 個すべてのフィールドを表示します（ticket、type、symbol、profit など）

---

### ユースケース3: 「有効な enum 値は？」

**問題:** `order_type` にどの値を使えばよいか分からない

**解決策:**
```
> enum ENUM_ORDER_TYPE_TF
```

**結果:** すべての値を表示します:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ユースケース4: 「ポジション関連の型を見つけたい」

**問題:** API を調べていて、ポジション関連の構造をすべて見たい

**解決策:**
```
> search Position
```

**結果:** 名前に "Position" を含む 16 個すべての型を表示します

---

### ユースケース5: 「利用可能なものを眺めたい」

**問題:** API に不慣れで、探索したい

**解決策:**
```
> list
```

**結果:** 利用可能なすべての型をカテゴリ別にグループ化して表示します

---

### ユースケース6: 「すべての価格フィールドが欲しい」

**問題:** API 内の価格関連フィールドをすべて見つけたい

**解決策:**
```
> findtype double
```

**結果:** すべての double フィールド（価格、ボリューム、利益など）を型別にグループ化して表示します

---

### ユースケース7: 「この enum はどこで使われている？」

**問題:** enum があり、どの型がそれを使っているか知りたい

**解決策:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**結果:** この enum を使うすべての型とフィールドを表示します

---

### ユースケース8: 「ドキュメントを生成する」

**問題:** チームや外部ツール向けに型構造をドキュメント化する必要がある

**解決策:**
```
> export PositionInfo
```

**結果:** フィールド番号、型、enum 値を含む完全な JSON 構造が得られます

---

## ℹ️ 統計

inspector を実行すると、現在の protobuf パッケージを完全にカバーします:

- **メッセージ型の合計:** 216（すべての MT5 gRPC protobuf メッセージ型）
- **enum の合計:** 60（644 個の enum 値）
- **フィールドの合計:** 945（すべての型にわたって）
- **フィールド型:** 167 個の異なる protobuf 型
- **カバレッジ:** スキャンした MT5 gRPC モジュールの 100%

---

## 重要な enum（よく使われるもの）

| enum 名 | 説明 | よく使う値 |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | 注文タイプ（トレード関数） | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP（9 個の値） |
| `TMT5_ENUM_ORDER_TYPE` | 注文タイプ（order_send） | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT など（9 個の値） |
| `SUB_ENUM_ORDER_TYPE` | 注文タイプ（ストリーミングイベント） | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL など（9 個の値） |
| `BMT5_ENUM_POSITION_TYPE` | ポジションの方向 | BMT5_POSITION_TYPE_BUY, …_SELL（2 個の値） |
| `BMT5_ENUM_ORDER_STATE` | 注文の状態 | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED（10 個の値） |
| `SUB_ENUM_DEAL_TYPE` | 約定タイプ（ストリーミング） | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL など（18 個の値） |
| `BMT5_ENUM_DEAL_REASON` | 約定の実行理由 | Client, Expert, SL, TP, Mobile（11 個の値） |
| `BMT5_ENUM_POSITION_REASON` | ポジションが開かれた理由 | Client, Mobile, Web, Expert, SL, TP, SO（7 個の値） |
| `SymbolInfoDoubleProperty` | シンボルの価格プロパティ | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT（60 個の値） |
| `SymbolInfoIntegerProperty` | シンボルの整数プロパティ | DIGITS, SPREAD, TRADE_MODE など（37 個の値） |
| `AccountInfoDoublePropertyType` | 口座の double プロパティ | BALANCE, EQUITY, MARGIN など（14 個の値） |

**注:** enum 名のプレフィックスは、その使用コンテキストを示します:

- `TMT5_*` / `ENUM_*_TF` - トレード関数の enum（order_send、order_calc_*）
- `BMT5_*` - ベース MT5 enum（ポジション、注文、履歴データ、理由）
- `SUB_*` - サブスクリプション/ストリーミング enum（リアルタイムイベント）

---

## 機能

| 機能 | 説明 |
|---------|-------------|
| **大文字小文字を区別しない検索** | `search Order` = `search order` |
| **フィールドの部分一致** | `field profit` は `profit` と `take_profit` の両方を見つける |
| **型のカテゴリ分け** | `[Request]`、`[Reply]`、`[Data]`、`[Info]` タグを表示 |
| **カテゴリフィルタ** | `list --request`、`list --reply` など |
| **フィールド型検索** | `findtype double` はすべての double フィールドを見つける |
| **enum 使用箇所の追跡** | `whereenum <name>` は enum が使われている場所を表示 |
| **JSON エクスポート** | `export <TypeName>` は構造化された JSON を出力 |
| **詳細な統計** | `stats` は包括的なメトリクスを表示 |
| **配列インジケーター** | 繰り返し/配列フィールドには `[]` サフィックス |
| **Protobuf フィールド番号** | 各フィールドに `#N` を表示 |
| **スマートなエラーメッセージ** | 型が見つからない場合に代替候補を提案 |

---

## インタラクティブセッションの例

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Goodbye!
```

---

## 実装の詳細

Protobuf Inspector は Python のリフレクションを使って以下を行います:

1. 起動時にすべての protobuf 型を登録
2. 以下のインメモリインデックスを構築:
   - フィールド名 → 型 のマッピング
   - フィールド型 → フィールド のマッピング
   - enum 名 → 使用箇所 のマッピング
3. 即座の検索と参照を提供
4. 構造的で分かりやすい出力に整形
5. 完全なメタデータ付きで JSON にエクスポート

**ソースファイル:** `examples/0_common/16_protobuf_inspector.py`

**スキャンするモジュール:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2`（ストリーミングイベント、SUB_ENUM_* enum）
- `mt5_term_api_connection_pb2`（接続管理）

---

## 技術的なメモ

- **MT5 接続は不要** — これは型定義を検査する完全にオフラインのツールです
- **完全なカバレッジ** — スキャンした MT5 gRPC モジュールのすべての型と enum
- **即座の検索** — 高速な参照のためのインメモリインデックス
- **開発専用** — 本番での使用は想定していません
- **Python リフレクション** — イントロスペクションに protobuf DESCRIPTOR API を使用
- **JSON エクスポート** — 外部のドキュメントツールと互換

---

## このツールを使うとき

**次のような場合に inspector を使います:**

- MT5 gRPC API の構造を学ぶとき
- 「field not found」エラーをデバッグするとき
- 利用可能な protobuf 型を調べるとき
- enum 値を調べるとき
- API 呼び出しに正しい request/response 型を見つけるとき
- コードを書く前にメッセージ構造を理解するとき
- 特定の型のすべてのフィールドを特定するとき（例: すべての double フィールド）
- API 全体での enum 使用箇所を追跡するとき
- 型のドキュメントを生成するとき
- API 統計を分析するとき

**次の用途には使いません:**

- 実行時データの検査（代わりにデバッガを使用）
- 本番コード（これは開発ツールです）
- API 接続性のテスト（代わりにデモ接続を使用）

---

## ヒントとコツ

1. **検索から始める** — おおよその分野が分かっていれば、まず `search <keyword>` を使う
2. **フィールド検索を使う** — フィールド名は分かるが型が分からないときは `field <name>` を使う
3. **enum を早めに調べる** — enum 値を理解しておくと後のデバッグ時間を節約できる
4. **list は味方** — 行き詰まったら `list` で利用可能な型を眺める
5. **大文字小文字は関係ない** — コマンドは小文字で入力する方が速い
6. **フィルタを使う** — `list --request` は必要なものだけを表示する
7. **型で探す** — `findtype double` ですべての価格/ボリュームフィールドを見る
8. **enum の使用箇所を追う** — `whereenum` は型どうしの関係を表示する
9. **ドキュメント用にエクスポート** — `export` でチームのドキュメント用 JSON を生成する
10. **統計を確認** — `stats` で API 構造の概要を把握する

---

## クイックスタートのワークフロー

**API を探索するための初心者向けワークフロー:**

```bash
# 1. inspector を起動
cd examples
python main.py inspect

# 2. 利用可能なものを眺める
> list

# 3. 必要なものを検索
> search Position

# 4. 型を検査
> PositionInfo

# 5. enum 値を確認
> enum ENUM_ORDER_TYPE_TF

# 6. 関連する型を見つける
> field ticket

# 7. 型でフィールドを見つける
> findtype double

# 8. enum の使用箇所を確認
> whereenum ENUM_ORDER_TYPE_TF

# 9. 詳細な統計を取得
> stats

# 10. JSON にエクスポート
> export PositionInfo
```

---

## 学習セッションの例

**目標:** 「ポジションを閉じたい。何が必要？」

```bash
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# これで分かること:
# - OrderCloseRequest で閉じる（ticket、任意の部分 volume、slippage）
# - OrderCloseReply が返る — 成功は returned_code == 10009 で確認
#   (RETURN_CODES_REFERENCE.md を参照)
# - 実際には MT5Sugar.close_position(ticket) がこれらすべてをラップしてくれる
```

---

## トラブルシューティング

**Q: 型が見つからない**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**A:** 部分的な名前で search を使い、類似の型を見つけてください

---

**Q: 複数の型が一致する**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**A:** 意図する特定のものを選んでください（例: ライブの待機中/オープン注文なら `OpenedOrderInfo`）。

---

**Q: OpenedOrderInfo と OrderSendRequest の違いは？**

**A:** inspector を使います:

- `OpenedOrderInfo` - 既存の注文に関する情報（24 フィールド: state、時刻、type など）
- `OrderSendRequest` - 新しい注文を作成するリクエスト（注文パラメータの 13 フィールド）

ルール:

- `*Request` - API メソッドへの入力（送信するもの）
- `*Reply` - API メソッドからの出力（受信するもの）
- `*Info` - エンティティに関する構造化データ（ポジション、注文、約定、シンボル）
- `*Data` - レスポンス内で返されるペイロードデータ構造

---

**Q: どのフィールドが double で、どれが int64？**

**A:** フィールド型検索を使います:

```
> findtype double    # すべての価格/ボリューム/利益フィールド
> findtype int64     # すべての ID/magic/ticket フィールド
> findtype string    # すべてのテキストフィールド（symbol、comment など）
```

---

**Q: enum X はどこで使われている？**

**A:** enum 使用箇所検索を使います:

```
> whereenum ENUM_ORDER_TYPE_TF
# この enum を使うすべての型とフィールドを表示
```

---

## コマンドクイックリファレンス

```
基本コマンド:
  list               - すべての型を表示
  list --request     - Request 型のみ表示
  <TypeName>         - 型の構造を検査
  search <text>      - 名前で型を検索
  field <name>       - フィールドを持つ型を見つける
  enum <name>        - enum 値を表示

その他のコマンド:
  findtype <type>    - 型でフィールドを見つける
  whereenum <name>   - enum の使用箇所を見つける
  export <TypeName>  - JSON にエクスポート
  stats              - 統計を表示

ナビゲーション:
  help               - ヘルプを表示
  exit               - inspector を終了
```

---

**次のステップ:**

- `python main.py inspect` を実行して探索しましょう！
- 完全な API ドキュメントは [MT5Account マスター概要](../MT5Account/MT5Account.Master.Overview.md) を確認
- `examples/` のデモ例を試す
- エラーコードは [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) を参照
- コーディング例は [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) を参照
