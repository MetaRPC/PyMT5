## symbols_total — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbols_total()` を使って**取引シンボルの数**を取得し、それに基づいて Market Watch の使用状況を計算する方法を示します。

`symbols_total()` メソッドは数値、つまりシンボルの総数のみを返します。分析と解釈はすべてユーザーコード側で行われます。

---

## メソッドシグネチャ

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* メソッドは非同期であり、`await` を付けて呼び出します
* `selected_only=True` — Market Watch のシンボルのみをカウントします
* `selected_only=False` — サーバー上で利用可能なすべてのシンボルをカウントします
* メソッドは数値 `total` を持つオブジェクトを返します

---

## 🧩 コード例 — Market Watch 使用状況の計算

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch の使用状況:")
    print(f"  {total} 件中 {used} 件のシンボルを使用中 ({usage_pct:.1f}%)")

    return result
```

この例では、メソッドを異なるパラメータで 2 回呼び出し、シンボルの総数と Market Watch に追加されたシンボルの数を比較しています。

---

## 🟢 詳細な解説

---

### 1️⃣ シンボル総数の取得

```python
all_data = await account.symbols_total(selected_only=False)
```

このステップでは:

* 非同期呼び出しが 1 回行われます
* サーバーがプラットフォームで利用可能なすべてのシンボルの数を返します
* 値は `all_data.total` フィールドで取得できます

---

### 2️⃣ Market Watch のシンボル数の取得

```python
mw_data = await account.symbols_total(selected_only=True)
```

ここではメソッドを再び使用しますが、別のデータの範囲を対象とします:

* Market Watch に追加されたシンボルのみがカウントされます
* 結果も `mw_data.total` フィールドで返されます

---

### 3️⃣ 数値の抽出

```python
total = all_data.total
used = mw_data.total
```

この段階では:

* API はもう使用されません
* 以降は Python での通常の数値処理になります

---

### 4️⃣ 使用率の計算

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

ユーザーコードは:

* ゼロ除算を防ぎます
* Market Watch に追加されたシンボルの割合を計算します

---

### 5️⃣ 結果の作成

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` メソッドは数値のみを返し、結果の構造はすべてユーザー側で作成されます。

---

## 低レベルメソッドの役割

責任範囲は明確です:

**`symbols_total()`**:

* シンボル数を返します
* 値を比較しません
* 割合を計算しません
* 結論を導きません

**`calculate_mw_usage()`**:

* 異なるパラメータでメソッドを呼び出します
* 結果を比較します
* 計算を実行します
* 統計を作成します

---

## まとめ

この例は、低レベル API を扱うシンプルながら重要なパターンを示しています:

> **数値を取得 → 計算を実行 → 結果を解釈**

`symbols_total()` メソッドは基本的なデータを提供し、分析と結論はすべてユーザーコード側に残ります。
