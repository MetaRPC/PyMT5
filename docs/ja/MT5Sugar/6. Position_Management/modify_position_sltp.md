# ポジションの SL/TP を変更 (`modify_position_sltp`)

> **Sugar メソッド:** 開いているポジションの Stop Loss や Take Profit を変更します。

**API 情報:**

* **メソッド:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **戻り値:** 変更に成功した場合は `True`、それ以外は `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | はい | - | ポジションのチケット番号 |
| `sl` | `Optional[float]` | いいえ | `None` | 新しい Stop Loss 価格（None で現在値を維持） |
| `tp` | `Optional[float]` | いいえ | `None` | 新しい Take Profit 価格（None で現在値を維持） |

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

- チケットで現在のポジションを取得します
- Stop Loss や Take Profit を変更します
- 変更しない値は保持します
- ターミナルで変更を検証します

**主な動作:**

- `None` を渡すと現在の SL や TP を変更せずに維持します
- ブローカーの最小ストップレベルを守る必要があります
- SL/TP はポジションの方向に対して有効である必要があります
- 変更が失敗すると False を返します

---

## ⚡ 内部の仕組み

```
MT5Sugar.modify_position_sltp()
    ↓ ポジションを取得
MT5Service.get_opened_orders()
    ↓ ポジションを見つけ、現在の SL/TP を保持
    ↓ OrderModifyRequest を構築
MT5Service.modify_order()
    ↓ 呼び出し
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() ですべてのポジションを取得します
2. Sugar はチケットが一致するポジションを探します
3. 見つからない場合は ValueError を発生させます
4. 新しい値が None の場合、Sugar は現在の SL/TP を保持します
5. Sugar は ticket と新しい SL/TP で OrderModifyRequest を作成します
6. Sugar は Service.modify_order() を呼び出します
7. Service は Account.order_modify() へ転送します
8. returned_code == 10009 の場合は True、それ以外は False を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## 使用するタイミング

**`modify_position_sltp()` を使う場面:**

- ポジションが利益方向に動いた後に Stop Loss を調整する
- ポジションを開いた後に Take Profit を設定する
- トレーリングストップ戦略を実装する
- リスク管理の調整を行う

**使わない場面:**

- SL のみを変更したい（明確さのため `modify_position_sl()` を使用）
- TP のみを変更したい（明確さのため `modify_position_tp()` を使用）
- ポジションがすでにクローズされている

---

## 🔗 例

### 例 1: 既存のポジションに SL/TP を追加する

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL/TP なしでポジションをオープン
    ticket = await sugar.buy_market(volume=0.1)
    print(f"オープンしたポジション: #{ticket}")

    # オープン後に SL/TP を追加
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss を 1.0800 に
        tp=1.0950   # Take Profit を 1.0950 に
    )

    if success:
        print("SL/TP を正常に追加しました")
    else:
        print("SL/TP の追加に失敗しました")

```

### 例 2: Stop Loss を建値に移動する

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850 で BUY ポジションをオープン
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 初期 SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # ポジションを監視
    while True:
        current_price = await sugar.get_bid()

        # 30 pips の利益で SL を建値に移動
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL をエントリー（建値）に移動
                tp=None          # TP は変更しない
            )

            if success:
                print("Stop Loss を建値に移動しました")
                break

        await asyncio.sleep(5)

```

### 例 3: トレーリングストップ

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY ポジションをオープン
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # 初期 SL 50 pips

    # 初期 SL を設定
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # ストップをトレーリング
    while True:
        current_price = await sugar.get_bid()

        # 最良価格を更新
        if current_price > best_price:
            best_price = current_price

            # 新しい SL を計算
            new_sl = best_price - trailing_distance

            # SL は上方向にのみ移動し、下げない
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL を {new_sl:.5f} にトレーリングしました")

        await asyncio.sleep(5)

```

---

## よくある落とし穴

**落とし穴 1: SL/TP の方向が間違っている**
```python
# 1.0850 でオープンした BUY ポジション
ticket = await sugar.buy_market()

# エラー: SL がエントリーより上、TP がエントリーより下（逆！）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # 間違い: SL がエントリーより上
    tp=1.0800   # 間違い: TP がエントリーより下
)
# 変更はおそらく失敗します
```

**解決策:** BUY は SL が下、TP が上であることを忘れないでください
```python
# 1.0850 の BUY ポジション
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # 正しい: SL がエントリーより下
    tp=1.0950   # 正しい: TP がエントリーより上
)
```

**落とし穴 2: ポジションが見つからない場合を処理しない**
```python
# ポジションがすでにクローズされている、またはチケットが無効
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**解決策:** まずポジションが存在するか確認します
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"ポジション {ticket} が見つかりません")
```

**落とし穴 3: SL/TP が現在価格に近すぎる**
```python
# ブローカーは最小 10 pips のストップレベルを要求する
bid = await sugar.get_bid()  # 1.0850

# エラー: SL がわずか 2 pips（ブローカーの最小は 10）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # 近すぎます！
)
# False を返します
```

**解決策:** ブローカーの最小ストップレベルを守ります
```python
bid = await sugar.get_bid()

# 少なくともブローカーの最小値（例: 10 pips）を使用
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips 離す
)
```

---

## プロのヒント

**ヒント 1: 必要なものだけを変更する**
```python
# SL のみを変更し、TP は変更しない
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# TP のみを変更し、SL は変更しない
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# 両方を変更
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**ヒント 2: 0 に設定して SL/TP を削除する**
```python
# Stop Loss と Take Profit を削除
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**ヒント 3: 複数ポジションを一括で変更する**
```python
# すべてのポジションの SL を変更
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # 利益の出ているすべてのポジションの SL を建値に移動
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # エントリー価格
            tp=None
        )
        print(f"ポジション #{pos.ticket} を建値に移動しました")
```

---

## 📚 関連項目

- [modify_position_sl](modify_position_sl.md) - Stop Loss のみを変更
- [modify_position_tp](modify_position_tp.md) - Take Profit のみを変更
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP 付きでオープン
- [close_position](close_position.md) - ポジションを完全にクローズ
