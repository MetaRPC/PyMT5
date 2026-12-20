## opened_orders — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `opened_orders()` を使って、**トレーディング口座の状態の現在のスナップショット**を取得する方法を示します。

* 保留中の注文の一覧
* オープンポジションの一覧

このメソッドは、口座の監視、トレーディング状態の表示、そしてその後の意思決定に使用します。

---

## メソッドのシグネチャ

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* このメソッドは非同期で、`await` を付けて呼び出します
* `sort_mode` は**保留中の注文の並び順のみ**に影響します
* ポジションは並べ替えられずに返されます
* このメソッドは集約された状態オブジェクトを1つ返します

---

## 🧩 コード例 — オープンな注文とポジションの取得

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"保留中の注文: {len(data.opened_orders)}")
print(f"オープンポジション: {len(data.position_infos)}")

# ポジションを表示
for pos in data.position_infos:
    print(
        f"ポジション #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# 注文を表示
for order in data.opened_orders:
    print(
        f"注文 #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

この例では、追加のフィルタリングや変換を行わずに結果を扱う方法を示します。

---

## 🟢 詳細な説明

---

### 1️⃣ opened_orders メソッドの呼び出し

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

このステップでは:

* 1回の非同期リクエストが実行されます
* サーバーが口座の現在のトレーディング状態を構成します
* データは1つのオブジェクトとして返されます

このオブジェクトは、**特定の時点における状態のスナップショット**を表します。

---

### 2️⃣ 結果の構造

レスポンスには2つの独立したリストが含まれます:

```python
data.opened_orders     # 保留中の注文
data.position_infos    # オープンポジション
```

これらは本質的に異なるエンティティです:

* ポジション — すでにオープンされた取引
* 注文 — 実行を待っている指示

これらは同じ口座の状態を反映しているため、一緒に返されます。

---

### 3️⃣ 注文とポジションの件数カウント

```python
len(data.opened_orders)
len(data.position_infos)
```

ここでは:

* リストはすでにサーバー側で構成されています
* クライアントは単に要素を数えるだけです

このメソッドはデータをフィルタリングしたり隠したりしません。

---

### 4️⃣ オープンポジションの反復処理

```python
for pos in data.position_infos:
```

ポジションのリストの各要素には、次のようなフィールドのセットが含まれます:

* `ticket` — ポジションの識別子
* `symbol` — トレーディング銘柄
* `volume` — ポジションのボリューム
* `price_open` — オープン価格
* `profit` — 現在の利益または損失

ユーザーコードは:

* 必要なフィールドを選択します
* 出力を整形します
* 何を重要とみなすかを判断します

---

### 5️⃣ 保留中の注文の反復処理

```python
for order in data.opened_orders:
```

保留中の注文は:

* 現在の利益を持ちません
* `volume` ではなく `volume_initial` を使用します
* ポジションとは別に存在します

これは、このメソッドが2つの異なるリストを返す理由を際立たせています。

---

### 6️⃣ sort_mode パラメータの役割

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

重要:

* 並べ替えは**保留中の注文のみ**に適用されます
* ポジションは並べ替えられません
* 並べ替えはサーバー側で実行されます

クライアントはすでに並べ替えられた注文のリストを受け取ります。

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`opened_orders()`**:

* 注文とポジションの現在の状態を返します
* サーバー側でデータを集約します
* それらをフィルタリングしたり分析したりしません
* トレーディングの意思決定を行いません

**ユーザーコード**:

* どのフィールドを使うかを決めます
* データをどう表示するか
* 次にどんなアクションを実行するか

---

## まとめ

この例は、集約を行う低レベルメソッドを扱うための基本的なパターンを示しています:

> **状態のスナップショットを取得する → データを解析する → 意思決定を行う**

`opened_orders()` メソッドは現在のトレーディング状態を提供し、すべての分析ロジックとその後のアクションはユーザーコード側に残ります。
