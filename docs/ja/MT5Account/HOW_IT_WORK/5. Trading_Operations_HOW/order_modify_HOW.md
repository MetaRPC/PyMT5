## order_modify — 仕組み

---

## 📌 概要

この例では、低レベルメソッド `order_modify()` を使用して、**すでに存在する注文のパラメータを変更する**方法、具体的には**待機注文のエントリー価格を変更する**方法を示します。

理解しておくべき重要な点:

* 注文は**すでに存在します**
* 注文には `ticket` があります
* このメソッドは**新しい注文を作成しません**
* このメソッドは**ポジションを開きません**

これは、すでに発注した注文を現在の市場状況に合わせて調整する必要がある場合に使用します。

---

## メソッドのシグネチャ

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

主なポイント:

* メソッドは非同期です
* 実際の取引アクションを実行します
* `ticket` によって既存の注文を対象に動作します
* **明示的に指定されたパラメータのみ**を変更します

---

## 🧩 コード例 — 待機注文の価格を変更する

```python
# 銘柄の現在価格を取得する
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# 新しい価格を計算する（market より 15 pips 下）
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# 注文変更リクエストを作成する
request = OrderModifyRequest(
    ticket=789012,      # 既存の待機注文の ticket
    stop_loss=0,        # SL は変更しない
    take_profit=0,      # TP は変更しない
    price=new_price     # 新しいエントリー価格
)

result = await account.order_modify(request)
```

---

## 🟢 詳細な説明

---

### 1️⃣ 現在の市場価格の取得

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

このステップでは:

* シンボルの最新の tick をリクエストします
* 現在の Bid 価格を使用します
* API は取引ロジックを持たず、市場データのみを返します

この価格は、新しい注文価格を計算するためのベースとして使用されます。

---

### 2️⃣ 待機注文の新しい価格を計算する

```python
new_price = current_bid - (15 * pip_size)
```

これはユーザー側の取引ロジックです。

* 注文は現在価格の下にずらされます
* BUY LIMIT の典型的なシナリオです
* ずらす幅（15 pips）は戦略によって設定されます

このステップに API は関与しません。

---

### 3️⃣ OrderModifyRequest の作成

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

主なポイント:

* `ticket` — 変更する注文の識別子
* **`price` パラメータのみが変更されます**
* SL と TP のパラメータは、変更しないことが明示的に示されています

`order_modify()` メソッドは推測を行わず、渡されなかったパラメータは変更しません。

---

### 4️⃣ 変更コマンドの送信

```python
result = await account.order_modify(request)
```

この段階では:

* 取引コマンドがサーバーに送信されます
* サーバーは新しい価格の妥当性をチェックします
* ブローカーの制限と取引ルールが考慮されます

注文は変更されるか、操作が拒否されるかのいずれかになります。

---

### 5️⃣ 操作の結果

レスポンスには次の情報が含まれます。

* 操作の実行コード
* 結果の説明
* 更新された注文情報

結果はユーザーコードで**必ず確認する必要があります**。

---

## 低レベルメソッドの役割

責任範囲は明確に分かれています。

**`order_modify()`**:

* 注文変更リクエストを受け取ります
* サーバー上で変更の適用を試みます
* 技術的な結果を返します
* 取引ロジックの計算は行いません

**ユーザーコード**:

* いつ、なぜ注文を変更するかを決定します
* 新しい価格を計算します
* 変更するパラメータを選択します
* 操作結果を分析します

---

## まとめ

`order_modify()` メソッドは、**既存の注文パラメータを正確に変更する**ために使用します。

正しい使用パターン:

> **市場データを取得する → 新しいパラメータを計算する → 変更を送信する → 結果を確認する**

これは、自動取引戦略において待機注文を動的に管理するための重要なツールです。
