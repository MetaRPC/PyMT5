# チケットでポジションを取得 (`get_position_by_ticket`)

> **Sugar メソッド:** チケット番号で特定のポジションを返します。

**API 情報:**

* **メソッド:** `sugar.get_position_by_ticket(ticket)`
* **戻り値:** ポジションオブジェクト、見つからない場合は `None`
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | はい | - | 検索するポジションのチケット番号 |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `PositionInfo \| None` | 見つかった場合はポジションオブジェクト、見つからない場合は `None` |

---

## 🏛️ 基本事項

**機能:**

- 特定のチケット番号のポジションを検索します
- 見つかった場合は完全なポジション情報を返します
- ポジションが見つからない場合は `None` を返します
- 開いているすべてのポジションを検索します

**主な動作:**

- 見つからない場合は None を返します（例外ではありません）
- 開いているポジションのみを検索します（クローズ済みは対象外）
- 最初に一致したものを返します（チケットは一意です）
- すべてのフィールドを持つ完全なポジションオブジェクト

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_position_by_ticket()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ position_infos を反復
    ↓ ticket を照合
    ↓ ポジションまたは None を返す
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出します
2. Sugar は position_infos リストを反復処理します
3. 各 pos.ticket を対象の ticket と比較します
4. 一致したらポジションオブジェクトを返します
5. 一致がなければ None を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用するタイミング

**`get_position_by_ticket()` を使う場面:**

- 特定のポジションの詳細が必要
- 以前の操作から得たチケット番号がある
- 特定のポジションがまだ開いているか確認する
- 特定の取引を監視する

**使わない場面:**

- すべてのポジションが必要（`get_open_positions()` を使用）
- 存在のみを確認する（`has_open_position()` を使用）
- シンボル別のポジションが必要（`get_positions_by_symbol()` を使用）

---

## 🔗 例

### 例 1: ポジションの状態を確認する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ポジションをオープン
    ticket = await sugar.buy_market(volume=0.1)
    print(f"ポジション #{ticket} をオープンしました")

    # 後で: ポジションの詳細を取得
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"ポジションが見つかりました:")
        print(f"  シンボル: {position.symbol}")
        print(f"  ロット数: {position.volume}")
        print(f"  利益: ${position.profit:.2f}")
    else:
        print(f"ポジション #{ticket} が見つかりません（すでにクローズ済み？）")
```

### 例 2: 目標に達するまでポジションを監視する

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ポジションをオープン
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"ポジション #{ticket} を利益 ${target_profit} まで監視します")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("ポジションはクローズされました（SL/TP 到達または手動クローズ）")
            break

        print(f"現在の利益: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("目標に到達、ポジションをクローズします")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### 例 3: 複数のポジションを検証する

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 複数のポジションをオープン
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # 後で: すべてがまだ開いているか検証
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"まだ開いている: {len(still_open)}")
    print(f"クローズ済み: {len(closed)}")
```

---

## よくある落とし穴

**落とし穴 1: None を確認しない**
```python
# エラー: ポジションがクローズされているとクラッシュします
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # None なら AttributeError
```

**解決策:** 常に None を確認します
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("ポジションが見つかりません")
```

**落とし穴 2: 間違ったチケットを使用する**
```python
# 注文発注（保留中の注文）のチケット
order_ticket = await sugar.buy_limit(price=1.0840)

# エラー: 保留中の注文のチケット != ポジションのチケット
position = await sugar.get_position_by_ticket(order_ticket)
# 注文が約定するまで None を返します
```

**解決策:** 注文のチケットとポジションのチケットを区別します
```python
# 指値注文が約定すると、同じチケットでポジションになります
order_ticket = await sugar.buy_limit(price=1.0840)

# 注文が約定するのを待つ...
# その後ポジションになります
position = await sugar.get_position_by_ticket(order_ticket)
```

**落とし穴 3: きついループで繰り返し呼び出す**
```python
# 非効率: すべてのポジションを繰り返し取得する
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # 毎回すべてのポジションを取得します
    await asyncio.sleep(0.1)  # 1 秒あたり 10 回！
```

**解決策:** 妥当なポーリング間隔を使用します
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 5 秒に 1 回
```

---

## プロのヒント

**ヒント 1: ポジションデータをキャッシュする**

```python
# 繰り返しの検索を避ける
position = await sugar.get_position_by_ticket(ticket)

if position:
    # 複数の操作にキャッシュしたデータを使用
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**ヒント 2: 操作をまたいでポジションを追跡する**
```python
# ポジションをオープンして追跡
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# しばらくして
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"エントリーから {pips_moved:.1f} pips 動きました")
```

**ヒント 3: 複数のチケットを一括で確認する**

```python
async def check_tickets(sugar, tickets):
    """複数のチケットを効率的に確認します。"""
    # すべてのポジションを一度だけ取得
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # メモリ内で絞り込み
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# 使用例
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(tickets)} 件中 {len(positions)} 件のポジションが見つかりました")
```

---

## 📚 関連項目

- [get_open_positions](get_open_positions.md) - すべてのポジションを取得
- [get_positions_by_symbol](get_positions_by_symbol.md) - シンボルで絞り込み
- [has_open_position](has_open_position.md) - ポジションが存在するか確認
- [close_position](../6.%20Position_Management/close_position.md) - ポジションをクローズ
