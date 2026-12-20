# MT5 サーバーに ping を送る (`ping`)

> **Sugar メソッド:** 軽量なリクエストでサーバーの応答性をテストします。

**API 情報:**

* **メソッド:** `sugar.ping(timeout: float = 5.0)`
* **戻り値:** サーバーが応答すれば `True`、そうでなければ `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | タイプ | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | いいえ | `5.0` | ping を試みる際のタイムアウト（秒） |

---

## 戻り値

| タイプ | 説明 |
|------|-------------|
| `bool` | タイムアウト内にサーバーが応答すれば `True`、そうでなければ `False` |

---

## 🏛️ 基本事項

**動作内容:**

- MT5 サーバーに軽量なリクエストを送信します
- タイムアウト期間内に応答を待ちます
- 実際のサーバーの健全性をテストします（チャネル状態だけではありません）
- タイムアウトまたはエラーが発生した場合は False を返します

**主な挙動:**

- ping リクエストとして get_symbols_total() を使用します
- デフォルトのタイムアウトは5秒です
- TimeoutError とすべての例外を捕捉します
- いかなる状態も変更しません

---

## ⚡ 内部動作

```
MT5Sugar.ping()
    ↓ asyncio.timeout でラップ
MT5Service.get_symbols_total(selected_only=True)
    ↓ 呼び出し
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar がリクエストを asyncio.timeout コンテキストでラップします
2. selected_only=True を指定して Service.get_symbols_total() を呼び出します
3. Service がそれを Account.symbols_total() に転送します
4. Account がターミナルに gRPC リクエストを送信します
5. タイムアウト内に応答があれば True を返します
6. タイムアウトまたは例外が発生した場合は False を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## 使用するタイミング

**次の場合に `ping()` を使用します:**

- サーバーが実際に応答するかをテストするとき
- タイムアウト後に接続を検証するとき
- 監視システムでの健全性チェック
- 重要な操作の前

**次の場合は使用しないでください:**

- チャネル状態だけが必要なとき（`is_connected()` を使用）
- 実際の操作を実行するとき（事前に ping する必要はありません）
- 高頻度のチェック（オーバーヘッドが大きすぎます）

---

## 🔗 例

### 例1: 基本的なサーバー ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # サーバーに ping を送る
    responsive = await sugar.ping()

    if responsive:
        print("サーバーは応答しています")
    else:
        print("サーバーが応答しません")

# 出力:
# サーバーは応答しています
```

### 例2: カスタムタイムアウトでの ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2秒のタイムアウトで素早く ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("サーバーは2秒以内に応答しました")
    else:
        print("サーバーの応答が遅いか、応答しません")
```

### 例3: 接続の健全性モニター

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # チャネルとサーバーの両方を確認する
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("状態: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"状態: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("再接続しています...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## よくある落とし穴

**落とし穴1: すべての操作で使用する**
```python
# 悪い例: すべての操作の前に ping する
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # オーバーヘッドが大きすぎます！
```

**解決策:** 各操作の前ではなく、定期的に ping します
```python
# 開始時に一度 ping する
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# その後は ping せずに操作を実行する
for _ in range(100):
    balance = await sugar.get_balance()
```

**落とし穴2: タイムアウトが短すぎる**
```python
# エラー: 0.1秒のタイムアウトは短すぎます
responsive = await sugar.ping(timeout=0.1)
# 良好な接続でも失敗する可能性があります
```

**解決策:** 適切なタイムアウト（2～5秒）を使用します
```python
# ネットワークの往復に十分な時間を与える
responsive = await sugar.ping(timeout=3.0)
```

**落とし穴3: False の結果を処理しない**
```python
# ping が失敗しても何もしない
if not await sugar.ping():
    pass  # この後どうする？
```

**解決策:** 復旧ロジックを実装します
```python
if not await sugar.ping():
    print("ping に失敗しました - 再接続を試みています")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"再接続に失敗しました: {e}")
```

---

## プロのヒント

**ヒント1: is_connected と組み合わせて完全なチェックを行う**

```python
# 完全な接続チェック
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # 高速なチャネルチェック
    server_ok = await sugar.ping()     # 実際のサーバーテスト

    return channel_ok and server_ok

# 重要な操作の前に使用する
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**ヒント2: 段階的なタイムアウトを使用する**
```python
# まず素早く ping し、次に長めに試す
async def smart_ping(sugar):
    # 素早い試行（1秒）
    if await sugar.ping(timeout=1.0):
        return True

    # 遅めの試行（5秒）
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**ヒント3: ping のレイテンシをログに記録する**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: タイムアウト")

    return responsive
```

---

## 📚 関連項目

- [is_connected](is_connected.md) - チャネル状態を確認する
- [quick_connect](quick_connect.md) - MT5 クラスターに接続する
