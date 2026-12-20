## symbol_is_synchronized — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_is_synchronized()` を使って**シンボルが使用可能な状態かどうか**を判定し、それに基づいてサーバーとのシンボル同期の待機を実装する方法を示します。

シンボルの同期とは、次のことを意味します:

* ターミナルがその銘柄のデータを読み込み済みであること
* そのシンボルで気配値、セッション、tick を取得できること

同期が完了する前は、多くの市場メソッドが空または不正なデータを返す場合があります。

---

## メソッドシグネチャ

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* メソッドは非同期であり、`await` を付けて呼び出します
* `symbol` — 取引シンボル名
* メソッドは同期フラグを持つオブジェクトを返します
* メソッドは同期を開始せず、現在の状態を報告するだけです

---

## 🧩 コード例 — シンボル同期の待機

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} は既に同期済みです")
        return True

    print(f"{symbol} を選択しています...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} は {attempt + 1} 回の試行で同期しました")
            return True

        print(f"試行 {attempt + 1}/{max_retries}: まだ待機中...")

    print(f"{max_retries} 回の試行後も {symbol} を同期できませんでした")
    return False
```

この例は、典型的なパターンを示しています:**チェック → 開始 → 待機 → 再チェック**。

---

## 🟢 詳細な解説

---

### 1️⃣ 現在の同期状態のチェック

```python
result = await account.symbol_is_synchronized(symbol)
```

このステップでは:

* 非同期呼び出しが 1 回行われます
* サーバーがそのシンボルが同期済みかどうかを報告します
* 結果は `result.synchronized` フィールドで取得できます

値が `True` の場合、追加の処理は不要です。

---

### 2️⃣ ターミナルでのシンボル選択

```python
await account.symbol_select(symbol, True)
```

シンボルがまだ同期されていない場合:

* そのシンボルは Market Watch に強制的に選択(追加)されます
* これによりシンボルのデータ読み込み処理が開始されます

重要: 同期は即座には行われません。

---

### 3️⃣ 待機を伴う再チェック

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

遅延を徐々に増やしながら待機します:

* 最初の試行 — 0.5 秒後
* その後、遅延は徐々に長くなります

これにより、サーバーがデータの読み込みを完了できるようになります。

---

### 4️⃣ 待機後の結果チェック

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

各ポーズの後に:

* 再チェックが行われます
* 同期が完了していれば、関数は `True` を返します

---

### 5️⃣ 同期失敗の処理

```python
print(f"{max_retries} 回の試行後も {symbol} を同期できませんでした")
return False
```

すべての試行の後もシンボルが同期されない場合:

* そのシンボルは利用不可とみなされます
* それ以上の処理は行われません

---

## 低レベルメソッドの役割

責任範囲は明確です:

**`symbol_is_synchronized()`**:

* シンボルの現在の同期状態を報告します
* データの読み込みを開始しません
* 同期の完了を待機しません

**`ensure_symbol_synchronized()`**:

* 同期がない場合に何をするかを判断します
* シンボルの選択を開始します
* 待機とリトライを実装します
* 最終的な判断を下します

---

## まとめ

この例は、低レベル API で状態を扱う典型的なパターンを示しています:

> **状態をチェック → アクションを開始 → 再チェック → 判断**

`symbol_is_synchronized()` メソッドは現在の状態に関する情報のみを提供し、待機と同期処理の管理のロジックはすべてユーザーコード側で実装されます。
