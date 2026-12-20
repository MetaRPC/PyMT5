## order_check — 仕組み

---

## 📌 概要

この例では、低レベルメソッド `order_check()` を使用して、取引リクエストを実際にサーバーへ送信する前に**実行可能かどうかを検証する**方法を示します。

このメソッドは*取引前の検証*段階で使用され、次の重要な問いに答えます。

> 「現在の状況のもとで、サーバーはこの取引を今すぐ受け付けるか？」

重要: `order_check()` は**取引を開かず**、**口座の状態も変更しません**。検証専用に使用します。

---

## メソッドのシグネチャ

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

主なポイント:

* メソッドは非同期です
* ほぼ完全な取引リクエストを受け取ります
* サーバー側で検証を行います
* 注文を作成せず、資金も確保しません

---

## 🧩 コード例 — 複数の数量をチェックする

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD BUY の数量をチェック中:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"証拠金: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"余剰: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 詳細な説明

---

### 1️⃣ 候補となる数量を反復処理する

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

ここではユーザーコードが:

* 候補となるポジションサイズを定義します
* どれが許容されるかは事前にわかりません
* `order_check()` を検証ツールとして使用します

---

### 2️⃣ 取引リクエストの作成

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

重要な点:

* リクエストの構造は実際の注文と一致します
* 決定的に重要なパラメータがすべて設定されています
* これは*計画中*の取引であり、実際の取引ではありません

---

### 3️⃣ サーバー側での注文の検証

```python
result = await account.order_check(request)
```

この段階でサーバーは次の点をチェックします。

* パラメータの正しさ
* 資金の十分性
* ブローカーの取引制限
* 現在の市場状況
* 実行の可能性（filling、deviation）

口座の状態は一切変更されません。

---

### 4️⃣ 検証結果の分析

```python
result.mql_trade_check_result.returned_code
```

解釈:

* `0` — 注文は実行できます
* 0 以外の値 — 注文は拒否されます

さらに次の情報も返されます。

* 計算された証拠金
* 取引後の余剰証拠金
* 拒否理由を説明するテキストコメント

---

### 5️⃣ 許容できる数量の範囲を特定する

数量を反復処理することで、ユーザーコードは:

* 許容できる最大の数量を見つけます
* どこから拒否が始まるかを把握します
* 制限の正確な理由を取得します

これは実際の取引に入る前の最終段階です。

---

## 低レベルメソッドの役割

責任範囲は明確に分かれています。

**`order_check()`**:

* 取引リクエストをサーバー上で検証します
* 技術的な検証結果を返します
* 取引の判断は行いません

**ユーザーコード**:

* 取引パラメータを作成します
* 数量を反復処理します
* 結果を解釈します
* 注文を送信するかどうかを判断します

---

## まとめ

この例は、取引に入る前の最後の安全なステップを示しています。

> **実行可能かどうかをチェックする → 結果を分析する → 判断する**

`order_check()` メソッドは厳密な取引前検証のために設計されており、特に数量を動的に選択する場合や自動取引において、**`order_send()` の前に**使用すべきです。
