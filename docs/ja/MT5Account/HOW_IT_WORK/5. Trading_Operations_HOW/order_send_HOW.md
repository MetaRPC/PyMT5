## order_send — 仕組み

---

## 📌 概要

この例では、低レベルメソッド `order_send()` を使用して、結果処理とリトライロジックを伴いながら**実際に取引注文をサーバーへ送信する**方法を示します。

`order_send()` メソッドは、取引チェーン全体の要となるポイントです。

* これより前に計算やチェックが行われます
* これより後に口座の状態が変化する可能性があります

ここで、取引の判断がアクションへと変わります。

---

## メソッドのシグネチャ

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

主なポイント:

* メソッドは非同期です
* 実際の取引操作を実行します
* 注文をサーバーに送信します
* 実行結果を返します

---

## 🧩 コード例 — リトライロジック付きの注文

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="リトライ付き注文",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[試行 {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] {attempt} 回目の試行で注文を実行しました")
        print(f"約定: #{result.deal}, 価格: {result.price}")
        break
    else:
        print(f"[FAILED] コード: {result.returned_code}")
        print(f"理由: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 詳細な説明

---

### 1️⃣ 取引リクエストの作成

```python
request = OrderSendRequest(...)
```

この段階では:

* 完全な取引注文が作成されます
* 必要なパラメータがすべて指定されます
* リクエストは今後の取引を完全に記述します

これは実際の取引で使用されるものと同じオブジェクトです。

---

### 2️⃣ 注文をサーバーへ送信する

```python
result = await account.order_send(request)
```

呼び出しごとに:

* リクエストが取引サーバーへ送信されます
* サーバーは注文の実行を試みます
* 実行結果が返されます

重要: 例外が発生しないことは**成功を意味しません**。

---

### 3️⃣ 実行結果の確認

```python
result.returned_code
```

リターンコードによって操作の結果が決まります。

* `10009` — 注文が正常に実行されました
* それ以外の値 — 拒否

さらに、サーバーは次の情報を返します。

* 約定番号（`deal`）
* 約定価格（`price`）
* 拒否理由のテキスト説明

---

### 4️⃣ リトライロジック

```python
for attempt in range(...)
```

リトライロジックは**すべてユーザーコードで**実装されます。

* API は自動的にリトライしません
* 何回試行するかはユーザーが決定します
* 試行の間にはポーズを設けます

これにより、変化する市場状況への適応が可能になります。

---

### 5️⃣ ループの終了

ループは次の場合に終了します。

* 注文が正常に実行されたとき
* またはすべての試行を使い切ったとき

いずれの場合も、ユーザーコードは操作の結果を正確に把握できます。

---

## 低レベルメソッドの役割

責任範囲は明確に分かれています。

**`order_send()`**:

* 取引注文を送信します
* サーバー上で実行を試みます
* 技術的な結果を返します
* 成功を保証しません
* 試行のリトライは行いません

**ユーザーコード**:

* 取引の判断を下します
* リトライ戦略を定義します
* 結果を分析します
* 再送信のリスクを管理します

---

## まとめ

`order_send()` メソッドは、取引チェーンの最終ステップです。

> **計算 → 検証 → 送信 → 結果**

正しい使用には、常に次のことが含まれます。

* `returned_code` の確認
* 拒否の処理
* リトライ試行の意識的な管理

このアプローチにより、取引システムは実際の市場状況において堅牢で予測可能なものになります。
