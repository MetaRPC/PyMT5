# 板情報（DOM）を購読する

> **リクエスト:** シンボルの板情報（order book）更新を購読します。

**API 情報:**

* **Python API:** `MT5Account.market_book_add(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `MarketBookAdd`（`mt5-term-api-market-info.proto` で定義）
* **このメソッドの enum:** enum は 0 個（単純なブール値の結果）

### RPC

* **サービス:** `mt5_term_api.MarketInfo`
* **メソッド:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **低レベルクライアント（生成済み）:** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        シンボルの板情報（DOM）を開き、更新を購読する。

        Returns:
            MarketBookAddData: 購読の結果。
        """
```

**リクエストメッセージ:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | シンボル名（例: "EURUSD"）                    |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

---

## ⬆️ 出力

`MarketBookAddData` オブジェクトを返します。

**MarketBookAddData のフィールド:**

| フィールド             | 型     | 説明                                 |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | 購読が成功した場合は True            |

---

## 💬 要点のみ

* **これは何か。** シンボルの Level 2 市場データ（order book）を購読します。
* **なぜ必要か。** DOM データを取得するために `market_book_get` を呼び出す前に必要です。
* **一度だけの購読。** シンボルごとに一度呼び出し、その後 `market_book_get` でデータを取得します。

---

## 🎯 目的

次のために使用します:

* 板情報（DOM）の更新を購読する
* シンボルの Level 2 データへのアクセスを有効にする
* order book 分析の準備をする
* bid/ask の流動性レベルを監視する
* 市場のマイクロストラクチャを分析する

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[market_book_add - 仕組み](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **購読が必要:** `market_book_get` の前にこれを呼び出す必要があります。
* **シンボルが選択されている必要がある:** 購読する前に、シンボルが Market Watch にあることを確認してください。
* **ブローカーのサポート:** すべてのブローカーが DOM データを提供しているわけではありません。
* **リソースのクリーンアップ:** 完了したら `market_book_release` を呼び出して購読を解除してください。
* **1 回の購読:** シンボルごとに一度購読するだけで十分です。
* **成功を確認する:** 必ず `opened_successfully == True` を確認してください。

---

## 🔗 使用例

### 1) EURUSD の DOM を購読する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # DOM を購読する
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD の DOM を購読しました")
        else:
            print(f"[FAILED] DOM を購読できませんでした")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) 購読して確認する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # まず、シンボルが Market Watch で選択されていることを確認する
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] シンボル {symbol} を Market Watch で選択しました")

        # DOM を購読する
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] {symbol} の DOM を正常に購読しました")

            # DOM データを取得して確認する
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM には {len(dom_data.mql_book_infos)} 個のレベルがあります")
        else:
            print(f"[2] DOM の購読に失敗しました")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) 複数のシンボルを購読する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM を購読しました")
            else:
                print(f"[FAIL] {symbol} - 購読できませんでした")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) エラーハンドリング付きで購読する

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # DOM を購読する
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] {symbol} の DOM を購読しました")
            return True
        else:
            print(f"[WARNING] 購読が false を返しました")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API エラー] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] 予期しないエラー: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) ブローカーの DOM 対応を確認する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("シンボルの DOM 対応を確認中:\n")
        print(f"{'シンボル':<10} {'DOM 対応':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM データの取得を試みる
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'あり ('+str(len(dom_data.mql_book_infos))+' レベル)':<15}")
                    else:
                        print(f"{symbol:<10} {'データなし':<15}")

                    # クリーンアップ
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'非対応':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'エラー':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) 購読して DOM を監視する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """購読し、指定した期間 DOM を監視する"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # DOM を購読する
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} の DOM を購読できませんでした")
            return

        print(f"[SUBSCRIBED] {symbol} の DOM を {duration} 秒間監視します\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # 現在の DOM の状態を取得する
            dom_data = await account.market_book_get(symbol)

            # 画面をクリアする
            print("\033[2J\033[H")

            print(f"=== {symbol} 板情報 ===")
            print(f"合計レベル: {len(dom_data.mql_book_infos)}\n")

            print(f"{'タイプ':<10} {'価格':<15} {'数量':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # 最初の 10 レベルを表示
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # 1 秒ごとに更新

        # 完了したら購読を解除する
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} の DOM の監視を停止しました")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 関連項目

* [MarketBookGet](./market_book_get.md) - 現在の DOM データを取得する
* [MarketBookRelease](./market_book_release.md) - DOM の購読を解除する
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - シンボルを Market Watch に追加する
