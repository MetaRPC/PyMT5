# SDK-urile MetaRPC

> Cum se încadrează PyMT5 în ecosistemul MetaRPC și cum îl poți folosi împreună cu [PyCopier](https://github.com/MetaRPC/PyCopier) pentru a copia tranzacții între conturi.

MetaRPC oferă două familii de SDK-uri. Ambele folosesc aceeași cheie API a titularului, conexiuni gRPC prin TLS către `*.mrpc.pro`, același portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) și același proces pentru configurarea conturilor demo.

| Familie | Rol | Adresă gRPC | SDK-uri |
| ------ | --- | -------- | ---- |
| **SDK-uri pentru terminal** | Conectare, citire, tranzacționare și streaming pentru câte un cont | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (și variantele MT4) |
| **SDK-uri pentru copierea tranzacțiilor** | Copiază tranzacții de pe contul sursă pe conturile destinatare | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier etc. |

**PyMT5 este un SDK pentru terminal.** Pentru a replica pe alte conturi tranzacțiile unui cont sursă, folosește SDK-ul de copiere. În Python, acesta este **[PyCopier](https://github.com/MetaRPC/PyCopier)** (pachetul `pycopier`).

---

## Cum lucrează împreună PyMT5 și PyCopier

|  | **PyMT5** (acest SDK) | **PyCopier** |
| --- | --- | --- |
| Conturi | Un cont de tranzacționare | O pereche formată din contul sursă și contul destinatar |
| Operațiuni | `quick_connect`, cotații, `buy_market_with_sltp`, fluxuri de date | `start`, `list`, `pause` și `remove` pentru copiere |
| Adresă gRPC | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Date și setări | Cotații, poziții și ordine | Reguli de calcul al volumului, întrerupere și reluare, jurnale de copiere |
| Model de lucru | Asincron (`await`) | Asincron (`await`) |

Cu PyMT5 plasezi ordine și urmărești tranzacțiile pe contul sursă. Cu PyCopier le reproduci pe conturile destinatare.

Ambele SDK-uri folosesc `asyncio` și pot rula în aceeași buclă de evenimente. Din aceeași funcție `async def main()` poți opera contul sursă cu PyMT5 și porni copierea cu PyCopier.

---

## Cum conectează PyCopier conturile

O configurație de copiere leagă două conturi: sursa (`master`) și destinatarul (`slave`). Fiecare este descris de un obiect `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Câmp | Semnificație |
| ----- | ------- |
| `type` | Rută de conectare pentru cont: `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) sau o variantă `*_MTAPI` / `*_MRPC`. Ruta trebuie activată în configurația serviciului. |
| `user` | Numărul de conectare al contului (întreg) |
| `password` | Parola contului |
| `server` | Serverul sau clusterul brokerului |
| `id` | Identificatorul terminalului conectat sau al sesiunii. Este obligatoriu doar pentru `CT` și `TL`. Pentru MT5, lasă-l gol: serviciul se conectează cu datele contului. Dacă îl transmiți, păstrează formatul exact. |

> Pentru MT4 și MT5, serviciul de copiere deschide propriile conexiuni la contul sursă și la cel destinatar, folosind `user`, `password` și `server`. PyCopier nu oferă o funcție de transfer al unei sesiuni PyMT5 prin GUID.

---

## Instalarea PyCopier

Instalezi PyCopier din codul sursă, cu Python **3.10 sau ulterior**. Pachetul nu necesită descărcarea separată a unui mediu de rulare.

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Apoi importă clasele:

```python
from pycopier import CopierService, StartRequest, Account
```

### Cheia API a titularului (`user_key`)

Serviciul de copiere se autentifică folosind cheia API a titularului. Transmite-o prin `user_key`, iar clientul o trimite în metadatele gRPC sub numele `apikey`.

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` este opțională și preia implicit valoarea lui `user_key`.
- Serviciul cere o cheie API reală, formată din caractere ASCII imprimabile și fără spații. Dacă cheia este goală sau are valoarea `TRIAL`, `CopierService.start` ridică excepția `ValueError` înainte de a trimite cererea.

---

## Exemplu complet: de la contul sursă la contul destinatar

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # Cheia titularului. Serviciul nu acceptă TRIAL.

async def main():
    # 1. Operează contul sursă cu PyMT5 (SDK pentru terminal, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... plasează ordine sau urmărește tranzacțiile pe contul sursă, de exemplu:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2. Pornește copierea de pe contul sursă pe cel destinatar, cu PyCopier
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # Sau "FixedLot" ori "FixedBalanceMultiplier"
        risk_value="1.0",              # Număr zecimal transmis ca text: loturi sau multiplicator
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"Copierea nu a putut fi pornită: {rep.error}")
    print(f"Copierea nr. {rep.copier_id} este activă")

    # 3. Gestionează copierea
    await svc.pause(rep.copier_id, True)    # Întrerupe copierea
    await svc.pause(rep.copier_id, False)   # Reia copierea cu pause(id, False)
    # await svc.remove(rep.copier_id)       # Oprește și șterge configurația de copiere
    await svc.close()

asyncio.run(main())
```

### Aceeași configurație cu apeluri înlănțuite în CopierSugar

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # Sau .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Operațiunile principale de copiere

Metodele sunt asincrone și returnează obiecte de răspuns simple.

| Apel | Rezultat | Observații |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | Pornește copierea de pe contul sursă pe cel destinatar. Limita de timp este de aproximativ 180 s. |
| `await svc.list()` | `ListReply(ok, copiers, error)` | Fiecare `CopierSummary` conține `id`, câmpurile `type`, `user` și `server` pentru ambele conturi, plus `risk_type`, `risk_value`, `paused` și `pause_reason`. |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` întrerupe copierea, iar `paused=False` o reia. |
| `await svc.remove(copier_id)` | `SimpleReply` | Șterge configurația de copiere. |
| `async for log in svc.stream_trade_logs(copier_id)` | Flux de obiecte `TradeLog` | Evenimente de copiere în timp real. |
| `await svc.close()` | — | Închide canalul clientului. |

### Calculul volumului (`risk_type`)

| `risk_type` | Semnificația lui `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (implicit) | Înmulțește volumul tranzacției sursă cu acest factor. |
| `FixedLot` | Deschide pe contul destinatar o poziție cu acest număr fix de loturi. |
| `FixedBalanceMultiplier` | Ajustează volumul în funcție de raportul soldurilor. Setează `fixed_master_balance` ca numitor. |

Serviciul mai oferă două reguli de calcul al volumului, în afara celor prezentate aici.

---

## Detalii de care să ții cont

- **Verifică atât răspunsurile, cât și excepțiile.** Metodele `start`, `list`, `pause` și `remove` raportează erorile gRPC prin `ok=False`. O cheie greșită, goală sau setată la `TRIAL` poate provoca o excepție de configurare.
- **Pentru a opri copierea pe server, apelează `remove()`.** Metoda `close()` închide doar canalul local al clientului.
- **Facturarea poate împiedica reluarea copierii.** În acest caz, `pause(id, False)` poate returna `ok=False` și o explicație în `pause_reason`.
- SDK-ul acoperă operațiunile esențiale (`start`, `list`, `pause`, `remove` și fluxul jurnalului de tranzacții). Serviciul REST oferă și alte rute.

---

### Vezi și

- **[PyCopier pe GitHub](https://github.com/MetaRPC/PyCopier)** — cod, exemple (`examples/list.py`, `examples/sizing_preview.py`) și referință.
- [Primii pași cu PyMT5](./GETTING_STARTED.md) · [Primul tău proiect](./Your_First_Project.md) — utilizarea SDK-ului pentru terminal.
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — cheia API a titularului și definițiile Protobuf.
