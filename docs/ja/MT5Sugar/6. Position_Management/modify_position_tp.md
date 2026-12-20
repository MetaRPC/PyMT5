# ポジションの Take Profit のみを変更 (`modify_position_tp`)

> **Sugar メソッド:** ポジションの Take Profit のみを変更する便利メソッドです。

**API 情報:**

* **メソッド:** `sugar.modify_position_tp(ticket, tp)`
* **戻り値:** 変更に成功した場合は `True`、それ以外は `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | はい | - | ポジションのチケット番号 |
| `tp` | `float` | はい | - | 新しい Take Profit 価格 |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `bool` | 変更に成功した場合は `True`（return_code == 10009）、それ以外は `False` |

**発生する例外:**
- 指定したチケットのポジションが見つからない場合は `ValueError`

---

## 🏛️ 基本事項

**機能:**

- Take Profit 価格のみを変更します
- Stop Loss は変更しません
- `modify_position_sltp()` をラップした便利メソッドです
- TP のみの変更をよりすっきりした構文で記述できます

**主な動作:**

- Stop Loss は変更されません
- ブローカーの最小ストップレベルを守る必要があります
- TP はポジションの方向に対して有効である必要があります
- 内部的に `modify_position_sltp(ticket, sl=None, tp=tp)` を呼び出します

---

## ⚡ 内部の仕組み

```
MT5Sugar.modify_position_tp()
    ↓ 呼び出し
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ ポジションを取得
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest を構築
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar は tp パラメータと sl=None を指定して modify_position_sltp() を呼び出します
2. 完全なチェーンについては [modify_position_sltp](modify_position_sltp.md) を参照してください
3. Stop Loss の値は現在のポジションから保持されます

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- 内部呼び出し: `src/pymt5/mt5_sugar.py:1196`

---

## 使用するタイミング

**`modify_position_tp()` を使う場面:**

- Take Profit だけを変更したい
- 利益目標を延ばす
- TP のないポジションに TP を追加する
- Stop Loss は変更したくない

**使わない場面:**

- SL と TP の両方を変更する必要がある（`modify_position_sltp()` を使用）
- SL のみを変更したい（`modify_position_sl()` を使用）

---

## 🔗 例

### 例 1: ポジションに TP を追加する

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # TP なしでポジションをオープン
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # 最初は TP なし
    )

    print(f"オープンしたポジション: #{ticket}（SL のみ）")

    # 後で Take Profit を追加
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips の TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP を {tp_price} に追加しました")

```

### 例 2: 利益目標を延ばす

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 控えめな TP でオープン
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # 控えめな 1:1 のリスクリワード
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"初期 TP: {initial_tp}（50 pips）")

    # トレンドが続く場合、TP を延ばす
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP を 100 pips に延ばす
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP を {new_tp} に延ばしました（100 pips）")

```

### 例 3: ボラティリティに基づく動的な TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ポジションをオープン
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # 直近の値動きに基づいて TP を計算（簡略化）
    # 実際のシナリオでは ATR などのボラティリティ指標を使用します
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP を現在の Spread の 3 倍に設定
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"動的な TP を {tp_price} に設定しました")
        print(f"TP までの距離: {tp_distance:.5f}")

```

---

## よくある落とし穴

**落とし穴 1: SL が変更されないことを忘れる**
```python
# ポジションの SL が 1.0800 だった場合、1.0800 のままになります
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL はまだ 1.0800 で、削除されていません
```

**解決策:** SL も変更するには modify_position_sltp() を使用します
```python
# 両方を変更
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**落とし穴 2: TP の方向が間違っている**
```python
# 1.0850 の BUY ポジション
ticket = await sugar.buy_market()

# エラー: TP がエントリー価格より下
await sugar.modify_position_tp(ticket, tp=1.0800)  # 間違った方向
```

**解決策:** BUY は TP をエントリーより上にすることを忘れないでください
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # 正しい
```

**落とし穴 3: TP を近すぎる位置に設定する**
```python
# ブローカーは最小距離を要求する
bid = await sugar.get_bid()  # 1.0850

# エラー: TP がわずか 2 pips（ブローカーの最小は 10）
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False を返します
```

**解決策:** ブローカーの最小ストップレベルを守ります
```python
bid = await sugar.get_bid()

# 少なくともブローカーの最小値（例: 10 pips）を使用
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## プロのヒント

**ヒント 1: 0 に設定して TP を削除する**
```python
# Take Profit を削除（SL は維持）
await sugar.modify_position_tp(ticket, tp=0.0)
```

**ヒント 2: ポジションサイズに応じて TP を調整する**
```python
# ポジションが大きいほど TP を近くする（リスクを抑える）
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # 大きなポジション: 控えめな TP（50 pips）
        tp = pos.price_open + 0.0050
    else:
        # 小さなポジション: 積極的な TP（100 pips）
        tp = pos.price_open + 0.0100

    # BUY ポジションの場合
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**ヒント 3: 段階的な TP の調整**
```python
# ポジションが利益方向に動くにつれて TP を延ばす
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # 段階的な目標

for new_tp in tps:
    # 価格が現在の TP に近づくのを待つ
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP を {new_tp} に延ばしました")
```

---

## 📚 関連項目

- [modify_position_sl](modify_position_sl.md) - Stop Loss のみを変更
- [modify_position_sltp](modify_position_sltp.md) - SL と TP の両方を変更
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP 付きでオープン
- [close_position](close_position.md) - ポジションをクローズ
