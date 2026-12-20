# Rodina SDK MetaRPC

> Kde se nachází PyMT5 — a jak se páruje s **Trade Copierem** ([PyCopier](https://github.com/MetaRPC/PyCopier)) pro zrcadlení strategie mezi účty.

MetaRPC dodává dvě rodiny SDK. Sdílejí **stejný API klíč vlastníka**, stejný transport **gRPC-over-TLS** na `*.mrpc.pro`, stejný portál [mrpc.pro](https://mrpc.pro/explorer/mt5-client) a stejné demo onboardingu — ale plní různé úlohy.

| Rodina | Úloha | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminálové SDK** | obsluhují **jeden** obchodní účet — připojení, čtení, obchodování, streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ varianty MT4) |
| **Copier SDK** | zrcadlí obchody **mezi** účty (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 je terminálové SDK.** Když chcete *replikovat* to, co se děje na jednom účtu, na další, sáhněte po **Copier** SDK — v Pythonu je to **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Jak spolu PyMT5 a PyCopier souvisejí

|  | **PyMT5** (toto SDK) | **PyCopier** |
| --- | --- | --- |
| Rozsah | jeden účet | **pár** master → follower |
| Dělá | `quick_connect`, kotace, `buy_market_with_sltp`, streamy | `start` · `list` · `pause` · `remove` kopírovače |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Uvažuje v | ticcích, pozicích, pokynech | dimenzování podle rizika, pozastavení/obnovení, logy kopírování |
| Styl | **async** (`await`) | **async** (`await`) |

**Jednou větou:** PyMT5 je místo, kde se obchody na účtu *produkují a pozorují*; PyCopier je způsob, jak se *distribuují* na followers.

Oba jsou nativní pro `asyncio`, takže zapadají do stejné smyčky událostí — mastera můžete řídit pomocí PyMT5 a kopírovač otevřít pomocí PyCopier ze stejné `async def main()`.

---

## Jak kopírovač propojuje účty

Kopírovač zapisuje **dva** účty — `master` a `slave` — každý popsaný pomocí `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Pole | Význam |
| ----- | ------- |
| `type` | trasa účtu — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plus varianty `*_MTAPI` / `*_MRPC`. Nasazení musí tuto trasu povolit. |
| `user` | login (int) |
| `password` | heslo účtu |
| `server` | broker server / cluster |
| `id` | id připojeného terminálu/relace — **vyžadováno pouze pro `CT` / `TL`**; pro MT5 jej ponechte prázdné a kopírovač se připojí pomocí přihlašovacích údajů. Pokud jej předáváte, zachovejte jeho přesný formát. |

> V PyCopieru **neexistuje žádná pomocná metoda GUID-bridge** (na rozdíl od některých příbuzných SDK). Pro MT4/MT5 si kopírovač připojí mastera i slave sám z `user` / `password` / `server` — session handle z PyMT5 mu **nepředáváte**.

---

## Instalace PyCopieru

PyCopier se instaluje **ze zdroje** (žádné samostatné stahování běhového prostředí), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Poté:

```python
from pycopier import CopierService, StartRequest, Account
```

### Klíč vlastníka (`user_key`)

Kopírovač se autentizuje vaším **API klíčem vlastníka**, předaným jako `user_key` (odeslaným jako gRPC metadatová hlavička `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` je volitelný a ve výchozím nastavení odpovídá `user_key`.
- **`TRIAL` není akceptován** kopírovačem — potřebuje skutečný klíč vlastníka (tisknutelné ASCII, žádné bílé znaky). `CopierService.start` s TRIAL/prázdným klíčem vyvolá `ValueError`, nikoli odpověď `ok=False`.

---

## Od začátku do konce: spusťte strategii na masterovi, replikujte na followera

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # klíč vlastníka — TRIAL NENÍ kopírovačem akceptován

async def main():
    # 1 · Obsluhujte účet MASTER pomocí PyMT5 (terminálové SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... produkujte/pozorujte obchody na masterovi jako obvykle, např.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Spusťte kopírovač: MASTER -> FOLLOWER (PyCopier, na copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # nebo "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # desetinný STRING — lots nebo násobitel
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
    print(f"kopírovač #{rep.copier_id} běží")

    # 3 · Spravujte jej
    await svc.pause(rep.copier_id, True)    # pozastavit
    await svc.pause(rep.copier_id, False)   # obnovit (žádné samostatné resume() není — pause(id, False))
    # await svc.remove(rep.copier_id)       # zrušit
    await svc.close()

asyncio.run(main())
```

### Totéž pomocí plynulého builderu (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # nebo .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Hlavní operace kopírovače

Všechny metody jsou **async** a vracejí jednoduché objekty odpovědí:

| Volání | Vrací | Poznámky |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | spustí kopírování master → slave; timeout ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | každý `CopierSummary` má `id`, `type`/`user`/`server` mastera/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pozastaví, `paused=False` obnoví |
| `await svc.remove(copier_id)` | `SimpleReply` | odstraní kopírovač |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | živé události kopírování |
| `await svc.close()` | — | zavře klientský kanál |

### Dimenzování podle rizika (`risk_type`)

| `risk_type` | `risk_value` znamená |
| ----------- | ------------------ |
| `LotMultiplier` (výchozí) | vynásobte lot mastera tímto faktorem |
| `FixedLot` | vždy otevřete tento počet lots na followerovi |
| `FixedBalanceMultiplier` | škálujte podle poměru zůstatků (jako jmenovatel nastavte `fixed_master_balance`) |

(Existují dvě další politiky dimenzování, ale zde nejsou zdokumentovány.)

---

## Nástrahy

- **`start` / `list` / `pause` / `remove` převádějí chyby gRPC na odpovědi `ok=False`**; chyby *konfigurace* (špatný/prázdný/TRIAL klíč) místo toho vyvolají výjimky — ošetřete obojí.
- **Zrušení klienta nezastaví kopírovač na straně serveru.** Pro skutečné zrušení zavolejte `remove()`; `close()` zavře pouze váš lokální kanál.
- **Fakturace může zablokovat obnovení** — `pause(id, False)` se může vrátit s `ok=False` a `pause_reason`.
- Wrapper vystavuje **hlavní** trasy (`start` / `list` / `pause` / `remove` + stream logů obchodů), nikoli každou REST trasu, kterou služba má.

---

### Viz také

- **[PyCopier na GitHubu](https://github.com/MetaRPC/PyCopier)** — zdroj, příklady (`examples/list.py`, `examples/sizing_preview.py`) a reference.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — strana PyMT5 (terminálové SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — váš klíč vlastníka a surové proto.
