# Ihr erstes Projekt in 10 Minuten (Python)

> **Praktischer Schnellstart** - Bauen Sie ein kleines, vollständiges PyMT5-Skript: verbinden, eine Kursnotierung lesen, mit Risiko-Positionsgröße handeln und berichten.

---

## Schritt 0: Holen Sie sich Ihren API-Schlüssel

Um sich mit den MetaRPC-Endpunkten (`mt5.mrpc.pro:443`) zu verbinden, besorgen Sie sich Ihren API-Schlüssel:

1. Registrieren Sie sich kostenlos unter [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Erzeugen Sie Ihr API-Token im Dashboard unter [https://mrpc.pro/my](https://mrpc.pro/my).
3. Halten Sie das Token bereit — übergeben Sie es über die Umgebungsvariable `MRPC_API_KEY` (oder nutzen Sie den wörtlichen Wert `TRIAL` für einen ersten Blick ohne Schlüssel).

Setzen Sie die Variable in Ihrer Shell, bevor Sie das Skript ausführen:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Außerdem brauchen Sie ein MT5-**Demo**-Konto (Login / Passwort / Server, z. B. `MetaQuotes-Demo`) — wie Sie eines erstellen, zeigt [MT5 für Einsteiger](MT5_For_Beginners.md).

---

## Schritt 1: Richten Sie Ihr Projekt ein

Das Drei-Schichten-SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) wird mit dem Repository ausgeliefert, klonen Sie es also und installieren Sie den Low-Level-Client:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Erstellen Sie `main.py` im Wurzelverzeichnis des Repos. Alle Aufrufe sind asynchron, daher läuft das gesamte Skript innerhalb von `asyncio.run(...)`.

---

## Schritt 2: Verbinden

PyMT5 ist in **drei Schichten** aufgebaut, die sich frei kombinieren lassen: die Low-Level-Schicht `MT5Account` (rohes gRPC), die mittlere Schicht `MT5Service` (typisierte Objekte) und die High-Level-Schicht `MT5Sugar` (Einzeiler-Helfer). Dieses Projekt nutzt die bequeme **Sugar**-Schicht, die die beiden anderen umhüllt:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Low-Level-Client bauen (die Session-ID wird automatisch erzeugt und angehängt).
    account = MT5Account(
        user=591129415,                  # Ihr MT5-Login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # die Adresse des MetaRPC-Gateways
    )

    # In Service + Sugar einpacken, mit einem Standardsymbol für jeden Helfer.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Über Broker-/Cluster-Namen verbinden (nutzt die obigen Zugangsdaten).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("verbunden?", sugar.is_connected())
```

> Lieber keine Geheimnisse im Code? Lesen Sie `user` / `password` aus Umgebungsvariablen und übergeben Sie Ihren API-Schlüssel über `MRPC_API_KEY` (oder `TRIAL` für einen schnellen Test ohne Schlüssel). Siehe [Erste Schritte → API-Schlüssel](GETTING_STARTED.md).

---

## Schritt 3: Blick auf den Markt

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` liefert ein `PriceInfo` mit `.bid`, `.ask`, `.spread` (ask − bid, in Kurseinheiten) und `.time`.

---

## Schritt 4: Handeln mit Risiko-Positionsgröße

Lassen Sie das SDK die Positionsgröße für Sie bestimmen — riskieren Sie 1 % des Guthabens über einem 20-Pip-Stop, mit einem 40-Pip-Ziel:

```python
    # Handelsgröße bestimmen: 1 % des Guthabens über einem 20-Pip-Stop riskieren.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Vorabprüfung, bevor irgendetwas an den Broker geht.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Markt-BUY mit SL/TP in Pips angegeben.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"geöffnet #{ticket} mit {lots} lots")
```

`can_open_position()` liefert ein Tupel `(can_open, reason)`; `buy_market_with_pips()` liefert das **Positions-Ticket**.

---

## Schritt 5: Verwalten & berichten

```python
    print("offene Positionen:", await sugar.count_open_positions())
    print("schwebender P/L:", await sugar.get_total_profit())

    # Für die Demo aufräumen — alles schließen, was wir geöffnet haben.
    await sugar.close_all_positions()

    # Tagesübersicht, direkt aus der Positionshistorie.
    stats = await sugar.get_daily_stats()
    print(f"heute: {stats.deals_count} Deals, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` liefert, wie viele Positionen geschlossen wurden; `get_daily_stats()` liefert ein `DailyStats` mit `.deals_count`, `.profit`, `.volume`, `.commission` und `.swap`.

---

## Schritt 6: Ausführen

```bash
python main.py
```

Sie sollten das Verbindungs-Flag, die Live-Notierung, das geöffnete Ticket und die Tagesübersicht sehen, z. B.:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 Wie es weitergeht

Glückwunsch! Sie haben eine vollständige Schleife aus Verbinden → Notierung → Handel → Bericht gebaut. Als Nächstes:

- Live-Kurse streamen → **[gRPC-Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategie-Schleifen → **[Strategien-Überblick](../Strategies/Strategies.Master.Overview.md)**.
- Alle Helfer → **[MT5Sugar-API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 Methoden + 7 Eigenschaften).
- Vollständige Terminal-API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 Methoden).
