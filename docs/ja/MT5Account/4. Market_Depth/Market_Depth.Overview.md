# MT5Account - 板情報（Market Depth） - 概要

> 板情報（DOM: Depth of Market）データを購読、取得、管理します。order book を監視し、流動性を分析し、bid/ask のレベルを追跡します。

## 📁 このセクションの内容

### DOM 操作

* **[market_book_add](./market_book_add.md)** - シンボルの DOM 更新を購読します。
* **[market_book_get](./market_book_get.md)** - 現在の DOM データを取得します。
* **[market_book_release](./market_book_release.md)** - DOM 更新の購読を解除します。

---

## 📚 ステップバイステップのチュートリアル

**注意:** すべての DOM 操作は async メソッドです。詳細な例については各メソッドのページを確認してください。

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - 購読の例
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM 分析のパターン
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - リソースのクリーンアップの例

---

## 🧭 平易な説明

* **market_book_add** -> Level 2 市場データ（order book）を **購読** します。
* **market_book_get** -> bid/ask のレベルを含む現在の DOM スナップショットを **取得** します。
* **market_book_release** -> 完了したら **購読を解除** し、リソースを解放します。

> 目安: `market_book_add` で **一度購読** し、`market_book_get` で **繰り返しポーリング** し、`market_book_release` で **クリーンアップ** します。

---

## クイック選択

| 必要なもの...                                    | 使用する関数           | 戻り値                     | 主な入力                            |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM 更新を購読する                               | `market_book_add`     | MarketBookAddData          | symbol                              |
| 現在の order book スナップショットを取得する     | `market_book_get`     | MarketBookGetData          | symbol                              |
| DOM の購読を解除する                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| bid/ask の流動性を分析する                       | `market_book_get`     | MarketBookGetData          | symbol                              |
| オーダーフローを監視する                         | `market_book_get`     | MarketBookGetData          | symbol（ループ内で）                |
| サポート/レジスタンスのレベルを見つける          | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ 関連参照と注意点

* **ブローカーのサポート:** すべてのブローカーが DOM データを提供しているわけではありません。ブローカーに確認してください。
* **購読が必要:** `market_book_get` の前に `market_book_add` を呼び出す必要があります。
* **シンボルが選択されている必要がある:** 購読する前に、シンボルが Market Watch にあることを確認してください。
* **必ず解放する:** 完了したら `market_book_release` を呼び出してリソースを解放してください。
* **空のデータ:** DOM データが利用できない場合や購読していない場合は、空のリストを返します。
* **async メソッド:** すべての DOM 操作は async です。`await` を使用してください。
* **自動再接続:** すべてのメソッドには `execute_with_reconnect` による再接続機能が組み込まれています。
* **シンボル単位:** 各シンボルを個別に購読/購読解除します。
* **type の enum:** `MrpcMqlBookInfo` では、type 0 と 2 = SELL 注文、type 1 と 3 = BUY 注文です。
* **volume フィールド:** `volume`（int64）ではなく `volume_real`（double）を使用してください。
* **リアルタイムデータ:** DOM はリアルタイムで更新されます。監視するには `market_book_get` を繰り返し呼び出してください。

---

## 🟢 最小限のスニペット

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM を購読する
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
        # EURUSD の DOM を購読する
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD の DOM を購読しました")
        else:
            print(f"[FAILED] 購読できませんでした")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM データを取得する
async def get_dom():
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
        # まず購読する
        await account.market_book_add("EURUSD")

        # DOM スナップショットを取得する
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD には {len(dom_data.mql_book_infos)} 個のレベルがあります")

        for entry in dom_data.mql_book_infos[:5]:  # 最初の 5 件を表示
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM の購読を解除する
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
        # 購読する
        await account.market_book_add("EURUSD")

        # 分析を行う...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} 個のレベル")

        # 完了したら購読を解除する
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM を解放しました")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# DOM の完全なワークフロー
async def dom_workflow():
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
        # 1. DOM を購読する
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} を購読できませんでした")
            return

        print(f"[1] {symbol} の DOM を購読しました")

        # 2. 10 秒間 DOM を監視する
        print(f"[2] DOM を監視中...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # 流動性を計算する
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] レベル: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. 購読を解除する
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM を正常に解放しました")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# bid/ask の spread を分析する
async def analyze_spread():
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

        # 購読して DOM を取得する
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # buy と sell の注文を分ける
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # クリーンアップ
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# 複数のシンボルを監視する
async def monitor_multiple_symbols():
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
        # すべてのシンボルを購読する
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # すべてのシンボルを監視する
        print("\n[MONITORING] すべてのシンボルの DOM:")

        for _ in range(5):  # 5 回繰り返して監視する
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} レベル: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # すべてのシンボルの購読を解除する
        print("\n[RELEASING] すべての購読...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# 自動クリーンアップ用のコンテキストマネージャ
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM 購読の自動クリーンアップ用のコンテキストマネージャ"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} の DOM の購読に失敗しました")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # 終了時に DOM が自動的に解放される
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} 個のレベル")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# 主要な流動性レベルを見つける
async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 出来高上位 5 レベルを見つける
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[主要レベル] {symbol} - 出来高上位 5 レベル:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # クリーンアップ
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 関連項目

* **シンボル:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - 購読前にシンボルを Market Watch に追加する
* **価格:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 現在の tick 価格を取得する
* **ストリーミング:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - リアルタイムの tick ストリーム
