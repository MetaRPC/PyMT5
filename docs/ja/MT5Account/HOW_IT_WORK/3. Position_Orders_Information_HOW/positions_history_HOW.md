## positions_history — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `positions_history()` を使って、**指定した期間のクローズ済みポジションの履歴**を取得し、それを**外部フォーマット（CSV）へのデータエクスポート**に利用する方法を示します。

このシナリオでは、このメソッドは履歴データのソースとして機能し、整形、計算、結果の保存に関するすべてのロジックはユーザーコード側に実装されます。

---

## メソッドのシグネチャ

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* このメソッドは非同期で、`await` を付けて呼び出します
* `open_from` / `open_to` はポジションのオープン時刻の範囲を定義します
* `size=0` はすべてのレコードを1つのレスポンスで返すことを意味します
* このメソッドは集約を一切行わずに履歴データのみを返します

---

## 🧩 コード例 — ポジション履歴の CSV へのエクスポート

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """クローズしたポジションを CSV にエクスポートする"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'チケット', 'シンボル', 'オープン時刻', 'クローズ時刻',
            'ボリューム', 'オープン価格', 'クローズ価格',
            '利益', '手数料', 'Swap', '合計'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} 件のポジションを {filename} にエクスポートしました")
```

この例では、低レベルメソッドの上に構築された、ユーザーレベルの完全なデータエクスポートのシナリオを示します。

---

## 🟢 詳細な説明

---

### 1️⃣ positions_history メソッドの呼び出し

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

このステップでは:

* 1回の非同期リクエストがサーバーに送信されます
* サーバーは履歴上のポジションをオープン時刻でフィルタリングします
* データは `history_positions` リストとして返されます

このメソッドは計算を行ったりデータを変更したりしません。

---

### 2️⃣ CSV ファイルの準備

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

これは完全にユーザーロジックです:

* フォーマットの選択（CSV）
* エンコーディング
* データの書き込み方法

API はこのプロセスに関与しません。

---

### 3️⃣ ヘッダーの書き込み

```python
writer.writerow([
    'チケット', 'シンボル', 'オープン時刻', 'クローズ時刻',
    'ボリューム', 'オープン価格', 'クローズ価格',
    '利益', '手数料', 'Swap', '合計'
])
```

カラムのヘッダーは:

* ユーザー定義です
* 選択したフィールドのセットを反映します

---

### 4️⃣ 履歴上のポジションの反復処理

```python
for pos in data.history_positions:
```

各 `pos` 要素は1つのクローズ済みポジションを表し、次を含みます:

* 識別子
* オープン価格とクローズ価格
* 財務指標

---

### 5️⃣ 時刻の変換

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

時刻の値は:

* protobuf 形式で届きます
* 整形しやすいように `datetime` に変換します

---

### 6️⃣ ユーザー側の計算

```python
total = pos.profit - pos.commission + pos.swap
```

ポジションの最終的な損益の計算:

* クライアント側で行われます
* API は集約値を計算しません

---

### 7️⃣ CSV への行の書き込み

```python
writer.writerow([...])
```

このステップでは:

* 必要なポジションのフィールドを選択します
* データを文字列形式に変換します
* CSV ファイルの1行を構成します

---

## 低レベルメソッドの役割

責任範囲の明確な境界:

**`positions_history()`**:

* 指定したフィルターに基づいてポジション履歴を返します
* 並べ替えと時刻によるフィルタリングを行います
* データの分析や整形は行いません

**ユーザーコード**:

* エクスポート形式を定義します
* 計算を行います
* データ出力を管理します

---

## まとめ

この例は、履歴データを扱うための標準的なパターンを示しています:

> **履歴を取得する → データを変換する → 外部フォーマットに保存する**

`positions_history()` メソッドは履歴上のポジションへのアクセスを提供し、すべてのエクスポートとデータ処理のロジックは完全にユーザー側に実装されます。
