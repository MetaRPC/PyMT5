## symbol_select — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_select()` を使って**Market Watch の内容を管理する**方法(シンボルの追加と削除)を示します。

この例では、あらかじめ定義したリスト以外のすべてのシンボルを Market Watch から取り除くという、実践的なタスクを実装します。

---

## メソッドシグネチャ

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* メソッドは非同期であり、`await` を付けて呼び出します
* `symbol` — 取引シンボル名
* `select=True` はシンボルを Market Watch に追加します
* `select=False` はシンボルを Market Watch から削除します
* メソッドは操作の結果を返します

---

## 🧩 コード例 — Market Watch のクリーンアップ

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"削除しました: {symbol}")

    print(f"Market Watch から {len(removed)} 件のシンボルを削除しました")
    return removed
```

この例は、表示されるシンボルリストを管理するための `symbol_select()` の実践的な使い方を示しています。

---

## 🟢 詳細な解説

---

### 1️⃣ 選択済みシンボル数の取得

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

このステップでは:

* Market Watch にあるシンボルの数をリクエストします
* この値は反復処理の境界として使用されます

---

### 2️⃣ インデックスによるシンボルの反復処理

```python
for i in range(total):
```

コードは、現在 Market Watch に追加されているすべてのシンボルを順番に反復処理します。

---

### 3️⃣ シンボル名の取得

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

このステップでは:

* インデックスからシンボル名を取得します
* その名前を削除の判断に使用します

---

### 4️⃣ Market Watch からのシンボル削除

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

シンボルが `keep_symbols` リストに含まれていない場合:

* `symbol_select()` が `select=False` で呼び出されます
* シンボルを Market Watch から削除するコマンドがターミナルに送信されます

---

### 5️⃣ 操作結果のチェック

```python
if data.success:
```

メソッドは `success` フラグを持つオブジェクトを返します:

* `True` — 操作は正常に完了しました
* `False` — 操作は完了しませんでした

結果をどう解釈するかはユーザーコードが判断します。

---

## 低レベルメソッドの役割

責任範囲は明確です:

**`symbol_select()`**:

* シンボルを Market Watch に追加または削除します
* 1 つの特定の操作を実行します
* 操作の結果を返します

**`cleanup_market_watch()`**:

* どのシンボルを残すかを決定します
* リストの反復処理を管理します
* 削除を判断します
* 結果を集約します

---

## まとめ

この例は、低レベル API を通じた状態管理のパターンを示しています:

> **現在の状態を取得 → 判断 → 状態を変更 → 結果をチェック**

`symbol_select()` メソッドはシンボルの追加または削除というアトミックな操作を実行し、Market Watch の管理ロジックはすべてユーザーコード側で実装されます。
