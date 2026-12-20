# PyMT5'te Async (ve kendiniz nasıl sync arayüz oluşturabilirsiniz)

> **PyMT5 yalnızca async çalışır.** `MT5Account`, `MT5Service` ve `MT5Sugar` içindeki her metot `await` ettiğiniz bir coroutine'dir; senkron sürümleri yoktur. Bu sayfada bunun *nedenini* açıklıyor ve projeniz gerektiriyorsa async API'yi senkron bir arayüzle nasıl sarabileceğinizi gösteriyoruz.

---

## Neden async?

SDK, terminalle **gRPC** üzerinden iletişim kurar ve iş yükünün neredeyse tamamı ağ yanıtını beklemekten oluşur. `asyncio` bu yapıya uygundur:

- **Veri akışı kesintisiz sürer.** Tick'ler, işlem olayları ve pozisyon kârı güncellemeleri sonu olmayan bir veri akışı olarak gelir. Async generator (`async for`), tek bir thread'in bu akışı işlemesini ve olaylar arasında yanıt vermeye devam etmesini sağlar; her güncellemede blocking çağrı yapmak programı dondurur.
- **Birçok çağrı aynı anda yürütülebilir.** Birden fazla sembol için fiyat, emir ve hesap bilgisi çağrılarını sırayla yapmak yerine `asyncio.gather` ile eşzamanlı gönderebilir, böylece gidiş-dönüş sürelerini üst üste bindirebilirsiniz.
- **Her bağlantı için ayrı thread gerekmez.** Tek bir event loop, thread pool kullanmadan binlerce devam eden çağrıyı yönetebilir; bot veya servis için gereken yapı budur.
- **Taşıma katmanıyla uyumludur.** SDK, `grpc.aio` (async gRPC) üzerine kuruludur; böylece baştan sona tek ve tutarlı bir çalışma modeli kullanılır.

Bu nedenle SDK, paralel iki API sunmak yerine tek bir modele, async'e bağlı kalır.

```python
summary = await service.get_account_summary()   # ✅ await kullanın
summary = service.get_account_summary()          # ❌ bu bir coroutine nesnesidir, veri değildir
```

### Async kodu normal bir script'ten çalıştırma

Bir framework gerekmez; ana coroutine'inizi `asyncio.run(...)` ile çalıştırın:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Bakiye: {summary.balance}, Özkaynak: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter'da event loop zaten çalışır; bu nedenle hücre içinde doğrudan `await` kullanabilirsiniz.

---

## Kendiniz senkron wrapper oluşturun

Eski bir codebase, senkron bir web framework, basit bir REPL script veya blocking API sunması gereken bir kütüphane nedeniyle bazen senkron koddan çağrı yapmanız *gerekebilir*. PyMT5 için kendiniz bir wrapper yazabilirsiniz; SDK bunu engellemez.

### ⚠️ Her çağrıda neden `asyncio.run()` kullanmamalısınız

`asyncio.run()` her çağrıda **yeni bir event loop** oluşturur ve işlem bitince kapatır. SDK'nın gRPC channel'ı oluşturulduğu loop'a bağlıdır. Bu yüzden bir `asyncio.run()` çağrısıyla bağlanıp daha sonraki başka bir `asyncio.run()` çağrısında aynı `account` nesnesini **kullanamazsınız**; ikinci çağrı farklı bir loop'ta çalışır ve channel bozulur.

Bu nedenle `asyncio.run()` yalnızca bağlanma, işlem yapma ve bağlantıyı kesme adımlarının tamamını tek seferde gerçekleştiren **bağımsız tek bir** coroutine için uygundur:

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
    return asyncio.run(_run())   # bağlan + bilgiyi oku + bağlantıyı kes; tek seferde

balance = get_balance_once()
```

### ✅ Yeniden kullanılabilir yöntem: arka plan thread'inde kalıcı loop

Bir kez bağlanıp ardından **birçok** senkron çağrı yapmak için daemon thread içinde tek bir event loop çalıştırın ve coroutine'leri `run_coroutine_threadsafe` ile bu loop'a gönderin. Bağlanma dâhil her şey aynı loop'ta çalışır, böylece channel geçerliliğini korur:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Tek bir arka plan loop'u üzerinden PyMT5 async API'sini senkron koddan çalıştırır."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Coroutine'i arka plan loop'una gönderir ve sonuç gelene kadar bekler."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- kullanım: kod senkron görünür, SDK arka planda async çalışır ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # arka plan loop'unda bağlan
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking çağrı
print(f"Bakiye: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # başka bir blocking çağrı
print(f"Açıldı #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Her `mt5.run(...)` coroutine tamamlanana kadar bekler ve değerini döndürür (veya oluşan exception'ı yeniden yükseltir); böylece kodunuzun geri kalanını normal senkron biçimde yazabilirsiniz.

### Hangi durumlarda uygun, hangi durumlarda değil

- **Uygun olduğu durumlar:** tek seferlik bir script, senkron uygulamada bağlantı kurmak veya `asyncio` kullanmayan ekip arkadaşlarına küçük bir blocking helper sunmak.
- **Veri akışı için bu yöntemi kullanmayın.** Veri akışları `async for` ile okunan generator'lardır. Bunları sync facade üzerinden kullanmaya zorlamak, her olayda çağıran kodun beklemesine yol açar ve async kullanmanın amacını ortadan kaldırır. Veri akışlarını async kodda tüketin.
- **Eşzamanlılığın performans açısından önemli olduğu durumlarda kullanmayın.** Async'in avantajı çağrıları çakıştırabilmesidir; sync wrapper ise bunları sıraya koyar. Yüksek aktarım hızı gerekiyorsa async kod yazın.

---

## Özet

- SDK **yalnızca async çalışır**; tüm çağrılarda `await` kullanın, senkron metot yoktur.
- Script'ten **`asyncio.run(main())`** ile çalıştırın; async uygulama veya Jupyter içinde doğrudan `await` kullanın.
- Blocking arayüze mi ihtiyacınız var? Kendiniz oluşturun: tek ve bağımsız çağrı için `asyncio.run()`, bir kez bağlanıp çok sayıda senkron çağrı yapmak için **kalıcı bir arka plan loop wrapper'ı** (`run_coroutine_threadsafe`) kullanın.
- **Veri akışı ve yüksek eşzamanlılık gerektiren işlemleri async kodda tutun**; bu model bunun için tasarlanmıştır.

## Ayrıca bakınız

- [Getting Started](GETTING_STARTED.md) — kurulum ve ilk bağlantı.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — abonelikler, iptal ve yeniden bağlanma.
- [İlk projeniz](Your_First_Project.md) — baştan sona çalıştırılabilir bir script.
