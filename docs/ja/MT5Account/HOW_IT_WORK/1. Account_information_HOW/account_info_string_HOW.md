## account_info_string — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `account_info_string()` を使って、**取引口座の文字列型プロパティ**を取得する方法を示します。

このメソッドは、MetaTrader で文字列として表現される値を要求するために使用します。たとえば、サーバー名、口座名、入金通貨、その他のテキスト型パラメータなどです。

このメソッドは**1 回のリクエスト**を実行し、**1 つの文字列値（`str`）**を返します。

---

## メソッドのシグネチャ

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

重要なポイント:

* このメソッドは非同期であり、`await` を付けて呼び出す必要があります
* `property_id` は**どの文字列型プロパティ**を要求するかを指定します
* `deadline` と `cancellation_event` は実行時間を制御します
* 結果は通常の Python の文字列（`str`）として返されます

---

## 🧩 コード例 — サーバー接続の検証

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server} に接続中ですが、期待していたのは {expected_server} です")
        return False

    print(f"[OK] 確認済み: {server} に接続しています")
    return True
```

この例では、`account_info_string()` を使ってサーバー名を取得し、その後、口座が期待どおりの取引環境に接続されているかどうかを検証しています。

---

## 🟢 詳細な説明

---

### 1️⃣ 文字列型プロパティの要求

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

このステップでは、口座の単一の文字列型プロパティを要求しています。

* `ACCOUNT_SERVER` は**どの値を取得するか**を指定します
* メソッドは応答を非同期に待機します
* 結果は通常の Python の文字列です

ここで行われ**ない**こと:

* 文字列の内容の検証
* 大文字・小文字の正規化
* 値の解釈

このメソッドは、端末から受け取ったテキスト値を単に返すだけです。

---

### 2️⃣ 取得した文字列を扱う

```python
if server.lower() != expected_server.lower():
```

値を受け取った後に、ユーザーのアプリケーションロジックが始まります。

この例では:

* `server` — 端末から受け取った実際のサーバー名
* `expected_server` — ユーザーまたは戦略が期待するサーバー名

比較を大文字・小文字の区別なく行うため、両方の値を小文字に変換しています。

---

### 3️⃣ 検証結果への対応

```python
print(f"[WARNING] {server} に接続中ですが、期待していたのは {expected_server} です")
return False
```

サーバーが一致しない場合:

* 警告が出力されます
* 関数は `False` を返します

これはアプリケーションコード側の意図的な判断です。`account_info_string()` メソッド自体は:

* どのサーバーが正しいかを知りません
* 接続の妥当性について何の判断も下しません

---

```python
print(f"[OK] 確認済み: {server} に接続しています")
return True
```

サーバーが一致する場合:

* 確認メッセージが出力されます
* 関数は `True` を返します

---

## まとめ

この例では、`account_info_string()` を文字列型の口座パラメータの単純なソースとして使用しています。

このメソッドは 1 つの文字列値を返すだけであり、すべての検証ロジックと結果への対応は、完全に呼び出し側のコード内にあります。
