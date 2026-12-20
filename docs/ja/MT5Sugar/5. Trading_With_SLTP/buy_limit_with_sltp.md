# SL/TP 付きで BUY LIMIT を出す (`buy_limit_with_sltp`)

> **Sugar メソッド:** Stop Loss と Take Profit を付けて BUY LIMIT 指値注文を出します。

**API 情報:**

* **メソッド:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **戻り値:** 注文のチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | はい | `0.0` | 指値価格（現在の ASK より下である必要があります） |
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

- 現在の価格より下に BUY LIMIT 注文を出します
- 保留中の注文に SL/TP を設定します
- 注文が約定すると、SL/TP が自動的に有効になります
- 絶対価格とエントリーからの pips の両方をサポートします

**主な挙動:**

- BUY LIMIT 価格は現在の ASK より下である必要があります
- SL/TP はエントリー価格から計算されます（現在の価格ではありません）
- BUY: SL はエントリーより下、TP はエントリーより上
- pips の計算はエントリー価格を基準にします
- 価格に達するまで、注文は保留のままです

---

## ⚡ 内部動作

```
MT5Sugar.buy_limit_with_sltp()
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
3. エントリー価格から SL/TP を計算します: SL = price - (pips × point × 10)、TP = price + (pips × point × 10)
4. TMT5_ORDER_TYPE_BUY_LIMIT と SL/TP を持つ OrderSendRequest を構築します
5. Service → Account → gRPC を通じて注文を送信します
6. 注文のチケットを返し、注文は保留のままです

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `buy_limit_with_sltp()` を使用します:**

- 自動的なリスク管理とともに、より低い価格で買いたいとき
- あらかじめ定義した SL/TP でエントリーを計画するとき
- 保護付きの押し目買い戦略
- 市場が動く前に注文を設定するとき

**次の場合は使用しないでください:**

- 即座のエントリーが必要なとき（`buy_market_with_sltp()` を使用）
- 注文の約定後に SL/TP を変更したいとき
- 価格が指値の水準に達しない可能性があるとき

---

## 🔗 例

### 例1: pips による保護付きの押し目買い

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の ASK: 1.0850
    # SL/TP 付きで 1.0840 に BUY LIMIT を出す
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # エントリー 1.0840 より 50 pips 下
        tp_pips=100,  # エントリー 1.0840 より 100 pips 上
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT 注文: #{ticket}（1.0840）")
    print(f"約定時: SL=1.0790, TP=1.0940")
```

### 例2: サポート水準でのエントリー

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0820 にサポート
    support = 1.0820

    # 絶対的な SL/TP でサポートに BUY LIMIT を出す
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL はサポートより 30 pips 下
        tp=support + 0.0100,  # TP は 100 pips 上
        comment="Support bounce"
    )

    print(f"サポート {support} に注文: #{ticket}")
```

### 例3: 保護付きのグリッドトレーディング

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の ASK: 1.0850
    # 下に BUY LIMIT 注文のグリッドを出す
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"グリッド注文 #{ticket}（{entry_price}）")

    print(f"グリッド注文の合計: {len(tickets)}")
```

---

## よくある落とし穴

**落とし穴1: SL/TP の計算に現在の価格を使用する**
```python
# 誤り: SL/TP を現在の価格から計算する
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# エラー: SL/TP は現在（1.0850）ではなく、エントリー（1.0840）を基準にすべきです
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # 誤り: 現在の価格に基づく
    tp=ask + 0.0100   # 誤り: 現在の価格に基づく
)
```

**解決策:** SL/TP をエントリー価格から計算するか、pips を使用します
```python
entry_price = 1.0840

# オプション1: pips を使用（エントリーから自動計算）
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# オプション2: エントリー価格から計算
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # エントリーから
    tp=entry_price + 0.0100   # エントリーから
)
```

**落とし穴2: エントリー価格が現在の ASK より上**
```python
# エラー: BUY LIMIT は現在の価格より下である必要があります
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # 現在の ASK より上
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**解決策:** 指値価格が現在の ASK より下であることを確認します
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840（下）

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**落とし穴3: SL/TP の方向を忘れる**
```python
# エラー: SL がエントリーより上、TP がエントリーより下（逆！）
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # 誤り: エントリーより上
    tp=1.0830   # 誤り: エントリーより下
)
```

**解決策:** BUY = SL が下、TP が上
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # エントリーより下
    tp=entry + 0.0100   # エントリーより上
)
```

---

## プロのヒント

**ヒント1: すっきりした注文には pips を使用する**
```python
# pips はエントリーから正しい SL/TP を自動計算します
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 1.0790 になります
    tp_pips=100,  # 1.0940 になります
    comment="Clean setup"
)
```

**ヒント2: 既知の水準の前に注文を出す**
```python
# 経済指標カレンダー: 1.0820 にサポート
# 市場が水準に達する前に注文を出す
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# 価格が 1.0820 に下落するまで注文は待機する
```

**ヒント3: 後で注文の状態を確認する**
```python
# 注文を出す
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# 後で: 約定したか確認する
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"注文 #{ticket} は約定し、ポジションになりました")
        break

if not filled:
    print(f"注文 #{ticket} はまだ保留中です")
```

---

## 📚 関連項目

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP 付きの SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP 付きで成行 BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - SL/TP なしの BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 約定後に SL/TP を変更する
