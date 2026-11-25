# Erste Schritte mit PyMT5

> **Schnelle Einrichtung & Übersicht** - Beginnen Sie in wenigen Minuten, Ihren Handel mit PyMT5 (Python für MetaTrader 5) zu automatisieren.

---

## 🎯 Was ist PyMT5?

**PyMT5** ist eine typsichere Python-Client-Bibliothek in Industriequalität für die Interaktion mit **MetaTrader-5**-Terminals über performantes **gRPC**. Sie macht komplexe C++-DLL-Wrapper überflüssig und ermöglicht direkten, zuverlässigen programmatischen Handel.

Sie ist in **drei Schichten** aufgebaut, die Sie frei kombinieren können:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — rohes gRPC, Protobuf rein/raus, volle Kontrolle.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typisierte Objekte, einfache Argumente.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — Einzeiler-Helfer.

Wie sie zusammenpassen, zeigt die [Projektkarte](PROJECT_MAP.md).

### 🌟 Hauptvorteile

-  **Hoher Durchsatz**: natives gRPC-Streaming für Kursticks und Orderausführung im Submillisekundenbereich.
-  **Drei-Schichten-Architektur**: Low-Level-gRPC (`MT5Account`), typisierte Wrapper-Methoden (`MT5Service`) und High-Level-Komfort (`MT5Sugar`).
-  **Robuste Verbindung**: automatische Wiederverbindung, exponentielles Backoff und transparente Kanalheilung.
-  **Vollständige Abdeckung**: die komplette MT5-Terminal-API — Konto, Marktdaten, Handel und Echtzeit-Streaming — über alle drei Schichten.

---

## 📦 Installation & Downloads

Zwei Wege, PyMT5 zu nutzen — nehmen Sie **unser fertiges Projekt** oder nehmen Sie **nur die Protobuf-Stubs** und bauen Sie Ihren eigenen Client.

### 1 · Unser Projekt nehmen (empfohlen)

Alles, was wir gebaut haben, vollständig: die drei Schichten (`MT5Sugar` / `MT5Service` / `MT5Account`), die typisierten Wrapper und die generierten Stubs — alles miteinander verdrahtet. Das Drei-Schichten-SDK wird **mit dem Repository** ausgeliefert, klonen Sie es also und installieren Sie den Low-Level-Client aus `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installiert MetaRpcMT5 (MT5Account + Protobuf-Stubs)
python examples/read_account.py     # erster Lauf, nur lesend
```

Das gibt Ihnen `MT5Account` (Low-Level) aus dem installierten Paket `MetaRpcMT5`, **zusätzlich** `MT5Service` und `MT5Sugar` (die mittlere/hohe Schicht in `src/pymt5/`) und die ausführbaren `examples/`.

> 🎓 **Neu hier? Beginnen Sie mit dem vollständigen Repo (dem `git clone` oben).** Das ist der beste Einstieg: Sie haben alle **drei Schichten** nebeneinander (`MT5Account` → `MT5Service` → `MT5Sugar`) und fertige **Beispiele, die auf jeder davon geschrieben sind**, die Sie ausführen und lesen können. Lernen Sie das SDK zuerst auf diese Weise — erst wenn Sie sich sicher fühlen, sollten Sie erwägen, Ihren eigenen Client aus den rohen Protos zu bauen (Option 2 unten).

> Beide Schreibweisen des Imports funktionieren: `from MetaRpcMT5 import MT5Account` und `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Nur die Protos nehmen und selbst bauen (rohes gRPC)

**Für fortgeschrittene Nutzung — nachdem Sie das SDK kennen.** Überspringen Sie unsere Schichten und sprechen Sie direkt über die generierten Stubs mit dem Gateway. Die Stubs liegen im Ordner **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` und die Helfer).

**Laden Sie nur den Ordner `package/` herunter** (nicht das ganze Repo) — zum Beispiel:

```bash
# A) am schnellsten — nur den Unterordner holen (ohne Git-Historie)
npx degit MetaRPC/PyMT5/package package

# B) reines Git — Sparse-Checkout nur von package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Installieren Sie dann die gRPC- + Protobuf-Laufzeit daneben:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Die rohen **`.proto`**-Quellen (um die Stubs für eine andere Sprache oder Version neu zu generieren) finden Sie im **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Die Stubs sind nicht eigenständig — nehmen Sie den ganzen Ordner `package/MetaRpcMT5/`, nicht einzelne Dateien.** Jede `*_pb2.py` importiert ihre Geschwister und den Unterordner `helpers/` wechselseitig. Dieser Weg gibt Ihnen **rohes gRPC ohne das Drei-Schichten-SDK** — siehe [Protobuf-Inspektor](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-Schlüssel & Authentifizierung

Die Verbindung zu den MetaRPC-Produktionsendpunkten (`mt5.mrpc.pro:443`) erfordert einen API-Schlüssel:

1. **Registrieren**: Erstellen Sie kostenlos ein Konto unter [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **API-Schlüssel erzeugen**: Gehen Sie im MetaRPC-Portal-Dashboard unter [https://mrpc.pro/my](https://mrpc.pro/my) zu **API Keys**, um Ihr persönliches API-Token zu erzeugen und zu kopieren.
3. **Verbindung konfigurieren**: Übergeben Sie Ihren API-Schlüssel / Ihr Token zusammen mit der Serveradresse (`mt5.mrpc.pro:443`) in Ihren Verbindungseinstellungen — oder setzen Sie die Umgebungsvariable `MRPC_API_KEY`, statt den Schlüssel im Code zu hinterlegen.

> 💡 **`TRIAL` / ohne Schlüssel.** Noch kein Konto? Übergeben Sie den wörtlichen Wert `TRIAL` als Schlüssel, um sich für einen ersten Blick zu verbinden. Ihr eigener Schlüssel — kostenlos nach der Registrierung — ist für den normalen Gebrauch.

Außerdem brauchen Sie ein MT5-**Demo**-Konto (Login / Passwort / Server, z. B. `MetaQuotes-Demo`) — wie Sie eines erstellen, zeigt [MT5 für Einsteiger](MT5_For_Beginners.md) (mit einem Klick für $1 oder kostenlos über das MT5-Terminal).

### 🆔 Die Session-ID ist automatisch

Sie rufen nie `GetId` auf und übergeben nie einen `id`-Header. Bei `Connect` / `ConnectEx` erzeugt der Server eine Terminal-Session-GUID (`terminalInstanceGuid`), und das SDK hängt sie — zusammen mit Ihrem `APIKey` — automatisch an jede weitere Anfrage und jeden Stream an.

---

## 🔌 Verbinden & das Konto lesen

Zum Verbinden und Lesen genügt der Low-Level-Client:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Kontostand: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Ein erster Trade (Demo)

Hüllen Sie das Konto in **Sugar** für Ein-Zeilen-Handel auf Ihrem Demo-Konto:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # winzige Demo-Position
print("geöffnet #", ticket)
await sugar.close_position(ticket)
```

Die Handels-Helfer werfen eine Ausnahme, wenn der Broker ablehnt — umschließen Sie sie mit `try/except`. Siehe [Rückgabecodes & das Fehlermodell](RETURN_CODES_REFERENCE.md).

---

## 🪜 Eine Schicht tiefer gehen

Sugar umhüllt Service, und Service umhüllt Account — greifen Sie zur unteren Schicht, wann immer Sie etwas brauchen, das die obere nicht bereitstellt:

```python
service = sugar.service          # MT5Service — typisierte Objekte
account = service.get_account()  # MT5Account — rohes Protobuf

quote = await service.get_symbol_tick("EURUSD")   # typisierter Tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # rohes Protobuf-*Data
```

---

## 🗺️ Dokumentations-Fahrplan

Um das Beste aus PyMT5 herauszuholen, folgen Sie dieser empfohlenen Lesereihenfolge:

1.  **[Ihr erstes Projekt](Your_First_Project.md)** — bauen und starten Sie in 10 Minuten ein funktionierendes Projekt.
2.  **[Projektkarte](PROJECT_MAP.md)** — verstehen Sie die 3 Architekturschichten und den Interaktionsfluss.
3.  **[Glossar](GLOSSARY.md)** — grundlegende Terminologie zu MetaTrader 5 und algorithmischem Handel.
4.  **[MT5 für Einsteiger](MT5_For_Beginners.md)** — Schritt-für-Schritt-Einrichtung von Terminal und Demo-Konto.
5.  **[gRPC-Streaming](GRPC_STREAM_MANAGEMENT.md)** — abonnieren Sie Ticks, Trades, Markttiefe (DOM) und Positionsaktualisierungen.
6.  **[Rückgabecodes](RETURN_CODES_REFERENCE.md)** — vollständige Referenz der Rückgabecodes von Broker und Gateway.
7.  **[SDK-Ökosystem](SDK_Ecosystem.md)** — wie PyMT5 mit dem **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) zusammenspielt, um Trades über Konten hinweg zu spiegeln.
