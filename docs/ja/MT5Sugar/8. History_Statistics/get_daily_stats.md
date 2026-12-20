# 日次統計を取得 (`get_daily_stats`)

> **Sugar メソッド:** 特定の日の包括的な取引統計を返します。

**API 情報:**

* **メソッド:** `sugar.get_daily_stats(target_date)`
* **戻り値:** 完全な統計を持つ `DailyStats` データクラス
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | いいえ | `None` | 統計を取得する日付（None = 今日） |

---

## 戻り値

以下のフィールドを持つ `DailyStats` データクラス:

| フィールド | 型 | 説明 |
|-------|------|-------------|
| `date` | `date` | この統計の対象日 |
| `deals_count` | `int` | クローズされたポジションの数 |
| `profit` | `float` | 総損益（グロス） |
| `commission` | `float` | 支払った手数料の合計 |
| `swap` | `float` | swap（ロールオーバー）の合計 |
| `volume` | `float` | 取引した合計ロット数 |

**計算フィールド:**

- `net_profit = profit + commission + swap`（手動で計算）

---

## 🏛️ 基本事項

**機能:**

- 指定した日のクローズされたすべてのポジションを取得します
- 包括的な統計を計算します
- 構造化された DailyStats オブジェクトを返します
- 手数料と swap の内訳を含みます

**主な動作:**

- 日付が指定されなければ今日がデフォルトになります
- 最大 10,000 件のポジションを取得します
- 手数料は通常はマイナスです
- swap はプラスにもマイナスにもなります
- 約定がなくても統計を返します（すべてゼロ）

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_daily_stats()
    ↓ date を datetime の範囲に変換
    ↓ 呼び出し
MT5Service.get_positions_history()
    ↓ ポジションを反復
    ↓ profit, commission, swap, volume を合計
    ↓ DailyStats データクラスを返す
```

**呼び出しチェーン:**

1. Sugar は date を datetime の範囲（00:00:00 ～ 23:59:59）に変換します
2. Sugar はその日について Service.get_positions_history() を呼び出します
3. Sugar は history_positions を反復処理します
4. Sugar は profit、commission、swap、volume を合計します
5. 結果を持つ DailyStats データクラスを返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## 使用するタイミング

**`get_daily_stats()` を使う場面:**

- 完全な日次内訳が必要
- 手数料コストを追跡する
- 費用控除後の純利益を分析する
- 日次パフォーマンスレポート
- 取引量の分析

**使わない場面:**

- 総利益（グロス）だけが必要（`get_profit()` を使用）
- 約定の詳細が必要（`get_deals()` を使用）
- 複数日の統計が必要（複数回呼び出す）

---

## 🔗 例

### 例 1: 今日の完全な統計

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 今日の統計を取得
    stats = await sugar.get_daily_stats()

    # 純利益を計算
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date} の日次レポート:")
    print(f"  取引数: {stats.deals_count}")
    print(f"  取引量: {stats.volume} lots")
    print(f"  総利益（グロス）: ${stats.profit:.2f}")
    print(f"  手数料: ${stats.commission:.2f}")
    print(f"  swap: ${stats.swap:.2f}")
    print(f"  純利益: ${net_profit:.2f}")

# 出力:
# 2026-02-03 の日次レポート:
#   取引数: 12
#   取引量: 1.5 lots
#   総利益（グロス）: $180.50
#   手数料: $-15.30
#   swap: $-2.10
#   純利益: $163.10
```

### 例 2: 複数日を比較する

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 直近 5 日間を取得
    print("直近 5 日間のパフォーマンス:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} 取引, "
              f"${net:+.2f} 純 P&L")

# 出力:
# 直近 5 日間のパフォーマンス:
# 2026-02-03: 12 取引, $+163.10 純 P&L
# 2026-02-02: 8 取引, $-45.20 純 P&L
# 2026-02-01: 15 取引, $+220.50 純 P&L
```

### 例 3: コスト分析

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # 取引ごとのコストを計算
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"コスト分析:")
        print(f"  取引あたりの平均手数料: ${avg_commission:.2f}")
        print(f"  取引コストの合計: ${total_costs:.2f}")
        print(f"  総利益に対するコストの割合: {costs_pct:.1f}%")
```

---

## よくある落とし穴

**落とし穴 1: 手数料がマイナスであることを忘れる**
```python
stats = await sugar.get_daily_stats()

# エラー: 手数料はすでにマイナスなので、再度引かないでください
net_profit = stats.profit - stats.commission  # 間違い！

# 正しい: 手数料はマイナスなので、加算します
net_profit = stats.profit + stats.commission  # 正しい
```

**落とし穴 2: deals_count を確認しない**
```python
stats = await sugar.get_daily_stats()

# ゼロを確認せずに平均を計算する
avg_profit = stats.profit / stats.deals_count  # 約定がないと ZeroDivisionError
```

**解決策:** 常に先に deals_count を確認します
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**落とし穴 3: 履歴データが存在すると思い込む**
```python
# 口座が存在する前の日付を要求する
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# エラーではなく、すべてゼロを返します
```

**解決策:** データが存在するか確認します
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("この日付の取引はありません")
```

---

## プロのヒント

**ヒント 1: 純利益を計算するヘルパー**
```python
def calculate_net(stats):
    """DailyStats から純利益を計算します。"""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"純利益: ${net:.2f}")
```

**ヒント 2: 週次サマリー**
```python
from datetime import date, timedelta

async def weekly_summary():
    """週次統計を集計します。"""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # 直近 7 日間を取得
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"週次サマリー:")
    print(f"  取引数の合計: {total_deals}")
    print(f"  取引量の合計: {total_volume} lots")
    print(f"  純利益: ${net_profit:.2f}")
```

**ヒント 3: プロフィットファクターの計算**
```python
async def profit_factor():
    """プロフィットファクター（総利益 / 総損失）を計算します。"""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # 今月を取得
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"プロフィットファクター: {pf:.2f}")
    else:
        print("損失取引はありません")
```

---

## 📚 関連項目

- [get_deals](get_deals.md) - 履歴の約定を取得
- [get_profit](get_profit.md) - 期間の総利益（グロス）を取得
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 含み利益
