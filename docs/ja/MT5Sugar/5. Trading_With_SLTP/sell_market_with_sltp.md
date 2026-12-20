# SL/TP 付きで SELL ポジションを建てる (`sell_market_with_sltp`)

> **Sugar メソッド:** Stop Loss と Take Profit を付けて、成行で SELL ポジションを1回の呼び出しで建てます。

**API 情報:**

* **メソッド:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **戻り値:** ポジションのチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | いいえ | `0.01` | ポジションのボリューム（lots） |
| `sl` | `Optional[float]` | いいえ | `None` | Stop Loss 価格（絶対価格） |
| `tp` | `Optional[float]` | いいえ | `None` | Take Profit 価格（絶対価格） |
| `sl_pips` | `Optional[float]` | いいえ | `None` | Stop Loss（pips、sl の代替） |
| `tp_pips` | `Optional[float]` | いいえ | `None` | Take Profit（pips、tp の代替） |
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

- 現在の BID 価格で SELL ポジションを建てます
- Stop Loss と Take Profit を自動的に設定します
- 絶対価格と pips 表記の両方をサポートします
- シンボルの point 値を使用して pips から SL/TP を計算します

**主な挙動:**

- SELL: SL はエントリーより上、TP はエントリーより下
- 絶対価格（sl、tp）または pips（sl_pips、tp_pips）を使用できます
- pips の計算: SL = bid + (pips × point × 10)、TP = bid - (pips × point × 10)
- pips を使用する場合はシンボル情報を取得します
- デフォルトのスリッページ: 10 points

---

## ⚡ 内部動作

```
MT5Sugar.sell_market_with_sltp()
    ↓ 価格を取得
MT5Service.get_symbol_tick()
    ↓ pips が指定された場合は取得
MT5Sugar.get_symbol_info()
    ↓ SL/TP 価格を計算
    ↓ SL/TP 付きの OrderSendRequest を構築
MT5Service.place_order()
    ↓ 呼び出し
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar が現在の tick（BID 価格）を取得します
2. sl_pips または tp_pips が指定された場合、point 値のためにシンボル情報を取得します
3. SL/TP 価格を計算します: SL = bid + (pips × point × 10)、TP = bid - (pips × point × 10)
4. stop_loss と take_profit フィールドを持つ OrderSendRequest を構築します
5. Service → Account → gRPC を通じて注文を送信します
6. 成功時にはチケット番号を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `sell_market_with_sltp()` を使用します:**

- エントリー時点からのリスク管理が必要なとき（SL/TP が必須）
- SL/TP を pips で設定したいとき（価格を計算するより簡単）
- 固定のリスク/リワードで自動化戦略を実装するとき
- 定義されたリスクで価格の下落を予想するとき

**次の場合は使用しないでください:**

- 後で SL/TP を追加したいとき（`sell_market()` を使ってから `modify_position_sltp()`）
- 複雑な注文変更ロジックが必要なとき
- 最初は SL/TP が不要なとき

---

## 🔗 例

### 例1: pips を使用する（推奨）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL 50 pips、TP 100 pips で SELL を建てる
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss はエントリーより 50 pips 上
        tp_pips=100,  # Take Profit はエントリーより 100 pips 下
        comment="1:2 risk/reward"
    )

    print(f"SELL ポジションを建てました: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# 出力:
# SELL ポジションを建てました: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### 例2: 絶対価格を使用する

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の価格を取得
    bid = await sugar.get_bid()  # 1.0850

    # 特定の SL/TP 価格で SELL を建てる
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss は 1.0900（エントリーより上）
        tp=1.0750,  # Take Profit は 1.0750（エントリーより下）
        comment="Resistance/Support levels"
    )

    print(f"{bid} で SELL")
    print(f"SL: 1.0900, TP: 1.0750")
```

### 例3: 下降トレンド戦略

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 下降トレンドかを確認（簡略化）
    bid = await sugar.get_bid()

    # 継続を予想して SELL を建てる
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # タイトなストップ
        tp_pips=120,  # リワードは 3 倍
        comment="Downtrend continuation"
    )

    print(f"SELL ポジション: #{ticket}")
    print(f"リスク/リワード: 1:3")

    # ポジションを監視する
    floating_profit = await sugar.get_floating_profit()
    print(f"現在の P&L: ${floating_profit:.2f}")
```

---

## よくある落とし穴

**落とし穴1: SELL の SL/TP の方向が逆**
```python
# エラー: SL がエントリーより下、TP がエントリーより上（逆！）
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # 誤り: SL がエントリーより下
    tp=1.0900   # 誤り: TP がエントリーより上
)
# 注文はおそらく失敗するか、即座にトリガーされます
```

**解決策:** SELL は SL が上、TP が下、と覚えておきます
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 正しい: SL はエントリーより上（50 pips）
    tp=1.0750   # 正しい: TP はエントリーより下（100 pips）
)
```

**落とし穴2: BUY と SELL の SL/TP ロジックの混同**
```python
# BUY: SL が下、TP が上
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # エントリーより 50 pips 下
    tp_pips=100  # エントリーより 100 pips 上
)

# SELL: SL が上、TP が下（逆！）
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # エントリーより 50 pips 上
    tp_pips=100  # エントリーより 100 pips 下
)
```

**落とし穴3: 複数の取引に同じ絶対価格を使用する**
```python
# エラー: 市場が動いて、古い SL/TP 価格が無効
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 時間後、価格は 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # まだ有効だが非常に遠い（100 pips！）
    tp=1.0750   # すでに到達済み！ 注文は失敗する
)
```

**解決策:** 一貫した挙動のために pips を使用します
```python
# 現在の価格に関係なく機能する
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# 後でも、正しく機能する
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## プロのヒント

**ヒント1: エントリー改善を狙った追随型 SELL**
```python
# 価格が下落している場合、より良いエントリーを待つ
initial_bid = await sugar.get_bid()  # 1.0850

# 60 秒待つ
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# より良いエントリー（価格が下落した）
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**ヒント2: レジスタンス水準と組み合わせる**
```python
# レジスタンスより上に SL を置いてレジスタンスで売る
resistance = 1.0900
bid = await sugar.get_bid()

# レジスタンス付近の場合のみ取引する
if abs(bid - resistance) < 0.0010:  # 10 pips 以内
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL はレジスタンスより 10 pips 上
        tp=resistance - 0.0100,  # TP は 100 pips 下
        comment="Sell at resistance"
    )
```

**ヒント3: 複数ポジションで分割エントリーする**
```python
# 異なる TP 水準で複数の SELL ポジションを建てる
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP は 50、75、100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} 件の分割ポジションを建てました")
```

---

## 📚 関連項目

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP 付きで BUY する
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP 付きの SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SL/TP なしで SELL する
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 建てた後に SL/TP を変更する
