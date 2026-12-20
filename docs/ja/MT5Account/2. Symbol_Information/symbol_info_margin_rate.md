# シンボルの証拠金率を取得する

> **Request:** シンボルと注文タイプの証拠金率を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_margin_rate(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoMarginRate` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** 特定のシンボルと注文タイプの初期証拠金率と維持証拠金率を取得します。
* **なぜ必要か。** 注文を発注する前に証拠金要件を計算し、レバレッジの条件を理解します。
* **いつ使うか。** 取引前に証拠金の必要量を見積もるために使用します。特に注文タイプ (BUY/SELL) ごとに。

---

## 🎯 目的

証拠金要件を照会するために使用します:

* ポジションを開く前に必要証拠金を計算
* BUYとSELLの注文間の証拠金の違いを理解
* 証拠金へのレバレッジの影響を見積もる
* 取引前に利用可能な証拠金を検証
* シンボル間で証拠金要件を比較
* 証拠金の利用可能性に基づいてポジションサイジングを計画

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 入力

| パラメータ   | タイプ                   | 説明                                  |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | シンボル名                            |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | 注文タイプ (BUY、SELLなど)            |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント |

---

## ⬆️ 出力

| フィールド                | タイプ   | Python型    | 説明                            |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | 初期証拠金率                    |
| `maintenance_margin_rate` | `double` | `float`     | 維持証拠金率                    |

**返り値:** このメソッドは証拠金率フィールドを持つ `SymbolInfoMarginRateData` オブジェクトを返します。

---

## 🧱 関連するenum (protoから)

> **注意:** Pythonコードでは、market_infoモジュールの完全なenumパスを使用してください。

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buyマーケット注文 |
| `ORDER_TYPE_SELL` | 1 | Sellマーケット注文 |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit待機注文 |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit待機注文 |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop待機注文 |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop待機注文 |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit待機注文 |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit待機注文 |
| `ORDER_TYPE_CLOSE_BY` | 8 | 反対注文によるクローズ |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY注文の証拠金率を取得
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"初期証拠金率: {rates.initial_margin_rate}")
print(f"維持証拠金率: {rates.maintenance_margin_rate}")
```

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **証拠金率の意味:**
  - **初期証拠金率:** ポジションを開くときに使われるレート (契約価値に掛ける)
  - **維持証拠金率:** オープンポジションを維持するために使われるレート
* **レートの違い:** 同じシンボルでも、BUYとSELLの注文で証拠金率が異なることがあります。
* **hedge口座:** hedge口座では、証拠金率は通常BUYとSELLで同じです。
* **netting口座:** netting口座では、証拠金計算はポジションの方向によって異なることがあります。
* **計算:** 必要証拠金 = (契約サイズ × Volume × 価格) × 証拠金率
* **UUIDの扱い:** ターミナルインスタンスのUUIDは、指定されなければサーバーによって自動生成されます。
  明示的に制御する場合 (例: ストリーミングのシナリオ) は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) BUY注文の証拠金率を取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY注文の証拠金率を取得
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY注文の証拠金率:")
print(f"  初期: {rates.initial_margin_rate}")
print(f"  維持: {rates.maintenance_margin_rate}")
```

### 2) BUYとSELLの証拠金率を比較

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUYの証拠金率を取得
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELLの証拠金率を取得
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSDの証拠金率:")
print(f"  BUY  - 初期: {buy_rates.initial_margin_rate}, 維持: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - 初期: {sell_rates.initial_margin_rate}, 維持: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  両方向で同じ証拠金率 (hedge口座)")
else:
    print("  証拠金率が異なる (口座タイプを確認)")
```

### 3) 取引前に必要証拠金を計算

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """ポジションを開くための必要証拠金を計算する"""

    # 証拠金率を取得
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # 契約サイズを取得
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # 現在の価格を取得 (BUYはASK、SELLはBID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # 証拠金を計算
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# 使用方法
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"1.0 lot EURUSD BUYの必要証拠金: ${margin:.2f}")
```

### 4) 十分な証拠金が利用可能か確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """口座にポジションを開くのに十分な証拠金があるか確認する"""

    # 必要証拠金を計算 (前の例から)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # 余剰証拠金を取得
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # 十分か確認
    if free_margin >= required_margin:
        print(f"[OK] 証拠金は十分です:")
        print(f"  必要: ${required_margin:.2f}")
        print(f"  利用可能: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] 証拠金が不足しています:")
        print(f"  必要: ${required_margin:.2f}")
        print(f"  利用可能: ${free_margin:.2f}")
        print(f"  不足: ${required_margin - free_margin:.2f}")
        return False

# 使用方法
if await can_open_position(account, "EURUSD", 2.0):
    print("この見積もりによれば、口座には2.0 lotのポジションを開くのに十分な余剰証拠金があります")
```

### 5) タイムアウト付きで証拠金率を取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 期限を設定
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"証拠金率を取得しました: {rates.initial_margin_rate}")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

### 6) シンボル間で証拠金要件を比較

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """複数のシンボルの証拠金要件を比較する"""

    print(f"{'シンボル':<10} {'初期レート':<15} {'維持レート':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# 使用方法
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 関連項目

* [symbol_info_double](./symbol_info_double.md) - シンボルのdoubleプロパティを取得 (契約サイズ、価格)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - 特定の注文パラメータの証拠金を計算
* [account_info_double](../1. Account_Information/account_info_double.md) - 口座の証拠金情報を取得
