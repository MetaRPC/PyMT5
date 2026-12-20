## positions_total — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `positions_total()` を使って、口座の**現在のオープンポジション数**を取得し、それを指定した目標値と比較する方法を示します。

このシナリオは、リスク管理やトレーディング状態の制御で典型的なものです:

* ポジションの最大数の制限
* 指定した数の取引の維持
* 口座の過負荷の制御

このメソッドは、現在の状態のソースとしてのみ使用します。

---

## メソッドのシグネチャ

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* このメソッドは非同期で、`await` を付けて呼び出します
* フィルターやパラメータを受け取りません
* **オープンポジションの数のみ**を返します
* チェックや比較は行いません

---

## 🧩 コード例 — ポジション数と目標値の比較

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] ちょうど目標どおり: {current} ポジション")
    elif difference > 0:
        print(f"[INFO] 目標より {abs(difference)} 多い ({current}/{target_positions})")
    else:
        print(f"[INFO] 目標より {abs(difference)} 少ない ({current}/{target_positions})")

    return result
```

この例では、指定した上限に対するトレーディング状態の実用的なチェックを示します。

---

## 🟢 詳細な説明

---

### 1️⃣ 現在のポジション数の取得

```python
data = await account.positions_total()
current = data.total_positions
```

このステップでは:

* 1回の非同期リクエストが実行されます
* サーバーは**オープン**ポジションの数を返します
* 追加の情報は送信されません

このメソッドは履歴ではなく現在の状態を返します。

---

### 2️⃣ 目標値との比較

```python
difference = current - target_positions
```

ここからユーザーロジックが始まります:

* 目標値からの乖離が計算されます
* 正の値は上限の超過を意味します
* 負の値はポジションの不足を意味します

---

### 3️⃣ ステータスの構成

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

ステータスは完全にユーザー定義です:

* `exact` — 現在の数が目標と一致する
* `above` — 必要よりポジションが多い
* `below` — 必要よりポジションが少ない

API は結果を解釈しません。

---

### 4️⃣ 結果への反応

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

このステップでは:

* 意思決定が行われます
* ログ記録が行われます
* 必要であれば、ここにトレーディングロジック（ポジションのクローズ/オープン）を置くこともできます

---

### 5️⃣ 集約結果の返却

```python
return result
```

この関数は、すでに解釈済みの状態を含む構造体を返します。

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`positions_total()`**:

* オープンポジションの数のみを返します
* 「目標」や「上限」が何を意味するかを知りません
* 意思決定を行いません

**ユーザーコード**:

* 目標値を設定します
* 現在の状態を目標と比較します
* 結果を解釈します
* その後のアクションを実行します

---

## まとめ

この例は、シンプルながら重要な状態制御のパターンを示しています:

> **現在の値を取得する → 目標と比較する → 意思決定を行う**

`positions_total()` メソッドは口座の実際の状態を提供し、すべての制御と管理のロジックはユーザー側に実装されます。
