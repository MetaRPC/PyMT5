# シンボルの tick value と契約サイズを取得する

> **リクエスト:** 複数のシンボルの tick value と契約サイズの情報。

**API 情報:**

* **低レベル API:** `MT5Account.tick_value_with_size(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `TickValueWithSize`（`mt5-term-api-account-helper.proto` で定義）
* **このメソッドの enum:** enum は 0 個（単純なデータ構造）

### RPC

* **サービス:** `mt5_term_api.AccountHelper`
* **メソッド:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **低レベルクライアント（生成済み）:** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 要点のみ

* **これは何か。** 1 回の呼び出しで複数のシンボルの tick value と契約サイズを取得します。
* **なぜ必要か。** ポジション価値、必要証拠金、口座通貨での損益を計算できます。
* **いつ使うか。** リスク計算のために tick value と契約サイズを把握したいとき、トレード前に使用します。

---

## 🎯 目的

重要なトレードパラメータを取得するために使用します:

* tick value を取得する（1 tick の変動の価値）
* tick size を取得する（最小の価格変動）
* 契約サイズを取得する（lot サイズ）
* tick あたりの損益を計算する
* 必要証拠金を把握する
* 複数のシンボルを効率的に一括照会する

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**-> [tick_value_with_size - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## メソッドシグネチャ

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**リクエストメッセージ:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 入力

| パラメータ    | 型                      | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]`（必須）     | 照会するシンボル名のリスト                              |
| `deadline`    | `datetime`（任意）      | gRPC 呼び出しの期限（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（任意） | 操作をキャンセルするための event                 |

**使い方:**

```python
from datetime import datetime, timedelta, timezone

# 複数のシンボルを照会する
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ 出力 - `TickValueWithSizeData`

| フィールド               | 型                        | Python の型            | 説明                                     |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | シンボルごとの tick value/size 情報のリスト |

**各 TickSizeSymbol の内容:**

| フィールド             | 型       | Python の型 | 説明                                                 |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | 結果セット内のインデックス                           |
| `Name`                 | `string` | `str`       | シンボル名                                           |
| `TradeTickValue`       | `double` | `float`     | tick value（利益と損失の両方用）                     |
| `TradeTickValueProfit` | `double` | `float`     | 利益計算用の tick value                              |
| `TradeTickValueLoss`   | `double` | `float`     | 損失計算用の tick value                              |
| `TradeTickSize`        | `double` | `float`     | 最小の価格変動（tick size）                          |
| `TradeContractSize`    | `double` | `float`     | 契約サイズ（lot サイズ、例: EURUSD では 100000）     |

---

## 🧩 メモとヒント

* **一括照会:** 効率化のため、複数のシンボルを 1 回の呼び出しで照会します。
* **tick value:** 1 tick の変動の、口座通貨での価値です。
* **契約サイズ:** 1 標準 lot のサイズです（例: EURUSD では 100000 単位）。
* **損益計算:** tick value と tick size を使って、pip/tick あたりの P/L を計算します。
* **自動再接続:** 一時的な gRPC エラーに対する保護が組み込まれています。
* **接続が必要:** 先に `connect_by_host_port()` または `connect_by_server_name()` を呼び出してください。
* **スレッドセーフティ:** 複数の asyncio タスクから同時に呼び出しても安全です。

---

## 🔗 使用例

### 1) 複数のシンボルの tick value を取得する

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick 値: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  契約サイズ: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) pip あたりの利益を計算する

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """指定したシンボルと数量の pip あたりの利益を計算する"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"シンボル {symbol} が見つかりません")

    info = data.symbol_tick_size_infos[0]

    # pip あたりの利益を計算する（ほとんどのペアで 1 pip = 10 ticks と仮定）
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  数量: {lots} lots")
    print(f"  pip あたりの利益: ${profit_per_pip:.2f}")

    return profit_per_pip

# 使い方:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) 必要証拠金を計算する

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """ポジションの必要証拠金を計算する"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"シンボル {symbol} が見つかりません")

    info = data.symbol_tick_size_infos[0]

    # 証拠金 = (契約サイズ * Lots * Price) / レバレッジ
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol} の証拠金計算:")
    print(f"  数量: {lots} lots")
    print(f"  Price: {price}")
    print(f"  レバレッジ: 1:{leverage}")
    print(f"  契約サイズ: {info.TradeContractSize:.0f}")
    print(f"  必要証拠金: ${margin:.2f}")

    return margin

# 使い方:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) すべての主要ペアの tick 情報を取得する

```python
async def get_major_pairs_info(account: MT5Account):
    """主要通貨ペアの tick value 情報を取得する"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\n主要ペアの tick 情報:")
    print(f"{'シンボル':<10} {'Tick Value':<12} {'Tick Size':<12} {'契約サイズ':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# 使い方:
await get_major_pairs_info(account)
```

### 5) ポジション価値を計算する

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """合計のポジション価値を計算する"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"シンボル {symbol} が見つかりません")

    info = data.symbol_tick_size_infos[0]

    # ポジション価値 = 契約サイズ * Lots * Price
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nポジション価値の計算:")
    print(f"  シンボル: {symbol}")
    print(f"  数量: {lots} lots")
    print(f"  Price: {price}")
    print(f"  契約サイズ: {info.TradeContractSize:.0f}")
    print(f"  ポジション価値: ${position_value:,.2f}")

    return result

# 使い方:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) シンボル間で tick value を比較する

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """複数のシンボル間で tick value を比較する"""
    data = await account.tick_value_with_size(symbols=symbols)

    # tick value でソートする
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\ntick value でソートしたシンボル:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: tick あたり ${info.TradeTickValue:.2f}")

    return sorted_infos

# 使い方:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) stop loss の距離を計算する

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """指定した最大損失に対する最大の SL 距離を計算する"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"シンボル {symbol} が見つかりません")

    info = data.symbol_tick_size_infos[0]

    # 許容される pips を計算する
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} の Stop Loss 計算:")
    print(f"  数量: {lots} lots")
    print(f"  最大損失: ${max_loss:.2f}")
    print(f"  pip あたりの利益: ${profit_per_pip:.2f}")
    print(f"  最大 SL 距離: {max_pips:.1f} pips")

    return max_pips

# 使い方:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) シンボルが存在するか検証する

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """どのシンボルが有効で利用可能かを確認する"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nシンボルの検証:")
    print(f"  有効なシンボル: {valid}")
    if invalid:
        print(f"  無効なシンボル: {invalid}")

    return result

# 使い方:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## よくあるパターン

### 単一シンボルの tick value を取得する

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """単一シンボルの tick value を取得する"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### ポジションごとのリスクを計算する

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL 付きのポジションのリスク額を計算する"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 関連項目

* [opened_orders](./opened_orders.md) - 現在オープン中のポジションを取得する
* [positions_total](./positions_total.md) - オープンポジションの件数を取得する
