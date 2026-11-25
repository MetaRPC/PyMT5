# البرمجة غير المتزامنة في PyMT5 (وكيفية إنشاء واجهة متزامنة)

> **PyMT5 يعمل بنمط غير متزامن فقط.** كل طريقة في `MT5Account` و`MT5Service` و`MT5Sugar` هي coroutine يجب استدعاؤها باستخدام `await`؛ ولا توجد نسخ متزامنة. تشرح هذه الصفحة السبب وتبيّن كيفية تغليف API غير المتزامن بواجهة متزامنة عند الحاجة.

---

## لماذا النمط غير المتزامن؟

يتصل SDK بالمحطة عبر **gRPC**، ويقضي معظم الوقت منتظرًا الشبكة. لذلك يناسبه `asyncio`:

- **البث مستمر:** تصل الأسعار وأحداث التداول وتحديثات أرباح المراكز في تدفق لا ينتهي. يتيح المولّد غير المتزامن (`async for`) معالجة التدفق بخيط واحد مع بقاء البرنامج مستجيبًا بين الأحداث؛ أما الاستدعاء الحاجب عند كل تحديث فيجمّد البرنامج.
- **يمكن تداخل عدة استدعاءات:** يمكن إرسال الأسعار والأوامر وقراءات الحساب لعدة رموز بالتوازي عبر `asyncio.gather`، فتتداخل أزمنة الرحلات الشبكية بدل تنفيذها تباعًا.
- **لا حاجة إلى خيط لكل اتصال:** تتيح حلقة أحداث واحدة إدارة آلاف الاستدعاءات قيد التنفيذ دون مجموعة خيوط، وهو مناسب لروبوت أو خدمة.
- **يتوافق مع وسيلة النقل:** يعتمد SDK على `grpc.aio` (gRPC غير المتزامن)، فيستخدم نموذج تنفيذ واحدًا ومتسقًا من البداية إلى النهاية.

لذلك يعتمد SDK نمطًا واحدًا — غير متزامن — بدل توفير واجهتين متوازيتين.

```python
summary = await service.get_account_summary()   # ✅ استخدم await
summary = service.get_account_summary()          # ❌ هذا كائن coroutine وليس بيانات
```

### تشغيل النمط غير المتزامن من سكربت عادي

لا تحتاج إلى إطار عمل؛ غلّف coroutine نقطة الدخول باستخدام `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"الرصيد: {summary.balance}، حقوق الملكية: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

في Jupyter تكون حلقة الأحداث قيد التشغيل مسبقًا، لذلك استخدم `await` مباشرة في الخلية.

---

## إنشاء غلاف متزامن بنفسك

قد تحتاج أحيانًا إلى الاستدعاء من كود متزامن، مثل قاعدة شيفرة قديمة أو إطار ويب متزامن أو سكربت REPL بسيط أو مكتبة توفر API حاجبًا. يمكنك إنشاء غلاف حول PyMT5؛ فالـ SDK لا يمنع ذلك.

### ⚠️ لماذا لا تستدعِ `asyncio.run()` في كل مرة؟

ينشئ `asyncio.run()` حلقة أحداث جديدة في كل مرة ثم يغلقها. قناة gRPC الخاصة بـ SDK مرتبطة بالحلقة التي أُنشئت عليها؛ لذلك لا يمكنك الاتصال داخل استدعاء `asyncio.run()` ثم إعادة استخدام كائن `account` في استدعاء لاحق، لأن الاستدعاء الثاني يعمل على حلقة مختلفة فتنقطع القناة.

لذلك يصلح `asyncio.run()` فقط لـ coroutine واحدة مكتفية بذاتها تنفّذ الاتصال والعمل وقطع الاتصال كلها في مرة واحدة:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # اتصال وقراءة وقطع اتصال، مرة واحدة

balance = get_balance_once()
```

### ✅ النمط القابل لإعادة الاستخدام: حلقة دائمة في خيط خلفي

للاتصال مرة واحدة ثم تنفيذ **عدة** استدعاءات متزامنة، شغّل حلقة أحداث واحدة في خيط خلفي واعتمِد `run_coroutine_threadsafe` لإرسال coroutines إليها. يعمل كل شيء — بما فيه الاتصال — على الحلقة نفسها، فتظل القناة صالحة:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """تشغيل API غير المتزامن لـ PyMT5 من كود متزامن عبر حلقة خلفية واحدة."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """إرسال coroutine إلى الحلقة الخلفية وانتظار نتيجتها."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- الاستخدام: يبدو متزامنًا، لكن SDK يظل غير متزامن داخليًا ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # الاتصال على الحلقة الخلفية
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # استدعاء حاجب
print(f"الرصيد: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # استدعاء حاجب آخر
print(f"فُتح #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

يحجب كل استدعاء `mt5.run(...)` التنفيذ حتى تنتهي coroutine ثم يعيد قيمتها أو يرفع الاستثناء مجددًا؛ ويمكن لبقية الشيفرة أن تكون متزامنة عادية.

### متى يكون ذلك مناسبًا؟ ومتى لا يكون؟

- **مناسب:** سكربت لمرة واحدة، أو شيفرة ربط داخل تطبيق متزامن، أو أداة صغيرة حاجبة لزملاء لا يستخدمون `asyncio`.
- **تجنّبه مع البث:** تدفقات الأحداث تستخدم `async for`؛ وإجبارها على المرور عبر واجهة متزامنة يحجب المستدعي عند كل حدث ويفقدها ميزتها. استهلك التدفقات في كود غير متزامن.
- **تجنّبه عند الحاجة إلى التزامن والأداء:** من مزايا النمط غير المتزامن تداخل الاستدعاءات؛ أما الغلاف المتزامن فيسلسلها مجددًا. اكتب كودًا غير متزامنًا إذا كنت تحتاج إلى معدل نقل مرتفع.

---

## الخلاصة

- يعمل SDK **بنمط غير متزامن فقط**؛ استخدم `await` مع الاستدعاءات ولا توجد طرائق متزامنة.
- شغّله من سكربت باستخدام **`asyncio.run(main())`**؛ وفي تطبيق غير متزامن أو Jupyter استخدم `await` مباشرة.
- إذا احتجت إلى واجهة حاجبة، أنشئها بنفسك: استخدم `asyncio.run()` لاستدعاء واحد مكتفٍ بذاته، أو غلافًا بحلقة خلفية دائمة (`run_coroutine_threadsafe`) للاتصال مرة وتنفيذ استدعاءات عديدة.
- أبقِ **البث والعمل عالي التزامن في النمط غير المتزامن**؛ فهذا ما صُمم له.

## انظر أيضًا

- [البدء](GETTING_STARTED.md) — التثبيت والاتصال الأول.
- [بث gRPC](GRPC_STREAM_MANAGEMENT.md) — الاشتراكات والإلغاء وإعادة الاتصال.
- [مشروعك الأول](Your_First_Project.md) — سكربت كامل قابل للتشغيل.
