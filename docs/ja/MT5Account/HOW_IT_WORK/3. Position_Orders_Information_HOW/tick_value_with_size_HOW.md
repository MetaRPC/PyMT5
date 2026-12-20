## tick_value_with_size — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `tick_value_with_size()` を使って、**銘柄の tick value と tick size** を取得し、そのデータを使って、指定した最大損失に対する**許容できる Stop Loss 距離を計算する**方法を示します。

このメソッドは銘柄の市場パラメータのソースとして使用し、すべてのリスク計算はユーザーコード側で行われます。

---

## メソッドのシグネチャ

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* このメソッドは非同期で、`await` を付けて呼び出します
* シンボルのリストを受け取ります（必要なのが1つだけでも）
* tick value と tick size のパラメータを返します
* リスクや SL の計算は一切行いません

---

## 🧩 コード例 — Stop Loss 距離の計算

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """指定した最大損失に対する最大の SL 距離を計算する"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"シンボル {symbol} が見つかりません")

    info = data.symbol_tick_size_infos[0]

    # 許容される pips を計算
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} の Stop Loss 計算:")
    print(f"  ボリューム: {lots} lots")
    print(f"  最大損失: ${max_loss:.2f}")
    print(f"  pip あたりの利益: ${profit_per_pip:.2f}")
    print(f"  最大 SL 距離: {max_pips:.1f} pips")

    return max_pips
```

この例では、市場データに基づく、ユーザーレベルの完全な Stop Loss パラメータの計算を示します。

---

## 🟢 詳細な説明

---

### 1️⃣ 銘柄の tick パラメータの取得

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

このステップでは:

* 1回の非同期リクエストが実行されます
* サーバーは銘柄のパラメータを返します
* データは `symbol_tick_size_infos` リストとして届きます

このメソッドは、これらの値がどう使われるかを知りません。

---

### 2️⃣ シンボルのデータが利用可能かの確認

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"シンボル {symbol} が見つかりません")
```

これはユーザーレベルの保護です:

* サーバーがデータを返したかどうかを確認します
* データが欠けている場合は計算を停止します

---

### 3️⃣ シンボルのデータの抽出

```python
info = data.symbol_tick_size_infos[0]
```

各要素は次を含みます:

* `TradeTickValue` — 1 tick の価値
* tick size と契約のパラメータ

どのフィールドを使うかはユーザーが選択します。

---

### 4️⃣ pip の価値の計算

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

ここからビジネスロジックが始まります:

* tick value がスケーリングされます
* ポジションのボリューム（lots 単位）が考慮されます
* pip のサイズに関する仮定が使われます

API はこの計算を行いません。

---

### 5️⃣ 許容できる Stop Loss 距離の計算

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

このステップでは:

* 許容できる最大損失が pips に変換されます
* ゼロ除算に対する保護が追加されます

これは完全にユーザーレベルの判断です。

---

### 6️⃣ 出力と結果の返却

```python
return max_pips
```

この関数は、すでに解釈済みの、トレーディングの意思決定にそのまま使える値を返します。

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`tick_value_with_size()`**:

* tick value と tick size のパラメータを返します
* ポジションのボリュームを知りません
* 許容できるリスクを知りません
* Stop Loss を計算しません

**ユーザーコード**:

* ボリュームとリスクを設定します
* すべての計算を行います
* トレーディングの意思決定を行います

---

## まとめ

この例は、基本的なリスクのパターンを示しています:

> **市場パラメータを取得する → リスクを計算する → トレーディングの水準を決定する**

`tick_value_with_size()` メソッドは元となるデータを提供し、すべてのリスク管理ロジックはユーザー側に実装されます。
