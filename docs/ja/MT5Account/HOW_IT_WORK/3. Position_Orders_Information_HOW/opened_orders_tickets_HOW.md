## opened_orders_tickets — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `opened_orders_tickets()` を使って、**識別子（ticket ID）によってトレーディング口座の状態の変化**を追跡する方法を示します。

詳細な情報を返す `opened_orders()` とは異なり、このメソッドは**軽量な変化の監視**のために設計されています:

* 新しい注文やポジションの出現
* 既存のもののクローズ

特にバックグラウンドでの監視やリアクティブなロジックに役立ちます。

---

## メソッドのシグネチャ

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* このメソッドは非同期で、`await` を付けて呼び出します
* フィルタリング用のパラメータを受け取りません
* 識別子（ticket）のみを返します
* 注文やポジションの詳細な情報は含みません

---

## 🧩 コード例 — チケットによる変化の監視

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 新しいチケット: #{ticket}")
                for ticket in closed:
                    print(f"[-] クローズされたチケット: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

この例では、トレーディング状態の変化を追跡するためのシンプルな観測ループを実装しています。

---

## 🟢 詳細な説明

---

### 1️⃣ 以前の状態の保存

```python
previous_tickets = set()
```

* 高速に比較するために `set` を使用します
* 前回のイテレーションのチケットを保存します

---

### 2️⃣ 現在のチケット一覧の取得

```python
data = await account.opened_orders_tickets()
```

このステップでは:

* 1回の非同期呼び出しが実行されます
* サーバーは次を返します:

  * `opened_orders_tickets`
  * `opened_position_tickets`

これらは数値識別子からなる2つの独立したリストです。

---

### 3️⃣ 注文とポジションの統合

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

ここでは:

* リストが統合されます
* `set` に変換されます
* 口座のチケットの現在の状態が構成されます

---

### 4️⃣ 状態の比較

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

標準的な集合演算のロジックを使用します:

* `new` — 前回のポーリング以降に出現したチケット
* `closed` — 消えたチケット

---

### 5️⃣ 変化への反応

```python
for ticket in new:
    print(f"[+] 新しいチケット: #{ticket}")
```

ユーザーコードは:

* どう反応するかを自ら決めます
* ログ記録、UIの更新、ロジックの起動ができます

API メソッドは変化を解釈しません。

---

### 6️⃣ 状態の更新

```python
previous_tickets = current_tickets
```

現在の状態が、次のループのイテレーションのために保存されます。

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`opened_orders_tickets()`**:

* 注文とポジションの識別子のみを返します
* 価格、ボリューム、利益は含みません
* 時間の経過による変化を追跡しません

**`monitor_tickets()`**:

* ポーリングループを実装します
* 状態を比較します
* 何が出現し何が消えたかを判定します
* 意思決定を行います

---

## まとめ

この例は、**軽量な状態監視**のパターンを示しています:

> **識別子を取得する → 状態を比較する → 変化に反応する**

`opened_orders_tickets()` メソッドは変化を追跡するための最小限のデータセットを提供し、すべての監視と解釈のロジックはユーザーコード側に実装されます。
