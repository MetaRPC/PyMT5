## order_history — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `order_history()` を使って、**指定した期間のトレーディング履歴データ**を取得し、クライアント側で**独自のトレード分析**を行う方法を示します。

このシナリオでは、このメソッドは次を算出するための生データのソースとして使用します:

* 勝ちトレードの件数
* 負けトレードの件数
* 勝率
* 合計の利益と損失

すべての分析ロジックはユーザーコードに実装されています。

---

## メソッドのシグネチャ

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* このメソッドは非同期で、`await` を付けて呼び出します
* `from_dt` / `to_dt` は履歴取得の時間範囲を定義します
* `items_per_page=0` はページングを無効にし、すべてのデータを一度に返します
* このメソッドは分析を一切行わずに履歴レコードを返します

---

## 🧩 コード例 — 勝ちトレードと負けトレードの分析

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """勝ちトレードと負けトレードを分析する"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("トレーディング統計:")
    print(f"  合計トレード数: {total_trades}")
    print(f"  勝ち: {wins} ({win_rate:.1f}%)")
    print(f"  負け: {losses}")
    print(f"  勝ちの利益: ${total_win_profit:.2f}")
    print(f"  負けの損益: ${total_loss_profit:.2f}")
    print(f"  純利益: ${result['net_profit']:+.2f}")

    return result
```

この例では、生の履歴データの上に構築された、ユーザーレベルの完全な分析ワークフローを示します。

---

## 🟢 詳細な説明

---

### 1️⃣ order_history メソッドの呼び出し

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

このステップでは:

* 1回の非同期リクエストが実行されます
* サーバーは指定した時間範囲内のすべての履歴レコードを返します
* フィルタリング、集約、分類は一切適用されません

結果は**生のトレーディング履歴データ**を表します。

---

### 2️⃣ カウンターとアキュムレーターの初期化

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

これらの変数はユーザーロジックの一部です:

* API は勝ち負けの統計を追跡しません
* すべてのカウンターは手動で初期化します

---

### 3️⃣ 履歴レコードの反復処理

```python
for item in data.history_data:
```

`history_data` は履歴レコードのリストです。

各レコードは異なるエンティティ（注文、約定など）を表す可能性があるため、何を処理するかはユーザーコードが判断する必要があります。

---

### 4️⃣ 約定済みの取引のみをフィルタリング

```python
if item.history_deal:
```

この例では:

* 約定済みの取引のみを分析します
* 約定を持たないレコードはスキップします

このフィルタリングルールは完全にユーザー定義です。

---

### 5️⃣ 利益によるトレードの分類

```python
profit = item.history_deal.profit
```

その後、利益の値を分類します:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API は何を勝ちや負けとするかを定義しません。

---

### 6️⃣ 最終的な統計の算出

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

エッジケースの処理を含め、すべての統計計算はユーザーコードで行われます。

---

### 7️⃣ 結果オブジェクトの構築

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

最終的な分析結果は、純粋にクライアント側で構築されるものです。

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`order_history()`**:

* トレーディングの履歴レコードを取得します
* 時間範囲でフィルタリングします
* 並べ替えとページングをサポートします
* データの分析や集約は行いません

**ユーザーコード**:

* どのレコードを処理するかを選択します
* 勝ち/負けのロジックを定義します
* 統計を計算します
* 分析結果を生成します

---

## まとめ

この例は、履歴データを扱うための標準的なパターンを示しています:

> **生の履歴を取得する → レコードをフィルタリングする → 結果を分析する → 統計を構築する**

`order_history()` メソッドは履歴データへのアクセスを提供し、すべての分析と意思決定のロジックはユーザー側に残ります。
