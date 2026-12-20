# SELL STOP 注文を出す (`sell_stop`)

> **Sugar メソッド:** 現在の価格より下で売るために SELL STOP 逆指値注文を出します（ブレイクダウンのエントリー）。

**API 情報:**

* **メソッド:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **戻り値:** 注文のチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def sell_stop(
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
| `price` | `float` | はい | `0.0` | ストップ価格（現在の BID より下である必要があります） |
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

- 保留中の SELL STOP 注文を作成します
- BID 価格が指定した水準まで下落すると注文がトリガーされます
- トリガーされると自動的に SELL ポジションに変換されます
- 注文はトリガーまたはキャンセルされるまで保留のままです

**主な挙動:**

- SELL STOP 価格は現在の BID より下である必要があります
- ブレイクダウン取引に使用します（価格がサポートを割ったら売る）
- ストップ価格に達すると成行で約定します（正確な価格ではありません）
- トレンドフォローやサポート割れの戦略に役立ちます

---

## ⚡ 内部動作

```
MT5Sugar.sell_stop()
    ↓ OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が TMT5_ORDER_TYPE_SELL_STOP で OrderSendRequest を構築します
2. Sugar がリクエストとともに Service.place_order() を呼び出します
3. Service がそれを Account.order_send() に転送します
4. Account がターミナルに gRPC リクエストを送信します
5. Sugar が returned_code == 10009（TRADE_RETCODE_DONE）を検証します
6. result.order から注文のチケットを返します
7. 価格がストップ水準に達するまで、注文は保留のままになります

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `sell_stop()` を使用します:**

- サポートを下抜けるブレイクダウンを取引するとき
- 下降トレンドに追随するとき（モメンタムを売る）
- 価格が方向を確認した場合のみエントリーしたいとき
- ブレイクダウン戦略を実装するとき

**次の場合は使用しないでください:**

- 即座のポジションが必要なとき（`sell_market()` を使用）
- より高い価格で売りたいとき（`sell_limit()` を使用）
- ストップに達する前に価格が反転する可能性があるとき
- レンジ相場のとき（だましのブレイクダウン）

---

## 🔗 例

### 例1: 基本的なブレイクダウンエントリー

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の BID: 1.0850
    # 1.0830 にサポート
    # サポートより下に SELL STOP を出す
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP 注文を出しました: #{ticket}")

# 出力:
# SELL STOP 注文を出しました: #123456794
```

### 例2: 複数のサポート水準

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の価格: 1.0850
    # 主要なサポート水準
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # 各サポートのわずかに下に SELL STOP を出す
        stop_price = support - 0.0005  # 5 pips 下

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP（価格 {stop_price}）: #{ticket}")

    print(f"ブレイクダウン注文の合計: {len(tickets)}")
```

### 例3: SELL STOP によるトレンドフォロー

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の安値を取得
    bid = await sugar.get_bid()

    # 現在の価格より 20 pips 下に SELL STOP を出す
    #（下降トレンドが続く場合のみエントリー）
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips 下

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"{stop_price} に SELL STOP（下降トレンドを確認）")
    print(f"注文: #{ticket}")
```

---

## よくある落とし穴

**落とし穴1: 現在の BID より上の価格**
```python
# エラー: SELL STOP は現在の価格より下である必要があります
# 現在の BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # 現在の価格より上
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**解決策:** ストップ価格が現在の BID より下であることを確認します
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830（現在より下）
ticket = await sugar.sell_stop(price=stop_price)
```

**落とし穴2: SELL STOP と SELL LIMIT の混同**
```python
# SELL LIMIT: 現在の価格より上で売る（より有利な価格）
# SELL STOP: 現在の価格より下で売る（ブレイクダウン）

# 現在の価格: 1.0850

# LIMIT: 価格が 1.0870 まで上昇したら売る
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: 価格が 1.0830 まで下落したら売る
sell_stop = await sugar.sell_stop(price=1.0830)
```

**落とし穴3: だましのブレイクダウン**
```python
# 価格がストップ水準に触れてから反転する
# 1.0830 で注文がトリガーされ、その後価格が 1.0850 に上昇
# 結果: 即座の損失

# 1.0830 にストップ注文を出す
ticket = await sugar.sell_stop(price=1.0830)
# 価格が 1.0829 に急落（注文をトリガー）
# 価格が 1.0850 に戻る（損失）
```

**解決策:** バッファを設けて、重要な水準を超えたところにストップを置きます
```python
# サポートを超えたところにバッファを追加
support = 1.0830
buffer = 0.0005  # 5 pips のバッファ

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## プロのヒント

**ヒント1: 日中の安値とともに使用する**
```python
# ブレイクダウン戦略: 前日の安値より下で売る
yesterday_low = 1.0835

# 5 pips 下に SELL STOP を出す
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**ヒント2: 複数の時間足と組み合わせる**
```python
# 複数の時間足のサポートより下に SELL STOP を出す
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# 最も強い（最も低い）サポートを使用
main_support = min(h4_support, h1_support, m15_support)

# 最も強いサポートより下に出す
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 関連項目

- [buy_stop](buy_stop.md) - BUY STOP 逆指値注文を出す
- [sell_limit](sell_limit.md) - SELL LIMIT 指値注文を出す
- [sell_market](sell_market.md) - SELL ポジションを即座に建てる
