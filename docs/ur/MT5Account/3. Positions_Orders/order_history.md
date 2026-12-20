# تاریخی احکامات حاصل کریں۔

> **درخواست:** صفحہ بندی کی حمایت کے ساتھ ایک مخصوص وقت کی حد کے اندر تاریخی آرڈر کا ڈیٹا۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_history(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.AccountHelper`
* **Proto تعریف:** `OrderHistory` (`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 8 enums کے ساتھ 66 کل مستقل (1 ان پٹ، 7 آؤٹ پٹ)

### RPC

* **سروس:** `mt5_term_api.AccountHelper`
* **میتھڈ:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** چھانٹی اور صفحہ بندی کے ساتھ تاریخی آرڈرز اور سودے وقت کی حد میں حاصل کریں۔
* **آپ کو کیوں چاہیے.** ٹریڈنگ کی تاریخ کا تجزیہ کریں، شماریات کا حساب لگائیں، آڈٹ آرڈرز۔
* **کب استعمال کریں.** اسے آرڈر کی تاریخ کے لیے استعمال کریں۔ بند پوزیشنز کے لیے `positions_history()` استعمال کریں۔

---

## 🎯 مقصد

تاریخی تجارتی ڈیٹا کو بازیافت کرنے کے لیے اسے استعمال کریں:

* تاریخ کی حد میں ماضی کے آرڈرز اور سودے حاصل کریں۔
* تجارتی کارکردگی کا تجزیہ کریں۔
* منافع/نقصان کے اعدادوشمار کا حساب لگائیں۔
* تجارتی سرگرمی کا آڈٹ کریں۔
* تجارتی تاریخ برآمد کریں۔
* بڑے ڈیٹاسیٹس کے لیے صفحہ بندی کی حمایت

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [order_history - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData


```

**درخواست کا پیغام:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}


```

**جواب کا پیغام:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| --------------- | -------------------------------------------------- | ------------------------------------------------------------------ |
| `from_dt` | `تاریخ کا وقت` (ضروری) | تاریخ کے استفسار کے لیے وقت شروع کریں (سرور کا وقت) |
| `to_dt` | `تاریخ کا وقت` (ضروری) | تاریخ کے استفسار کا اختتامی وقت (سرور کا وقت) |
| `sort_mode` | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | ترتیب دیں موڈ (وقت یا ٹکٹ ID کے لحاظ سے) |
| `صفحہ_نمبر` | `int` (اختیاری) | صفحہ بندی کے لیے صفحہ نمبر (پہلے سے طے شدہ 0) |
| `آئٹمز_فی_صفحہ`| `int` (اختیاری) | آئٹمز فی صفحہ (پہلے سے طے شدہ 0 = تمام) |
| `deadline` | `Optional[datetime]` | gRPC کال کے لیے آخری تاریخ (UTC ڈیٹ ٹائم) |
| `cancellation_event` | `Optional[asyncio.Event]` | آپریشن منسوخ کرنے کا واقعہ |

**استعمال:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get last 7 days history
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)

```

---

## ⬆️ Output - `OrdersHistoryData`

| Field | Type | Python Type | Description |
| --------------- | ------------------------ | --------------------- | ------------------------------------------- |
| `arrayTotal` | `int32` | `int` | ریکارڈز کی کل تعداد (تمام صفحات) |
| `صفحہ نمبر` | `int32` | `int` | موجودہ صفحہ نمبر |
| `itemsPerPage` | `int32` | `int` | آئٹمز فی صفحہ |
| `تاریخ_ڈیٹا` | `بار بار ہسٹری ڈیٹا` | فہرست[HistoryData]` | تاریخی آرڈر/ڈیل ریکارڈز کی فہرست |
| `اگلا_صفحہ_ٹوکن` | `string` | `str` | اگلے صفحے کے لیے کرسر (اگر آخری ہو تو خالی) |

**ہر ہسٹری ڈیٹا پر مشتمل ہے:**

| Field | Type | Description |
| --------------- | ------------------ | ------------------------------------------------------------------ |
| `انڈیکس` | `uint32` | نتیجہ سیٹ میں انڈیکس |
| `تاریخ_ترتیب` | `OrderHistoryData` | آرڈر کی تفصیلات (اگر قابل اطلاق ہو) |
| `تاریخ_ڈیل` | 'DealHistoryData' | ڈیل کی تفصیلات (اگر قابل اطلاق ہو) |

**آرڈر ہسٹری ڈیٹا فیلڈز:**

- `ticket` (uint64) - ٹکٹ نمبر آرڈر کریں۔
- `setup_time` (ٹائم اسٹیمپ) - آرڈر سیٹ اپ کا وقت
- `done_time` (ٹائم اسٹیمپ) - آرڈر پر عمل درآمد کا وقت
- `ریاست` (BMT5_ENUM_ORDER_STATE) - آرڈر کی حالت
- `price_current` (ڈبل) - موجودہ قیمت
- `price_open` (ڈبل) - کھلی قیمت کا آرڈر دیں۔
- `stop_limit` (ڈبل) - سٹاپ کی حد کی قیمت
- `stop_loss` (ڈبل) - سٹاپ نقصان کی سطح
- 'ٹیک_منافع' (ڈبل) - منافع کی سطح لیں۔
- `volume_current` (ڈبل) - موجودہ والیوم
- `volume_initial` (ڈبل) - ابتدائی والیوم
- `magic_number` (int64) - ماہر مشیر ID
- `قسم` (BMT5_ENUM_ORDER_TYPE) - آرڈر کی قسم
- `time_expiration` (ٹائم اسٹیمپ) - آرڈر کی میعاد ختم ہونے کا وقت
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - بھرنے کی قسم
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - آرڈر لائف ٹائم
- `position_id` (uint64) - پوزیشن ٹکٹ
- `symbol` (string) - سمبل کا نام
- `external_id` (string) - بیرونی ID
- `تبصرہ` (سٹرنگ) - تبصرہ آرڈر کریں۔
- `account_login` (int64) - اکاؤنٹ لاگ ان
- `setup_time_utc` (ٹائم اسٹیمپ) - آرڈر سیٹ اپ کا وقت (UTC)
- `done_time_utc` (ٹائم اسٹیمپ) - آرڈر پر عمل درآمد کا وقت (UTC)
- `time_expiration_utc` (ٹائم اسٹیمپ) - آرڈر کی میعاد ختم ہونے کا وقت (UTC)

**ڈیل ہسٹری ڈیٹا فیلڈز:**- `ticket` (uint64) - ڈیل ٹکٹ نمبر
- `منافع` (ڈبل) - منافع کا سودا
- `کمیشن` (ڈبل) - کمیشن
- 'فیس' (ڈبل) - اضافی فیس
- `قیمت` (ڈبل) - سودے کی قیمت
- `stop_loss` (ڈبل) - ڈیل کے وقت نقصان کی سطح کو روکیں۔
- 'ٹیک_منافع' (ڈبل) - ڈیل کے وقت منافع کی سطح لیں۔
- `swap` (ڈبل) - تبادلہ
- `حجم` (ڈبل) - ڈیل والیوم
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - اندراج کی قسم
- `وقت` (ٹائم اسٹیمپ) - ڈیل کا وقت
- `ٹائپ` (BMT5_ENUM_DEAL_TYPE) - ڈیل کی قسم
- `وجہ` (BMT5_ENUM_DEAL_REASON) - ڈیل کی وجہ
- `position_id` (uint64) - پوزیشن ID
- `تبصرہ` (سٹرنگ) - ڈیل تبصرہ
- `symbol` (string) - سمبل کا نام
- `external_id` (string) - بیرونی ID
- `account_login` (int64) - اکاؤنٹ لاگ ان
- `time_utc` (ٹائم اسٹیمپ) - ڈیل ٹائم (UTC)
- `order` (uint64) - آرڈر کا ٹکٹ جس نے سودا تیار کیا۔
- `جادو` (int64) - ماہر مشیر جادو نمبر

---

## 🧱 متعلقہ enums (Proto سے)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | کھلے وقت کے صعودی کے لحاظ سے ترتیب دیں |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | کھلے وقت کے نزول کے لحاظ سے ترتیب دیں |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | صعودی وقت کے لحاظ سے ترتیب دیں |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | نزولی قریبی وقت کے لحاظ سے ترتیب دیں |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ٹکٹ ID کے لحاظ سے ترتیب دیں صعودی |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | نزولی ٹکٹ ID کے لحاظ سے ترتیب دیں |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)

```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ آرڈر کی حالت بتانے کے لیے `OrderHistoryData` میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | آرڈر کی جانچ پڑتال کی گئی، لیکن بروکر کے ذریعہ ابھی تک قبول نہیں کیا گیا |
| `BMT5_ORDER_STATE_PLACED` | 1 | آرڈر قبول کر لیا |
| `BMT5_ORDER_STATE_CANCELED` | 2 | کلائنٹ کی طرف سے آرڈر منسوخ کر دیا گیا |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | آرڈر کو جزوی طور پر عمل میں لایا گیا |
| `BMT5_ORDER_STATE_FILLED` | 4 | آرڈر مکمل طور پر عملدرآمد |
| `BMT5_ORDER_STATE_REJECTED` | 5 | آرڈر مسترد کر دیا گیا |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | آرڈر کی میعاد ختم ہو گئی |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | آرڈر رجسٹر کیا جا رہا ہے (تجارتی نظام میں رکھنا) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | آرڈر میں ترمیم کی جا رہی ہے (اس کے پیرامیٹرز کو تبدیل کرنا) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | آرڈر کو حذف کیا جا رہا ہے (تجارتی نظام سے حذف کرنا) |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order state in history
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} was filled")

```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ آرڈر کی قسم بتانے کے لیے `OrderHistoryData` میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | مارکیٹ خرید آرڈر |
| `BMT5_ORDER_TYPE_SELL` | 1 | مارکیٹ سیل آرڈر |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | خرید سٹاپ کی حد pending آرڈر |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | فروخت روکنے کی حد pending آرڈر |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | مخالف پوزیشن سے بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filter buy orders
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy order: {item.history_order.ticket}")

```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ آرڈر بھرنے کی قسم کی نشاندہی کرنے کے لیے `OrderHistoryData` میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | بھرو یا مارو |
| `BMT5_ORDER_FILLING_IOC` | 1 | فوری یا منسوخ کریں |
| `BMT5_ORDER_FILLING_RETURN` | 2 | واپسی |
| `BMT5_ORDER_FILLING_BOC` | 3 | بک یا منسوخ |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check filling type
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK order: {item.history_order.ticket}")

```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ آرڈر لائف ٹائم کی نشاندہی کرنے کے لیے `OrderHistoryData` میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | منسوخ ہونے تک اچھا |
| `BMT5_ORDER_TIME_DAY` | 1 | موجودہ تجارتی دن تک اچھا |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | مقررہ تاریخ تک اچھا |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | مقررہ دن تک اچھا |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check time type
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC order: {item.history_order.ticket}")

```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ ڈیل کے اندراج کی قسم کی نشاندہی کرنے کے لیے `DealHistoryData` میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | میں داخلہ |
| `BMT5_DEAL_ENTRY_OUT` | 1 | اندراج باہر |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | ریورس |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | قریب سے |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check deal entry type
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Entry in deal: {item.history_deal.ticket}")

```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ ڈیل کی قسم کی نشاندہی کرنے کے لیے 'DealHistoryData' میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | خریدیں |
| `BMT5_DEAL_TYPE_SELL` | 1 | فروخت |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | بیلنس |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | کریڈٹ |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | اضافی چارج |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | تصحیح |
| `BMT5_DEAL_TYPE_BONUS` | 6 | بونس |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | اضافی کمیشن |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | روزانہ کمیشن |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | ماہانہ کمیشن |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | ڈیلی ایجنٹ کمیشن |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | ماہانہ ایجنٹ کمیشن |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | شرح سود |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | خرید سودا منسوخ کر دیا |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | منسوخ شدہ فروخت کا معاہدہ |
| `BMT5_DEAL_DIVIDEND` | 15 | ڈیویڈنڈ |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | فرینکڈ ڈیویڈنڈ |
| `BMT5_DEAL_TAX` | 17 | ٹیکس |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filter buy/sell deals
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Balance operation: {item.history_deal.ticket}")

```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ ڈیل کی وجہ بتانے کے لیے 'DealHistoryData' میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | ڈیل دستی طور پر رکھی گئی |
| `BMT5_DEAL_REASON_MOBILE` | 1 | موبائل سے ڈیل کی گئی |
| `BMT5_DEAL_REASON_WEB` | 2 | ویب سے ڈیل کی گئی |
| `BMT5_DEAL_REASON_EXPERT` | 3 | ڈیل ماہر کی طرف سے رکھی گئی ہے |
| `BMT5_DEAL_REASON_SL` | 4 | سٹاپ لاس کی وجہ سے ڈیل کی گئی |
| `BMT5_DEAL_REASON_TP` | 5 | ٹیک پرافٹ کی وجہ سے ڈیل کی گئی |
| `BMT5_DEAL_REASON_SO` | 6 | سٹاپ آؤٹ کی وجہ سے ڈیل کی گئی |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | رول اوور کی وجہ سے ڈیل |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | فرق مارجن کی وجہ سے ڈیل |
| `BMT5_DEAL_REASON_SPLIT` | 9 | تقسیم کی وجہ سے ڈیل |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | کارپوریٹ کارروائی کی وجہ سے ڈیل |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check deal reason
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA deal: {item.history_deal.ticket}")

```

---

## 🧩 نوٹس اور ٹپس

* **سرور کا وقت:** `from_dt` اور `to_dt` پیرامیٹرز سرور کا وقت استعمال کرتے ہیں، UTC نہیں۔
* **صفحہ بندی:** بڑے ڈیٹا سیٹس کے لیے `صفحہ_نمبر` اور `آئٹمز_فی_صفحہ` استعمال کریں۔ تمام نتائج حاصل کرنے کے لیے `items_per_page=0` سیٹ کریں۔
* **کل گنتی:** 'arrayTotal' فیلڈ تمام صفحات پر کل ریکارڈ دکھاتا ہے۔
* **خودکار دوبارہ کنکشن:** عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ۔
* **کنکشن درکار ہے:** پہلے `connect_by_host_port()` یا `connect_by_server_name()` کو کال کریں۔
* **تھریڈ سیفٹی:** ایک سے زیادہ asyncio کاموں سے بیک وقت کال کرنا محفوظ ہے۔
* **UUID ہینڈلنگ:** ٹرمینل مثال UUID سرور کے ذریعہ خود کار طریقے سے تیار کیا جاتا ہے اگر فراہم نہیں کیا جاتا ہے۔ 
  واضح کنٹرول کے لیے (مثلاً، سلسلہ بندی کے منظرناموں میں)، کنسٹرکٹر کو `id_=uuid4()` پاس کریں۔
  
---

## 🔗 استعمال کی مثالیں۔

### 1) آخری 7 دنوں کی تاریخ حاصل کریں.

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
        # Last 7 days
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Total records: {data.arrayTotal}")
        print(f"Returned: {len(data.history_data)} records")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())

```

### 2) صفحہ بندی کے ساتھ تاریخ حاصل کریں.

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Get all history records using pagination"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Page {page + 1}: {len(data.history_data)} records")

        all_records.extend(data.history_data)

        # Check if we got all records
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total records retrieved: {len(all_records)}")
    return all_records

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)

```

### 3) مدت کے لیے کل منافع کا حساب لگائیں.

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculate total profit for time period"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Get all
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Total profit ({from_dt.date()} to {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Usage:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)

```

### 4) آج کی تجارتی تاریخ حاصل کریں.

```python
async def get_today_history(account: MT5Account):
    """Get all trades from today"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nToday's trading activity:")
    print(f"Total records: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Usage:
await get_today_history(account)

```

### 5) CSV میں تاریخ برآمد کریں.

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Export order history to CSV file"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Exported {data.arrayTotal} records to {filename}")

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)

```

### 6) جیتنا بمقابلہ ہارنے والی تجارت حاصل کریں.

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nTrading Statistics:")
    print(f"  Total trades: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Win profit: ${total_win_profit:.2f}")
    print(f"  Loss profit: ${total_loss_profit:.2f}")
    print(f"  Net profit: ${result['net_profit']:+.2f}")

    return result

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)

```

---

## مشترکہ پیٹرن

### مخصوص سمبل کے لیے تاریخ حاصل کریں.

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filter history by symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals

```

### روزانہ منافع کا حساب لگائیں.

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculate profit per day"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)

```

---

## 📚 یہ بھی دیکھیں

* [positions_history](./positions_history.md) - تاریخی بند پوزیشنیں حاصل کریں
* [opened_orders](./opened_orders.md) - فی الحال کھلے آرڈرز حاصل کریں
* [positions_total](./positions_total.md) - کھلی پوزیشنز کی گنتی حاصل کریں