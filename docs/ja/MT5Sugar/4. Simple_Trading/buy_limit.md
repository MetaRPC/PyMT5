# BUY LIMIT 注文を出す (`buy_limit`)

> **Sugar メソッド:** 現在の価格より下で買うために BUY LIMIT 指値注文を出します。

**API 情報:**

* **メソッド:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **戻り値:** 注文のチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def buy_limit(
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
| `price` | `float` | はい | `0.0` | 指値価格（現在の ASK より下である必要があります） |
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

- 保留中の BUY LIMIT 注文を作成します
- ASK 価格が指定した水準まで下落すると注文がトリガーされます
- トリガーされると自動的に BUY ポジションに変換されます
- 注文はトリガーまたはキャンセルされるまで保留のままです

**主な挙動:**

- BUY LIMIT 価格は現在の ASK より下である必要があります
- 注文は指定価格以上（有利な価格）でのみ約定します
- より低い価格で買うために使用します（押し目買い）
- スリッページを使用しません（指値注文は正確な価格で約定）

---

## ⚡ 内部動作

```
MT5Sugar.buy_limit()
    ↓ OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が TMT5_ORDER_TYPE_BUY_LIMIT で OrderSendRequest を構築します
2. Sugar がリクエストとともに Service.place_order() を呼び出します
3. Service がそれを Account.order_send() に転送します
4. Account がターミナルに gRPC リクエストを送信します
5. Sugar が returned_code == 10009（TRADE_RETCODE_DONE）を検証します
6. result.order から注文のチケットを返します
7. 価格に達するまで、注文はターミナルで保留のままになります

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `buy_limit()` を使用します:**

- より低い価格で買いたいとき（押し目を待つ）
- 価格が水準に達する前にエントリーを計画するとき
- 即時執行で spread を支払うのを避けたいとき
- 押し目買い戦略を実装するとき

**次の場合は使用しないでください:**

- 即座のポジションが必要なとき（`buy_market()` を使用）
- 現在の価格より上で買いたいとき（`buy_stop()` を使用）
- 価格が指値の水準に達しない可能性があるとき（成行注文を検討）

---

## 🔗 例

### 例1: 基本的な BUY LIMIT 注文

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の ASK: 1.0850
    # 1.0840（現在の価格より下）に BUY LIMIT を出す
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT 注文を出しました: #{ticket}")

# 出力:
# BUY LIMIT 注文を出しました: #123456791
```

### 例2: 複数の指値注文（グリッドトレーディング）

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の価格: 1.0850
    # 複数の水準に BUY LIMIT 注文を出す
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"注文 #{ticket}（価格 {price}）")

    print(f"出した注文の合計: {len(tickets)}")
```

### 例3: 条件付き指値注文

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の価格を取得
    ask = await sugar.get_ask()

    # 現在の価格より 20 pips 下に指値を出す
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips 下

    # 価格が妥当であることを確認
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"{limit_price} に BUY LIMIT を設定しました")
    else:
        print("計算された指値価格が不正です")
```

---

## よくある落とし穴

**落とし穴1: 現在の ASK より上の価格**
```python
# エラー: BUY LIMIT は現在の価格より下である必要があります
# 現在の ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # 現在の価格より上
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**解決策:** 指値価格が現在の ASK より下であることを確認します
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840（現在より下）
ticket = await sugar.buy_limit(price=limit_price)
```

**落とし穴2: 価格フォーマットの誤り**
```python
# エラー: 価格の代わりに pips を使用している
ticket = await sugar.buy_limit(price=20)  # 誤り: 20 は価格ではありません
```

**解決策:** pips ではなく実際の価格を使用します
```python
# まず現在の価格を取得
ask = await sugar.get_ask()  # 1.0850

# 目標価格を計算
target = ask - 0.0020  # EURUSD の場合 20 pips 下

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## プロのヒント

**ヒント1: 価格の精度にはシンボルの桁数を使用する**
```python
# 価格が正しい小数点以下の桁数になるようにする
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# 指値価格をシンボルの桁数に丸める
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**ヒント2: 保留中の注文を監視する**
```python
# 指値注文を出す
ticket = await sugar.buy_limit(price=1.0840)

# 注文がまだ保留中か、約定したかを確認する
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"注文 {ticket} はまだ保留中です")
        break
else:
    print(f"注文 {ticket} は約定しました（ポジションになりました）")
```

**ヒント3: Stop Loss と組み合わせる**
```python
# 指値注文を出し、約定したら SL で変更する
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# 注文の約定（ポジション化）を待つ
# その後ストップロスを追加する
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips の SL
    )
except ValueError:
    print("注文はまだ約定していません")
```

---

## 📚 関連項目

- [sell_limit](sell_limit.md) - SELL LIMIT 指値注文を出す
- [buy_stop](buy_stop.md) - BUY STOP 逆指値注文を出す
- [buy_market](buy_market.md) - BUY ポジションを即座に建てる
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP 付きの BUY LIMIT
