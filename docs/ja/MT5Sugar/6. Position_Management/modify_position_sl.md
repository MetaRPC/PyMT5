# ポジションの Stop Loss のみを変更 (`modify_position_sl`)

> **Sugar メソッド:** ポジションの Stop Loss のみを変更する便利メソッドです。

**API 情報:**

* **メソッド:** `sugar.modify_position_sl(ticket, sl)`
* **戻り値:** 変更に成功した場合は `True`、それ以外は `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | はい | - | ポジションのチケット番号 |
| `sl` | `float` | はい | - | 新しい Stop Loss 価格 |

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

- Stop Loss 価格のみを変更します
- Take Profit は変更しません
- `modify_position_sltp()` をラップした便利メソッドです
- SL のみの変更をよりすっきりした構文で記述できます

**主な動作:**

- Take Profit は変更されません
- ブローカーの最小ストップレベルを守る必要があります
- SL はポジションの方向に対して有効である必要があります
- 内部的に `modify_position_sltp(ticket, sl=sl, tp=None)` を呼び出します

---

## ⚡ 内部の仕組み

```
MT5Sugar.modify_position_sl()
    ↓ 呼び出し
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ ポジションを取得
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest を構築
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar は sl パラメータと tp=None を指定して modify_position_sltp() を呼び出します
2. 完全なチェーンについては [modify_position_sltp](modify_position_sltp.md) を参照してください
3. Take Profit の値は現在のポジションから保持されます

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- 内部呼び出し: `src/pymt5/mt5_sugar.py:1196`

---

## 使用するタイミング

**`modify_position_sl()` を使う場面:**

- Stop Loss だけを変更したい
- トレーリングストップを実装する
- SL を建値に移動する
- Take Profit は変更したくない

**使わない場面:**

- SL と TP の両方を変更する必要がある（`modify_position_sltp()` を使用）
- TP のみを変更したい（`modify_position_tp()` を使用）

---

## 🔗 例

### 例 1: SL を建値に移動する

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850 でポジションをオープン
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pips の利益を待つ
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL を建値に移動（TP は元の目標のまま）
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL を建値に移動しました: {entry_price}")
                break

        await asyncio.sleep(5)

```

### 例 2: Stop Loss を狭める

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip の SL でオープン
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"初期 SL: {initial_sl}")

    # しばらくしてから 30 pips に狭める
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL を次に狭めました: {new_sl}")

```

### 例 3: シンプルなトレーリングストップ

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ポジションをオープン
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # 初期 SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # ストップをトレーリング
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL は上方向にのみ移動
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL をトレーリングしました: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## よくある落とし穴

**落とし穴 1: TP が変更されないことを忘れる**
```python
# ポジションの TP が 1.0950 だった場合、1.0950 のままになります
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP はまだ 1.0950 で、削除されていません
```

**解決策:** TP も変更するには modify_position_sltp() を使用します
```python
# 両方を変更
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**落とし穴 2: SL の方向が間違っている**
```python
# 1.0850 の BUY ポジション
ticket = await sugar.buy_market()

# エラー: SL がエントリー価格より上
await sugar.modify_position_sl(ticket, sl=1.0900)  # 間違った方向
```

**解決策:** BUY は SL をエントリーより下にすることを忘れないでください
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # 正しい
```

**落とし穴 3: 戻り値を確認しない**
```python
# 変更は失敗することがあります（ブローカーの制限など）
await sugar.modify_position_sl(ticket, sl=1.0800)
# 失敗した場合、SL は変更されていないかもしれません
```

**解決策:** 戻り値を確認します
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL の変更に失敗しました")
```

---

## プロのヒント

**ヒント 1: 0 に設定して SL を削除する**
```python
# Stop Loss を削除（TP は維持）
await sugar.modify_position_sl(ticket, sl=0.0)
```

**ヒント 2: すべてのポジションの SL を一括で変更する**
```python
# すべてのポジションを建値に移動
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL をエントリー価格に移動
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"ポジション #{pos.ticket} を建値に移動しました")
```

**ヒント 3: 段階的に SL を狭める**
```python
# 価格が動くにつれて SL を徐々に狭める
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # 段階的に狭く

for new_sl in stops:
    # より狭い SL が妥当になるまで価格を待つ
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL を {new_sl} に狭めました")
```

---

## 📚 関連項目

- [modify_position_tp](modify_position_tp.md) - Take Profit のみを変更
- [modify_position_sltp](modify_position_sltp.md) - SL と TP の両方を変更
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP 付きでオープン
- [close_position](close_position.md) - ポジションをクローズ
