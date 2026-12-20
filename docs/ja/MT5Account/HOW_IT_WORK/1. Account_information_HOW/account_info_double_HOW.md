## account_info_double — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `account_info_double()` を使用して、**特定の数値型の口座プロパティを取得する**方法を示します。

このメソッドは、浮動小数点数として格納される**ちょうど 1 つの口座値**（例: 残高、equity、証拠金維持率）を要求するために設計されています。

**1 回のリクエスト**を行い、**`float` 型の値を 1 つ**返します。

このメソッドは、集計も検証も取引ロジックも行いません。

簡単に言えば:

> このメソッドは単に*「この数値型の口座プロパティを取得したい」*と要求し、
> その結果を通常の Python `float` として返すだけです。

---

## メソッドのシグネチャ

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**主なポイント:**

* メソッドは**非同期**であり、`await` を付けて呼び出す必要があります。
* `property_id` は**どの口座プロパティ**を要求するかを指定します。
* `deadline` と `cancellation_event` は**呼び出しの実行時間**を制御します。
* 戻り値は**通常の Python `float`** です。

---

## 🧩 コード例 — 取引前の証拠金維持率の確認

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"証拠金維持率: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"証拠金維持率 {margin_level:.2f}% が最小値 {min_level:.2f}% を下回っています"
        )

    return True
```

この例では、`account_info_double()` を、取引を開く前のシンプルな安全チェックのための**構成要素**として使用しています。

---

## 🟢 詳細な説明

---

### 1️⃣ メソッドの呼び出し

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

この行は、1 つの数値型の口座プロパティに対して**1 回のリクエスト**を行います。

* `ACCOUNT_MARGIN_LEVEL` は**どの値を取得するか**を指定します
* メソッドはターミナルの応答を非同期に待機します
* 正常に実行されると、`float` が返されます

この段階では:

* 検証は行われません
* 値の解釈は行われません
* 数値はターミナルから提供されたそのままの形で返されます

---

### 2️⃣ 戻り値の扱い

```python
print(f"証拠金維持率: {margin_level:.2f}%")
```

戻り値は**通常の Python の数値**です。

* protobuf オブジェクトではありません
* ネストされた構造ではありません
* 追加のデータ解析は不要です

この値は、計算、ログ、条件分岐にそのまま使用できます。

---

### 3️⃣ ビジネスロジックの適用

```python
if margin_level < min_level:
    raise ValueError(...)
```

数値を受け取った後、**通常のユーザーアプリケーションのロジック**が始まります。

この例では:

* `margin_level` は `account_info_double()` から返された値です
* `min_level` は戦略ロジックやリスク管理によって定義されたしきい値です

コードは単に 2 つの数値を比較して判断を下します。

* 証拠金維持率が許容範囲を下回っている場合 — 実行を中断します
* 条件を満たしている場合 — 関数は正常に完了します

責任の境界を理解することが重要です。

* `account_info_double()` は**数値を返すだけ**です
* 比較、解釈、値への反応は**API の一部ではありません**

これこそが低レベルメソッドの意図された使い方です。その上に自分の戦略ロジックを構築するためのデータソースとして使うのです。

---

## このメソッドが行うこと

* **1 つの数値型の口座プロパティ**を要求します
* **1 回の非同期呼び出し**を行います
* **`float` 型の値を 1 つ**返します

典型的なユースケース:

* 残高の確認
* equity の監視
* 証拠金と余剰証拠金の管理
* リスク管理の条件判定


---

## まとめ

* `account_info_double()` は、数値型の口座プロパティのための**低レベルの getter** です。
* 1 回の呼び出しで**ちょうど 1 つのプロパティ**を取得します。
* このメソッドは、そのまま使える**クリーンな Python `float`** を返します。
* すべての意思決定ロジックは、呼び出し側のコードに委ねられます。
