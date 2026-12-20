## symbol_info_string — 仕組み (SYMBOL_PATH)

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_string()` を使ってシンボルの文字列プロパティを取得し、アプリケーションコード側でそれを解析する方法を示します。

この例では `SYMBOL_PATH` プロパティを使用します。これは、MetaTrader ターミナルの Market Watch 階層内でのシンボルの位置を表します。

---

## メソッドのシグネチャ

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* このメソッドは非同期であり、`await` を付けて呼び出します
* `symbol` — 取引シンボル名
* `property` は、シンボルのどの文字列プロパティを取得するかを指定します
* このメソッドは、文字列プロパティの値を含むオブジェクトを返します

---

## 🧩 コード例 — シンボルパスの取得と解析

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"シンボルパス: {path}")
print(f"階層: {' > '.join(folders)}")
```

この例では、`symbol_info_string()` メソッドを使ってシンボルパスを取得し、その後に文字列を個々のレベルへと解析しています。

---

## 🟢 詳細な説明

---

### 1️⃣ シンボルの文字列プロパティの要求

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

このステップでは:

* 1 回の非同期呼び出しが実行されます
* シンボル名と文字列プロパティの種類がターミナルに渡されます
* レスポンスオブジェクトが返されます

メソッド自体は値を解釈しません。シンボルに関連付けられた文字列を返すだけです。

---

### 2️⃣ 値の取り出し

```python
path = result.value
```

ここでは:

* `result.value` — 通常の Python 文字列
* 値の例:

```
Forex\\Majors\\EURUSD
```

この行の後で API の処理は完了し、以降はローカルの値のみが使われます。

---

### 3️⃣ 文字列をレベルへ解析する

```python
folders = path.split("\\")
```

レベルの区切り文字は `\\` です。

結果は文字列のリストになります:

```python
["Forex", "Majors", "EURUSD"]
```

文字列の解析は完全にユーザーコード側で行われます。

---

### 4️⃣ 人間が読みやすい表現

```python
print(f"階層: {' > '.join(folders)}")
```

このステップは API とは関係ありません。

これは次の目的にのみ必要です:

* 階層の視覚的な表示
* デバッグ
* インターフェイスへの出力

---

## SYMBOL_PATH の意味

`SYMBOL_PATH` は、MetaTrader ターミナルの **Market Watch ツリー内でシンボルがどこに位置しているか** を表す文字列です。

パスの最後の要素は常にシンボル自身に対応し、それより前のすべての要素は、そのシンボルが表示されるグループを表します。

例えば:

```
Forex\\Majors\\EURUSD
```

は次を意味します:

> シンボル `EURUSD` は `Majors` グループにあり、そのグループは `Forex` グループの中にある

---

## 重要な注意

`SYMBOL_PATH` の構造は:

* 標準化されていません
* ブローカーによって異なる場合があります
* 深さが異なる場合があります

したがって、パスは厳密なフォーマットとしてではなく、**説明的なメタデータ** として扱うべきです。

---

## まとめ

この例では、`symbol_info_string()` を使ってシンボルの文字列プロパティを取得し、アプリケーションコード内でそれを解析しています。

メソッドは文字列を解釈せずに返し、値を分析して利用するためのすべてのロジックは完全にユーザー側にあります。
