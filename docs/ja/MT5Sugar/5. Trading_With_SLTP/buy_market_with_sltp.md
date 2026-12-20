# SL/TP 付きで BUY ポジションを建てる (`buy_market_with_sltp`)

> **Sugar メソッド:** Stop Loss と Take Profit を付けて、成行で BUY ポジションを1回の呼び出しで建てます。

**API 情報:**

* **メソッド:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **戻り値:** ポジションのチケット番号（`int`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def buy_market_with_sltp(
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

- 現在の ASK 価格で BUY ポジションを建てます
- Stop Loss と Take Profit を自動的に設定します
- 絶対価格と pips 表記の両方をサポートします
- シンボルの point 値を使用して pips から SL/TP を計算します

**主な挙動:**

- BUY: SL はエントリーより下、TP はエントリーより上
- 絶対価格（sl、tp）または pips（sl_pips、tp_pips）を使用できます
- pips の計算: `price ± (pips × point × 10)`
- pips を使用する場合はシンボル情報を取得します
- デフォルトのスリッページ: 10 points

---

## ⚡ 内部動作

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar が現在の tick（ASK 価格）を取得します
2. sl_pips または tp_pips が指定された場合、point 値のためにシンボル情報を取得します
3. SL/TP 価格を計算します: SL = ask - (pips × point × 10)、TP = ask + (pips × point × 10)
4. stop_loss と take_profit フィールドを持つ OrderSendRequest を構築します
5. Service → Account → gRPC を通じて注文を送信します
6. 成功時にはチケット番号を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**次の場合に `buy_market_with_sltp()` を使用します:**

- エントリー時点からのリスク管理が必要なとき（SL/TP が必須）
- SL/TP を pips で設定したいとき（価格を計算するより簡単）
- 固定のリスク/リワードで自動化戦略を実装するとき
- 保護を付けたポジションを即座に建てる必要があるとき

**次の場合は使用しないでください:**

- 後で SL/TP を追加したいとき（`buy_market()` を使ってから `modify_position_sltp()`）
- 複雑な注文変更ロジックが必要なとき
- 最初は SL/TP が不要なとき

---

## 🔗 例

### 例1: pips を使用する（推奨）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL 50 pips、TP 100 pips で BUY を建てる
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss はエントリーより 50 pips 下
        tp_pips=100,  # Take Profit はエントリーより 100 pips 上
        comment="1:2 risk/reward"
    )

    print(f"BUY ポジションを建てました: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# 出力:
# BUY ポジションを建てました: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### 例2: 絶対価格を使用する

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 現在の価格を取得
    ask = await sugar.get_ask()  # 1.0850

    # 特定の SL/TP 価格で BUY を建てる
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss は 1.0800
        tp=1.0950,  # Take Profit は 1.0950
        comment="Support/Resistance levels"
    )

    print(f"{ask} で BUY")
    print(f"SL: 1.0800, TP: 1.0950")
```

### 例3: リスク管理戦略

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 固定リスク: 口座残高の 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% のリスク

    # 50 pip の SL に基づいてボリュームを計算
    # EURUSD の場合: 1 pip = 0.1 lot あたり $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # 簡略化

    # 1:2 のリスク/リワードで建てる
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # リワードは 2 倍
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"ポジション: #{ticket}")
    print(f"リスク: ${risk_amount:.2f}（${balance} の 1%）")
    print(f"ボリューム: {volume:.2f} lots")
```

---

## よくある落とし穴

**落とし穴1: pips と価格の混在**
```python
# エラー: sl/tp と sl_pips/tp_pips を混在させない
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # 絶対価格
    tp_pips=100     # pips
)
# 両方が使用され、tp_pips が tp を上書きします
```

**解決策:** 絶対価格か pips のどちらかを使用し、両方は使わないでください
```python
# オプション1: すべて pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# オプション2: すべて絶対価格
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**落とし穴2: BUY の SL/TP の方向が逆**
```python
# エラー: SL がエントリーより上、TP がエントリーより下（逆！）
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # 誤り: SL がエントリーより上
    tp=1.0800   # 誤り: TP がエントリーより下
)
# 注文はおそらく失敗するか、即座にトリガーされます
```

**解決策:** BUY は SL が下、TP が上、と覚えておきます
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # 正しい: SL はエントリーより下（50 pips）
    tp=1.0950   # 正しい: TP はエントリーより上（100 pips）
)
```

**落とし穴3: SL/TP がエントリーに近すぎる**
```python
# エラー: ブローカーの最小ストップ水準が守られていない
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # 近すぎる（ブローカーの最小は 10 pips）
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**解決策:** ブローカーの最小ストップ水準を確認します
```python
# 妥当な SL/TP 距離を使用する
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # ブローカーの最小より大きい
    tp_pips=40
)
```

---

## プロのヒント

**ヒント1: 手早く 1:2 のリスク/リワード比にする**
```python
# 1:2 の R/R にするために TP を SL の 2 倍に設定
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**ヒント2: シンボル間で一貫したリスクのために pips を使用する**
```python
# 同じ pip 値が異なるシンボルで機能する
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} ポジション: #{ticket}")
```

**ヒント3: 実際のリスク額を計算する**
```python
# 取引前に実際のドルリスクを確認する
sl_pips = 50
volume = 0.1

# EURUSD の場合: 1 pip ≈ 0.1 lot あたり $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"リスク: ${risk_dollars}（{volume} lots、{sl_pips} pip の SL）")

if risk_dollars <= 100:  # 最大リスクのチェック
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 関連項目

- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP 付きで SELL する
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP 付きの BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - SL/TP なしで BUY する
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 建てた後に SL/TP を変更する
