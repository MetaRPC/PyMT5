# MT5Account - ポジションと注文 - 概要

> オープンポジション、保留中の注文、過去のトレードデータを管理します。tick value を照会し、トレードのパフォーマンスを分析します。

## 📁 このセクションの内容

* **[positions_total](./positions_total.md)** - オープンポジションの **件数のみ**（軽量なチェック）。
* **[opened_orders](./opened_orders.md)** - すべての保留中の注文とオープンポジションの **完全な詳細**。
* **[opened_orders_tickets](./opened_orders_tickets.md)** - オープン中の注文/ポジションの **ticket ID のみ**（完全な詳細より軽量）。
* **[order_history](./order_history.md)** - 時間範囲内の **過去の注文と約定**（ページネーション対応）。
* **[positions_history](./positions_history.md)** - オープン時刻でフィルタリングした **過去のクローズ済みポジション**。
* **[tick_value_with_size](./tick_value_with_size.md)** - 複数のシンボルの **tick value と契約サイズ**（P/L 計算用）。

---

## 📚 ステップバイステップのチュートリアル

行ごとのコード解説付きの詳細な説明が必要ですか？これらのガイドをご覧ください:

* **[positions_total - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 平易な説明

* **positions_total** - いくつのポジションがオープンしているかの素早い **件数**（詳細なし）。
* **opened_orders** - すべての保留中の注文とオープンポジションの **完全なスナップショット** を取得します。
* **opened_orders_tickets** - **ticket ID のみ** を取得します（完全な詳細より効率的）。
* **order_history** - 日付範囲内の **過去の注文/約定** を取得します。
* **positions_history** - 損益データ付きの **クローズ済みポジション** を取得します。
* **tick_value_with_size** - pip あたりの利益を計算するための **tick value** を取得します。

> 目安: **件数のみ** が必要 - `positions_total()`、**ticket ID** が必要 - `opened_orders_tickets()`、**完全な詳細** が必要 - `opened_orders()`、**履歴** が必要 - `order_history()` または `positions_history()`。

---

## クイック選択

| 必要なもの                                            | 使用する関数               | 戻り値                       | 主な入力                              |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| オープンポジションの件数                             | `positions_total`         | PositionsTotalData（件数） | *(なし)*                            |
| オープン中の注文/ポジションの完全な詳細              | `opened_orders`           | OpenedOrdersData（リスト） | ソートモード（任意）                |
| オープン中の項目の ticket ID のみ                    | `opened_orders_tickets`   | ticket ID のリスト         | *(なし)*                            |
| 時間範囲内の過去の注文                               | `order_history`           | OrdersHistoryData          | from_dt, to_dt, ソートモード, ページ |
| 過去のクローズ済みポジション                         | `positions_history`       | PositionsHistoryData       | sort_type, オープン時刻範囲, ページ  |
| tick value と契約サイズ                              | `tick_value_with_size`    | TickValueWithSizeData      | シンボル名のリスト                  |

---

## ℹ️ 関連参照と注意点

* **positions_total** - ポジションが存在するかを確認する最速の方法（件数のみ、詳細なし）。
* **opened_orders と opened_orders_tickets の比較** - ID のみが必要な場合は、ペイロードを軽くするために tickets 版を使用します。
* **order_history と positions_history の比較** - order_history は注文/約定を取得し、positions_history はクローズ済みポジションを取得します。
* **ページネーション** - order_history と positions_history は大きなデータセット向けにページネーションをサポートします（page と size パラメータを使用）。
* **時間フィルタ** - order_history はクローズ時刻を使用し、positions_history はオープン時刻を使用します。
* **tick value** - pip/tick あたりの P/L を計算するために必要です。pip の変動と lot サイズを掛けます。
* **契約サイズ** - 主要な forex ペアでは通常 100,000、メタルでは 100 です（シンボルによって異なります）。

---

## 🟢 最小限のスニペット

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# オープンポジションの件数を取得する
data = await account.positions_total()
print(f"オープンポジション: {data.total_positions}")
```

```python
# すべてのオープン中の注文とポジションを取得する
data = await account.opened_orders()

print(f"保留中の注文: {len(data.opened_orders)}")
print(f"オープンポジション: {len(data.position_infos)}")

# ポジションを表示する
for pos in data.position_infos:
    print(f"ポジション #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# ticket ID のみを取得する（軽量）
data = await account.opened_orders_tickets()

print(f"注文の tickets: {data.opened_orders_tickets}")
print(f"ポジションの tickets: {data.opened_position_tickets}")
```

```python
# 直近 7 日間の注文履歴を取得する
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"注文の合計: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"約定: ${item.history_deal.profit:.2f}")
```

```python
# 直近 30 日間のクローズ済みポジションを取得する
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"クローズ済みポジション: {len(data.history_positions)}")
print(f"合計利益: ${total_profit:+.2f}")
```

```python
# シンボルの tick value を取得する
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick 値=${info.TradeTickValue:.2f}, "
          f"契約サイズ={info.TradeContractSize:.0f}")
```

```python
# 新しいポジションを開けるか確認する（ポジション上限）
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[警告] ポジションの上限に達しました！")
else:
    print(f"[OK] あと {max_positions - data.total_positions} 件のポジションを開けます")
```

```python
# 合計の含み P/L を計算する
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"合計の含み P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[警告] 口座はドローダウン中です")
```

```python
# 新しいポジションを監視する
async def monitor_positions(interval: float = 5.0):
    """ポジションの変化を監視する"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] 新しいポジション: #{ticket}")
        for ticket in closed:
            print(f"[-] クローズされたポジション: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# トレードのパフォーマンスを分析する
async def analyze_performance(days: int = 30):
    """直近 N 日間のトレードのパフォーマンスを分析する"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nパフォーマンス（直近 {days} 日間）:")
    print(f"  合計トレード数: {total}")
    print(f"  勝ち: {wins} ({win_rate:.1f}%)")
    print(f"  負け: {losses}")
    print(f"  純利益: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# ポジションサイジングのための pip あたりの利益を計算する
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """リスクに基づいてポジションサイズを計算する"""
    # tick value を取得する
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"シンボル {symbol} が見つかりません")

    info = data.symbol_tick_size_infos[0]

    # 1 lot と仮定
    profit_per_pip = info.TradeTickValue * 10  # 1 pip あたり 10 ticks

    # lot サイズを計算する
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"{symbol} のポジションサイジング:")
    print(f"  リスク: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  lot サイズ: {lots:.2f}")

    return lots

# 使い方:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 関連項目

* **口座情報:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 口座の残高、equity、レバレッジを取得する
* **シンボル情報:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - シンボルの価格とパラメータを取得する
* **トレード操作:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - トレードを発注し管理する
