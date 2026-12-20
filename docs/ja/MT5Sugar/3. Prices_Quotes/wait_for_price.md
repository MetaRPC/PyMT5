# 価格の更新を待つ (`wait_for_price`)

> **Sugar メソッド:** 設定可能なタイムアウトで有効な価格の更新を待ちます。

**API 情報:**

* **メソッド:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **戻り値:** 価格を受信したときの `PriceInfo` データクラス
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 入力パラメータ

| パラメータ | タイプ | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | シンボル名（指定しない場合はデフォルトを使用） |
| `timeout` | `float` | いいえ | `5.0` | 最大待機時間（秒） |

---

## 戻り値

| フィールド | タイプ | 説明 |
|-------|------|-------------|
| `symbol` | `str` | シンボル名 |
| `bid` | `float` | 現在の BID 価格（売値） |
| `ask` | `float` | 現在の ASK 価格（買値） |
| `spread` | `float` | 現在の spread（ask - bid） |
| `time` | `datetime` | 価格のタイムスタンプ |

---

## 🏛️ 基本事項

**動作内容:**

- タイムアウト期間内に価格の取得を試みます
- 時間制限付きの操作に asyncio.timeout を使用します
- 時間内に価格を受信できない場合は TimeoutError を送出します
- 成功時には PriceInfo を返します

**主な挙動:**

- シンボルが指定されず、デフォルトも設定されていない場合は `ValueError` を送出します
- 価格を受信する前にタイムアウトすると `TimeoutError` を送出します
- デフォルトのタイムアウトは5秒です
- 内部で `get_price_info()` を呼び出します

---

## ⚡ 内部動作

```
MT5Sugar.wait_for_price()
    ↓ タイムアウトでラップ
MT5Sugar.get_price_info()
    ↓ 呼び出し
MT5Service.get_symbol_tick()
    ↓ 呼び出し
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が get_price_info() を asyncio.timeout コンテキストでラップします
2. タイムアウト内に価格を受信すれば PriceInfo を返します
3. タイムアウトが切れると、説明的なメッセージとともに TimeoutError を送出します
4. タイムアウトのしくみが無期限のハングを防ぎます

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- get_price_info への内部呼び出し: `src/pymt5/mt5_sugar.py:530`

---

## 使用するタイミング

**次の場合に `wait_for_price()` を使用します:**

- 起動時に市場への接続を確認する必要があるとき
- シンボルにライブの気配値があるかを検証するとき
- タイムアウトの保証付きで価格が必要なとき
- 堅牢な起動シーケンスを構築するとき

**次の場合は使用しないでください:**

- 市場が開いていることがわかっているとき（`get_price_info()` を使用）
- ストリーミング更新が必要なとき（ポジション利益のストリーミングを使用）
- タイムアウトが重要でないとき（`get_price_info()` を使用）

---

## 🔗 例

### 例1: 安全な接続の起動

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 有効な価格を最大10秒待つ
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"接続を検証しました！ BID: {price.bid}")

    except TimeoutError as e:
        print(f"価格の取得に失敗しました: {e}")
        await sugar.disconnect()
        return

    # 取引ロジックを続行する
    await sugar.disconnect()
```

### 例2: 複数シンボルの検証

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: 気配値がありません")

    await sugar.disconnect()
```

### 例3: 指数バックオフによる再試行

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"{attempt + 1} 回目の試行で成功しました")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"{attempt + 1} 回目の試行が失敗しました。再試行します...")
            timeout *= 2  # 指数バックオフ

            if attempt == max_attempts - 1:
                print("すべての試行が失敗しました")

    await sugar.disconnect()
```

---

## よくある落とし穴

**落とし穴1: タイムアウトが短すぎる**
```python
# エラー: 低速な接続にはタイムアウトが短すぎます
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # 有効な接続でも失敗します
    pass
```

**解決策:** 適切なタイムアウト（5～10秒）を使用します
```python
# ネットワークとターミナルに十分な時間を与える
price = await sugar.wait_for_price(timeout=10.0)
```

**落とし穴2: 市場の閉場中に使用する**
```python
# 市場が閉まっていると、常にタイムアウトします
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # 週末や祝日には想定内です
    pass
```

**解決策:** まず市場の営業時間を確認するか、タイムアウトを適切に処理します
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("市場が閉まっているか、シンボルが利用できない可能性があります")
```

**落とし穴3: TimeoutError を処理しない**
```python
# エラー: 未処理の例外でプログラムがクラッシュする
price = await sugar.wait_for_price(timeout=3.0)  # 送出する可能性があります！
```

**解決策:** 常に try-except で囲みます
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # タイムアウトを適切に処理する
    logger.error(f"価格のタイムアウト: {e}")
```

---

## プロのヒント

**ヒント1: 接続後に接続を検証する**
```python
await sugar.quick_connect("YourBroker-Demo")

# 接続が完全に機能することを確認する
try:
    await sugar.wait_for_price(timeout=10.0)
    print("接続準備完了")
except TimeoutError:
    print("接続は確立しましたが、市場データがありません")
```

**ヒント2: 市場の営業時間の検出に使用する**
```python
# 市場が利用可能かを素早く確認
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"市場は{'オープン' if market_open else 'クローズ'}")
```

**ヒント3: シンボルの選択と組み合わせる**
```python
# シンボルが選択され、気配値があることを確認する
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# 選択が機能したことを確認するために価格を待つ
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} を選択し、気配値を受信しています")
except TimeoutError:
    print(f"{symbol} の選択に失敗したか、気配値がありません")
```

---

## 📚 関連項目

- [get_price_info](get_price_info.md) - タイムアウトなしで価格を取得する
- [get_bid](get_bid.md) - BID 価格のみを取得する
- [get_ask](get_ask.md) - ASK 価格のみを取得する
- [get_spread](get_spread.md) - spread のみを取得する
