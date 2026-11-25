# Die MetaRPC-SDK-Familie

> Wo PyMT5 steht — und wie es mit dem **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) zusammenspielt, um eine Strategie über mehrere Konten zu spiegeln.

MetaRPC liefert zwei Familien von SDKs aus. Sie teilen sich denselben **Owner-API-Schlüssel**, denselben **gRPC-over-TLS-Transport** zu `*.mrpc.pro`, dasselbe [mrpc.pro](https://mrpc.pro/explorer/mt5-client)-Portal und dasselbe Demo-Onboarding — aber sie erfüllen unterschiedliche Aufgaben.

| Familie | Aufgabe | Endpunkt | SDKs |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | betreiben **ein** Handelskonto — verbinden, lesen, handeln, streamen | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4-Varianten) |
| **Copier SDKs** | spiegeln Trades **zwischen** Konten (Master → Follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 ist ein Terminal-SDK.** Wenn Sie das, was auf einem Konto geschieht, auf andere *replizieren* möchten, greifen Sie zum **Copier**-SDK — in Python ist das **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Wie PyMT5 und PyCopier zusammenhängen

|  | **PyMT5** (dieses SDK) | **PyCopier** |
| --- | --- | --- |
| Geltungsbereich | ein Konto | ein Master → Follower-**Paar** |
| Tut | `quick_connect`, Kurse, `buy_market_with_sltp`, Streams | `start` · `list` · `pause` · `remove` eines Copiers |
| Endpunkt | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Denkt in | Ticks, Positionen, Orders | Risikodimensionierung, Pause/Fortsetzen, Kopierprotokolle |
| Stil | **async** (`await`) | **async** (`await`) |

**In einem Satz:** PyMT5 ist der Ort, an dem Trades auf einem Konto *erzeugt und beobachtet* werden; PyCopier ist die Art und Weise, wie sie an Follower *verteilt* werden.

Beide sind `asyncio`-nativ, sodass sie in denselben Event-Loop passen — Sie können den Master mit PyMT5 steuern und einen Copier mit PyCopier aus derselben `async def main()` öffnen.

---

## Wie der Copier Konten verbindet

Ein Copier registriert **zwei** Konten — einen `master` und einen `slave` — jedes beschrieben durch ein `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Feld | Bedeutung |
| ----- | ------- |
| `type` | Konto-Route — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), sowie `*_MTAPI`- / `*_MRPC`-Varianten. Das Deployment muss die Route aktivieren. |
| `user` | Login (int) |
| `password` | Konto-Passwort |
| `server` | Broker-Server / Cluster |
| `id` | ID des verbundenen Terminals/der Sitzung — **nur für `CT` / `TL` erforderlich**; bei MT5 leer lassen, und der Copier verbindet sich über die Zugangsdaten. Bewahren Sie das genaue Format, falls Sie eine angeben. |

> In PyCopier gibt es **keinen GUID-Bridge-Helfer** (anders als bei einigen Schwester-SDKs). Für MT4/MT5 verbindet der Copier den Master und den Slave selbst aus `user` / `password` / `server` — Sie übergeben ihm **kein** PyMT5-Sitzungs-Handle.

---

## PyCopier installieren

PyCopier ist eine **Quellcode-Installation** (kein separater Laufzeit-Download), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Dann:

```python
from pycopier import CopierService, StartRequest, Account
```

### Der Owner-Schlüssel (`user_key`)

Der Copier authentifiziert sich mit Ihrem **Owner-API-Schlüssel**, übergeben als `user_key` (gesendet als `apikey`-gRPC-Metadaten-Header):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` ist optional und entspricht standardmäßig `user_key`.
- **`TRIAL` wird vom Copier nicht akzeptiert** — er benötigt einen echten Owner-Schlüssel (druckbares ASCII, keine Leerzeichen). `CopierService.start` mit einem TRIAL-/leeren Schlüssel löst einen `ValueError` aus, keine `ok=False`-Antwort.

---

## Durchgängig: eine Strategie auf dem Master ausführen, auf einen Follower replizieren

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # Owner-Schlüssel — TRIAL wird vom Copier NICHT akzeptiert

async def main():
    # 1 · Das MASTER-Konto mit PyMT5 betreiben (Terminal-SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... Trades auf dem Master wie gewohnt erzeugen/beobachten, z. B.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Einen Copier starten: MASTER -> FOLLOWER (PyCopier, auf copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # oder "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # dezimale ZEICHENKETTE — Lots oder Multiplikator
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
    print(f"Copier #{rep.copier_id} läuft")

    # 3 · Ihn verwalten
    await svc.pause(rep.copier_id, True)    # pausieren
    await svc.pause(rep.copier_id, False)   # fortsetzen (es gibt kein separates resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # abbauen
    await svc.close()

asyncio.run(main())
```

### Dasselbe mit dem Fluent-Builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # oder .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Die Kernoperationen des Copiers

Alle Methoden sind **async** und geben einfache Antwortobjekte zurück:

| Aufruf | Gibt zurück | Hinweise |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | startet das Kopieren Master → Slave; ~180 s Timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | jedes `CopierSummary` hat `id`, `type`/`user`/`server` von Master/Slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pausiert, `paused=False` setzt fort |
| `await svc.remove(copier_id)` | `SimpleReply` | entfernt den Copier |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog`-Stream | Live-Kopierereignisse |
| `await svc.close()` | — | schließt den Client-Kanal |

### Risikodimensionierung (`risk_type`)

| `risk_type` | Bedeutung von `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (Standard) | das Lot des Masters mit diesem Faktor multiplizieren |
| `FixedLot` | immer diese Anzahl Lots beim Follower eröffnen |
| `FixedBalanceMultiplier` | nach Kontostandsverhältnis skalieren (setzen Sie `fixed_master_balance` als Nenner) |

(Es existieren zwei weitere Dimensionierungsrichtlinien, die hier aber nicht dokumentiert sind.)

---

## Fallstricke

- **`start` / `list` / `pause` / `remove` wandeln gRPC-Fehler in `ok=False`-Antworten um**; *Konfigurationsfehler* (falscher/leerer/TRIAL-Schlüssel) lösen stattdessen Ausnahmen aus — behandeln Sie beide.
- **Das Verwerfen des Clients stoppt keinen serverseitigen Copier.** Rufen Sie `remove()` auf, um einen tatsächlich abzubauen; `close()` schließt nur Ihren lokalen Kanal.
- **Die Abrechnung kann ein Fortsetzen blockieren** — ein `pause(id, False)` kann mit `ok=False` und einem `pause_reason` zurückkommen.
- Der Wrapper stellt die **Kern**-Routen bereit (`start` / `list` / `pause` / `remove` + Trade-Log-Stream), nicht jede REST-Route, die der Dienst besitzt.

---

### Siehe auch

- **[PyCopier auf GitHub](https://github.com/MetaRPC/PyCopier)** — Quellcode, Beispiele (`examples/list.py`, `examples/sizing_preview.py`) und Referenz.
- [Erste Schritte](./GETTING_STARTED.md) · [Ihr erstes Projekt](./Your_First_Project.md) — die PyMT5-Seite (Terminal-SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — Ihr Owner-Schlüssel und die rohen Protos.
