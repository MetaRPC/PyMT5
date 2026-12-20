## account_summary — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `account_summary()` を使って、**取引口座のサマリー**を取得する方法を示します。

特定の値を 1 つ返す `account_info_*` メソッドとは異なり、`account_summary()` は**複数の関連する口座パラメータを一度に**必要とする場合に使用します。

このメソッドは**1 回のリクエスト**を実行し、あらかじめ収集された口座状態のデータを持つオブジェクトを返します。

---

## メソッドのシグネチャ

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* このメソッドは非同期であり、`await` を付けて呼び出す必要があります
* `deadline` と `cancellation_event` のパラメータは実行時間を制御します
* このメソッドは単一のフィールドではなく**値の集合**を返すため、`property_id` を受け取りません

---

## 🧩 コード例 — 取引リスクの評価

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # リスク要因を計算する
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # リスクスコア
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # 現在の損失を確認する
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"リスク評価: {risk}")
    print(f"  レバレッジ: 1:{leverage}")
    print(f"  残高: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

この例では、`account_summary()` を使って現在の口座状態を取得し、その後、取引のリスクレベルを評価しています。

---

## 🟢 詳細な説明

---

### 1️⃣ 口座サマリーデータの取得

```python
summary = await account.account_summary()
```

このステップでは、1 回の非同期呼び出しが実行されます。

* メソッドは口座状態全体を要求します
* 結果は `summary` オブジェクトです
* 個々のフィールドを読み取るために API を再度呼び出す必要はありません

この行の後は、必要なデータはすべてローカルで利用可能になっています。

---

### 2️⃣ サマリーからの値の取り出し

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

ここではサーバーとの通信は発生しません。

* `summary` は通常の Python オブジェクトです
* 値は属性としてアクセスできます
* フィールドの読み取りはローカルな操作です

各行は、すでに取得済みの口座状態のスナップショットから必要なパラメータを取り出しているだけです。

---

### 3️⃣ レバレッジによる初期リスク評価

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

リスク評価のためのアプリケーションロジックが始まります。

* レバレッジの値のみが使用されます
* しきい値が定義されます
* 基本となるリスクレベルが選択されます

これらのしきい値はユーザーロジックの一部であり、API の動作とは関係ありません。

---

### 4️⃣ 現在の損失に対する追加チェック

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

2 つ目のチェックが初期評価を補完します。

* 現在の Equity が残高と比較されます
* 損失が指定したしきい値を超えている場合、リスクが引き上げられます

ここでは、特別なルールのない通常の算術比較が使われています。

---

### 5️⃣ 出力と結果の返却

```python
print(f"リスク評価: {risk}")
...
return risk
```

関数の最後では:

* 最終的なリスク評価が出力されます
* リスクレベルの文字列値が返されます

この結果を次にどう扱うかは、呼び出し側のコードに委ねられています。

---

## まとめ

この例では、`account_summary()` を**口座状態のスナップショット**のソースとして使用しています。

1 回の API 呼び出しで関連する一連のパラメータが返され、その後、すべての分析と意思決定ロジックは、追加のサーバーリクエストなしにローカルで実行されます。
