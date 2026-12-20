# PyMT5 における async（そして自分で sync にする方法）

> **PyMT5 は async 専用です。** `MT5Account`、`MT5Service`、`MT5Sugar` のすべてのメソッドは `await` するコルーチンで — 同期版はありません。このページでは*その理由*を説明し、プロジェクトに同期インターフェースが必要な場合に、async API を自分で同期インターフェースでラップする方法を示します。

---

## なぜ async なのか？

SDK は **gRPC** を介してターミナルと通信し、その処理のほとんどはネットワークの待機です。`asyncio` はその形によく合います。

- **ストリーミングは連続的。** ティック、取引イベント、ポジション損益の更新は終わりのないストリームとして届きます。async ジェネレーター（`async for`）を使えば、1 つのスレッドでそのストリームを扱い、イベントの合間も応答性を保てます — 更新ごとにブロッキング呼び出しをするとプログラムが固まってしまいます。
- **多くの呼び出しが重なり合う。** 複数のシンボルにまたがる気配値、注文、口座の読み取りは、1 つずつではなく `asyncio.gather` で並行に発行でき、往復が重なり合います。
- **接続ごとのスレッドが不要。** 1 つのイベントループが、スレッドプールなしで何千もの実行中の呼び出しを多重化します。これはボットやサービスに望ましい動作です。
- **トランスポートに一致する。** SDK は `grpc.aio`（async gRPC）の上に構築されているので、上から下まで単一で一貫した実行モデルになります。

そのため SDK は、2 つの並行した API を提供するのではなく、1 つのモデル — async — にコミットしています。

```python
summary = await service.get_account_summary()   # ✅ await する
summary = service.get_account_summary()          # ❌ これはコルーチンオブジェクトであり、データではない
```

### 通常のスクリプトから async を実行する

フレームワークは不要です — エントリーとなるコルーチンを `asyncio.run(...)` でラップしてください。

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"残高: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter ではループが既に動いているので、セル内で直接 `await` します。

---

## 同期ラッパーを自分で作る

同期コードから呼び出す*必要がある*こともあります — レガシーコードベース、同期の Web フレームワーク、シンプルな REPL スクリプト、あるいはブロッキング API を公開しなければならないライブラリなどです。PyMT5 は自分でラップできます。SDK がそれを妨げることはありません。

### ⚠️ なぜ呼び出しごとに `asyncio.run()` を使ってはいけないのか

`asyncio.run()` は毎回**新しいイベントループ**を作り、その後それを閉じます。SDK の gRPC チャネルは、作成されたループに束縛されます。そのため、ある `asyncio.run()` の下で接続し、その `account` を後の `asyncio.run()` の下で再利用することは**できません** — 2 回目の呼び出しは別のループで動き、チャネルが壊れます。

したがって `asyncio.run()` が適切なのは、接続・作業・切断をすべて一度に行う**単一で自己完結した**コルーチンに対してだけです。

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # 接続 + 読み取り + 切断、一発で

balance = get_balance_once()
```

### ✅ 再利用可能なパターン: バックグラウンドスレッドの永続ループ

一度接続してから**多数の**同期呼び出しを行うには、デーモンスレッドで単一のイベントループを動かし、`run_coroutine_threadsafe` でコルーチンを投入します。接続を含むすべてがその 1 つのループで動くので、チャネルは有効なまま保たれます。

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """1 つのバックグラウンドループ経由で、async の PyMT5 API を同期コードから駆動する。"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """コルーチンをバックグラウンドループに投入し、その結果をブロックして待つ。"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- 使い方: 見た目は同期、下では SDK は async のまま ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # バックグラウンドループ上で接続
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # ブロッキング呼び出し
print(f"残高: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # もう 1 つのブロッキング呼び出し
print(f"オープン #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

各 `mt5.run(...)` はコルーチンが終わるまでブロックし、その値を返します（あるいはその例外を再送出します）。そのため、残りのコードは普通の同期コードにできます。

### 価値があるとき — そしてないとき

- **価値があるとき:** 使い捨てのスクリプト、同期アプリ内のグルーコード、あるいは `asyncio` を使わない同僚に小さなブロッキングヘルパーを公開する場合。
- **ストリーミングには使わない。** ストリームは `async for` のジェネレーターです。同期ファサードを無理に通すと、イベントごとに呼び出し元をブロックすることになり、本末転倒です。ストリームは async コードで消費してください。
- **性能が重要な並行処理には使わない。** async の利点は呼び出しの重ね合わせです。同期ラッパーはそれらを再び直列化してしまいます。スループットが必要なら async で書いてください。

---

## まとめ

- SDK は **async 専用** — すべてを `await` してください。呼び出せる同期メソッドはありません。
- スクリプトからは **`asyncio.run(main())`** で実行します。async アプリや Jupyter の内部では直接 `await` します。
- ブロッキングインターフェースが必要ですか？ 自分で作ってください: 単一で自己完結した呼び出しには `asyncio.run()`、一度接続して多数の同期呼び出しを行うには**永続バックグラウンドループのラッパー**（`run_coroutine_threadsafe`）。
- **ストリーミングと高並行処理は async のまま**にしてください — モデルはそのためにあります。

## 関連項目

- [はじめに](GETTING_STARTED.md) — インストールと最初の接続。
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — 購読、キャンセル、再接続。
- [最初のプロジェクト](Your_First_Project.md) — 完結した実行可能スクリプト。
