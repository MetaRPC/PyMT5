# Rodzina SDK MetaRPC

> Gdzie znajduje się PyMT5 — i jak łączy się z **kopiarką transakcji** ([PyCopier](https://github.com/MetaRPC/PyCopier)), aby odzwierciedlać strategię między kontami.

MetaRPC dostarcza dwie rodziny SDK. Współdzielą ten **sam klucz API właściciela**, ten **sam transport gRPC-over-TLS** do `*.mrpc.pro`, ten sam portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) i ten sam proces wdrożenia demo — ale wykonują różne zadania.

| Rodzina | Zadanie | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **SDK terminala** | obsługują **jedno** konto handlowe — połączenie, odczyt, handel, streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ warianty MT4) |
| **SDK kopiarki** | odzwierciedlają transakcje **między** kontami (nadrzędne → podrzędne) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 to SDK terminala.** Gdy chcesz *replikować* to, co dzieje się na jednym koncie, na inne, sięgnij po SDK **kopiarki** — w Pythonie to **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Jak PyMT5 i PyCopier są ze sobą powiązane

|  | **PyMT5** (ten SDK) | **PyCopier** |
| --- | --- | --- |
| Zakres | jedno konto | **para** nadrzędne → podrzędne |
| Robi | `quick_connect`, notowania, `buy_market_with_sltp`, strumienie | `start` · `list` · `pause` · `remove` kopiarki |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Myśli w kategoriach | ticks, pozycje, zlecenia | dobór wielkości wg ryzyka, pauza/wznowienie, logi kopiowania |
| Styl | **async** (`await`) | **async** (`await`) |

**Jednym zdaniem:** PyMT5 to miejsce, gdzie transakcje są *tworzone i obserwowane* na koncie; PyCopier to sposób, w jaki są one *dystrybuowane* do kont podrzędnych.

Oba są natywne dla `asyncio`, więc wpasowują się w tę samą pętlę zdarzeń — możesz sterować kontem nadrzędnym za pomocą PyMT5 i otworzyć kopiarkę przez PyCopier z tego samego `async def main()`.

---

## Jak kopiarka łączy konta

Kopiarka rejestruje **dwa** konta — `master` i `slave` — każde opisane przez `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Pole | Znaczenie |
| ----- | ------- |
| `type` | trasa konta — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), oraz warianty `*_MTAPI` / `*_MRPC`. Wdrożenie musi mieć włączoną tę trasę. |
| `user` | login (int) |
| `password` | hasło konta |
| `server` | serwer brokera / klaster |
| `id` | identyfikator połączonego terminala/sesji — **wymagany tylko dla `CT` / `TL`**; dla MT5 pozostaw puste, a kopiarka połączy się na podstawie danych logowania. Jeśli go podasz, zachowaj jego dokładny format. |

> W PyCopier **nie ma helpera mostka GUID** (w przeciwieństwie do niektórych pokrewnych SDK). Dla MT4/MT5 kopiarka samodzielnie łączy konto nadrzędne i podrzędne na podstawie `user` / `password` / `server` — **nie** przekazujesz jej uchwytu sesji PyMT5.

---

## Instalacja PyCopier

PyCopier to **instalacja ze źródeł** (bez osobnego pobierania runtime), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Następnie:

```python
from pycopier import CopierService, StartRequest, Account
```

### Klucz właściciela (`user_key`)

Kopiarka uwierzytelnia się twoim **kluczem API właściciela**, przekazywanym jako `user_key` (wysyłanym jako nagłówek metadanych gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` jest opcjonalny i domyślnie przyjmuje `user_key`.
- **`TRIAL` nie jest akceptowany** przez kopiarkę — potrzebuje ona prawdziwego klucza właściciela (drukowalne ASCII, bez białych znaków). `CopierService.start` z kluczem TRIAL/pustym zgłasza `ValueError`, a nie odpowiedź `ok=False`.

---

## Od początku do końca: uruchom strategię na koncie nadrzędnym, replikuj na konto podrzędne

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # klucz właściciela — TRIAL NIE jest akceptowany przez kopiarkę

async def main():
    # 1 · Obsługa konta NADRZĘDNEGO za pomocą PyMT5 (SDK terminala, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... twórz/obserwuj transakcje na koncie nadrzędnym jak zwykle, np.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Uruchom kopiarkę: NADRZĘDNE -> PODRZĘDNE (PyCopier, na copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # lub "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # dziesiętny STRING — lots lub mnożnik
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"kopiarka #{rep.copier_id} działa")

    # 3 · Zarządzaj nią
    await svc.pause(rep.copier_id, True)    # pauza
    await svc.pause(rep.copier_id, False)   # wznowienie (nie ma osobnego resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # likwidacja
    await svc.close()

asyncio.run(main())
```

### To samo z płynnym builderem (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # lub .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Główne operacje kopiarki

Wszystkie metody są **async** i zwracają proste obiekty odpowiedzi:

| Wywołanie | Zwraca | Uwagi |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | uruchamia kopiowanie nadrzędne → podrzędne; limit czasu ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | każdy `CopierSummary` ma `id`, `type`/`user`/`server` konta nadrzędnego/podrzędnego, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pauzuje, `paused=False` wznawia |
| `await svc.remove(copier_id)` | `SimpleReply` | usuwa kopiarkę |
| `async for log in svc.stream_trade_logs(copier_id)` | strumień `TradeLog` | zdarzenia kopiowania na żywo |
| `await svc.close()` | — | zamyka kanał klienta |

### Dobór wielkości wg ryzyka (`risk_type`)

| `risk_type` | znaczenie `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (domyślnie) | mnoży lot konta nadrzędnego przez ten współczynnik |
| `FixedLot` | zawsze otwiera tyle lots na koncie podrzędnym |
| `FixedBalanceMultiplier` | skaluje według proporcji sald (ustaw `fixed_master_balance` jako mianownik) |

(Istnieją dwie kolejne polityki doboru wielkości, ale nie są tu udokumentowane.)

---

## Pułapki

- **`start` / `list` / `pause` / `remove` zamieniają błędy gRPC na odpowiedzi `ok=False`**; błędy *konfiguracji* (zły/pusty/TRIAL klucz) zamiast tego zgłaszają wyjątki — obsłuż oba przypadki.
- **Zwolnienie klienta nie zatrzymuje kopiarki po stronie serwera.** Wywołaj `remove()`, aby ją faktycznie zlikwidować; `close()` zamyka tylko twój lokalny kanał.
- **Rozliczenia mogą zablokować wznowienie** — `pause(id, False)` może wrócić z `ok=False` i `pause_reason`.
- Wrapper udostępnia **główne** trasy (`start` / `list` / `pause` / `remove` + strumień trade-log), nie każdą trasę REST, jaką ma serwis.

---

### Zobacz także

- **[PyCopier na GitHub](https://github.com/MetaRPC/PyCopier)** — kod źródłowy, przykłady (`examples/list.py`, `examples/sizing_preview.py`) i dokumentacja referencyjna.
- [Pierwsze kroki](./GETTING_STARTED.md) · [Twój pierwszy projekt](./Your_First_Project.md) — strona PyMT5 (SDK terminala).
- [Eksplorator API klienta MT5](https://mrpc.pro/explorer/mt5-client) — twój klucz właściciela i surowe proto.
