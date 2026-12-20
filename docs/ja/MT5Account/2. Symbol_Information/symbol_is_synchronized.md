# シンボルが同期されているか確認する

> **Request:** シンボルデータがサーバーと同期されているか確認します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_is_synchronized(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolIsSynchronized` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** シンボルのマーケットデータが現在ブローカーのサーバーと同期されているか確認します。
* **なぜ必要か。** 価格を照会したり注文を発注したりする前に、シンボルに有効で最新のデータがあることを保証します。
* **いつ使うか。** シンボルを選択した後、tickデータを読み取る前、またはシンボルの利用可能性を検証するとき。

---

## 🎯 目的

シンボルデータの利用可能性を検証するために使用します:

* 取引前にシンボルの同期ステータスを確認
* `symbol_select()` を呼び出した後にシンボルデータを検証
* tickデータが最新で有効であることを保証
* 欠落または古いマーケットデータを診断
* シンボル選択のリトライロジックを実装
* 操作前にシンボルの接続性を検証

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**リクエストメッセージ:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                  | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | 確認するシンボル名                                      |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

---

## ⬆️ 出力

| フィールド     | タイプ | Python型    | 説明                                       |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | シンボルデータが同期されていれば True      |

**返り値:** このメソッドは、`synchronized` のブールフィールドを持つ `SymbolIsSynchronizedData` オブジェクトを返します。

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **値へのアクセス:** 返されるオブジェクトには `.synchronized` フィールドがあります (`.is_synchronized` ではありません)。
* **シンボルの選択:** `synchronized` が `False` の場合、`symbol_select(symbol, True)` を呼び出してシンボルをMarket Watchに追加してください。
* **同期の遅延:** シンボルを選択した後、同期には1〜2秒かかることがあります。
* **リトライロジック:** 同期を待つ際は、遅延付きのポーリングを実装してください。
* **tickデータの依存関係:** 同期されていない場合、`symbol_info_tick()` はゼロまたは古い値を返すことがあります。
* **エラーではない:** `False` を返すのは正常な状態であり、エラー状態ではありません。

---

## 🔗 使用例

### 1) シンボルが同期されているか確認

```python

# 同期ステータスを確認
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("シンボルは同期されています")
else:
    print("シンボルは同期されていません")
```

### 2) tickを取得する前にシンボルが同期されていることを保証

```python

async def get_synchronized_tick(account, symbol: str):
    """シンボルが同期されている場合のみtickデータを取得する"""

    # 同期を確認
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"シンボル {symbol} は同期されていません。選択中...")

        # シンボルを選択
        await account.symbol_select(symbol, True)

        # 同期のために少し待つ
        import asyncio
        await asyncio.sleep(1)

        # 再確認
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"{symbol} の同期に失敗しました")

    # これでtickを安全に取得できる
    tick = await account.symbol_info_tick(symbol)
    return tick

# 使用方法
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) タイムアウト付きで同期を待つ

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """タイムアウト付きでシンボルの同期を待つ"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # 現在のステータスを確認
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} は同期されました")
            return True

        # タイムアウトを確認
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"{symbol} の同期待ちがタイムアウトしました")
            return False

        # 次の確認まで待つ
        await asyncio.sleep(check_interval)

# 使用方法
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("取引の準備ができました")
else:
    print("シンボルは利用できません")
```

### 4) 複数のシンボルを一括確認

```python

async def check_symbols_sync(account, symbols: list[str]):
    """複数のシンボルの同期ステータスを確認する"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"{symbol} の確認中にエラー: {e}")
            results[symbol] = False

    # 結果を表示
    print(f"{'シンボル':<10} {'ステータス':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "同期済み" if is_synced else "未同期"
        print(f"{symbol:<10} {status:<15}")

    return results

# 使用方法
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) 選択して同期を待つ

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """シンボルを選択して同期を待つ"""

    # まずすでに同期されているか確認
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} はすでに同期されています")
        return True

    # シンボルを選択
    print(f"{symbol} を選択中...")
    await account.symbol_select(symbol, True)

    # 指数バックオフでリトライ
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} 回の試行後に {symbol} は同期されました")
            return True

        print(f"試行 {attempt + 1}/{max_retries}: まだ待機中...")

    print(f"{max_retries} 回の試行後も {symbol} の同期に失敗しました")
    return False

# 使用方法
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) timeoutパラメータ付きで同期を確認

```python
from datetime import datetime, timedelta, timezone

# 呼び出しの期限を設定
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("シンボルは同期されています")
    else:
        print("シンボルは同期が必要です")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

### 7) 取引操作の前に検証

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    シンボルが取引の準備ができているかの包括的なチェック。
    シンボルが存在し、選択されており、同期されている場合にのみ True を返す。
    """

    # ステップ1: シンボルが存在するか確認
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"シンボル {symbol} は存在しません")
        return False
    print(f"シンボルは存在します")

    # ステップ2: 選択されているか確認
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"シンボルは選択されていません。Market Watchに追加中...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # ステップ3: 同期を確認
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"同期を待機中...")

        # 最大5秒待つ
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"シンボル {symbol} の同期に失敗しました")
            return False

    print(f"シンボル {symbol} は取引の準備ができました")
    return True

# 使用方法
if await validate_symbol_ready(account, "EURUSD"):
    # 注文を安全に発注できる
    print("取引を続行中...")
else:
    print("取引できません - シンボルの準備ができていません")
```

---

## 📚 関連項目

* [symbol_select](./symbol_select.md) - Market Watchでシンボルを選択/選択解除
* [symbol_exist](./symbol_exist.md) - シンボルが存在するか確認
* [symbol_info_tick](./symbol_info_tick.md) - 現在のtickデータを取得 (同期されたシンボルが必要)
* [symbol_info_integer](./symbol_info_integer.md) - シンボルの整数プロパティを取得
