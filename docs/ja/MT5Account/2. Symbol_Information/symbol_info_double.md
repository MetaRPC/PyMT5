# シンボルのdoubleプロパティを取得する

> **Request:** シンボルのdouble型のプロパティ値を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_double(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoDouble` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** シンボルの単一のdouble型のプロパティ値を取得します (BID、ASK、VOLUMEなど)。
* **なぜ必要か。** すべてのシンボルデータを取得せずに、特定の数値のシンボルプロパティを取得します。
* **いつ使うか。** 複数のプロパティには `symbol_params_many()` を使用してください。単一のプロパティのクエリにはこのメソッドを使用します。

---

## 🎯 目的

特定のdoubleシンボルプロパティを照会するために使用します:

* 現在のBID/ASK価格を取得
* 取引volumeを確認
* 証拠金要件を取得
* swapレートを取得
* tick値と契約サイズを照会
* セッション価格と制限を監視

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 入力

| パラメータ  | タイプ                          | 説明                                 |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | シンボル名                           |
| `property`  | `SymbolInfoDoubleProperty` (enum) | 取得するプロパティ (BID、ASKなど)    |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

---

## ⬆️ 出力 - `SymbolInfoDoubleData`

| フィールド | タイプ   | Python型    | 説明                                 |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | 要求されたプロパティの値             |

**返り値:** このメソッドは `SymbolInfoDoubleData` オブジェクトを返します。数値には `.value` 属性でアクセスします。

## 🧱 関連するenum (protoから)

> **注意:** Pythonコードでは、market_infoモジュールの完全なenumパスを使用してください。

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto` で定義されています。

### 価格プロパティ

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | 現在のBid価格 |
| `SYMBOL_BIDHIGH` | 1 | その日の最大Bid |
| `SYMBOL_BIDLOW` | 2 | その日の最小Bid |
| `SYMBOL_ASK` | 3 | 現在のAsk価格 |
| `SYMBOL_ASKHIGH` | 4 | その日の最大Ask |
| `SYMBOL_ASKLOW` | 5 | その日の最小Ask |
| `SYMBOL_LAST` | 6 | 最後の約定価格 |
| `SYMBOL_LASTHIGH` | 7 | その日の最大Last |
| `SYMBOL_LASTLOW` | 8 | その日の最小Last |

### volumeプロパティ

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | その日の実volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | その日の最大実volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | その日の最小実volume |
| `SYMBOL_VOLUME_MIN` | 22 | 約定の最小volume |
| `SYMBOL_VOLUME_MAX` | 23 | 約定の最大volume |
| `SYMBOL_VOLUME_STEP` | 24 | volumeの最小変化ステップ |
| `SYMBOL_VOLUME_LIMIT` | 25 | 許可される最大合計volume |

### 取引プロパティ

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | シンボルのpoint値 |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | ポジションの計算されたtick価格 |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | 利益の計算されたtick価格 |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | 損失の計算されたtick価格 |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | 最小価格変化 |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | 取引の契約サイズ |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | 経過利息 |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | 額面価格 |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | 流動性レート |

### swapレート

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Longのswap値 |
| `SYMBOL_SWAP_SHORT` | 27 | Shortのswap値 |
| `SYMBOL_SWAP_SUNDAY` | 28 | 日曜日のswap値 |
| `SYMBOL_SWAP_MONDAY` | 29 | 月曜日のswap値 |
| `SYMBOL_SWAP_TUESDAY` | 30 | 火曜日のswap値 |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | 水曜日のswap値 |
| `SYMBOL_SWAP_THURSDAY` | 32 | 木曜日のswap値 |
| `SYMBOL_SWAP_FRIDAY` | 33 | 金曜日のswap値 |
| `SYMBOL_SWAP_SATURDAY` | 34 | 土曜日のswap値 |

### 証拠金要件

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | 初期証拠金 |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | 維持証拠金 |
| `SYMBOL_MARGIN_HEDGED` | 48 | hedged証拠金 |

### セッションプロパティ

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | 現在のセッションの合計volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | 現在のセッションの合計取引高 |
| `SYMBOL_SESSION_INTEREST` | 39 | 合計建玉 |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | buy ordersの現在のvolume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | sell ordersの現在のvolume |
| `SYMBOL_SESSION_OPEN` | 42 | 現在のセッションの始値 |
| `SYMBOL_SESSION_CLOSE` | 43 | 現在のセッションの終値 |
| `SYMBOL_SESSION_AW` | 44 | 加重平均価格 |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | 現在のセッションの清算価格 |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | 現在のセッションの最小価格 |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | 現在のセッションの最大価格 |

### 価格分析とオプション

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | オプションの権利行使価格 |
| `SYMBOL_PRICE_CHANGE` | 49 | 価格の変化 (%) |
| `SYMBOL_PRICE_VOLATILITY` | 50 | 価格のボラティリティ (%) |
| `SYMBOL_PRICE_THEORETICAL` | 51 | 理論オプション価格 |
| `SYMBOL_PRICE_DELTA` | 52 | オプション/ワラントのdelta |
| `SYMBOL_PRICE_THETA` | 53 | オプション/ワラントのtheta |
| `SYMBOL_PRICE_GAMMA` | 54 | オプション/ワラントのgamma |
| `SYMBOL_PRICE_VEGA` | 55 | オプション/ワラントのvega |
| `SYMBOL_PRICE_RHO` | 56 | オプション/ワラントのrho |
| `SYMBOL_PRICE_OMEGA` | 57 | オプション/ワラントのomega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | オプション/ワラントの感応度 |
| `SYMBOL_COUNT` | 59 | プロパティの総数 |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 価格定数にアクセス
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# メソッド呼び出しで使用
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **プロパティの利用可能性:** すべてのプロパティがすべてのシンボルで利用できるわけではありません。シンボル固有のプロパティについてはブローカーのドキュメントを確認してください。
* **tick値:** 正確な利益/損失の計算には `SYMBOL_TRADE_TICK_VALUE` プロパティを使用してください。
* **volumeの制限:** 注文を発注する前に、常に `SYMBOL_VOLUME_MIN`、`SYMBOL_VOLUME_MAX`、`SYMBOL_VOLUME_STEP` を確認してください。

---

## 🔗 使用例

### 1) BIDとASK価格を取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID価格を取得 (短縮形 - 推奨)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK価格を取得
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# spreadを計算
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) 取引のvolume制限を取得

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """シンボルのvolume制約を取得する"""

    # 最小volumeを取得
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # 最大volumeを取得
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # volumeステップを取得
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol} のvolume制限:")
    print(f"  最小: {min_vol_data.value:.2f} lots")
    print(f"  最大: {max_vol_data.value:.2f} lots")
    print(f"  ステップ: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# 使用方法:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) swapレートを取得

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """longとshortのswapレートを取得する"""

    # long swapを取得
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # short swapを取得
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} のswap:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# 使用方法:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) tickサイズと契約サイズを取得

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """正確な計算のためtickサイズと契約サイズを取得する"""

    # tickサイズ (最小価格変化) を取得
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # 契約サイズを取得
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # point値を取得
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol} の取引仕様:")
    print(f"  tickサイズ: {tick_size_data.value}")
    print(f"  契約サイズ: {contract_size_data.value}")
    print(f"  point値: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# 使用方法:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) 価格がセッション制限内か確認

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """価格が現在のセッション制限内か確認する"""

    # セッションの価格制限を取得
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] 価格 {price} は制限範囲内です [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] 価格 {price} は制限範囲外です [{min_price}, {max_price}]")
        return False

# 使用方法:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## 一般的なパターン

### 注文前にvolumeを検証

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """volumeがシンボルの要件を満たしているか検証する"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # 範囲を確認
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] volume {volume} は範囲外です [{min_vol}, {max_vol}]")
        return False

    # ステップを確認
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] volume {volume} はステップ {step} に一致しません")
        return False

    return True
```

### 現在のマーケット価格を取得

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """buyまたはsellの現在のマーケット価格を取得する"""

    if side.upper() == "BUY":
        # buy注文にはASK価格を使用
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # sell注文にはBID価格を使用
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 関連項目

* [symbol_info_integer](./symbol_info_integer.md) - 整数プロパティを取得
* [symbol_info_string](./symbol_info_string.md) - 文字列プロパティを取得
* [symbol_params_many](./symbol_params_many.md) - すべてのシンボルパラメータを一度に取得
