# Programarea asincronă în PyMT5 și construirea unei interfețe sincrone

> **PyMT5 folosește un API asincron.** Apelezi corutinele cu `await` și parcurgi fluxurile cu `async for`. Acest ghid explică de ce și arată cum poți adăuga o interfață sincronă dacă proiectul tău are nevoie de ea.

---

## De ce un API asincron?

SDK-ul comunică cu terminalul prin **gRPC**, iar cea mai mare parte a timpului se consumă așteptând răspunsurile din rețea. `asyncio` se potrivește acestui model:

- **Fluxurile rămân deschise.** Actualizările de cotații, evenimentele de tranzacționare și modificările profitului pozițiilor sosesc continuu. Un generator asincron, parcurs cu `async for`, permite aceluiași fir de execuție să facă și alte lucruri între evenimente.
- **Apelurile se pot suprapune.** Poți cere cotații, ordine și date despre cont în paralel cu `asyncio.gather`. În timp ce aștepți un răspuns, celelalte cereri își pot continua execuția.
- **O singură buclă de evenimente gestionează multe cereri.** Pentru un bot sau un serviciu, același event loop poate gestiona mii de apeluri în curs fără câte un fir pentru fiecare conexiune.
- **Transportul folosește același model.** SDK-ul este construit pe `grpc.aio`, varianta asincronă a gRPC.

SDK-ul oferă un singur model de execuție, bazat pe asincronie.

```python
summary = await service.get_account_summary()   # ✅ Așteaptă rezultatul.
summary = service.get_account_summary()          # ❌ Obții un obiect corutină, nu datele.
```

### Rularea dintr-un script Python

Pornește corutina principală cu `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Sold: {summary.balance}, capital propriu: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

În Jupyter, bucla de evenimente rulează deja, așa că poți folosi `await` direct într-o celulă.

---

## Construirea unei interfețe sincrone

Poate fi necesar să apelezi PyMT5 din cod sincron, de exemplu dintr-o aplicație mai veche, un framework web sincron, un script REPL sau o bibliotecă ce oferă un API blocant. În aceste cazuri poți scrie un adaptor.

### ⚠️ De ce să eviți câte un `asyncio.run()` pentru fiecare apel?

`asyncio.run()` creează o **buclă de evenimente nouă** la fiecare invocare și o închide la final. Canalul gRPC rămâne legat de bucla pe care a fost creat. Dacă te conectezi într-un apel `asyncio.run()` și refolosești același `account` într-un altul, al doilea apel va rula pe altă buclă, iar canalul nu va funcționa.

Folosește `asyncio.run()` pentru o **operație autonomă**, în care te conectezi, faci ce ai nevoie și închizi conexiunea în aceeași corutină:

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
    return asyncio.run(_run())   # Conectare, citire și deconectare într-o singură rulare.

balance = get_balance_once()
```

### ✅ O buclă persistentă într-un fir de fundal

Dacă vrei să te conectezi o dată și să faci mai multe apeluri sincrone, pornește o singură buclă de evenimente într-un fir daemon. Trimite corutinele la acea buclă prin `run_coroutine_threadsafe`. Conectarea și toate apelurile ulterioare folosesc aceeași buclă, astfel încât canalul rămâne funcțional:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Apelează API-ul asincron PyMT5 din cod sincron printr-o buclă de fundal."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Trimite corutina la bucla din fundal și așteaptă rezultatul."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# Aplicația face apeluri sincrone. SDK-ul rulează asincron în fundal.
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # Conectarea are loc pe bucla din fundal.
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # Apel blocant.
print(f"Sold: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # Al doilea apel blocant.
print(f"Poziție deschisă, ticket #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Fiecare apel `mt5.run(...)` blochează firul apelant până când corutina se încheie, apoi îi returnează rezultatul sau propagă excepția. Restul aplicației poate rămâne sincron.

### Când merită să folosești adaptorul?

- **Pentru integrare cu cod sincron:** un script rulat o singură dată, cod de legătură într-o aplicație sincronă sau o funcție blocantă pentru colegii care nu folosesc `asyncio`.
- **Pentru fluxuri, păstrează codul asincron.** Un adaptor blocant ar opri firul apelant la fiecare eveniment. Parcurge fluxurile cu `async for`.
- **Pentru volum mare de apeluri, păstrează codul asincron.** Apelurile blocante consecutive se execută pe rând. Codul asincron permite suprapunerea lor.

---

## Pe scurt

- În PyMT5, folosește `await` pentru corutine și `async for` pentru fluxuri.
- Dintr-un script, pornește programul cu **`asyncio.run(main())`**. Într-o aplicație asincronă sau în Jupyter, folosește direct `await`.
- Pentru o operație completă și izolată, folosește `asyncio.run()`. Pentru mai multe apeluri sincrone pe aceeași conexiune, folosește o **buclă de fundal persistentă** cu `run_coroutine_threadsafe`.
- Păstrează fluxurile și operațiile cu un nivel ridicat de concurență în cod asincron.

## Vezi și

- [Primii pași](GETTING_STARTED.md) — instalare și prima conectare.
- [Fluxuri gRPC](GRPC_STREAM_MANAGEMENT.md) — abonare, anulare și reconectare.
- [Primul tău proiect](Your_First_Project.md) — un script complet pe care îl poți rula.
