## symbol_info_margin_rate — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_margin_rate()` を使って、取引方向に応じた**取引シンボルの証拠金要件**を取得する方法を示します。

方向に依存しないシンボルパラメータ（digits、spread、swap など）とは異なり、証拠金要件は **BUY と SELL で異なる場合があります**。

このメソッドは、次のことを把握する必要があるときに使います。

* ポジションを開くのにどれだけの証拠金が必要か
* 買いと売りで条件が同じかどうか
* 口座タイプや銘柄が証拠金計算にどう影響するか

---

## メソッドシグネチャ

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* メソッドは非同期であり、`await` を付けて呼び出す必要があります
* `symbol` — 取引シンボル名（例: `"XAUUSD"`）
* `order_type` は取引方向（`BUY`、`SELL` など）を指定します
* `deadline` と `cancellation_event` は実行時間を制御します
* メソッドは証拠金係数を持つオブジェクトを返します

---

## 🧩 コード例 — BUY と SELL の証拠金の比較

```python
# BUY の証拠金レートを取得
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL の証拠金レートを取得
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD の証拠金レート:")
print(f"  BUY  - 初期: {buy_rates.initial_margin_rate}, 維持: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - 初期: {sell_rates.initial_margin_rate}, 維持: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  両方向で証拠金レートが同じです（hedge 口座）")
else:
    print("  証拠金レートが異なります（口座タイプを確認してください）")
```

この例では、同じシンボルに対してメソッドを 2 回呼び出していますが、取引方向が異なります。

---

## 🟢 詳しい説明

---

### 1️⃣ BUY の証拠金パラメータの要求

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

このステップでは:

* 1 回の非同期呼び出しが実行されます
* シンボル名と BUY の注文タイプがターミナルに渡されます
* 買いの証拠金パラメータを持つオブジェクトが返されます

返されたオブジェクトには、ターミナルが BUY ポジションの証拠金を計算するときに使う係数が含まれています。

---

### 2️⃣ SELL の証拠金パラメータの要求

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

メソッドが再度呼び出されます。

* 同じシンボル
* 同じメソッド
* 異なる取引方向

結果は、証拠金パラメータを持つ 2 つ目のオブジェクトで、今度は SELL ポジション用です。

各呼び出しは:

* 独立している
* 個別のリクエストで実行される
* 指定した方向のデータのみを返す

---

### 3️⃣ 取得したデータの扱い

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

両方のオブジェクト（`buy_rates` と `sell_rates`）には同じフィールドが含まれています。

* `initial_margin_rate` — 初期証拠金係数
* `maintenance_margin_rate` — 維持証拠金係数

これらは数値であり、次のことができます。

* 比較する
* ログに記録する
* 独自の計算に使う

---

### 4️⃣ 証拠金要件の比較

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

アプリケーションロジックが始まります。

この例では、BUY と SELL の**初期証拠金**を比較しています。

* 値が等しければ — 証拠金条件は対称的です
* 異なれば — 要件は取引方向に依存します

この比較は API の一部ではなく、ユーザーコードの判断です。

---

### 5️⃣ 結果の解釈

```python
print("両方向で証拠金レートが同じです（hedge 口座）")
```

値が一致する場合、通常は次のように結論づけられます。

* 口座が hedge モードで動作している
* 証拠金要件が BUY と SELL で同じである

---

```python
print("証拠金レートが異なります（口座タイプを確認してください）")
```

値が異なる場合:

* 証拠金はポジションの方向に依存します
* これは口座タイプや銘柄に関係している可能性があります

コードは何も仮定せず、違いがあるという事実だけを記録します。

---

## まとめ

この例では、`symbol_info_margin_rate()` を使って、1 つのシンボルについて異なる取引方向にわたる証拠金要件を取得して比較しています。

メソッドは指定したシンボルと注文タイプの証拠金係数を返し、分析や解釈のロジックはすべて呼び出し側のコードに委ねられます。
