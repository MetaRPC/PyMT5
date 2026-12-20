# 履歴の利益を取得 (`get_profit`)

> **Sugar メソッド:** 指定した期間の実現損益の合計を計算します。

**API 情報:**

* **メソッド:** `sugar.get_profit(period, from_date, to_date)`
* **戻り値:** 合計利益（float）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | 口座通貨建ての実現損益の合計（正 = 利益、負 = 損失） |

---

## 🏛️ 基本事項

**機能:**

- 期間のクローズされたポジションを取得します
- すべての約定の profit フィールドを合計します
- 実現 P&L の合計を返します
- 約定がなければ 0.0 を返します

**主な動作:**

- クローズされたポジションのみ（実現利益）
- 利益と損失の両方を含みます
- 手数料/swap は差し引きません（ネットには `get_daily_stats` を使用）
- 約定がなければ 0.0 を返します（None ではありません）

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_profit()
    ↓ 呼び出し
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ すべての約定の order.profit を合計
    ↓ 合計を返す
```

**呼び出しチェーン:**

1. Sugar は get_deals() を呼び出してポジションを取得します
2. Sugar はすべてのポジションの order.profit フィールドを合計します
3. 合計を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- get_deals を呼び出し: `src/pymt5/mt5_sugar.py:1437`

---

## 便利メソッド

以下のメソッドはすべて、異なる期間で内部的に `get_profit()` を呼び出します:

```python
# 今日の利益
profit = await sugar.get_profit_today()
# 次と同じ: await sugar.get_profit(Period.TODAY)

# 今週の利益（月曜から今日まで）
profit = await sugar.get_profit_this_week()
# 次と同じ: await sugar.get_profit(Period.THIS_WEEK)

# 今月の利益
profit = await sugar.get_profit_this_month()
# 次と同じ: await sugar.get_profit(Period.THIS_MONTH)

# カスタムの日付範囲
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 使用するタイミング

**`get_profit()` を使う場面:**

- 期間の利益を素早く確認する
- 日次/週次/月次のパフォーマンス追跡
- 期間ごとの収益性を比較する
- パフォーマンスレポート

**使わない場面:**

- 約定の詳細が必要（`get_deals()` を使用）
- 手数料/swap の内訳が必要（`get_daily_stats()` を使用）
- 含み利益が必要（`get_total_profit()` を使用）

---

## 🔗 例

### 例 1: 今日のパフォーマンス

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 今日の利益を取得
    profit = await sugar.get_profit(Period.TODAY)
    # または: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"今日の利益: ${profit:.2f}")
    elif profit < 0:
        print(f"今日の損失: ${abs(profit):.2f}")
    else:
        print("建値、または今日の取引なし")

# 出力:
# 今日の利益: $125.50
```

### 例 2: 週次の進捗追跡

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 今週の利益を取得
    weekly = await sugar.get_profit_this_week()

    # 割合を計算するために残高を取得
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"今週のパフォーマンス:")
    print(f"  利益: ${weekly:.2f}")
    print(f"  リターン: {weekly_pct:+.2f}%")
```

### 例 3: 月次比較

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 直近 3 か月を比較
    months = [
        ("1 月", date(2024, 1, 1), date(2024, 1, 31)),
        ("2 月", date(2024, 2, 1), date(2024, 2, 29)),
        ("3 月", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("月次パフォーマンス:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# 出力:
# 月次パフォーマンス:
#   1 月: $+250.30
#   2 月: $-45.20
#   3 月: $+180.50
```

---

## よくある落とし穴

**落とし穴 1: 含み利益と混同する**
```python
# get_profit() = 実現利益（クローズされたポジション）
realized = await sugar.get_profit_today()

# get_total_profit() = 含み利益（開いているポジション）
floating = await sugar.get_total_profit()

# これらは異なります！
print(f"実現: ${realized:.2f}")
print(f"含み: ${floating:.2f}")
```

**落とし穴 2: 0 ではなく None を期待する**
```python
# 取引がなければ None ではなく 0.0 を返します
profit = await sugar.get_profit_today()

if profit:  # 0.0 は falsy だが有効
    print("損益がありました")
```

**解決策:** 明示的に比較します
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"利益: ${profit:.2f}")
elif profit < 0:
    print(f"損失: ${abs(profit):.2f}")
else:
    print("取引なし、または建値")
```

**落とし穴 3: 手数料/swap を考慮しない**
```python
# get_profit() は order.profit フィールドのみを合計します
# 手数料と swap を個別に差し引きません
profit = await sugar.get_profit_today()
# これは総利益（グロス）であり、ネットではありません
```

**解決策:** 内訳には get_daily_stats を使用します
```python
stats = await sugar.get_daily_stats()
print(f"総利益（グロス）: ${stats.total_profit:.2f}")
print(f"手数料: ${stats.total_commission:.2f}")
print(f"swap: ${stats.total_swap:.2f}")
print(f"純利益: ${stats.net_profit:.2f}")
```

---

## プロのヒント

**ヒント 1: 日次の利益目標**
```python
# 日次の利益目標を設定
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"目標に到達: ${profit:.2f}")

    # その日の取引を停止
    await sugar.close_all_positions()
```

**ヒント 2: 今日と昨日を比較する**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"今日: ${today:.2f}")
print(f"昨日: ${yesterday:.2f}")
print(f"変化: ${change:+.2f}")
```

**ヒント 3: 曜日ごとの利益**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """曜日ごとの平均利益を計算します。"""
    from collections import defaultdict

    # 先月のデータを取得
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=月, 6=日
        by_weekday[weekday].append(deal.profit)

    days = ['月', '火', '水', '木', '金', '土', '日']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} 平均")
```

---

## 📚 関連項目

- [get_deals](get_deals.md) - 履歴の約定（ポジション）を取得
- [get_daily_stats](get_daily_stats.md) - 手数料/swap を含む包括的な日次統計
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 含み利益（開いているポジション）
