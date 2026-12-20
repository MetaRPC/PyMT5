# 板情報の購読を解除する

> **リクエスト:** シンボルの板情報（order book）更新の購読を解除します。

**API 情報:**

* **Python API:** `MT5Account.market_book_release(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `MarketBookRelease`（`mt5-term-api-market-info.proto` で定義）
* **このメソッドの enum:** enum は 0 個（単純なブール値の結果）

### RPC

* **サービス:** `mt5_term_api.MarketInfo`
* **メソッド:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **低レベルクライアント（生成済み）:** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        シンボルの板情報（DOM）を閉じ、更新の購読を解除する。

        Returns:
            MarketBookReleaseData: 購読解除の結果。
        """
```

**リクエストメッセージ:**

```protobuf
MarketBookReleaseRequest {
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

`MarketBookReleaseData` オブジェクトを返します。

**MarketBookReleaseData のフィールド:**

| フィールド             | 型     | 説明                                 |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | 購読解除が成功した場合は True        |

---

## 💬 要点のみ

* **これは何か。** シンボルの Level 2 市場データ（order book）の購読を解除します。
* **なぜ必要か。** 不要になったときにリソースをクリーンアップし、DOM 更新の受信を停止します。
* **ベストプラクティス。** DOM の監視が終わったら必ず呼び出してリソースを解放してください。

---

## 🎯 目的

次のために使用します:

* DOM 更新の購読を解除する
* システムリソースを解放する
* DOM 分析後にクリーンアップする
* 板情報の監視を停止する
* 購読のライフサイクルを管理する
* 帯域幅の使用量を削減する

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[MarketBookRelease - 仕組み](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **リソースのクリーンアップ:** DOM の監視が終わったら必ずこれを呼び出してください。
* **購読していなくてもエラーにならない:** 現在購読していなくても安全に呼び出せます。
* **シンボル単位:** 各シンボルを個別に解放する必要があります。
* **add と対で使う:** すべての `market_book_add` には、対応する `market_book_release` が必要です。
* **セッションのクリーンアップ:** 購読は、明示的に解放されるかセッションが終了するまで維持されます。
* **成功を確認する:** 必ず `closed_successfully == True` を確認してください。

---

## 🔗 使用例

### 1) 基本的な購読解除

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # DOM を購読する
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # 分析を行う...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} 個の DOM レベル")

        # 完了したら購読を解除する
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM を解放しました")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) コンテキストマネージャのパターン

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM 購読の自動クリーンアップ用のコンテキストマネージャ"""
    try:
        # 購読する
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} の DOM の購読に失敗しました")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # 終了時に必ず解放する
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

async def main():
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
        async with dom_subscription(account, "EURUSD"):
            # ここでは DOM がアクティブ
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} 個の DOM レベル")
        # ここで DOM が自動的に解放される

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) 複数のシンボルを解放する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # 複数のシンボルを購読する
        print("[SUBSCRIBING] 複数のシンボルへ...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} を購読しました")

        # 分析を行う...
        await asyncio.sleep(5)

        # すべてのシンボルを解放する
        print("\n[RELEASING] すべての購読...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} を解放しました")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) エラーハンドリングとクリーンアップ

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # 購読する
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} の購読に失敗しました")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # 分析を実行する
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} 個のレベル")

    except ApiExceptionMT5 as e:
        print(f"[API エラー] {e}")

    except Exception as e:
        print(f"[ERROR] 予期しないエラー: {e}")

    finally:
        # 購読していれば必ずクリーンアップする
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM を正常に解放しました")
                else:
                    print(f"[WARNING] {symbol} DOM の解放に失敗しました")
            except Exception as e:
                print(f"[クリーンアップエラー] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) 購読マネージャクラス

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """トラッキング付きで DOM を購読する"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol}（合計: {len(self.active_subscriptions)}）")
            return True
        else:
            print(f"[FAILED] {symbol} を購読できませんでした")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM の購読を解除する"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} はアクティブな購読にありません")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol}（残り: {len(self.active_subscriptions)}）")
            return True
        else:
            print(f"[FAILED] {symbol} の購読を解除できませんでした")
            return False

    async def release_all(self):
        """すべてのアクティブな購読を解放する"""
        print(f"[RELEASING] すべての {len(self.active_subscriptions)} 件の購読...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] すべての購読を解放しました")

    def list_active(self):
        """すべてのアクティブな購読を一覧表示する"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # 複数のシンボルを購読する
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] 購読: {manager.list_active()}")

        # 分析を行う...
        await asyncio.sleep(5)

        # 特定のシンボルを解放する
        await manager.unsubscribe("GBPUSD")

        # 残りすべてを解放する
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) 一時的な DOM スナップショットのヘルパー

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    自動クリーンアップ付きで素早く DOM スナップショットを取得するヘルパー関数。
    購読 -> データ取得 -> 解放
    """
    try:
        # 購読する
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} の購読に失敗しました")
            return None

        # DOM データを取得する
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # 必ず解放する
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] クリーンアップエラー: {e}")

async def main():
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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] {symbol} の DOM を取得中...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  レベル: {len(dom_data.mql_book_infos)}")
                print(f"  BUY の出来高: {buy_volume:.2f} lots")
                print(f"  SELL の出来高: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # スナップショット間の短い一時停止

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 関連項目

* [MarketBookAdd](./market_book_add.md) - DOM 更新を購読する
* [MarketBookGet](./market_book_get.md) - DOM データを取得する
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch のシンボルを管理する
