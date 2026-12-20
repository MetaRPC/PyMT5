# ポジションの部分クローズ (`close_position_partial`)

> **Sugar メソッド:** 指定したロット数だけポジションの一部をクローズします。

**API 情報:**

* **メソッド:** `sugar.close_position_partial(ticket, volume)`
* **戻り値:** 部分クローズに成功した場合は `True`、それ以外は `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | はい | - | ポジションのチケット番号 |
| `volume` | `float` | はい | - | クローズするロット数（ポジションのロット数より小さい必要があります） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `bool` | 部分クローズに成功した場合は `True`（return_code == 10009）、それ以外は `False` |

**発生する例外:**

- ポジションが見つからない場合は `ValueError`
- volume >= ポジションのロット数の場合は `ValueError`

---

## 🏛️ 基本事項

**機能:**

- 開いているポジションの指定ロット数をクローズします
- 残りのロット数は元のポジションとして維持されます
- 指定したロット数の反対の成行注文を作成します
- 元のポジションのチケットはロット数が減った状態で残ります

**主な動作:**

- volume はポジションのロット数より小さい必要があります
- BUY ポジション: BID 価格で SELL してクローズします
- SELL ポジション: ASK 価格で BUY してクローズします
- 残りのポジションは同じチケット番号を保持します
- デフォルトで 10 points の slippage を使用します

---

## ⚡ 内部の仕組み

```
MT5Sugar.close_position_partial()
    ↓ ポジションを取得
MT5Service.get_opened_orders()
    ↓ volume < position.volume を検証
    ↓ 反対の注文タイプを判定
    ↓ 現在価格を取得
MT5Service.get_symbol_tick()
    ↓ OrderSendRequest（反対方向）を構築
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar はすべてのポジションを取得し、一致するチケットを探します
2. ポジションが見つからない場合は ValueError を発生させます
3. volume < position.volume を検証します（>= の場合は発生）
4. 反対の注文タイプを判定します（BUY→SELL、SELL→BUY）
5. 現在の tick 価格を取得します（SELL は BID、BUY は ASK）
6. 反対のオペレーションと部分的なロット数で OrderSendRequest を作成します
7. Service.place_order() を通じて注文を送信します
8. returned_code == 10009 の場合は True を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用するタイミング

**`close_position_partial()` を使う場面:**

- 目標値で部分的に利益確定する
- ポジションを段階的に縮小する
- ポジションを開いたままエクスポージャーを減らす
- 段階的な手仕舞い戦略を実装する

**使わない場面:**

- ポジション全体をクローズしたい（`close_position()` を使用）
- volume がポジションのロット数以上である
- ポジションがすでにクローズされている

---

## 🔗 例

### 例 1: 利益の半分を確定する

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot のポジションをオープン
    ticket = await sugar.buy_market(volume=0.10)
    print(f"オープンしたポジション: #{ticket}, 0.10 lots")

    # 利益を待つ（簡略化）
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # ポジションの半分をクローズ
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots をクローズ、0.05 lots が残っています")
    else:
        print("部分クローズに失敗しました")

```

### 例 2: 段階的な手仕舞い戦略

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.3 lot のポジションをオープン
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"ポジション: #{ticket}, 0.30 lots @ {entry_price}")

    # 3 段階で手仕舞い
    targets = [
        (entry_price + 0.0030, 0.10, "目標 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "目標 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "目標 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # 価格が目標に達するのを待つ
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lots をクローズ")
                    break

            await asyncio.sleep(5)

    print("すべての目標に到達、ポジションを完全にクローズしました")

```

### 例 3: 利益時のリスク低減

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ポジションをオープン
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pips の利益で 75% をクローズし、25% を伸ばす
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lots（75%）をクローズし、0.05 lots（25%）を残す
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% をクローズ、25% をトレーリングストップで伸ばします")

                # 残り 0.05 lots を建値に移動
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## よくある落とし穴

**落とし穴 1: volume が大きすぎる**
```python
# ポジションは 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# エラー: 0.10 以上はクローズできません
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**解決策:** 常にポジションのロット数より小さい値をクローズします
```python
# 全部ではなく一部をクローズ
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**落とし穴 2: 残りのロット数を把握していない**
```python
# 0.10 lots をオープン
ticket = await sugar.buy_market(volume=0.10)

# 0.05 lots をクローズ
await sugar.close_position_partial(ticket, volume=0.05)

# エラー: 0.06 はクローズできません（残りは 0.05 のみ）
await sugar.close_position_partial(ticket, volume=0.06)
```

**解決策:** 残りのロット数を追跡または確認します
```python
# クローズ前にポジションのロット数を確認
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"残りのロット数: {remaining}")

        # 残っている分だけクローズ
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**落とし穴 3: 複数回の部分クローズでロット数が更新されない**
```python
# 0.30 lots をオープン
ticket = await sugar.buy_market(volume=0.30)

# 段階的にクローズ
await sugar.close_position_partial(ticket, 0.10)  # 残り 0.20
await sugar.close_position_partial(ticket, 0.10)  # 残り 0.10
await sugar.close_position_partial(ticket, 0.10)  # 残り 0.00

# エラー: ポジションは完全にクローズされ、チケットはこれ以上の部分クローズに無効
await sugar.close_position_partial(ticket, 0.05)
```

**解決策:** ポジションがまだ存在するか確認します
```python
# 各部分クローズの後、ポジションが存在するか検証
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # ポジションがまだ存在するか確認
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("ポジションは完全にクローズされました")
```

---

## プロのヒント

**ヒント 1: 割合で段階的に縮小する**
```python
# 現在のポジションのロット数を取得
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # ポジションの 50% をクローズ
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% をクローズ: {close_volume} lots")
```

**ヒント 2: SL の調整と組み合わせる**
```python
# 部分クローズして SL を建値に移動
entry_price = 1.0850

# 50% をクローズ
await sugar.close_position_partial(ticket, volume=0.05)

# 残りの SL を建値に移動
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**ヒント 3: ピラミッド型の手仕舞い戦略**
```python
# ピラミッド方式で手仕舞い（最初に大きい量から）
total_volume = 0.30

exits = [
    (0.15, "50%"),  # 半分をクローズ
    (0.10, "33%"),  # 残りの 3 分の 1 をクローズ
    (0.05, "17%")   # 少量を伸ばす
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} をクローズ: {volume} lots")

    await asyncio.sleep(60)  # 手仕舞いの間に待機
```

---

## 📚 関連項目

- [close_position](close_position.md) - ポジション全体をクローズ
- [close_all_positions](close_all_positions.md) - すべてのポジションをクローズ
- [modify_position_sltp](modify_position_sltp.md) - SL/TP を変更
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY ポジションをオープン
