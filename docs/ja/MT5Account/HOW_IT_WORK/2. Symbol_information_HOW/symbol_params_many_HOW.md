## symbol_params_many — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_params_many()` を使い、ページネーション読み込みによって**すべてのシンボルのパラメータを取得する**方法を示します。

`symbol_params_many()` メソッドは、複数のシンボルの情報を一度にまとめて取得するために設計されています。シンボルの数は多くなる場合があるため、API は**ページネーション**を使用します。

---

## メソッドシグネチャ

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* メソッドは非同期であり、`await` を付けて呼び出します
* リクエストパラメータは `SymbolParamsManyRequest` オブジェクトを通じて渡します
* ページネーションの設定はリクエストで指定します
* メソッドは 1 回の呼び出しでデータを 1 ページ返します

---

## 🧩 コード例 — 全ページの反復処理

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"ページ {page_number}: {len(data.symbol_infos)} 件のシンボルを取得しました")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"取得したシンボルの総数: {len(all_symbols)}")
    return all_symbols
```

この例では、`symbol_params_many()` メソッドをループの中で使い、すべてのページを順番に取得しています。

---

## 🟢 詳細な解説

---

### 1️⃣ ページネーションパラメータの初期化

```python
page_number = 0
items_per_page = 100
```

* `page_number` はページ番号を指定します(番号は `0` から始まります)
* `items_per_page` は 1 ページあたりのシンボルの最大数を決定します

ページサイズは、速度とデータ量のバランスを考えてユーザーが選択します。

---

### 2️⃣ リクエストの作成

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

ループの各ステップで:

* 新しいリクエストオブジェクトが作成されます
* そこに現在のページのパラメータが設定されます

メソッドはページネーションの状態を保持しません。ページの管理はすべてユーザーコード側で行われます。

---

### 3️⃣ データ 1 ページの取得

```python
data = await account.symbol_params_many(request)
```

このステップでは:

* 非同期呼び出しが 1 回行われます
* サーバーがシンボルを 1 ページ返します
* レスポンスには次のものが含まれます:

  * 現在のページのシンボルパラメータのリスト
  * シンボルの総数(`symbols_total`)

---

### 4️⃣ 結果の蓄積

```python
all_symbols.extend(data.symbol_infos)
```

取得したデータは全体のリストに追加されます。

API はページを自動的に集約しません。これはユーザーコードで手動で行います。

---

### 5️⃣ ループの終了条件

```python
if len(all_symbols) >= data.symbols_total:
    break
```

ループは次の場合に終了します:

* 収集したシンボルの数が総数に達したとき

---

```python
if len(data.symbol_infos) == 0:
    break
```

追加の安全チェック:

* サーバーが空のページを返した場合
* これ以上のリクエストは意味がありません

---

### 6️⃣ 次のページへの移動

```python
page_number += 1
```

現在のページを処理した後、番号を 1 つ増やしてループを続行します。

---

## 低レベルメソッドの役割

責任範囲は明確です:

**`symbol_params_many()`**:

* シンボルパラメータを 1 ページ返します
* シンボルの総数を報告します
* ページネーションを管理しません
* データを集約しません

**`get_all_symbols()`**:

* ページ番号を管理します
* 結果を蓄積します
* 終了条件を判断します
* 最終的なリストを構築します

---

## まとめ

この例は、ページネーションを使う低レベルメソッドを扱う標準的なパターンを示しています:

> **ページをリクエスト → データを処理 → 条件をチェック → 次のページをリクエスト**

`symbol_params_many()` メソッドはページ単位のデータアクセスを提供し、反復処理と集約のロジックはすべてユーザーコード側で実装されます。
