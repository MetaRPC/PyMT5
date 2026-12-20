## symbol_info_double — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_double()` を使って、**取引シンボルの数値プロパティ**を取得する方法を示します。

このメソッドは、MetaTrader で浮動小数点数として表現されるシンボルパラメータ（swap、spread、価格ステップ、最小距離、その他の取引特性）を読み取るために使います。

メソッドを 1 回呼び出すたびに、**1 つのシンボルの特定の数値プロパティを 1 つ**要求します。

---

## メソッドシグネチャ

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* メソッドは非同期であり、`await` を付けて呼び出す必要があります
* `symbol` — 取引シンボル名（例: `"GBPUSD"`）
* `property` は取得する**シンボルの数値プロパティ**を指定します
* `deadline` と `cancellation_event` は実行時間を制御します
* メソッドは数値プロパティの値を持つオブジェクトを返します

---

## 🧩 コード例 — シンボルの swap レートの取得

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # ロングの swap を取得
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # ショートの swap を取得
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} の swap:")
    print(f"  ロング: {long_swap_data.value:.2f}")
    print(f"  ショート: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

この例では、`symbol_info_double()` を使って 1 つのシンボルのロングポジションとショートポジションの swap 値を取得しています。

---

## 🟢 詳しい説明

---

### 1️⃣ シンボルの数値プロパティの要求

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

このステップで 1 回の非同期呼び出しが実行されます。

* シンボル名がメソッドに渡されます
* 2 番目の引数は数値プロパティの種類を指定します
* ターミナルへのリクエストが実行されます

結果は、プロパティの値を含むレスポンスオブジェクトです。

---

### 2️⃣ 別のプロパティに対する再呼び出し

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

メソッドは再度呼び出されますが、`property` の値が異なります。

重要:

* 各呼び出しは**正確に 1 つのプロパティ**を要求します
* 値はキャッシュされません
* 各パラメータは個別のリクエストで取得されます

---

### 3️⃣ 数値の取り出し

```python
long_swap_data.value
short_swap_data.value
```

返されたオブジェクトには `value` フィールドが含まれています。

* このフィールドには数値プロパティの値が入っています
* 値の型は `float` です

`.value` を取り出したあとは、その数値を通常の Python の値として扱えます。

---

### 4️⃣ 取得したデータの利用

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

取得した値は辞書にまとめられます。

これはあくまで呼び出し側コードの利便性のために行っているだけです。`symbol_info_double()` メソッドは次のことをしません。

* プロパティを組み合わせない
* 値を解釈しない
* それらがどう使われるかを知らない

---

## まとめ

この例では、`symbol_info_double()` を取引シンボルの数値パラメータの取得元として使っています。

メソッドは取得したいプロパティの数だけ呼び出され、データの処理や組み合わせのロジックはすべてユーザー側で実行されます。
