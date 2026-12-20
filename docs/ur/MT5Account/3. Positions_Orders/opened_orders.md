# فی الحال کھولے گئے آرڈرز اور پوزیشنز حاصل کریں۔

> **درخواست:** مکمل تفصیلات کے ساتھ اس وقت کھولے گئے تمام آرڈرز اور پوزیشنز کا مکمل سنیپ شاٹ۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.opened_orders(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.AccountHelper`
* **Proto تعریف:** `OpenedOrders` (`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے)

### RPC

* **سروس:** `mt5_term_api.AccountHelper`
* **میتھڈ:** `Opened Orders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** تمام pending آرڈرز اور کھلی پوزیشنز کی جامع تفصیلات حاصل کریں۔
* **آپ کو کیوں چاہیے.** مکمل آرڈر/پوزیشن کی تفصیلات کے ساتھ موجودہ تجارتی حالت کا مکمل جائزہ۔
* **کب استعمال کریں.** مکمل تفصیلات کے لیے اسے استعمال کریں۔ صرف شمار کے لیے `positions_total()` استعمال کریں، صرف ٹکٹ IDs کے لیے `opened_orders_tickets()` استعمال کریں۔

---

## 🎯 مقصد

موجودہ آرڈرز اور عہدوں کے بارے میں تفصیلی معلومات حاصل کرنے کے لیے اسے استعمال کریں:

* تمام pending آرڈرز حاصل کریں (خریدنے کی حد، سیل اسٹاپ، وغیرہ)
* تمام کھلی پوزیشنیں حاصل کریں (P/L کے ساتھ خریدیں/فروخت کریں)
* موجودہ تجارتی حالت کی نگرانی کریں۔
* پوزیشن مینجمنٹ منطق کو نافذ کریں۔
* موجودہ آرڈرز/پوزیشنز کو UI میں دکھائیں۔
* کل نمائش کا حساب لگائیں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [opened_orders - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData


```

**درخواست کا پیغام:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}


```

**جواب کا پیغام:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| ------------- | ---------------------------------- | ------------------------------------------------------------------ |
| `sort_mode` | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | آرڈرز کے لیے ترتیب موڈ (وقت یا ٹکٹ کی شناخت کے لحاظ سے) |
| `deadline` | `Optional[datetime]` | gRPC کال کے لیے آخری تاریخ (UTC ڈیٹ ٹائم) |
| `cancellation_event` | `Optional[asyncio.Event]` | آپریشن منسوخ کرنے کا واقعہ |

**ڈیڈ لائن کے اختیارات:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# With sort mode and deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Default sort (by open time ascending)
data = await account.opened_orders()

```

---

## ⬆️ Output - `OpenedOrdersData`

| Field | Type | Python Type | Description |
| ----------------- | ---------------------------------------- | ------------------------- | ------------------------------------------- |
| `opened_orders` | `بار بار OpenedOrderInfo` | فہرست[OpenedOrderInfo]` | pending آرڈرز کی فہرست |
| `پوزیشن_معلومات` | `بار بار پوزیشن کی معلومات` | فہرست [PositionInfo]` | کھلی پوزیشنز کی فہرست |

**واپسی کی قدر:** میتھڈ 'OpenedOrdersData' آبجیکٹ کو لوٹاتا ہے جس میں دونوں فہرستیں بطور انتساب قابل رسائی ہیں۔

### `OpenedOrderInfo` (`opened_orders` کا آئٹم) — pending آرڈر| Field | Type | Description |
| ---------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| `انڈیکس` | `uint32` | نتائج کی فہرست میں زیرو بیسڈ انڈیکس |
| `ticket` | `uint64` | ٹکٹ آرڈر کریں (منفرد آئی ڈی) |
| `قیمت_موجودہ` | `double` | موجودہ مارکیٹ قیمت |
| `price_open` | `double` | آرڈر کی درخواست کردہ / کھلی قیمت |
| `سٹاپ_حد` | `double` | سٹاپ لمٹ ٹرگر قیمت |
| `سٹاپ_لوس` | `double` | سٹاپ لاس قیمت |
| `ٹیک_منافع` | `double` | منافع کی قیمت لیں |
| `حجم_موجودہ` | `double` | لاٹوں میں باقی (ادھورا) حجم |
| `حجم_ابتدائی` | `double` | لاٹ میں ابتدائی حجم |
| `جادو_نمبر` | `int64` | ماہر مشیر جادو نمبر |
| `وجہ` | `int32` | آرڈر تخلیق کی وجہ کوڈ |
| `قسم` | `BMT5_ENUM_ORDER_TYPE` | آرڈر کی قسم (خرید/فروخت/حد/روک/…) |
| 'ریاست' | `BMT5_ENUM_ORDER_STATE` | آرڈر کی حالت (رکھا/ بھرا/…) |
| `وقت_ختم ہونا` | `ٹائم سٹیمپ` | میعاد ختم ہونے کا وقت (سرور کا وقت) |
| `وقت_سیٹ اپ` | `ٹائم سٹیمپ` | جگہ کا وقت (سرور کا وقت) |
| `وقت_ہو گیا` | `ٹائم سٹیمپ` | عملدرآمد / منسوخی کا وقت (سرور کا وقت) |
| `type_filling` | `BMT5_ENUM_ORDER_TYPE_FILLING`| بھرنے کی پالیسی |
| `type_time` | `BMT5_ENUM_ORDER_TYPE_TIME` | میعاد ختم ہونے کی پالیسی |
| `پوزیشن_آئی ڈی` | `int64` | پوزیشن آئی ڈی اس آرڈر کا ہے |
| `پوزیشن_بذریعہ_id` | `int64` | مخالف پوزیشن کی شناخت (قریب کے لیے) |
| `سمبل` | `string` | تجارتی سمبل |
| `external_id` | `string` | بروکر سائیڈ ایکسٹرنل آئی ڈی |
| `تبصرہ` | `string` | آرڈر تبصرہ |
| `اکاؤنٹ_لاگ ان` | `int64` | اکاؤنٹ لاگ ان (مالک) |
| `time_expiration_utc` | `ٹائم سٹیمپ` | میعاد ختم ہونے کا وقت (UTC) |
| `time_setup_utc` | `ٹائم سٹیمپ` | پلیسمنٹ ٹائم (UTC) |
| `time_done_utc` | `ٹائم سٹیمپ` | عملدرآمد/منسوخی کا وقت (UTC) |### `PositionInfo` (`Position_infos` کا آئٹم) — اوپن پوزیشن

| Field | Type | Description |
| ------------------------ | ---------------------------------------- | -------------------------------------------------------- |
| `انڈیکس` | `uint32` | نتائج کی فہرست میں زیرو بیسڈ انڈیکس |
| `ticket` | `uint64` | پوزیشن ٹکٹ (منفرد آئی ڈی) |
| `کھلے_وقت` | `ٹائم سٹیمپ` | پوزیشن اوپن ٹائم (سرور ٹائم) |
| `حجم` | `double` | لاٹ میں پوزیشن والیوم |
| `price_open` | `double` | کھلی قیمت |
| `سٹاپ_لوس` | `double` | سٹاپ لاس قیمت |
| `ٹیک_منافع` | `double` | منافع کی قیمت لیں |
| `قیمت_موجودہ` | `double` | موجودہ مارکیٹ قیمت |
| 'swap' | `double` | جمع شدہ تبادلہ |
| `منافع` | `double` | موجودہ تیرتا ہوا منافع/نقصان |
| `آخری_اپ ڈیٹ_وقت` | `ٹائم سٹیمپ` | آخری اپ ڈیٹ کا وقت (سرور کا وقت) |
| `قسم` | `BMT5_ENUM_POSITION_TYPE` | پوزیشن کی قسم (خرید/فروخت) |
| `جادو_نمبر` | `int64` | ماہر مشیر جادو نمبر |
| `شناخت کنندہ` | `int64` | پوزیشن شناخت کنندہ |
| `وجہ` | `BMT5_ENUM_POSITION_REASON` | پوزیشن کھولنے کی وجہ |
| `سمبل` | `string` | تجارتی سمبل |
| `تبصرہ` | `string` | پوزیشن تبصرہ |
| `external_id` | `string` | بروکر سائیڈ ایکسٹرنل آئی ڈی |
| `مقام_کمیشن` | `double` | پوزیشنز کے لیے کمیشن |
| `اکاؤنٹ_لاگ ان` | `int64` | اکاؤنٹ لاگ ان (مالک) |
| `open_time_utc` | `ٹائم سٹیمپ` | پوزیشن اوپن ٹائم (UTC) |
| `آخری_اپ ڈیٹ_وقت_utc` | `ٹائم سٹیمپ` | آخری اپ ڈیٹ کا وقت (UTC) |

---

## 🧱 متعلقہ enums (Proto سے)

> **نوٹ:**Python کوڈ میں، آپ account_helper_pb2 ماڈیول سے enum استعمال کر سکتے ہیں۔ یہ میتھڈ**40 کل مستقل**کے ساتھ**7 enums** کا استعمال کرتا ہے۔

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | کھلے وقت کے لحاظ سے ترتیب دیں (پہلے قدیم ترین) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | کھلے وقت کے لحاظ سے ترتیب دیں (پہلے تازہ ترین) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ٹکٹ ID کے لحاظ سے ترتیب دیں (صعودی) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ٹکٹ ID کے لحاظ سے ترتیب دیں (نزولی) |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)

```

### `BMT5_ENUM_ORDER_TYPE` (فیلڈ `OpenedOrderInfo.type` کے لئے)

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | مارکیٹ خرید آرڈر (لمبی پوزیشن) |
| `BMT5_ORDER_TYPE_SELL` | 1 | مارکیٹ سیل آرڈر (مختصر پوزیشن) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سٹاپ لمیٹ آرڈر خریدیں |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | سیل اسٹاپ لمیٹ آرڈر |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | مخالف پوزیشن سے بند کرنے کا آرڈر |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order type
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit order: {order.ticket}")

```

### `BMT5_ENUM_ORDER_STATE` (فیلڈ `OpenedOrderInfo.state` کے لئے)

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | آرڈر میں ترمیم کی جا رہی ہے (پیرامیٹر تبدیل کرنا) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | آرڈر کو حذف کیا جا رہا ہے (تجارتی نظام سے حذف کرنا) |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order state
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} is active")

```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (فیلڈ `OpenedOrderInfo.type_filling` کے لئے)

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | بھریں یا مار ڈالیں - مکمل طور پر بھریں یا منسوخ کریں |
| `BMT5_ORDER_FILLING_IOC` | 1 | فوری یا منسوخ کریں - دستیاب والیوم کو بھریں |
| `BMT5_ORDER_FILLING_RETURN` | 2 | واپسی عمل درآمد موڈ |
| `BMT5_ORDER_FILLING_BOC` | 3 | بک یا منسوخ کریں - کتاب میں آرڈر دیں |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check filling type
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} uses Fill-or-Kill")

```

### `BMT5_ENUM_ORDER_TYPE_TIME` (فیلڈ `OpenedOrderInfo.type_time` کے لئے)

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | منسوخ ہونے تک اچھا |
| `BMT5_ORDER_TIME_DAY` | 1 | اچھا دن تک (دن کے اختتام تک) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | مقررہ وقت تک اچھا |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | مخصوص دن تک اچھا (مخصوص دن کے اختتام تک) |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check time type
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} is GTC")

```

### `BMT5_ENUM_POSITION_TYPE` (فیلڈ `PositionInfo.type` کے لئے)

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | پوزیشن خریدیں (لمبی) |
| `BMT5_POSITION_TYPE_SELL` | 1 | فروخت کی پوزیشن (مختصر) |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position type
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long position: {pos.ticket}")

```

### `BMT5_ENUM_POSITION_REASON` (فیلڈ `PositionInfo.reason` کے لئے)

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | مؤکل کے ذریعہ دستی طور پر کھولی گئی پوزیشن |
| `BMT5_POSITION_REASON_MOBILE` | 1 | پوزیشن موبائل ایپلیکیشن کے ذریعے کھولی گئی |
| `BMT5_POSITION_REASON_WEB` | 2 | ویب پلیٹ فارم کے ذریعے پوزیشن کھولی گئی |
| `BMT5_POSITION_REASON_EXPERT` | 3 | ماہر مشیر کی طرف سے پوزیشن کھولی گئی |
| `ORDER_REASON_SL` | 4 | سٹاپ لاس کے ذریعہ پوزیشن بند |
| `ORDER_REASON_TP` | 5 | ٹیک پرافٹ کی طرف سے پوزیشن بند |
| `ORDER_REASON_SO` | 6 | سٹاپ آؤٹ کی طرف سے پوزیشن بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position reason
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} opened by EA")

```

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **ڈیفالٹ ٹائم آؤٹ:** اگر `deadline` `None` ہے، تو میتھڈ غیر معینہ مدت تک انتظار کرے گا (یا سرور کا وقت ختم ہونے تک)۔
* **دو الگ الگ فہرستیں:** آرڈرز اور پوزیشنز الگ الگ فہرستوں میں لوٹائے جاتے ہیں - دونوں کو چیک کریں۔
* **کنکشن درکار ہے:** یہ میتھڈ استعمال کرنے سے پہلے آپ کو `connect_by_host_port()` یا `connect_by_server_name()` کو کال کرنا چاہئے۔
* **مکمل تفصیلات:** یہ میتھڈ مکمل آرڈر/پوزیشن کی معلومات دیتا ہے - ہلکے پے لوڈ کے لیے `opened_orders_tickets()` استعمال کریں۔
* **تھریڈ سیفٹی:** تمام async طریقے ایک سے زیادہ asyncio کاموں سے بیک وقت کال کرنے کے لیے محفوظ ہیں۔
* **UUID ہینڈلنگ:** ٹرمینل مثال UUID سرور کے ذریعہ خود کار طریقے سے تیار کیا جاتا ہے اگر فراہم نہیں کیا جاتا ہے۔ واضح کنٹرول کے لیے (مثلاً، سلسلہ بندی کے منظرناموں میں)، کنسٹرکٹر کو `id_=uuid4()` پاس کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) تمام کھولے گئے آرڈرز اور پوزیشنز حاصل کریں.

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Pending orders: {len(data.opened_orders)}")
        print(f"Open positions: {len(data.position_infos)}")

        # Show positions
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Show orders
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())

```

### 2) آرڈرز اور پوزیشنز کو الگ سے شمار کریں.

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Get summary of opened orders and positions"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Pending orders: {summary['orders_count']}")
    print(f"[OK] Open positions: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# Usage:
summary = await get_opened_summary(account)

```

### 3) کل فلوٹنگ P/L کا حساب لگائیں.

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calculate total floating profit/loss from all positions"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Total floating P/L: ${total_profit:+.2f}")
    return total_profit

# Usage:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Account in loss: ${profit:.2f}")

```

### 4) سمبل کے ذریعہ پوزیشنیں تلاش کریں.

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Get all open positions for specific symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Found {len(positions)} position(s) for {symbol}")
    return positions

# Usage:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")

```

### 5) تفصیلات کے ساتھ پوزیشنز دکھائیں.

```python
async def display_positions(account: MT5Account):
    """Display all positions with formatted output"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] No open positions")
        return

    print(f"\n{'='*80}")
    print(f"OPEN POSITIONS ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Usage:
await display_positions(account)

```

### 6) نئے آرڈرز/پوزیشنز کی نگرانی کریں.

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in orders/positions"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Collect all current tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Detect new items
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] New {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Closed {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_opened(account, interval=5.0)

```

### 7) منافع کے لحاظ سے درجہ بندی حاصل کریں.

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Get positions with worst performance"""
    data = await account.opened_orders()

    # Sort by profit (worst first)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nWorst {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Usage:
worst = await get_worst_positions(account, limit=5)

```

### 8) چیک کریں کہ آیا سمبل کھلی پوزیشن میں ہے.

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Check if symbol has open position"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position found for {symbol}")
    else:
        print(f"[INFO] No position for {symbol}")

    return has_pos

# Usage:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Can open new EURUSD position")

```

---

## مشترکہ پیٹرن

### فوری پوزیشن تلاش کریں.

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Find specific position by ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None

```

### سمبل کے ذریعہ نمائش کا حساب لگائیں.

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calculate total volume per symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure

```

---

## 📚 یہ بھی دیکھیں

* [positions_total](./positions_total.md) - صرف گنتی حاصل کریں (تیز)
* [opened_orders_tickets](./opened_orders_tickets.md) - صرف ٹکٹ آئی ڈی حاصل کریں
* [positions_history](./positions_history.md) - تاریخی بند پوزیشنیں حاصل کریں
* [order_history](./order_history.md) - تاریخی آرڈرز حاصل کریں