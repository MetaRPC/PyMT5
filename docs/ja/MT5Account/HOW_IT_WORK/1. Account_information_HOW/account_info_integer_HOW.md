## account_info_integer — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `account_info_integer()` を使って、**整数型の口座プロパティ**を取得する方法を示します。

このメソッドは、MetaTrader で整数として表現される値を要求するために使用します。たとえば、取引が許可されているかどうか、レバレッジの倍率、口座ログイン、取引モード、その他のフラグやパラメータなどです。

`account_info_double()` とは異なり、このメソッドは常に**整数（`int`）**を返します。

---

## メソッドのシグネチャ

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**重要なポイント:**

* このメソッドは非同期であり、`await` を付けて呼び出します。
* `property_id` は口座の**どの整数型プロパティ**を要求するかを指定します。
* `deadline` と `cancellation_event` は呼び出しの実行時間を制御します。
* 結果は通常の Python の `int` として返されます。

---

## 🧩 コード例 — 取引前の口座の事前検証

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # チェック: この口座で取引が許可されているか
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] この口座では取引が無効になっています")
        return False

    # チェック: レバレッジが正しく設定されているか
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] レバレッジの設定が不正です")
        return False

    print(f"[OK] 口座は取引可能です (レバレッジ: 1:{leverage})")
    return True
```

この例では、`account_info_integer()` を、口座が取引可能な状態かどうかの基本的な検証に必要な**フラグやパラメータ**のソースとして使用しています。

---

## 🟢 詳細な説明

---

### 1️⃣ 取引許可の確認

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

ここでは、単一の整数型の口座プロパティ — 取引が許可されているかどうかを示すフラグ — を要求しています。

* メソッドは非同期呼び出しを実行します
* 戻り値は整数（`int`）です

実際には、この値はブール値のフラグとして使われます:

* `0` — 取引は無効
* 0 以外の値 — 取引は許可

メソッド自体はこの値を**解釈しません** — 数値を返すだけです。

---

### 2️⃣ アプリケーションロジックでの値の使用

```python
if not trade_allowed:
    print("[ERROR] この口座では取引が無効になっています")
    return False
```

この段階から、通常のユーザーロジックが始まります:

* `account_info_integer()` から受け取った値が条件で使用されます
* 取引が無効の場合、関数の実行は終了します

この判断は、完全に**低レベル API の責任の範囲外**です。

---

### 3️⃣ レバレッジの確認

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

ここでは、同じメソッドを 2 回目に呼び出していますが、異なる `property_id` を指定しています。

重要な点:

* 各呼び出しは**プロパティをちょうど 1 つ**要求します
* メソッドは値をキャッシュしません
* 各値は独立して取得されます

---

### 4️⃣ チェックの適用

```python
if leverage < 1:
    print("[ERROR] レバレッジの設定が不正です")
    return False
```

受け取った値はそのまま使用されます:

* 期待されるしきい値と比較されます
* 値が不正な場合、実行が中断されます

前のケースと同様に:

* メソッドはどのレバレッジが許容されるかを知りません
* 値の解釈は呼び出し側コードの責任です

---

## まとめ

この例では、`account_info_integer()` を整数型の口座パラメータの単純なソースとして使用しています。

このメソッドは異なる `property_id` を指定して複数回呼び出され、すべての意思決定ロジックは返された値の上に構築されます。

このアプローチにより、次のことが可能になります:

* データ取得と解釈を分離する
* 低レベル API をさまざまな戦略で再利用する
* 取引ロジックの挙動を明示的に制御する
