# SL/TP 付きで SELL LIMIT を出す (`sell_limit_with_sltp`)

> **Sugar メソッド:** Stop Loss と Take Profit を付けて SELL LIMIT 指値注文を出します。

**API 情報:**

* **メソッド:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **戻り値:** 注文のチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | いいえ | `None` | Stop Loss 価格（絶対価格） |
| `tp` | `Optional[float]` | いいえ | `None` | Take Profit 価格（絶対価格） |
| `sl_pips` | `Optional[float]` | いいえ | `None` | エントリーからの Stop Loss（pips、sl の代替） |
| `tp_pips` | `Optional[float]` | いいえ | `None` | エントリーからの Take Profit（pips、tp の代替） |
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

- 現在の価格より上に SELL LIMIT 注文を出します
- 保留中の注文に SL/TP を設定します
- 注文が約定すると、SL/TP が自動的に有効になります
- 絶対価格とエントリーからの pips の両方をサポートします

**主な挙動:**

- SELL LIMIT 価格は現在の BID より上である必要があります
- SL/TP はエントリー価格から計算されます（現在の価格ではありません）
- SELL: SL はエントリーより上、TP はエントリーより下
- pips の計算はエントリー価格を基準にします
- 価格に達するまで、注文は保留のままです

---

## ⚡ 内部動作

```
MT5Sugar.sell_limit_with_sltp()
    ↓ pips が指定された場合は取得
MT5Sugar.get_symbol_info()
    ↓ エントリー価格から SL/TP を計算
    ↓ SL/TP 付きの OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar がエントリー価格パラメータを検証します
2. sl_pips または tp_pips が指定された場合、point 値のためにシンボル情報を取得します
3. エントリー価格から SL/TP を計算します: SL = price + (pips × point × 10)、TP = price - (pips × point × 10)
4. TMT5_ORDER_TYPE_SELL_LIMIT と SL/TP を持つ OrderSendRequest を構築します
5. Service → Account → gRPC を通じて注文を送信します
6. 注文のチケットを返し、注文は保留のままです

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `sell_limit_with_sltp()` を使用します:**

- 自動的なリスク管理とともに、より高い価格で売りたいとき
- あらかじめ定義した SL/TP でエントリーを計画するとき
- 保護付きの戻り売り戦略
- 市場が動く前に注文を設定するとき

**次の場合は使用しないでください:**

- 即座のエントリーが必要なとき（`sell_market_with_sltp()` を使用）
- 注文の約定後に SL/TP を変更したいとき
- 価格が指値の水準に達しない可能性があるとき

---

## 🔗 例

### 例1: pips による保護付きの戻り売り

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の BID: 1.0850
    # SL/TP 付きで 1.0870 に SELL LIMIT を出す
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # エントリー 1.0870 より 50 pips 上
        tp_pips=100,  # エントリー 1.0870 より 100 pips 下
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT 注文: #{ticket}（1.0870）")
    print(f"約定時: SL=1.0920, TP=1.0770")
```

### 例2: レジスタンス水準でのエントリー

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

    # 1.0900 にレジスタンス
    resistance = 1.0900

    # 絶対的な SL/TP でレジスタンスに SELL LIMIT を出す
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL はレジスタンスより 30 pips 上
        tp=resistance - 0.0100,  # TP は 100 pips 下
        comment="Resistance rejection"
    )

    print(f"レジスタンス {resistance} に注文: #{ticket}")
```

### 例3: 利益確定のはしご

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # まず SELL ポジションを建てる
    sell_ticket = await sugar.sell_market(volume=0.3)

    # 次に利益確定の目標として SELL LIMIT 注文を出す
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: 0.1 を決済、SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: 0.1 を決済、SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: 0.1 を決済、SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"利益目標 #{ticket}（{entry}）")
```

---

## よくある落とし穴

**落とし穴1: エントリー価格が現在の BID より下**
```python
# エラー: SELL LIMIT は現在の価格より上である必要があります
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # 現在の BID より下
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**解決策:** 指値価格が現在の BID より上であることを確認します
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870（上）

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**落とし穴2: SELL の SL/TP の方向が逆**
```python
# エラー: SL がエントリーより下、TP がエントリーより上（逆！）
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # 誤り: エントリーより下
    tp=1.0900   # 誤り: エントリーより上
)
```

**解決策:** SELL = SL が上、TP が下
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # エントリーより上（1.0920）
    tp=entry - 0.0100   # エントリーより下（1.0770）
)
```

**落とし穴3: エントリーではなく現在の価格から計算する**
```python
# 誤り: SL/TP がエントリーではなく現在を基準になっている
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # 誤り: 現在から（1.0900）
    tp=bid - 0.0100   # 誤り: 現在から（1.0750）
)
# 注文が 1.0870 で約定すると、SL はわずか 30 pips しか離れていません！
```

**解決策:** pips を使用するか、エントリー価格から計算します
```python
entry = 1.0870

# オプション1: pips を使用（自動）
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # エントリーから 50 pips
    tp_pips=100   # エントリーから 100 pips
)

# オプション2: エントリーから計算
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # エントリーから
    tp=entry - 0.0100   # エントリーから
)
```

---

## プロのヒント

**ヒント1: 主要な水準にあらかじめ注文を出す**
```python
# 市場がレジスタンスに達する前に注文を出す
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} 件のレジスタンス注文を出しました")
```

**ヒント2: エントリー距離に基づく動的な SL**
```python
# 近い目標にはタイトな SL
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # 近い目標 = タイトな SL
    (1.0880, 40),  # 中程度の目標 = 中程度の SL
    (1.0900, 50)   # 遠い目標 = 広めの SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**ヒント3: ポジションの分割と組み合わせる**
```python
# 小さいポジションを建て、指値で追加する
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# 価格がレジスタンスまで上昇したら追加する
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips 上
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"初期: #{initial}, 追加: #{add_on}")
```

---

## 📚 関連項目

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP 付きの BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP 付きで成行 SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SL/TP なしの SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 約定後に SL/TP を変更する
