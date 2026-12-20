# シンボルの総数を取得する

> **Request:** 取引プラットフォームで利用可能なシンボルの総数。

**API情報:**

* **低レベルAPI:** `MT5Account.symbols_total(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolsTotal` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** プラットフォームで利用可能なシンボルの総数を取得します。
* **なぜ必要か。** 利用可能なシンボルの数を、すべてのシンボルまたはMarket Watchのシンボルのみで確認します。
* **いつ使うか。** シンボル数の簡単な確認に使用します。シンボルの反復処理には、複数の `symbol_name()` 呼び出しよりも `symbol_params_many()` (1回の呼び出し) を推奨します。

---

## 🎯 目的

シンボル数を取得するために使用します:

* プラットフォームのシンボル総数を確認
* Market Watch内のシンボルをカウント
* シンボルの利用可能性を検証
* シンボルを反復処理する前の簡単な確認
* シンボルリストの変化を監視

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**リクエストメッセージ:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**パラメータのマッピング:**
- Pythonのパラメータ `selected_only` はprotobufフィールド `mode` にマッピングされます

---

## 🔽 入力

| パラメータ    | タイプ                  | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = Market Watchのシンボルのみカウント、False = すべてカウント |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

**使用方法:**

```python
from datetime import datetime, timedelta

# すべてのシンボルをカウント
data = await account.symbols_total(selected_only=False)

# Market Watchのシンボルのみカウント
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ 出力 - `SymbolsTotalData`

| フィールド | タイプ  | Python型    | 説明                                             |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | シンボルの総数                                   |

**返り値:** このメソッドは `total` フィールドを持つ `SymbolsTotalData` オブジェクトを返します。

---

## 🧱 関連するenum (protoから)

このメソッドではenumは使用しません。

---

## 🧩 メモとヒント

* **自動再接続:** 一時的なgRPCエラーに対する保護が組み込まれています。
* **Market Watch vs すべて:** `selected_only=True` はMarket Watchに表示されているシンボルのみをカウントし、`False` は利用可能なすべてのシンボルをカウントします。
* **接続が必要:** まず `connect_by_host_port()` または `connect_by_server_name()` を呼び出してください。
* **スレッドセーフティ:** 複数のasyncioタスクから同時に安全に呼び出せます。
* **パフォーマンス:** これは軽量な呼び出しです。操作前の検証に自由に使用してください。
* **返り値の型:** このメソッドは `SymbolsTotalData` protobufオブジェクトを返します (Pythonの型はフィールドの型に一致)。

---

## 🔗 使用例

### 1) シンボルの総数を取得

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # すべてのシンボルをカウント
        data_all = await account.symbols_total(selected_only=False)
        print(f"利用可能なシンボル総数: {data_all.total}")

        # Market Watchのシンボルをカウント
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watchシンボル: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watchとすべてのシンボルを比較

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watchと利用可能なすべてのシンボルを比較する"""
    # カウントを取得
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nシンボル統計:")
    print(f"  利用可能な全数: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Market Watchにない数: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# 使用方法:
stats = await compare_symbol_counts(account)
```

### 3) シンボルが利用可能か確認

```python
async def has_symbols(account: MT5Account) -> bool:
    """利用可能なシンボルがあるか確認する"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} 個のシンボルが利用可能")
        return True
    else:
        print("[WARNING] 利用可能なシンボルがありません")
        return False

# 使用方法:
if await has_symbols(account):
    print("取引の準備ができました")
```

### 4) シンボル数の変化を監視

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """シンボル数の変化を監視する"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] シンボルがMarket Watchに追加されました: 合計 {count}")
                else:
                    print(f"[-] シンボルがMarket Watchから削除されました: 合計 {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} 個のシンボル")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 使用方法:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) 反復処理の前に検証

```python
async def iterate_symbols_safe(account: MT5Account):
    """検証付きでシンボルを安全に反復処理する"""
    # まずカウントを確認
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watchにシンボルがありません")
        return []

    print(f"[OK] {data.total} 個のシンボルが見つかりました")

    # これで安全に反復処理できる
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# 使用方法:
symbols = await iterate_symbols_safe(account)
print(f"シンボル: {symbols}")
```

### 6) Market Watchの使用状況を計算

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watchの使用状況の統計を計算する"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watchの使用状況:")
    print(f"  {total} 個中 {used} 個のシンボルを使用 ({usage_pct:.1f}%)")

    return result

# 使用方法:
usage = await calculate_mw_usage(account)
```

### 7) シンボルの読み込みを待つ

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """最小数のシンボルが利用可能になるまで待つ"""
    import time
    start_time = time.time()

    print(f"少なくとも {min_symbols} 個のシンボルを待機中...")

    while True:
        # タイムアウトを確認
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"タイムアウト: {timeout_seconds}秒経ってもシンボルが読み込まれませんでした")

        # シンボル数を確認
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} 個のシンボルが読み込まれました")
            return count

        print(f"[INFO] 待機中... ({count} 個のシンボル)")
        await asyncio.sleep(check_interval)

# 使用方法:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) シンボル統計をログに記録

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """包括的なシンボル統計をログに記録する"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("シンボル統計")
    logging.info("=" * 60)
    logging.info(f"利用可能なシンボル総数: {all_data.total}")
    logging.info(f"Market Watchシンボル: {mw_data.total}")
    logging.info(f"非表示のシンボル: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# 使用方法:
await log_symbol_statistics(account)
```

---

## 一般的なパターン

### 迅速なカウント確認

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watchのシンボル数を取得する"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### シンボルが読み込まれたか検証

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """シンボルが読み込まれているか確認する"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 関連項目

* [symbol_params_many](./symbol_params_many.md) - すべてのシンボルの包括的なパラメータを取得 (反復処理に推奨)
* [symbol_name](./symbol_name.md) - インデックスからシンボル名を取得
* [symbol_exist](./symbol_exist.md) - 特定のシンボルが存在するか確認
* [symbol_select](./symbol_select.md) - Market Watchへのシンボルの追加/削除
