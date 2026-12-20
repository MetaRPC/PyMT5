# 成行で SELL ポジションを建てる (`sell_market`)

> **Sugar メソッド:** 現在の市場価格で SELL ポジションを1回の呼び出しで建てます。

**API 情報:**

* **メソッド:** `sugar.sell_market(symbol, volume, comment, magic)`
* **戻り値:** ポジションのチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def sell_market(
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

- ターミナルから現在の BID 価格を取得します
- SELL 成行注文リクエストを作成します
- 10 points のスリッページ許容範囲で注文を実行します
- 成功時にはチケット番号を返します

**主な挙動:**

- SELL = 価格が下落したときに利益
- BID 価格（低いほうの価格）を使用します
- デフォルトのスリッページ: 10 points
- 注文が失敗した場合は例外を送出します
- ポジションは成行で即座に建てられます

---

## ⚡ 内部動作

```
MT5Sugar.sell_market()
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
2. Sugar が TMT5_ORDER_TYPE_SELL で OrderSendRequest を構築します
3. Sugar がリクエストとともに Service.place_order() を呼び出します
4. Service がそれを Account.order_send() に転送します
5. Account がターミナルに gRPC リクエストを送信します
6. Sugar が returned_code == 10009（TRADE_RETCODE_DONE）を検証します
7. result.order からチケット番号を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `sell_market()` を使用します:**

- 価格が下落すると予想するとき
- 即座のポジション実行が必要なとき
- Stop Loss や Take Profit が不要なとき（シンプルなエントリー）
- 基本的な取引戦略を構築するとき

**次の場合は使用しないでください:**

- エントリー時に SL/TP が必要なとき（`sell_market_with_sltp()` を使用）
- 特定の価格でエントリーしたいとき（`sell_limit()` または `sell_stop()` を使用）
- 市場が閉まっている、または流動性が低いとき
- 価格の動きが速すぎるとき（指値・逆指値注文を検討）

---

## 🔗 例

### 例1: 基本的な SELL ポジション

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # デフォルトのボリューム（0.01 lot）で SELL ポジションを建てる
    ticket = await sugar.sell_market()
    print(f"ポジションを建てました: #{ticket}")

# 出力:
# ポジションを建てました: #123456790
```

### 例2: カスタムパラメータでの SELL

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD で 0.1 lot の SELL ポジションを建てる
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: チケット #{ticket}")
```

### 例3: ヘッジ戦略（BUY + SELL）

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # ヘッジのために反対のポジションを建てる
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"ヘッジを建てました: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # 監視して、後で利益が出ている側を決済する
        balance = await sugar.get_balance()
        print(f"残高: ${balance}")

    except RuntimeError as e:
        print(f"ヘッジに失敗しました: {e}")
```

---

## よくある落とし穴

**落とし穴1: BUY と SELL の混同**
```python
# 誤り: SELL がポジションを「決済するための売り」を意味すると考える
# SELL は価格の下落で利益を得る新しいポジションを建てます
ticket = await sugar.sell_market()  # 新しい SELL ポジションを建てる

# ポジションを決済するには、代わりに close_position() を使用する
await sugar.close_position(ticket)
```

**解決策:** SELL = ショートポジションを建てる、と覚えておきます
```python
# ショート（SELL）ポジションを建てる
sell_ticket = await sugar.sell_market()  # 価格が下落すれば利益

# そのポジションを決済する
await sugar.close_position(sell_ticket)
```

**落とし穴2: 頭の中で BID の代わりに ASK を使う**
```python
# SELL は BID 価格（低いほう）を使用します
# 現在の価格が BID=1.08430、ASK=1.08445 の場合
# SELL は 1.08430（BID）で建てられます
# 価格が 1.08430 を下回れば利益
```

**解決策:** SELL は BID を、BUY は ASK を使う、と覚えておきます
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL は BID で建てられる
sell_ticket = await sugar.sell_market()  # 1.08430 で建てられる
```

**落とし穴3: 利益の方向についての誤った期待**
```python
# 誤り: 価格が上昇したときに利益を期待する
ticket = await sugar.sell_market()
# 価格が 1.0843 → 1.0850 に動く
# 結果: 損失（利益ではない）

# 正しい: 価格が下落したときに利益
ticket = await sugar.sell_market()
# 価格が 1.0843 → 1.0835 に動く
# 結果: 利益
```

---

## プロのヒント

**ヒント1: SELL の前にトレンドを確認する**
```python
# トレンドのためのシンプルな移動平均クロスオーバー
current_price = await sugar.get_bid()

# 価格が移動平均を下回るとき（下降トレンド）に SELL
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**ヒント2: ポジション監視と組み合わせる**
```python
import asyncio

# SELL を建てて利益を監視する
ticket = await sugar.sell_market(volume=0.1)

# 目標に達するまでポジションの利益をポーリングする
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # ポジションはもう開いていない
    print(f"現在の利益: ${pos.profit:.2f}")

    # 利益目標に達したら決済する
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**ヒント3: SELL の前に spread チェックを使う**
```python
# 売る前に spread が狭いことを確認する
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD の場合2 pips
    ticket = await sugar.sell_market()
else:
    print(f"SELL には spread が広すぎます: {spread}")
```

---

## 📚 関連項目

- [buy_market](buy_market.md) - 成行で BUY ポジションを建てる
- [sell_limit](sell_limit.md) - SELL LIMIT 指値注文を出す
- [sell_stop](sell_stop.md) - SELL STOP 逆指値注文を出す
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP 付きで SELL する
- [close_position](../6.%20Position_Management/close_position.md) - チケットでポジションを決済する
