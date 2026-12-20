# SELL LIMIT 注文を出す (`sell_limit`)

> **Sugar メソッド:** 現在の価格より上で売るために SELL LIMIT 指値注文を出します。

**API 情報:**

* **メソッド:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **戻り値:** 注文のチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 入力パラメータ

| パラメータ | タイプ | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | 取引シンボル（指定しない場合はデフォルトを使用） |
| `volume` | `float` | いいえ | `0.01` | 注文のボリューム（lots） |
| `price` | `float` | はい | `0.0` | 指値価格（現在の BID より上である必要があります） |
| `comment` | `str` | いいえ | `""` | 注文コメント（ターミナルに表示される） |
| `magic` | `int` | いいえ | `0` | 注文識別用のマジックナンバー |

---

## 戻り値

| タイプ | 説明 |
|------|-------------|
| `int` | 注文のチケット番号（一意の識別子） |

**送出される例外:**

- `ValueError`: シンボルが指定されず、デフォルトも設定されていない場合
- `RuntimeError`: 注文の発注に失敗した場合（returned_code != 10009）

---

## 🏛️ 基本事項

**動作内容:**

- 保留中の SELL LIMIT 注文を作成します
- BID 価格が指定した水準まで上昇すると注文がトリガーされます
- トリガーされると自動的に SELL ポジションに変換されます
- 注文はトリガーまたはキャンセルされるまで保留のままです

**主な挙動:**

- SELL LIMIT 価格は現在の BID より上である必要があります
- 注文は指定価格以上（有利な価格）でのみ約定します
- より高い価格で売るために使用します（戻り売り）
- スリッページを使用しません（指値注文は正確な価格で約定）

---

## ⚡ 内部動作

```
MT5Sugar.sell_limit()
    ↓ OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が TMT5_ORDER_TYPE_SELL_LIMIT で OrderSendRequest を構築します
2. Sugar がリクエストとともに Service.place_order() を呼び出します
3. Service がそれを Account.order_send() に転送します
4. Account がターミナルに gRPC リクエストを送信します
5. Sugar が returned_code == 10009（TRADE_RETCODE_DONE）を検証します
6. result.order から注文のチケットを返します
7. 価格に達するまで、注文はターミナルで保留のままになります

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `sell_limit()` を使用します:**

- より高い価格で売りたいとき（ラリーを待つ）
- 価格が水準に達する前にエントリーを計画するとき
- 価格が上昇してから下落すると予想するとき（天井で売る）
- 戻り売り戦略を実装するとき

**次の場合は使用しないでください:**

- 即座のポジションが必要なとき（`sell_market()` を使用）
- 現在の価格より下で売りたいとき（`sell_stop()` を使用）
- 価格が指値の水準に達しない可能性があるとき（成行注文を検討）

---

## 🔗 例

### 例1: 基本的な SELL LIMIT 注文

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の BID: 1.0850
    # 1.0860（現在の価格より上）に SELL LIMIT を出す
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT 注文を出しました: #{ticket}")

# 出力:
# SELL LIMIT 注文を出しました: #123456792
```

### 例2: 利益確定の目標

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # まず BUY ポジションを建てる
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY ポジション: #{buy_ticket}")

    # 利益確定の目標として SELL LIMIT 注文を設定
    # 現在の価格: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # 利益確定 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # 利益確定 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # 利益確定 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"利益目標 #{ticket}（価格 {price}）")
```

### 例3: レジスタンス水準での売り

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 既知のレジスタンス水準
    resistance = 1.0900

    # 現在の価格
    bid = await sugar.get_bid()

    # レジスタンスより下の場合のみ注文を出す
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"レジスタンス {resistance} に SELL LIMIT: #{ticket}")

        # レジスタンスまでの距離
        pips_away = (resistance - bid) / 0.0001
        print(f"レジスタンスまで {pips_away:.1f} pips")
    else:
        print("すでにレジスタンス水準を上回っています")
```

---

## よくある落とし穴

**落とし穴1: 現在の BID より下の価格**
```python
# エラー: SELL LIMIT は現在の価格より上である必要があります
# 現在の BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # 現在の価格より下
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**解決策:** 指値価格が現在の BID より上であることを確認します
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860（現在より上）
ticket = await sugar.sell_limit(price=limit_price)
```

**落とし穴2: BUY の決済との混同**
```python
# 誤り: SELL LIMIT が BUY ポジションを決済すると考える
buy_ticket = await sugar.buy_market()

# これは BUY ポジションを決済しません
# 新しい保留中の SELL LIMIT 注文を作成します
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY ポジションを決済するには、次を使用します:
await sugar.close_position(buy_ticket)
```

**落とし穴3: 現在の価格から離れすぎている**
```python
# 価格が離れすぎていると、注文が約定しないことがあります
bid = await sugar.get_bid()  # 1.0850

# 500 pips 上に出す（達しない可能性あり）
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# 注文は無期限に保留のままになる
```

**解決策:** 現実的な価格目標を使用します
```python
bid = await sugar.get_bid()

# 妥当な目標: 20～50 pips 上
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## プロのヒント

**ヒント1: グリッド売り戦略**
```python
# 現在の価格より上に複数の SELL LIMIT 注文を出す
bid = await sugar.get_bid()

# 10 pips ごとにグリッドを作成
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10、+20、+30、+40、+50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"グリッド水準 {i}: {price}")
```

**ヒント2: サポート/レジスタンスと組み合わせる**
```python
# テクニカル分析: レジスタンスに注文を出す
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# 上にある最も近いレジスタンスに SELL LIMIT を出す
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"レジスタンスに注文を出しました: {level}")
        break
```

---

## 📚 関連項目

- [buy_limit](buy_limit.md) - BUY LIMIT 指値注文を出す
- [sell_stop](sell_stop.md) - SELL STOP 逆指値注文を出す
- [sell_market](sell_market.md) - SELL ポジションを即座に建てる
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SL/TP 付きの SELL LIMIT
