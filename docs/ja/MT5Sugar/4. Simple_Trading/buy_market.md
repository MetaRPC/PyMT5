# 成行で BUY ポジションを建てる (`buy_market`)

> **Sugar メソッド:** 現在の市場価格で BUY ポジションを1回の呼び出しで建てます。

**API 情報:**

* **メソッド:** `sugar.buy_market(symbol, volume, comment, magic)`
* **戻り値:** ポジションのチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 入力パラメータ

| パラメータ | タイプ | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | 取引シンボル（指定しない場合はデフォルトを使用） |
| `volume` | `float` | いいえ | `0.01` | ポジションのボリューム（lots） |
| `comment` | `str` | いいえ | `""` | 注文コメント（ターミナルに表示される） |
| `magic` | `int` | いいえ | `0` | 注文識別用のマジックナンバー |

---

## 戻り値

| タイプ | 説明 |
|------|-------------|
| `int` | ポジションのチケット番号（一意の識別子） |

**送出される例外:**

- `ValueError`: シンボルが指定されず、デフォルトも設定されていない場合
- `RuntimeError`: 注文の実行に失敗した場合（returned_code != 10009）

---

## 🏛️ 基本事項

**動作内容:**

- ターミナルから現在の ASK 価格を取得します
- BUY 成行注文リクエストを作成します
- 10 points のスリッページ許容範囲で注文を実行します
- 成功時にはチケット番号を返します

**主な挙動:**

- BUY = 価格が上昇したときに利益
- ASK 価格（高いほうの価格）を使用します
- デフォルトのスリッページ: 10 points
- 注文が失敗した場合は例外を送出します
- ポジションは成行で即座に建てられます

---

## ⚡ 内部動作

```
MT5Sugar.buy_market()
    ↓ 価格を取得
MT5Service.get_symbol_tick()
    ↓ OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が Service レイヤーを通じて現在の tick を取得します
2. Sugar が TMT5_ORDER_TYPE_BUY で OrderSendRequest を構築します
3. Sugar がリクエストとともに Service.place_order() を呼び出します
4. Service がそれを Account.order_send() に転送します
5. Account がターミナルに gRPC リクエストを送信します
6. Sugar が returned_code == 10009（TRADE_RETCODE_DONE）を検証します
7. result.order からチケット番号を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `buy_market()` を使用します:**

- 価格が上昇すると予想するとき
- 即座のポジション実行が必要なとき
- Stop Loss や Take Profit が不要なとき（シンプルなエントリー）
- 基本的な取引戦略を構築するとき

**次の場合は使用しないでください:**

- エントリー時に SL/TP が必要なとき（`buy_market_with_sltp()` を使用）
- 特定の価格でエントリーしたいとき（`buy_limit()` または `buy_stop()` を使用）
- 市場が閉まっている、または流動性が低いとき
- 価格の動きが速すぎるとき（指値・逆指値注文を検討）

---

## 🔗 例

### 例1: 基本的な BUY ポジション

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # デフォルトのボリューム（0.01 lot）で BUY ポジションを建てる
    ticket = await sugar.buy_market()
    print(f"ポジションを建てました: #{ticket}")

# 出力:
# ポジションを建てました: #123456789
```

### 例2: カスタムパラメータでの BUY

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD で 0.1 lot の BUY ポジションを建てる
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: チケット #{ticket}")
```

### 例3: エラー処理

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"成功！ チケット: {ticket}")

        # 取引後に現在の残高を取得
        balance = await sugar.get_balance()
        print(f"新しい残高: ${balance}")

    except RuntimeError as e:
        print(f"注文に失敗しました: {e}")
        # 失敗を処理する（例: 証拠金不足、市場の閉場）
```

---

## よくある落とし穴

**落とし穴1: シンボルが指定されていない**
```python
# エラー: デフォルトシンボルが設定されていない
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError を送出
```

**解決策:** 常にデフォルトを設定するか、シンボルを明示的に渡します
```python
# オプション1: デフォルトを設定
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# オプション2: 明示的に渡す
ticket = await sugar.buy_market(symbol="EURUSD")
```

**落とし穴2: 証拠金不足**
```python
# エラー: 口座の証拠金が許容する以上に大きなポジションを建てようとする
try:
    ticket = await sugar.buy_market(volume=10.0)  # 大きすぎる
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**解決策:** 取引前に余剰証拠金を確認します
```python
free_margin = await sugar.get_free_margin()
# 余剰証拠金に基づいて安全なボリュームを計算
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**落とし穴3: 市場の閉場**
```python
# エラー: 週末や祝日に取引しようとする
try:
    ticket = await sugar.buy_market()  # 市場が閉まっている
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**解決策:** 市場の営業時間を確認するか、適切に処理します
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("市場が閉まっています。後で再試行します")
    else:
        raise
```

---

## プロのヒント

**ヒント1: 後の操作のためにチケットを保存する**
```python
# ポジションを建ててチケットを保存
ticket = await sugar.buy_market(volume=0.1)

# 後で: この特定のポジションを決済する
await sugar.close_position(ticket)
```

**ヒント2: マジックナンバーで取引をグループ化する**
```python
# 戦略1の取引はマジック 1000 を使用
ticket1 = await sugar.buy_market(magic=1000)

# 戦略2の取引はマジック 2000 を使用
ticket2 = await sugar.buy_market(magic=2000)

# マジックナンバーでフィルタして戦略1の取引のみを決済する
```

**ヒント3: 建てる前に価格を確認する**
```python
# エントリー価格が妥当か検証する
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# spread が妥当な場合のみ取引する
if spread < 0.0005:  # EURUSD の場合5 pips
    ticket = await sugar.buy_market()
else:
    print(f"spread が広すぎます: {spread}")
```

---

## 📚 関連項目

- [sell_market](sell_market.md) - 成行で SELL ポジションを建てる
- [buy_limit](buy_limit.md) - BUY LIMIT 指値注文を出す
- [buy_stop](buy_stop.md) - BUY STOP 逆指値注文を出す
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP 付きで BUY する
- [close_position](../6.%20Position_Management/close_position.md) - チケットでポジションを決済する
