# 履歴の約定を取得 (`get_deals`)

> **Sugar メソッド:** 指定した期間のクローズされたポジション（約定）を取得します。

**API 情報:**

* **メソッド:** `sugar.get_deals(period, from_date, to_date)`
* **戻り値:** クローズされたポジションオブジェクトのリスト
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | いいえ | `Period.TODAY` | 期間の enum（TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM） |
| `from_date` | `Optional[date]` | いいえ | `None` | 開始日（period=CUSTOM の場合は必須） |
| `to_date` | `Optional[date]` | いいえ | `None` | 終了日（period=CUSTOM の場合は必須） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `List` | クローズされたポジションオブジェクトのリスト（約定がなければ空のリスト） |

---

## 🏛️ 基本事項

**機能:**

- 履歴からクローズされたポジションを取得します
- Period enum による定義済みの期間をサポートします
- 完全なポジションの詳細を返します（ticket、symbol、profit、commission、swap など）
- 1 回のリクエストで最大 10,000 件のポジションを取得します

**主な動作:**

- positions_history を使用します（profit/commission/swap を含む）
- オープン時刻の昇順で並べ替えられます
- 約定がなければ空のリストを返します
- CUSTOM 期間には from_date と to_date が必要です

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_deals()
    ↓ period を datetime の範囲に変換
MT5Sugar._get_period_range()
    ↓ 呼び出し
MT5Service.get_positions_history()
    ↓ 呼び出し
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar は Period enum を datetime の範囲に変換します
2. Sugar は日付範囲を指定して Service.get_positions_history() を呼び出します
3. Service は Account.positions_history() へ転送します
4. Account はターミナルへ gRPC リクエストを送信します
5. history_positions のリストを返します（最大 10,000 件）

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## 便利メソッド

以下のメソッドはすべて、異なる期間で内部的に `get_deals()` を呼び出します:

```python
# 今日の約定
deals = await sugar.get_deals_today()
# 次と同じ: await sugar.get_deals(Period.TODAY)

# 昨日の約定
deals = await sugar.get_deals_yesterday()
# 次と同じ: await sugar.get_deals(Period.YESTERDAY)

# 今週の約定（月曜から今日まで）
deals = await sugar.get_deals_this_week()
# 次と同じ: await sugar.get_deals(Period.THIS_WEEK)

# 今月の約定
deals = await sugar.get_deals_this_month()
# 次と同じ: await sugar.get_deals(Period.THIS_MONTH)

# カスタムの日付範囲
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# 次と同じ: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 使用するタイミング

**`get_deals()` を使う場面:**

- 取引履歴を分析する
- 統計を計算する（勝率、平均利益など）
- 過去の取引を見直す
- 取引日誌を作成する

**使わない場面:**

- 利益の合計だけが必要（`get_profit()` を使用）
- 現在の開いているポジションが必要（`get_open_positions()` を使用）
- リアルタイムデータが必要（これは履歴です）

---

## 🔗 例

### 例 1: 今日の約定

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 今日の約定を取得
    deals = await sugar.get_deals(Period.TODAY)
    # または: deals = await sugar.get_deals_today()

    print(f"今日の約定: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"利益: ${deal.profit:.2f}")

# 出力:
# 今日の約定: 5
# #123456: EURUSD 0.1 lots, 利益: $12.50
# #123457: GBPUSD 0.05 lots, 利益: -$3.20
```

### 例 2: 今週のパフォーマンス

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 今週の約定を取得
    deals = await sugar.get_deals_this_week()

    if deals:
        # 統計を計算
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"今週のパフォーマンス:")
        print(f"  取引数の合計: {total_trades}")
        print(f"  勝率: {win_rate:.1f}%")
        print(f"  合計 P&L: ${total_profit:.2f}")
```

### 例 3: カスタム日付範囲の分析

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2024 年 1 月の約定を取得
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # または: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # シンボル別に分析
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("2024 年 1 月のシンボル別:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} 取引, ${profit:.2f}")
```

---

## よくある落とし穴

**落とし穴 1: CUSTOM 期間で from_date/to_date が欠けている**
```python
# エラー: CUSTOM には日付が必要です
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**解決策:** CUSTOM には常に日付を指定します
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**落とし穴 2: リストが空にならないと思い込む**
```python
# エラー: 約定がないとクラッシュします
deals = await sugar.get_deals_today()
first_deal = deals[0]  # 空なら IndexError
```

**解決策:** リストが空かどうかを確認します
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("今日の約定はありません")
```

**落とし穴 3: 10,000 件のポジション上限を超える**
```python
# 1 年間すべての約定を取得
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# 最大 10,000 件のポジションを返します
```

**解決策:** 大きな日付範囲は分割します
```python
# 大きな範囲は月ごとに約定を取得
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## プロのヒント

**ヒント 1: 勝率を計算する**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"勝率: {win_rate:.1f}%")
```

**ヒント 2: 最良/最悪の取引を見つける**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"最良の取引: #{best.ticket} ${best.profit:.2f}")
    print(f"最悪の取引: #{worst.ticket} ${worst.profit:.2f}")
```

**ヒント 3: 取引あたりの平均利益**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"取引あたりの平均: ${avg_profit:.2f}")
```

---

## 📚 関連項目

- [get_profit](get_profit.md) - 期間の合計利益を取得
- [get_daily_stats](get_daily_stats.md) - 包括的な日次統計
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - 現在のポジション
