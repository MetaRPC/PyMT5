## order_calc_margin — 仕組み

---

## 📌 概要

この例では、低レベルメソッド `order_calc_margin()` を使用して、**指定したリスクに基づいて適切なポジションサイズを見積もる**方法を示します。

重要: この例では**取引操作は一切実行されません**。このメソッドは計算専用として使用されます。アクションではなく、電卓として使うものです。

この例の主な目的は次のとおりです。

> 口座に指定したリスクを超えずにどれだけのポジション数量を開けるかを把握すること。

---

## メソッドのシグネチャ

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

主なポイント:

* メソッドは非同期です
* 取引を開きません
* 資金を確保しません
* 口座の状態を変更しません
* 計算された証拠金の値のみを返します

---

## 🧩 コード例 — リスクに基づくポジションサイズの算出

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """リスクの割合に基づいてポジションサイズを計算する"""

    # 口座サマリー情報を取得する
    summary = await account.account_summary()

    # 許容できる最大リスク（金額）
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol} のリスクに基づくポジションサイズの算出:")
    print(f"  口座残高: ${summary.account_balance:,.2f}")
    print(f"  リスク: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # いくつかの候補となる数量を確認する
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'数量':<10} {'証拠金':<15} {'残高に対する%':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # 計算用の価格
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 詳細な説明

---

### 1️⃣ 口座残高の取得

```python
summary = await account.account_summary()
```

このステップでは:

* 現在の口座残高を取得します
* それをリスク計算のベースとして使用します

これは元データであり、取引とは関係ありません。

---

### 2️⃣ リスクを割合から金額へ変換

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

例:

* 残高 = $10,000
* リスク = 2%
* 許容リスク = $200

これは**純粋にユーザー側のビジネスロジック**であり、API の一部ではありません。

---

### 3️⃣ 仮想の取引の作成

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

理解しておくべき重要な点:

* 取引は**開かれません**
* パラメータは計算のためだけに使用されます
* `open_price` には仮の値を指定できます

このリクエストは、実際の操作ではなく*計画中*の操作を記述したものです。

---

### 4️⃣ 必要証拠金の計算

```python
result = await account.order_calc_margin(request)
```

このステップでは:

* サーバーが証拠金を計算します
* 口座設定、シンボル、注文タイプが考慮されます
* 単一の数値 `result.margin` が返されます

この処理の過程で口座の状態は変更されません。

---

### 5️⃣ 許容リスクとの比較

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

ここではユーザーコードが:

* 計算された証拠金を許容リスクと比較します
* この数量が許容できるかどうかを判断します

このステップに API は関与しません。

---

## 低レベルメソッドの役割

責任範囲は明確に分かれています。

**`order_calc_margin()`**:

* サーバー側で証拠金を計算します
* 何も開きません
* 口座に影響を与えません

**ユーザーコード**:

* リスクを定義します
* 数量を選択します
* 結果を解釈します
* 取引の判断を下します

---

## まとめ

この例は、安全で正しいパターンを示しています。

> **取引を計画する → 証拠金を計算する → リスクを評価する → 判断する**

`order_calc_margin()` メソッドはまさに計画段階のためのものであり、取引を開いた後ではなく**開く前に**使用すべきです。

これにより、口座の状態をリスクにさらすことなく、十分な情報に基づいた判断を下せます。
