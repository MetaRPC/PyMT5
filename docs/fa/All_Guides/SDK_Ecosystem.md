# خانواده MetaRPC SDK

> جایگاه PyMT5 کجاست — و چگونه با **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) جفت می‌شود تا یک استراتژی را در چندین حساب بازتاب دهد.

MetaRPC دو خانواده از SDKها عرضه می‌کند. آن‌ها **همان کلید API مالک**، **همان transport از نوع gRPC-over-TLS** به `*.mrpc.pro`، همان پورتال [mrpc.pro](https://mrpc.pro/explorer/mt5-client) و همان onboarding دمو را به اشتراک می‌گذارند — اما کارهای متفاوتی انجام می‌دهند.

| خانواده | کار | نقطه پایانی | SDKها |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | کار با **یک** حساب معاملاتی — اتصال، خواندن، معامله، استریم | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ انواع MT4) |
| **Copier SDKs** | بازتاب معاملات **بین** حساب‌ها (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 یک Terminal SDK است.** وقتی می‌خواهید آنچه روی یک حساب رخ می‌دهد را روی دیگران *تکرار* کنید، به سراغ SDK از نوع **Copier** بروید — در پایتون این **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`) است.

---

## چگونه PyMT5 و PyCopier به هم مرتبط‌اند

|  | **PyMT5** (این SDK) | **PyCopier** |
| --- | --- | --- |
| دامنه | یک حساب | یک **جفت** master → follower |
| انجام می‌دهد | `quick_connect`، نرخ‌ها، `buy_market_with_sltp`، استریم‌ها | `start` · `list` · `pause` · `remove` یک copier |
| نقطه پایانی | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| با چه می‌اندیشد | تیک‌ها، موقعیت‌ها، سفارش‌ها | اندازه‌گیری ریسک، pause/resume، لاگ‌های copy |
| سبک | **async** (`await`) | **async** (`await`) |

**در یک جمله:** PyMT5 جایی است که معاملات روی یک حساب *تولید و مشاهده* می‌شوند؛ PyCopier روشی است که آن‌ها به followers *توزیع* می‌شوند.

هر دو به‌صورت بومی `asyncio` هستند، پس در همان event loop جا می‌شوند — می‌توانید master را با PyMT5 هدایت کنید و یک copier را با PyCopier از همان `async def main()` باز کنید.

---

## چگونه copier حساب‌ها را متصل می‌کند

یک copier **دو** حساب را ثبت‌نام می‌کند — یک `master` و یک `slave` — هرکدام با یک `pycopier.Account` توصیف می‌شوند:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| فیلد | معنا |
| ----- | ------- |
| `type` | مسیر حساب — `"MT5"`، `"MT4"`، `"CT"` (cTrader)، `"TL"` (TradeLocker)، به‌علاوه انواع `*_MTAPI` / `*_MRPC`. استقرار باید مسیر را فعال کند. |
| `user` | login (int) |
| `password` | رمز عبور حساب |
| `server` | سرور / cluster کارگزار |
| `id` | شناسه ترمینال/نشست متصل — **فقط برای `CT` / `TL` لازم است**؛ برای MT5 آن را خالی بگذارید و copier با اعتبارنامه‌ها متصل می‌شود. اگر یکی ارسال کنید فرمت دقیق آن را حفظ کنید. |

> در PyCopier **هیچ کمک‌کننده GUID-bridge** وجود ندارد (برخلاف برخی SDKهای خواهر). برای MT4/MT5، copier خودش master و slave را از `user` / `password` / `server` متصل می‌کند — شما یک handle نشست PyMT5 به آن **نمی‌دهید**.

---

## نصب PyCopier

PyCopier یک **نصب از منبع** است (بدون دانلود runtime جداگانه)، پایتون **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

سپس:

```python
from pycopier import CopierService, StartRequest, Account
```

### کلید مالک (`user_key`)

copier با **کلید API مالک** شما احراز هویت می‌کند، که به‌عنوان `user_key` ارسال می‌شود (به‌صورت هدر متادیتای gRPC با نام `apikey` ارسال می‌شود):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` اختیاری است و به‌طور پیش‌فرض به `user_key` می‌رسد.
- **`TRIAL` توسط copier پذیرفته نمی‌شود** — به یک کلید مالک واقعی نیاز دارد (ASCII چاپی، بدون فاصله). `CopierService.start` با یک کلید TRIAL/خالی یک `ValueError` پرتاب می‌کند، نه یک پاسخ `ok=False`.

---

## سرتاسری: اجرای یک استراتژی روی master، بازتاب به یک follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # کلید مالک — TRIAL توسط copier پذیرفته نمی‌شود

async def main():
    # 1 · حساب MASTER را با PyMT5 اداره کن (Terminal SDK، mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... معاملات را روی master طبق معمول تولید/مشاهده کن، مثلاً:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · یک copier را آغاز کن: MASTER -> FOLLOWER (PyCopier، روی copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # یا "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # رشته decimal — lots یا ضریب
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"آغاز copier ناموفق بود: {rep.error}")
    print(f"copier #{rep.copier_id} در حال اجرا")

    # 3 · آن را مدیریت کن
    await svc.pause(rep.copier_id, True)    # مکث
    await svc.pause(rep.copier_id, False)   # از سر‌گیری (resume() جداگانه‌ای نیست — pause(id, False))
    # await svc.remove(rep.copier_id)       # برچیدن
    await svc.close()

asyncio.run(main())
```

### همین کار با سازنده روان (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # یا .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## عملیات اصلی copier

همه متدها **async** هستند و اشیاء پاسخ ساده بازمی‌گردانند:

| فراخوانی | بازمی‌گرداند | نکات |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | کپی master → slave را آغاز می‌کند؛ تایم‌اوت ~۱۸۰ ثانیه |
| `await svc.list()` | `ListReply(ok, copiers, error)` | هر `CopierSummary` دارای `id`، master/slave با `type`/`user`/`server`، `risk_type`، `risk_value`، `paused`، `pause_reason` است |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` مکث می‌دهد، `paused=False` از سر می‌گیرد |
| `await svc.remove(copier_id)` | `SimpleReply` | copier را حذف می‌کند |
| `async for log in svc.stream_trade_logs(copier_id)` | استریم `TradeLog` | رویدادهای کپی زنده |
| `await svc.close()` | — | کانال کلاینت را می‌بندد |

### اندازه‌گیری ریسک (`risk_type`)

| `risk_type` | `risk_value` یعنی |
| ----------- | ------------------ |
| `LotMultiplier` (پیش‌فرض) | lot مربوط به master را در این ضریب ضرب کن |
| `FixedLot` | همیشه این تعداد lots را روی follower باز کن |
| `FixedBalanceMultiplier` | بر اساس نسبت موجودی مقیاس بده (`fixed_master_balance` را به‌عنوان مخرج تنظیم کن) |

(دو سیاست اندازه‌گیری دیگر هم وجود دارند اما اینجا مستند نشده‌اند.)

---

## نکات ریز

- **`start` / `list` / `pause` / `remove` خطاهای gRPC را به پاسخ‌های `ok=False` تبدیل می‌کنند**؛ خطاهای *پیکربندی* (کلید بد/خالی/TRIAL) به‌جای آن استثنا پرتاب می‌کنند — هر دو را مدیریت کنید.
- **دور انداختن کلاینت یک copier سمت‌سرور را متوقف نمی‌کند.** برای برچیدن واقعی یک copier `remove()` را فراخوانی کنید؛ `close()` فقط کانال محلی شما را می‌بندد.
- **صورت‌حساب می‌تواند یک از سر‌گیری را مسدود کند** — یک `pause(id, False)` ممکن است با `ok=False` و یک `pause_reason` بازگردد.
- رپر مسیرهای **اصلی** را عرضه می‌کند (`start` / `list` / `pause` / `remove` + استریم لاگ معامله)، نه هر مسیر REST که سرویس دارد.

---

### همچنین ببینید

- **[PyCopier در GitHub](https://github.com/MetaRPC/PyCopier)** — منبع، نمونه‌ها (`examples/list.py`، `examples/sizing_preview.py`) و مرجع.
- [آغاز به کار](./GETTING_STARTED.md) · [اولین پروژه شما](./Your_First_Project.md) — سمت PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — کلید مالک شما و protoهای خام.
