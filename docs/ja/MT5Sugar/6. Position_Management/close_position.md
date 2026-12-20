# ポジションの全クローズ (`close_position`)

> **Sugar メソッド:** チケット番号で開いているポジションを 1 回の呼び出しでクローズします。

**API 情報:**

* **メソッド:** `sugar.close_position(ticket: int)`
* **戻り値:** クローズに成功した場合は `True`、それ以外は `False`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | はい | - | クローズするポジションのチケット番号 |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `bool` | ポジションがクローズされた場合は `True`（return_code == 10009）、それ以外は `False` |

---

## 🏛️ 基本事項

**機能:**

- チケット番号でポジション全体をクローズします
- 反対の成行注文を自動的に作成します（BUY→SELL、SELL→BUY）
- 成否を示すブール値を返します
- ターミナルからのリターンコードを検証します

**主な動作:**

- BUY ポジションは BID 価格で SELL してクローズします
- SELL ポジションは ASK 価格で BUY してクローズします
- クローズが失敗すると False を返します（例外は発生しません）
- 成功するとポジションはターミナルから削除されます

---

## ⚡ 内部の仕組み

```
MT5Sugar.close_position()
    ↓ OrderCloseRequest を構築
MT5Service.close_order()
    ↓ 呼び出し
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar は ticket を指定して OrderCloseRequest を作成します
2. Sugar は Service.close_order() を呼び出します
3. Service は Account.order_close() へ転送します
4. Account はターミナルへ gRPC リクエストを送信します
5. ターミナルはポジションをクローズするために反対の成行注文を作成します
6. Sugar は return_code == 10009（TRADE_RETCODE_DONE）を確認します
7. 成功時は True、失敗時は False を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## 使用するタイミング

**`close_position()` を使う場面:**

- ポジションを完全に手仕舞いする必要がある
- 利益確定や損切りを手動で行う
- ポジションの緊急クローズ
- 取引セッション終了時のクリーンアップ

**使わない場面:**

- 部分クローズを行いたい（`close_position_partial()` を使用）
- すべてのポジションをクローズしたい（`close_all_positions()` を使用）
- ポジションがすでにクローズされている

---

## 🔗 例

### 例 1: 基本的なポジションのクローズ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"オープンしたポジション: #{ticket}")

    # ポジションをクローズ
    success = await sugar.close_position(ticket)

    if success:
        print(f"ポジション #{ticket} を正常にクローズしました")
    else:
        print(f"ポジション #{ticket} のクローズに失敗しました")
```

### 例 2: 利益を確認してからクローズ

```python
async def close_with_profit_check():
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

    # 利益を監視
    while True:
        profit = await sugar.get_floating_profit()
        print(f"現在の利益: ${profit:.2f}")

        # 利益が $50 以上、または損失が $20 以上ならクローズ
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"${profit:.2f} でポジションをクローズしました")
                break
            else:
                print("クローズに失敗しました。再試行します...")

        await asyncio.sleep(5)
```

### 例 3: 複数ポジションのクローズ

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 複数のポジションをオープン
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"ポジション {i+1}: #{ticket}")

    # 各ポジションをクローズ
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"#{ticket} をクローズしました")
        else:
            print(f"#{ticket} に失敗しました")
```

---

## よくある落とし穴

**落とし穴 1: 戻り値を確認しない**
```python
# 悪い例: クローズが常に成功すると思い込む
await sugar.close_position(ticket)
# クローズが失敗した場合、ポジションはまだ開いているかもしれません！
```

**解決策:** 常に戻り値を確認します
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"ポジション {ticket} のクローズに失敗しました")
    # 失敗に対処（再試行、通知など）
```

**落とし穴 2: すでにクローズしたポジションをクローズしようとする**
```python
# ポジションをクローズ
await sugar.close_position(ticket)

# エラー: もう一度クローズしようとする
await sugar.close_position(ticket)  # False を返します
```

**解決策:** クローズ済みのポジションを記録します
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# 後で: クローズ前に確認
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**落とし穴 3: 市場状況を無視する**
```python
# 週末で市場がクローズしている
success = await sugar.close_position(ticket)  # False を返します
```

**解決策:** 取引時間を確認するか、適切に処理します
```python
success = await sugar.close_position(ticket)

if not success:
    # 市場のクローズ、接続の問題などの可能性があります
    print("クローズに失敗しました - 市場の状態を確認してください")
```

---

## プロのヒント

**ヒント 1: 堅牢性のために try-except と併用する**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("ポジションをクローズしました")
    else:
        print("クローズが False を返しました")

except Exception as e:
    print(f"クローズ中の例外: {e}")
```

**ヒント 2: ポジションの利益確認と組み合わせる**
```python
# クローズ前に最終的な利益を取得
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"利益 ${profit:.2f} でクローズしました")
```

**ヒント 3: マジックナンバーでポジションをクローズする**
```python
# すべてのポジションを取得
positions_data = await sugar._service.get_opened_orders()

# 特定のマジックナンバーのポジションのみをクローズ
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"マジック {magic_to_close} をクローズ: #{pos.ticket}")
```

---

## 📚 関連項目

- [close_all_positions](close_all_positions.md) - 開いているすべてのポジションをクローズ
- [close_position_partial](close_position_partial.md) - ポジションを部分的にクローズ
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY ポジションをオープン
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL ポジションをオープン
