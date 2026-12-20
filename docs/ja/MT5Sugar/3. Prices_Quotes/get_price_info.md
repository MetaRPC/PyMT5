# 完全な価格情報を取得する (`get_price_info`)

> **Sugar メソッド:** 完全な価格データ（BID、ASK、spread、タイムスタンプ）を1回の呼び出しで返します。

**API 情報:**

* **メソッド:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **戻り値:** bid、ask、spread、time、symbol を持つ `PriceInfo` データクラス
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 入力パラメータ

| パラメータ | タイプ | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | シンボル名（指定しない場合はデフォルトを使用） |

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

- MT5 ターミナルから完全な tick データを取得します
- spread を自動的に計算します
- 構造化された PriceInfo データクラスを返します
- 指定しない場合はデフォルトシンボルを使用します

**主な挙動:**

- シンボルが指定されず、デフォルトも設定されていない場合は `ValueError` を送出します
- リアルタイムの市場データを返します
- spread は計算されます（ターミナルの spread フィールドからではありません）

---

## ⚡ 内部動作

```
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

1. Sugar がシンボルを検証します（デフォルトを使用するか、エラーを送出）
2. Service が Account レイヤーを通じて tick を取得します
3. Account がターミナルに gRPC リクエストを送信します
4. Sugar が計算された spread を含めて結果を PriceInfo データクラスでラップします

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## 使用するタイミング

**次の場合に `get_price_info()` を使用します:**

- タイムスタンプ付きの完全な価格スナップショットが必要なとき
- 価格監視システムを構築するとき
- 正確な時刻とともに価格データをログに記録する必要があるとき
- 個別の呼び出しではなく構造化されたデータが欲しいとき

**次の場合は使用しないでください:**

- BID または ASK のみが必要なとき（`get_bid()` または `get_ask()` を使用）
- spread のみが必要なとき（`get_spread()` を使用）
- ストリーミング更新が必要なとき（代わりにポジション利益のストリーミングを使用）

---

## 🔗 例

### 例1: 基本的な価格情報

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 完全な価格情報を取得
    price = await sugar.get_price_info()

    print(f"シンボル: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"時刻: {price.time}")

    await sugar.disconnect()

# 出力:
# シンボル: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# 時刻: 2026-02-03 14:23:15
```

### 例2: 特定のシンボルの価格

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 複数のシンボルの価格を取得
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### 例3: 価格ログシステム

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 5秒ごとに価格をログ記録
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## よくある落とし穴

**落とし穴1: デフォルトシンボルが設定されていない**
```python
# エラー: シンボルが指定されていない
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError を送出
```

**解決策:** 常にシンボルを指定するか、デフォルトを設定します
```python
# オプション1: デフォルトを設定
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# オプション2: 明示的に渡す
price = await sugar.get_price_info("EURUSD")
```

**落とし穴2: 古い価格データを使用する**
```python
# 価格はスナップショットであり、ライブ更新されません
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60秒前の古い価格を表示します
```

**解決策:** 使用する前に常に新しいデータを取得します
```python
# 必要なときに新しいスナップショットを取得
price = await sugar.get_price_info()
print(price.bid)  # 現在の価格
```

---

## プロのヒント

**ヒント1: 簡単にアクセスできる構造化データ**

```python
price = await sugar.get_price_info()

# すべてのフィールドにすっきりとアクセス
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**ヒント2: 価格の検証に使用する**

```python
price = await sugar.get_price_info()

# spread が広すぎないか確認
if price.spread > 0.0005:  # EURUSD の場合5 pips
    print(f"警告: 広い spread を検出しました（{price.spread}）")
```

**ヒント3: シンボル情報と組み合わせる**

```python
# 価格を取得し、口座通貨で計算する
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# 適切なフォーマットのために、価格をシンボルの桁数とともに使用
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 関連項目

- [get_bid](get_bid.md) - BID 価格のみを取得する
- [get_ask](get_ask.md) - ASK 価格のみを取得する
- [get_spread](get_spread.md) - spread のみを取得する
- [wait_for_price](wait_for_price.md) - タイムアウト付きで価格の更新を待つ
