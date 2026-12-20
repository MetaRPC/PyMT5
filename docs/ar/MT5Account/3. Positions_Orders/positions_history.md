# جلب المراكز المغلقة من السجل التاريخي

> **الطلب:** جلب بيانات المراكز المغلقة تاريخيًا ضمن نطاق زمني، مع دعم الترتيب وترقيم الصفحات.

**معلومات API:**

* **Low-level API:** `MT5Account.positions_history(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto definition:** `PositionsHistory` (defined in `mt5-term-api-account-helper.proto`)
* **Enums في هذه الطريقة:** قيمتا Enum تضمان 13 ثابتًا إجمالًا (قيمة إدخال واحدة وقيمة إخراج واحدة)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Low-level client (generated):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 الخلاصة

* **ما هي؟** تجلب المراكز المغلقة من السجل التاريخي، مع تصفيتها حسب نطاق وقت الفتح.
* **لماذا تستخدمها؟** لتحليل أداء التداول وحساب إحصاءات المراكز المغلقة.
* **متى تستخدمها؟** استخدمها للمراكز المغلقة، واستخدم `order_history()` لسجل الأوامر والصفقات.

---

## 🎯 الغرض

استخدمها لاسترجاع المراكز المغلقة من السجل التاريخي:

* جلب المراكز المغلقة ضمن نطاق زمني
* تحليل أداء المراكز
* حساب الربح أو الخسارة لكل مركز
* Review closed trades
* التصفية حسب وقت الفتح
* دعم تقسيم الصفحات عند التعامل مع مجموعات بيانات كبيرة

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## توقيع الطريقة

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**رسالة الطلب:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**رسالة الاستجابة:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 المدخلات

| المعلمة | النوع | الوصف |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, required) | طريقة ترتيب المراكز                 |
| `open_from`     | `datetime` (optional)                       | بداية نطاق التصفية حسب وقت الفتح (UTC)                      |
| `open_to`       | `datetime` (optional)                       | نهاية نطاق التصفية حسب وقت الفتح (UTC)                        |
| `page`          | `int` (optional)                            | رقم الصفحة لترقيم الصفحات (الافتراضي 0)               |
| `size`          | `int` (optional)                            | عدد العناصر في الصفحة (0 افتراضيًا يعني عرض الكل)                     |
| `deadline`      | `datetime` (optional)                       | الموعد النهائي لاستدعاء gRPC (وقت UTC)            |
| `cancellation_event` | `asyncio.Event` (optional)             | حدث لإلغاء العملية                        |

**الاستخدام:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# جلب المراكز المفتوحة خلال الأيام السبعة الماضية
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ المخرجات — `PositionsHistoryData`

| الحقل | النوع | نوع Python | الوصف |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | قائمة بسجلات المراكز التاريخية      |
| `total_count`       | `int32`                        | `int`                        | إجمالي المراكز المطابقة في جميع الصفحات |
| `next_page_token`   | `string`                       | `str`                        | مؤشر الصفحة التالية (يكون فارغًا في الصفحة الأخيرة) |

**يحتوي كل كائن PositionHistoryInfo على:**

| الحقل | النوع | الوصف |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | الفهرس ضمن مجموعة النتائج                              |
| `position_ticket`  | `uint64`           | معرّف تذكرة المركز                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | نوع الأمر (BUY أو SELL وما إلى ذلك)          |
| `open_time`        | `Timestamp`        | وقت فتح المركز (بتوقيت الخادم)                     |
| `open_time_utc`    | `Timestamp`        | وقت فتح المركز (UTC)                             |
| `close_time`       | `Timestamp`        | وقت إغلاق المركز (بتوقيت الخادم)                    |
| `close_time_utc`   | `Timestamp`        | وقت إغلاق المركز (UTC)                            |
| `volume`           | `double`           | حجم المركز باللوت                              |
| `open_price`       | `double`           | سعر الفتح                                           |
| `close_price`      | `double`           | سعر الإغلاق                                          |
| `stop_loss`        | `double`           | مستوى وقف الخسارة                                      |
| `take_profit`      | `double`           | مستوى جني الربح                                    |
| `market_value`     | `double`           | القيمة السوقية                                         |
| `commission`       | `double`           | العمولة المستقطعة                                   |
| `fee`              | `double`           | رسوم إضافية                                      |
| `profit`           | `double`           | ربح/خسارة المركز                                 |
| `swap`             | `double`           | رسوم التبييت (السواب)                                      |
| `comment`          | `string`           | التعليق                                              |
| `symbol`           | `string`           | اسم الرمز                                          |
| `magic`            | `int64`            | رقم Magic (معرّف المستشار الخبير)                         |

---

## 🧱 التعدادات ذات الصلة (من Proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`.

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | الترتيب حسب وقت الفتح تصاعديًا |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | الترتيب حسب وقت الفتح تنازليًا |
| `AH_POSITION_TICKET_ASC` | 2 | الترتيب حسب معرّف التذكرة تصاعديًا |
| `AH_POSITION_TICKET_DESC` | 3 | الترتيب حسب معرّف التذكرة تنازليًا |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `PositionHistoryInfo` لتحديد نوع الأمر.

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | أمر شراء سوقي |
| `AH_ORDER_TYPE_SELL` | 1 | أمر بيع سوقي |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | أمر شراء معلق من نوع Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | أمر بيع معلق من نوع Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | أمر شراء معلق من نوع Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | أمر بيع معلق من نوع Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | أمر شراء معلق من نوع Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | أمر بيع معلق من نوع Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | إغلاق المركز مقابل مركز معاكس |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# تصفية مراكز الشراء
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"مركز شراء: {pos.position_ticket}")
```

---

## 🧩 ملاحظات ونصائح

* **التصفية حسب وقت الفتح:** تحدد `open_from` و`open_to` المراكز وفق وقت فتحها، وليس وقت إغلاقها.
* **ترقيم الصفحات:** استخدم `page` و`size` لمجموعات البيانات الكبيرة. اضبط `size=0` لاسترجاع جميع النتائج.
* **إعادة الاتصال التلقائي:** توجد حماية مدمجة من أخطاء gRPC المؤقتة.
* **يلزم الاتصال أولًا:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام الطريقة.
* **سلامة التزامن:** يمكن استدعاء الطريقة بالتوازي من عدة مهام `asyncio` بأمان.
* **التعامل مع UUID:** ينشئ الخادم تلقائيًا UUID لمثيل الطرفية إذا لم تحدده. للتحكم الصريح، مثلًا في سيناريوهات البث، مرّر `id_=uuid4()` إلى المُنشئ.

---

## 🔗 أمثلة الاستخدام

### 1) جلب المراكز المغلقة خلال آخر 30 يومًا

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # آخر 30 يومًا
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"المراكز المغلقة: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) حساب إجمالي الربح من المراكز المغلقة

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """حساب إجمالي الربح من المراكز المغلقة"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Get all
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"إحصاءات المراكز المغلقة:")
    print(f"  إجمالي المراكز: {len(data.history_positions)}")
    print(f"  إجمالي الربح: ${total_profit:+.2f}")
    print(f"  العمولة: ${total_commission:.2f}")
    print(f"  السواب: ${total_swap:+.2f}")
    print(f"  صافي الربح: ${net_profit:+.2f}")

    return net_profit

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) تحليل نسبة الصفقات الرابحة

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """تحليل أداء المراكز المغلقة"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nتحليل المركز:")
    print(f"  الإجمالي: {total}")
    print(f"  الصفقات الرابحة: {wins} ({win_rate:.1f}%)")
    print(f"  الصفقات الخاسرة: {losses}")
    print(f"  متوسط الربح: ${avg_win:.2f}")
    print(f"  متوسط الخسارة: ${avg_loss:.2f}")
    print(f"  معامل الربح: {result['profit_factor']:.2f}")

    return result

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) جلب أفضل المراكز وأسوأها

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """جلب المراكز ذات أفضل أداء وأسوأه"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # الترتيب حسب الربح
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nأفضل {limit} مركز:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nأسوأ {limit} مركز:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) جلب المراكز حسب الرمز

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """جلب المراكز المغلقة لرمز محدد"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} المراكز المغلقة: {len(symbol_positions)}")
    print(f"إجمالي الربح: ${total_profit:+.2f}")

    return symbol_positions

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) التصدير إلى CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """تصدير المراكز المغلقة إلى ملف CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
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

    print(f"[OK] تم تصدير {len(data.history_positions)} مركز إلى {filename}")

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## أنماط شائعة

### حساب الربح اليومي

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """حساب الربح اليومي من المراكز المغلقة"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### جلب المراكز مع ترقيم الصفحات

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """جلب جميع المراكز باستخدام ترقيم الصفحات"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 راجع أيضًا

* [order_history](./order_history.md) — جلب الأوامر والصفقات التاريخية
* [opened_orders](./opened_orders.md) — جلب المراكز المفتوحة حاليًا
* [positions_total](./positions_total.md) — جلب عدد المراكز المفتوحة




