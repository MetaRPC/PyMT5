# シンボルの整数プロパティを取得する

> **Request:** シンボルの整数型のプロパティ値を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_integer(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoInteger` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** シンボルの単一の整数型のプロパティ値を取得します (DIGITS、SPREAD、TRADE_MODEなど)。
* **なぜ必要か。** すべてのシンボルデータを取得せずに、特定の整数のシンボルプロパティを取得します。
* **いつ使うか。** 複数のプロパティには `symbol_params_many()` を使用してください。単一のプロパティのクエリにはこのメソッドを使用します。

---

## 🎯 目的

特定の整数のシンボルプロパティを照会するために使用します:

* シンボルのdigits (小数点以下の桁数) を取得
* 現在のspreadをpointsで確認
* トレードモードと執行モードを照会
* タイムスタンプ (開始時刻、満了) を取得
* volumeパラメータを確認
* trade stopsとフリーズレベルを取得
* swapロールオーバー設定を照会
* 注文モードとfillingモードを監視

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 入力

| パラメータ  | タイプ                            | 説明                                      |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | シンボル名                                |
| `property`  | `SymbolInfoIntegerProperty` (enum) | 取得するプロパティ (DIGITS、SPREADなど)   |
| `deadline`    | `datetime` (optional)             | gRPC呼び出しの期限 (UTC datetime)         |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント       |

---

## ⬆️ 出力

| フィールド | タイプ  | Python型    | 説明                               |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | プロパティの整数値                 |

**返り値:** このメソッドは、要求されたプロパティを含む `value` フィールドを持つ `SymbolInfoIntegerData` オブジェクトを返します。

---

## 🧱 関連するenum (protoから)

> **注意:** Pythonコードでは、market_infoモジュールの完全なenumパスを使用してください。

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto` で定義されています。

### シンボルのステータスと表示

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | シンボル存在フラグ |
| `SYMBOL_SELECT` | 7 | MarketWatchで選択されているシンボル |
| `SYMBOL_VISIBLE` | 8 | MarketWatchに表示されているシンボル |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | 購読の遅延 |
| `SYMBOL_CUSTOM` | 3 | カスタムシンボルフラグ |
| `SYMBOL_BACKGROUND_COLOR` | 4 | 背景色 |
| `SYMBOL_CHART_MODE` | 5 | チャートモード |

### 分類

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | セクター |
| `SYMBOL_INDUSTRY` | 2 | 業種 |

### 時刻と精度

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | 最後の気配値の時刻 |
| `SYMBOL_TIME_MSC` | 16 | 最後の気配値の時刻 (ミリ秒) |
| `SYMBOL_DIGITS` | 17 | 小数点以下の桁数 |
| `SYMBOL_START_TIME` | 23 | シンボルの開始時刻 |
| `SYMBOL_EXPIRATION_TIME` | 24 | シンボルの満了時刻 |

### spreadとvolume

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | spread値 (points単位) |
| `SYMBOL_SPREAD_FLOAT` | 18 | フローティングspreadフラグ |
| `SYMBOL_VOLUME` | 12 | 最後の約定volume |
| `SYMBOL_VOLUMEHIGH` | 13 | その日の最大volume |
| `SYMBOL_VOLUMELOW` | 14 | その日の最小volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOMに表示されるリクエストの最大数 |

### セッションデータ

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | 現在のセッションの約定数 |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | buy ordersの数 |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | sell ordersの数 |

### 取引プロパティ

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | 契約価格の計算モード |
| `SYMBOL_TRADE_MODE` | 22 | シンボルで許可されている取引モード |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | stopsの最小距離 |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | 取引操作をフリーズする距離 |
| `SYMBOL_TRADE_EXEMODE` | 27 | 約定の執行モード |

### 注文と有効期限モード

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | 許可される有効期限モードのフラグ |
| `SYMBOL_FILLING_MODE` | 32 | 許可されるfillingモードのフラグ |
| `SYMBOL_ORDER_MODE` | 33 | 許可される注文タイプのフラグ |
| `SYMBOL_ORDER_GTC_MODE` | 34 | 待機注文のGTCモードの有効期限 |

### swapと証拠金

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | swap計算モデル |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | 3日分のswapを課す曜日 |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | 大きい方のlegを使ってhedged証拠金を計算 |

### オプション

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | オプションタイプ |
| `SYMBOL_OPTION_RIGHT` | 36 | オプションの権利 (Call/Put) |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# シンボルのdigitsを取得
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"桁数: {digits_data.value}")

# spreadを確認
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **値へのアクセス:** 返される `SymbolInfoIntegerData` オブジェクトには、整数を含む `.value` フィールドがあります。
* **トレードモード:** モードプロパティは整数フラグを返します。フラグの意味についてはMT5のドキュメントを参照してください。
* **タイムスタンプ:** TIMEとTIME_MSCプロパティはUnixタイムスタンプ (秒またはミリ秒) を返します。
* **spreadの単位:** SYMBOL_SPREADはspreadをpointsで返し、pipsではありません。
* **ブールフラグ:** SYMBOL_EXIST、SYMBOL_SELECT、SYMBOL_VISIBLE のようなプロパティは 0 または 1 を返します。

---

## 🔗 使用例

### 1) シンボルのdigitsとspreadを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# digits (小数点以下の桁数) を取得
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"桁数: {result.value}")  # 出力: 桁数: 5

# spreadをpointsで取得
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # 出力: Spread: 10 points
```

### 2) シンボルがMarketWatchで選択されているか確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("シンボルはMarketWatchにあります")
else:
    print("シンボルはMarketWatchにありません")
```

### 3) トレードモードを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# トレードモード名にマッピング
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"トレードモード: {mode_name} (値: {result.value})")
```

### 4) 最後の気配値のタイムスタンプを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# 秒単位のタイムスタンプを取得
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetimeに変換
quote_time = datetime.utcfromtimestamp(result.value)
print(f"最後の気配値の時刻: {quote_time}")

# またはミリ秒のタイムスタンプを取得
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"最後の気配値の時刻 (ms精度): {quote_time_msc}")
```

### 5) 注文を発注する前にstopsレベルを確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"最小stopsレベル: {stops_level} points")
print(f"SL/TPは現在価格から少なくとも {stops_level} points 離す必要があります")
```

### 6) フリーズレベルを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"フリーズレベル: {freeze_level} points")
    print(f"価格が {freeze_level} points 以内のとき注文は変更できません")
else:
    print("フリーズレベルは設定されていません")
```

### 7) 許可されている注文タイプを確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODEはビットフィールド
order_flags = result.value

# 特定の注文タイプを確認 (フラグ値の例)
if order_flags & 1:
    print("Market注文が許可されています")
if order_flags & 2:
    print("Limit注文が許可されています")
if order_flags & 4:
    print("Stop注文が許可されています")
if order_flags & 8:
    print("Stop Limit注文が許可されています")
```

---

## 📚 関連項目

* [symbol_info_double](./symbol_info_double.md) - doubleプロパティを取得
* [symbol_info_string](./symbol_info_string.md) - 文字列プロパティを取得
* [symbol_params_many](./symbol_params_many.md) - すべてのシンボルパラメータを一度に取得
