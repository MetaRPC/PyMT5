## symbol_exist — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_exist()` を使って、**取引シンボルがターミナルに存在するかどうか**を確認する方法を示します。

このメソッドは、入力データの基本的な検証に使います。たとえば、購読の前、取引の前、シンボルパラメータの読み込み前などです。

答えるのは次の 1 つの問いだけです。

> *この名前のシンボルはターミナルに認識されているか？*

---

## メソッドシグネチャ

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* メソッドは非同期であり、`await` を付けて呼び出す必要があります
* `symbol` — 文字列としてのシンボル名（例: `"EURUSD"`）
* `deadline` と `cancellation_event` は実行時間を制御します
* メソッドはシンボルの存在に関する情報を持つオブジェクトを返します

---

## 🧩 コード例 — 複数シンボルの確認

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'存在します' if exists else '見つかりません'}")

    return results
```

この例では、`symbol_exist()` を使ってシンボルのリストを順番に確認しています。

---

## 🟢 詳しい説明

---

### 1️⃣ シンボルリストの反復処理

```python
for symbol in symbols:
```

この関数は文字列のリストを反復処理します。各文字列は取引シンボルの名前です。

確認は各シンボルごとに**順番に**実行されます。

---

### 2️⃣ シンボルの存在確認

```python
data = await account.symbol_exist(symbol=symbol)
```

このステップで 1 回の非同期呼び出しが実行されます。

* シンボル名がメソッドに渡されます
* ターミナルはそのシンボルが認識されているかどうかを確認します
* 結果はレスポンスオブジェクトとして返されます

シンボルが見つからなくてもメソッドはエラーを発生させません。この情報はレスポンスデータの中に返されます。

---

### 3️⃣ 確認結果の取り出し

```python
results[symbol] = data.exists
```

レスポンスオブジェクトには `exists` フィールドが含まれています。

* `True` — シンボルが存在します
* `False` — シンボルが見つかりません

この事実だけが辞書に保存され、シンボルに関する追加情報は保存されません。

---

### 4️⃣ 結果の処理

```python
for symbol, exists in results.items():
```

すべての確認が完了したあと、結果は別途処理されます。

これにより次のことが可能になります。

* まずデータを収集する
* そのあとで判断を下したり情報を表示したりする

---

### 5️⃣ 情報の表示

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'存在します' if exists else '見つかりません'}")
```

ここでは通常のアプリケーションロジックが使われています。

* 人が読みやすいステータスを組み立てます
* シンボル名と確認結果を表示します

このコードは確認そのものには影響しません。あくまで利便性のためのものです。

---

## まとめ

この例では、`symbol_exist()` をシンボル名の正しさを確認する簡単な方法として使っています。

メソッドは各シンボルごとに個別に呼び出され、その存在に関する情報を返します。結果を処理するロジックはすべて呼び出し側のコードに委ねられます。
