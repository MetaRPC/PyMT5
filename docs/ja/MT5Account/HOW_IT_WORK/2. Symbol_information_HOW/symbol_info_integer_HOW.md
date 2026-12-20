## symbol_info_integer — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_integer()` を使って、**取引シンボルの整数プロパティ**を取得する方法を示します。

このメソッドは、MetaTrader で整数として表現されるシンボルパラメータ（小数点以下の桁数、spread、取引モード、その他の数値特性）を読み取るために使います。

メソッドを 1 回呼び出すたびに、**1 つのシンボルの特定の整数プロパティを 1 つ**要求します。

---

## メソッドシグネチャ

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* メソッドは非同期であり、`await` を付けて呼び出す必要があります
* `symbol` — 取引シンボル名（例: `"EURUSD"`）
* `property` は取得する**シンボルの整数プロパティ**を指定します
* `deadline` と `cancellation_event` は実行時間を制御します
* メソッドは整数プロパティの値を持つオブジェクトを返します

---

## 🧩 コード例 — digits と spread の取得

```python
# digits（小数点以下の桁数）を取得
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"桁数: {result.value}")

# spread を points 単位で取得
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

この例では、`symbol_info_integer()` を使って、価格計算やシンボルの取引条件に直接影響するパラメータを取得しています。

---

## 🟢 詳しい説明

---

### 1️⃣ 小数点以下の桁数の要求

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

このステップで 1 回の非同期呼び出しが実行されます。

* シンボル名がメソッドに渡されます
* 2 番目の引数は整数プロパティの種類（`SYMBOL_DIGITS`）を指定します
* ターミナルは結果を含むレスポンスオブジェクトを返します

数値そのものは `result.value` フィールドにあります。

---

### 2️⃣ 取得した値の利用

```python
print(f"桁数: {result.value}")
```

* `result.value` — 小数点以下の桁数
* 値の型 — `int`
* この値は価格計算に直接使えます

この段階では追加の API 呼び出しは発生しません。

---

### 3️⃣ spread の要求

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

メソッドは同じシンボルに対して再度呼び出されますが、プロパティが異なります。

重要:

* 各呼び出しは**正確に 1 つのプロパティ**を取得します
* 値は自動的にはキャッシュされません
* 各プロパティは個別の呼び出しで要求されます

---

### 4️⃣ spread 値の扱い

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — points 単位の spread
* 値は整数です
* 変換なしでそのまま使えます

---

## まとめ

この例では、`symbol_info_integer()` を取引シンボルの整数パラメータの取得元として使っています。

メソッドは必要なプロパティごとに個別に呼び出され、取得した値を使うロジックはすべて呼び出し側のコードに委ねられます。
