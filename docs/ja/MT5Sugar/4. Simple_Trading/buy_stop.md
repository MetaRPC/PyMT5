# BUY STOP 注文を出す (`buy_stop`)

> **Sugar メソッド:** 現在の価格より上で買うために BUY STOP 逆指値注文を出します（ブレイクアウトのエントリー）。

**API 情報:**

* **メソッド:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **戻り値:** 注文のチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def buy_stop(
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
| `price` | `float` | はい | `0.0` | ストップ価格（現在の ASK より上である必要があります） |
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

- 保留中の BUY STOP 注文を作成します
- ASK 価格が指定した水準まで上昇すると注文がトリガーされます
- トリガーされると自動的に BUY ポジションに変換されます
- 注文はトリガーまたはキャンセルされるまで保留のままです

**主な挙動:**

- BUY STOP 価格は現在の ASK より上である必要があります
- ブレイクアウト取引に使用します（価格がレジスタンスを突破したら買う）
- ストップ価格に達すると成行で約定します（正確な価格ではありません）
- トレンドフォロー戦略に役立ちます

---

## ⚡ 内部動作

```
MT5Sugar.buy_stop()
    ↓ OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が TMT5_ORDER_TYPE_BUY_STOP で OrderSendRequest を構築します
2. Sugar がリクエストとともに Service.place_order() を呼び出します
3. Service がそれを Account.order_send() に転送します
4. Account がターミナルに gRPC リクエストを送信します
5. Sugar が returned_code == 10009（TRADE_RETCODE_DONE）を検証します
6. result.order から注文のチケットを返します
7. 価格がストップ水準に達するまで、注文は保留のままになります

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `buy_stop()` を使用します:**

- レジスタンスを上抜けるブレイクアウトを取引するとき
- 上昇トレンドに追随するとき（モメンタムを買う）
- 価格が方向を確認した場合のみエントリーしたいとき
- ブレイクアウト戦略を実装するとき

**次の場合は使用しないでください:**

- 即座のポジションが必要なとき（`buy_market()` を使用）
- より低い価格で買いたいとき（`buy_limit()` を使用）
- ストップに達する前に価格が反転する可能性があるとき
- レンジ相場のとき（だましのブレイクアウト）

---

## 🔗 例

### 例1: 基本的なブレイクアウトエントリー

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の ASK: 1.0850
    # 1.0870 にレジスタンス
    # レジスタンスより上に BUY STOP を出す
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP 注文を出しました: #{ticket}")

# 出力:
# BUY STOP 注文を出しました: #123456793
```

### 例2: 複数のブレイクアウト水準

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の価格: 1.0850
    # 主要なレジスタンス水準
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # 各レジスタンスのわずかに上に BUY STOP を出す
        stop_price = resistance + 0.0005  # 5 pips 上

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP（価格 {stop_price}）: #{ticket}")

    print(f"ブレイクアウト注文の合計: {len(tickets)}")
```

### 例3: BUY STOP によるトレンドフォロー

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の高値を取得
    ask = await sugar.get_ask()

    # 現在の価格より 20 pips 上に BUY STOP を出す
    #（上昇トレンドが続く場合のみエントリー）
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips 上

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"{stop_price} に BUY STOP（上昇トレンドを確認）")
    print(f"注文: #{ticket}")
```

---

## よくある落とし穴

**落とし穴1: 現在の ASK より下の価格**
```python
# エラー: BUY STOP は現在の価格より上である必要があります
# 現在の ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # 現在の価格より下
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**解決策:** ストップ価格が現在の ASK より上であることを確認します
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870（現在より上）
ticket = await sugar.buy_stop(price=stop_price)
```

**落とし穴2: BUY STOP と BUY LIMIT の混同**
```python
# BUY LIMIT: 現在の価格より下で買う（より有利な価格）
# BUY STOP: 現在の価格より上で買う（ブレイクアウト）

# 現在の価格: 1.0850

# LIMIT: 価格が 1.0840 まで下落したら買う
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: 価格が 1.0870 まで上昇したら買う
buy_stop = await sugar.buy_stop(price=1.0870)
```

**落とし穴3: だましのブレイクアウト**
```python
# 価格がストップ水準に触れてから反転する
# 1.0870 で注文がトリガーされ、その後価格が 1.0850 に下落
# 結果: 即座の損失

# 1.0870 にストップ注文を出す
ticket = await sugar.buy_stop(price=1.0870)
# 価格が 1.0871 に急騰（注文をトリガー）
# 価格が 1.0850 に戻る（損失）
```

**解決策:** バッファを設けて、重要な水準を超えたところにストップを置きます
```python
# レジスタンスを超えたところにバッファを追加
resistance = 1.0870
buffer = 0.0005  # 5 pips のバッファ

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## プロのヒント

**ヒント1: Stop Loss と組み合わせる**
```python
# SL の計画とともに BUY STOP を出す
stop_price = 1.0870
stop_loss = 1.0850  # エントリーより 20 pips 下

# 注文を出す
ticket = await sugar.buy_stop(price=stop_price)

# 注文が約定（ポジション化）したら SL を追加する
# ポジションが開いたら監視して変更する
```

**ヒント2: 日中の高値とともに使用する**
```python
# ブレイクアウト戦略: 前日の高値より上で買う
yesterday_high = 1.0865

# 5 pips 上に BUY STOP を出す
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 関連項目

- [sell_stop](sell_stop.md) - SELL STOP 逆指値注文を出す
- [buy_limit](buy_limit.md) - BUY LIMIT 指値注文を出す
- [buy_market](buy_market.md) - BUY ポジションを即座に建てる
