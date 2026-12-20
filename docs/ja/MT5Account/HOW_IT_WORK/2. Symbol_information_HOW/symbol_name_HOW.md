## symbol_name — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_name()` を使って**インデックスから取引シンボル名を取得する**方法と、それに基づいてエラー処理を伴うシンボルリストを安全に構築する方法を示します。

`symbol_name()` メソッド自体は非常にシンプルで、指定したインデックスのシンボル名を返します。しかし実際には、ほとんどの場合**`symbols_total()` とペアで**、ループの中で使用されます。

---

## メソッドシグネチャ

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* メソッドは非同期であり、`await` を付けて呼び出します
* `index` — シンボルのインデックス(番号は `0` から始まります)
* `selected` はシンボルリストの取得元を決定します:

  * `True` — Market Watch のシンボルのみ
  * `False` — 利用可能なすべてのシンボル
* メソッドはシンボル名を持つオブジェクトを返します

---

## 🧩 コード例 — シンボルリストの安全な取得

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"インデックス {i} のシンボル取得エラー: {e}")
                continue

        print(f"{total} 件中 {len(symbols)} 件のシンボルを正常に取得しました")

    except Exception as e:
        print(f"シンボル数の取得エラー: {e}")

    return symbols
```

この例は、シンボルリストを反復処理する、エラーに強い方法を示しています。

---

## 🟢 詳細な解説

---

### 1️⃣ シンボル数の取得

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

このステップでは:

* 独立した低レベル呼び出しが行われます
* サーバーがシンボルの総数を返します
* この値はループの境界として使用されます

このステップがなければ、`symbol_name()` を正しく使うことはできません。

---

### 2️⃣ インデックスの反復処理

```python
for i in range(total):
```

コードは可能なすべてのインデックスを反復処理します:

* 各インデックスは 1 つのシンボルに対応します
* 順序はサーバーによって決定されます

インデックスはシンボルの安定した識別子ではありません。

---

### 3️⃣ インデックスによるシンボル名の取得

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

このステップでは:

* 非同期呼び出しが 1 回行われます
* サーバーが指定したインデックスのシンボル名を返します
* 名前は `symbol_data.name` フィールドで取得できます

メソッドはシンボルに関する追加情報を返しません。

---

### 4️⃣ ローカルなエラー処理

```python
except Exception as e:
    print(f"インデックス {i} のシンボル取得エラー: {e}")
    continue
```

ここでは重要な保護ロジックを実装しています:

* 1 つのシンボルの取得でエラーが起きても、処理全体は中断されません
* 問題のあるインデックスは単にスキップされます
* ループは続行されます

これは大きなシンボルリストを扱うときに特に重要です。

---

### 5️⃣ シンボル数取得エラーの処理

```python
except Exception as e:
    print(f"シンボル数の取得エラー: {e}")
```

シンボルの総数を取得できなかった場合:

* それ以上の反復処理は不可能です
* 関数は空のリストを返します

---

## 低レベルメソッドの役割

責任範囲は明確です:

**`symbol_name()`**:

* インデックスからシンボル名を返します
* シンボルの総数を知りません
* リストの反復処理を管理しません
* 反復処理のエラーを処理しません

**`get_symbols_safe()`**:

* シンボル数を取得します
* ループを管理します
* エラーを処理します
* 最終的なリストを構築します

---

## まとめ

この例は、インデックスベースの低レベルメソッドを扱う標準的なパターンを示しています:

> **サイズを取得 → 反復処理 → エラー処理 → 結果を収集**

`symbol_name()` メソッドは最小限のデータアクセスを提供し、反復処理と堅牢性のロジックはすべてユーザーコード側で実装されます。
