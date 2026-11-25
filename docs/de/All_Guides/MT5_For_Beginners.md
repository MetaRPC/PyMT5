# MT5 für Einsteiger: Ihre ersten Schritte im Trading

Willkommen! Dieser Leitfaden richtet sich an absolute Anfänger, die noch nie mit MetaTrader 5 oder dem Trading gearbeitet haben. Wir führen Sie durch alles, was Sie wissen müssen, um loszulegen.

---

## Was ist MetaTrader 5 (MT5)?

**MetaTrader 5** ist eine leistungsstarke Handelsplattform, die von Millionen Tradern weltweit genutzt wird. Sie ermöglicht Ihnen:

- Mit Forex, Aktien, Rohstoffen und Kryptowährungen zu handeln
- Märkte mit Charts und Indikatoren zu analysieren
- Automatisierte Handelsstrategien auszuführen
- Ihre Positionen in Echtzeit zu überwachen

Stellen Sie sich MT5 als Ihr „Cockpit" für den Zugang zu den Finanzmärkten vor. PyMT5 ermöglicht es Ihnen, dieses Cockpit programmatisch mit Python zu steuern.

---

## Demo- vs. Live-Konto: Sicher starten

### Warum mit einem Demo-Konto beginnen?

Ein **Demo-Konto** ist ein risikofreies Übungskonto mit virtuellem Geld. Wir **empfehlen dringend**, aus mehreren Gründen mit dem Demo-Konto zu beginnen:

- ✅ **Kein Risiko** - üben Sie mit virtuellen Mitteln (typischerweise $10.000 - $100.000)
- ✅ **Echte Marktbedingungen** - Live-Preise und Marktverhalten
- ✅ **Die Plattform lernen** - verstehen Sie, wie MT5 funktioniert, bevor Sie echtes Geld riskieren
- ✅ **Ihren Code testen** - perfekt für die Entwicklung und das Testen Ihrer PyMT5-Anwendungen

### Live-Konto

Ein **Live-Konto** verwendet Ihr echtes Geld. Wechseln Sie erst dann zum Live-Trading, wenn Sie:

- Verstehen, wie MT5 funktioniert
- Ihre Strategien gründlich auf dem Demo-Konto getestet haben
- Sich der damit verbundenen Risiken bewusst sind

---

## Schnellstart: Ein Demo-Konto erstellen

Ein MT5-Demo-Konto bekommen Sie auf zwei Wegen — **sofort für $1** über den MetaRPC Explorer oder **kostenlos**, indem Sie eines im MT5-Terminal erstellen (der Schritt-für-Schritt-Weg unten).

### ⚡ Am schnellsten — ein Klick auf mrpc.pro ($1)

Der **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (eine Live-API-Spielwiese) erstellt sofort ein Demo-Konto — ohne Terminal-Installation:

1. Öffnen Sie den **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (melden Sie sich zuerst an). Ihr **API-Schlüssel** wird oben bereits angezeigt (*Active* · **Copy key**).
2. Der Demo-**Server ist auf `MetaQuotes-Demo` festgelegt**. Klicken Sie auf **Open demo account ($1)**. Der **$1 wird Ihrem MetaRPC-Guthaben belastet** (dem Konto, dem Ihr API-Schlüssel gehört) — *nicht* einem Broker.
3. Die Demo wird **sofort** mit fertigem **Login / Passwort / Server** erstellt — Sie können sogar echte API-Aufrufe direkt auf dieser Seite ausführen (der Schlüssel wird automatisch angehängt).

Kopieren Sie **Login / Passwort / Server** der Demo und gehen Sie direkt zu [Erste Schritte](GETTING_STARTED.md), um sich aus Python zu verbinden.

### 🖥️ Kostenlos — eine Demo im MT5-Terminal erstellen

Der kostenlose Weg: Erstellen Sie ein MetaQuotes-Demo-Konto direkt in der MT5-Terminal-Anwendung. Der Rest dieses Abschnitts führt Sie Schritt für Schritt hindurch.

### Schritt 1️⃣: Das MT5-Terminal herunterladen und installieren

1. Besuchen Sie die offizielle MetaTrader-Website: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Laden Sie die Version für Ihr Betriebssystem herunter (Windows/Mac/Linux)

3. Installieren Sie die Anwendung

---

### Schritt 2️⃣: MT5 starten und das Navigator-Fenster finden

Wenn Sie die MetaTrader-5-Anwendung öffnen, erscheint üblicherweise ein Popup-Fenster, das Ihnen anbietet:

- Sich für die MQL-Community zu registrieren

- Ein neues Konto zu eröffnen oder sich in ein bestehendes einzuloggen

Falls dieses Popup nicht automatisch erscheint, müssen Sie das **Navigator**-Fenster finden.

![Position des Navigator-Fensters](../Guide_Images/1.%20NAV.png)


**Das Navigator-Fenster finden:**

Das **Navigator**-Fenster befindet sich normalerweise auf der **linken Seite** des Bildschirms, unterhalb des **Market Watch**-Fensters.

**Im Navigator-Fenster** sehen Sie mehrere Abschnitte:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- Und weitere

---

### Schritt 3️⃣: Ein neues Demo-Konto eröffnen

1. Suchen Sie im **Navigator**-Fenster den Abschnitt **Accounts**
2. **Rechtsklicken** Sie auf „Accounts"
3. Wählen Sie **„Open an account"** aus dem Kontextmenü

Dadurch öffnet sich das Suchfenster für Broker-Server.

---

### Schritt 4️⃣: Den MetaQuotes-Demo-Server auswählen

Im Broker-Suchfenster sehen Sie eine Liste der verfügbaren MT5-Server.

**Für Ihr erstes Demo-Konto verwenden wir die einfachste Option:**

- Suchen Sie **„MetaQuotes-Demo"** oder **„MetaQuotes Ltd"** in der Liste
- Dies ist der von den MetaTrader-Entwicklern bereitgestellte Standard-Demo-Server
- Falls Sie ihn nicht sofort sehen, nutzen Sie das Suchfeld oben

**Wählen Sie den MetaQuotes-Server** und klicken Sie auf **Next**.

![Auswahl des MetaQuotes-Servers](../Guide_Images/2.%20META.png)

---

### Schritt 5️⃣: Auswahl des Kontotyps

Auf dem nächsten Bildschirm haben Sie die Optionen:

- **Open a new demo account** (obere Option)
- Sich in ein bestehendes Konto einloggen (Demo oder Live)

**Wählen Sie „Open a new demo account"** und klicken Sie auf **Next**.

![Neues Demo-Konto eröffnen](../Guide_Images/3.%20OPEN.png)


---

### Schritt 6️⃣: Ihre persönlichen Daten eingeben

Nun sehen Sie ein Formular, das Ihre Angaben abfragt:

- **Name**: Ihr Vorname
- **Last Name**: Ihr Nachname
- **Email**: Ihre E-Mail-Adresse
- **Phone**: Optional (für das Demo-Konto überspringbar)
- **Account Type**: Wählen Sie Ihre bevorzugten Kontoeinstellungen
- **Deposit**: Virtueller Betrag (z. B. $10.000)
- **Leverage**: 1:100 ist ein guter Ausgangspunkt
- **Currency**: USD, EUR usw.

**Setzen Sie das Häkchen**, um den Allgemeinen Geschäftsbedingungen zuzustimmen, und klicken Sie dann auf **Next**.

![Formular für persönliche Daten](../Guide_Images/4.%20creator.png)

---

### Schritt 7️⃣: Ihre Konto-Zugangsdaten speichern

MT5 erstellt nun Ihr Demo-Konto und zeigt Ihre Zugangsdaten an:

**Angezeigte wichtige Zugangsdaten:**

- **Login**: Ihre Kontonummer (z. B. 591129415)
- **Password**: Ihr Master-Passwort für den Handel
- **Investor Password**: schreibgeschütztes Passwort (zur Überwachung)
- **Server**: Servername (z. B. „MetaQuotes-Demo")

**⚠️ ÄUSSERST WICHTIG**: **Speichern Sie diese Zugangsdaten sofort!** Sie benötigen sie für:

- Das erneute Einloggen in MT5
- Die Konfiguration von PyMT5 in `examples/0_common/settings.json`

Klicken Sie auf **Finish**, um die Kontoerstellung abzuschließen.

![Konto-Zugangsdaten](../Guide_Images/5.%20OKK.png)

---

### Schritt 8️⃣: PyMT5 mit Ihren Zugangsdaten konfigurieren

Da Sie nun ein MT5-Demo-Konto haben, müssen Sie PyMT5 so konfigurieren, dass es sich damit verbindet.

1. Öffnen Sie Ihr PyMT5-Projekt
2. Navigieren Sie zu **`examples/0_common/settings.json`**
3. Tragen Sie die gerade gespeicherten Zugangsdaten ein:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Wichtige Hinweise:**

- **user**: Ersetzen Sie dies durch Ihre Login-Nummer
- **password**: Ersetzen Sie dies durch Ihr Passwort
- **mt_cluster**: Verwenden Sie den genauen Servernamen aus MT5 (z. B. „MetaQuotes-Demo")
- **host, port, grpc_server**: Vom MetaRPC-Team bereitgestellt (unverändert lassen)
- **api_key**: Ihr MetaRPC-Schlüssel; `"TRIAL"` funktioniert zum Ausprobieren (oder setzen Sie stattdessen `MRPC_API_KEY`)

---

### Schritt 9️⃣: Die MT5-Verbindung überprüfen

Zurück im MT5-Terminal:

1. MT5 sollte Sie automatisch in Ihr neues Demo-Konto einloggen
2. Prüfen Sie die **untere rechte Ecke** des Terminalfensters - Sie sollten sehen:
   - **Grüner Verbindungsindikator** (bedeutet mit dem Server verbunden)
   - **Ihren Kontostand** (z. B. $10.000)

**Sie sind jetzt bereit zum Testen!**

---

### Schritt 🔟: Mit dem Testen von PyMT5 beginnen

Nachdem Ihr MT5-Demo-Konto erstellt und `settings.json` konfiguriert ist, können Sie Beispiele ausführen:

```bash
# In den examples-Ordner navigieren
cd examples

# Ihr erstes Beispiel ausführen
python main.py 1

# Oder interaktiv ausführen
python main.py
```

Wenn Handelsoperationen stattfinden, erhöht oder verringert sich der Kontostand Ihres Demo-Kontos entsprechend. **Experimentieren Sie frei** - es ist virtuelles Geld, also besteht kein Risiko!

Alle von PyMT5 ausgeführten Trades erscheinen in Echtzeit in Ihrem MT5-Terminal.

---

## 💡 Grundlegende Handelskonzepte

Bevor Sie etwas automatisieren, sind dies die wenigen Ideen, die den Rest der Dokumentation verständlich machen.

### Die Geld-Begriffe

| Begriff | In einer Zeile |
| ------- | -------------- |
| **Balance (Saldo)** | Ihr abgerechnetes Geld (offene Trades nicht mitgezählt). |
| **Equity (Eigenkapital)** | Der Saldo **plus** Gewinn/Verlust der gerade offenen Trades. |
| **Margin (Marge)** | Geld, das während eines offenen Trades „reserviert" ist. |
| **Free margin (Freie Marge)** | Was zum Eröffnen neuer Trades übrig bleibt. |

Wenn Sie einen Trade eröffnen, bewegt sich das Eigenkapital Tick für Tick. Wenn Sie ihn schließen, fließt das Ergebnis in den Saldo ein. In PyMT5 sind das `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` und `sugar.get_free_margin()`.

### Kaufen und verkaufen

* **Buy** (long gehen) — Sie profitieren, wenn der Kurs **steigt**.
* **Sell** (short gehen) — Sie profitieren, wenn der Kurs **fällt**.

Sie handeln in **Lots** (Volumen). `0.01` ist ein Mikro-Lot — die kleinste übliche Größe, ideal zum Lernen.

Zwei Wege einzusteigen:

* **Market-Order** — wird **jetzt** zum aktuellen Kurs ausgeführt (`sugar.buy_market` / `sugar.sell_market`).
* **Pending-Order** — wartet auf einen Kurs. Ein **LIMIT** wartet auf einen besseren Kurs; ein **STOP** wartet auf einen Ausbruch (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Einen Trade absichern

* **Stop-Loss (SL)** — schließt automatisch, wenn der Kurs so weit gegen Sie läuft. Begrenzt den Verlust.
* **Take-Profit (TP)** — schließt automatisch, sobald Ihr Ziel erreicht ist.

Setzen Sie sie als Kurse, oder lassen Sie das SDK sie aus **Pip**-Abständen berechnen:

```python
# 20-Pip-Stop, 40-Pip-Ziel, Größe automatisch bestimmt (1 % des Guthabens riskieren)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Orders, Positionen, Deals

Das verwirrt Einsteiger, also merken Sie sich:

* Eine **Order** ist die *Anweisung*.
* Eine **Position** ist der resultierende *offene Trade*.
* Ein **Deal** ist jede *Ausführung* (Fill), die eine Position aufbaut.

In MT5 sind das **getrennte** Dinge (anders als in MT4). Ein ausgeführter Market-BUY gibt Ihnen eine **Position**, gekennzeichnet durch ein **Ticket** — die Zahl, die `buy_market()` zurückgibt und die `close_position(ticket)` entgegennimmt.

---

## 🧩 Die MT5-Passworttypen verstehen

MT5 verwendet aus Sicherheits- und Flexibilitätsgründen **zwei Arten von Passwörtern**:

### Master-Passwort (Hauptpasswort)

- **Voller Zugriff** auf Ihr Handelskonto
- Kann Trades öffnen/schließen, Mittel ein-/auszahlen, Einstellungen ändern
- **Dies ist das Passwort, das Sie erstellt haben** bei der Kontoregistrierung
- Verwenden Sie dieses Passwort für:
  - Den Handel (einschließlich PyMT5-Anwendungen)
  - Das Ändern von Kontoeinstellungen
  - Das Auszahlen von Mitteln (Live-Konten)

### Investor-Passwort (schreibgeschütztes Passwort)

- **Nur-Lese-Zugriff** auf Ihr Konto
- Kann Trades, Kontostand, Verlauf sehen - **aber nicht handeln**
- Nützlich für:
  - Das Teilen Ihrer Handelsergebnisse mit anderen (Investoren, Freunden)
  - Die Überwachung Ihres Kontos ohne Risiko
  - Audit- und Analysewerkzeuge

**So erhalten Sie Ihr Investor-Passwort:**

1. Gehen Sie in MT5 zu **Tools → Options**
2. Wählen Sie die Registerkarte **Server**
3. Klicken Sie auf **Change** neben „Investor Password"
4. Legen Sie ein neues Investor-Passwort fest

---

## Einen Broker auswählen (optional)

Zum Üben können Sie zwar den MetaQuotes-Demo-Server verwenden, aber Sie möchten möglicherweise einen bestimmten Broker auswählen für:

- Späteres Live-Trading
- Bessere Demo-Bedingungen (Spreads, Instrumente)
- Spezifische regionale Unterstützung

### Beliebte MT5-Broker:

**Hinweis**: Dies ist keine Finanzberatung. Recherchieren Sie immer selbst, bevor Sie einen Broker auswählen.

- **IC Markets** - Beliebt für Forex und niedrige Spreads
- **Pepperstone** - Gut reguliert, einsteigerfreundlich
- **OANDA** - Guter Ruf, akzeptiert US-Kunden
- **XM** - Einfache Kontoeröffnung, viele Kontotypen
- **RoboForex** - Gut für automatisierten Handel
- **FxPro** - Hervorragende Demo-Handelsbedingungen (in den PyMT5-Beispielen verwendet)

### Worauf Sie achten sollten:

- ✅ **Regulierung** - Prüfen Sie, ob durch FCA, ASIC, CySEC usw. reguliert.

- ✅ **MT5-Unterstützung** - Stellen Sie sicher, dass MT5 angeboten wird (nicht nur MT4).

- ✅ **Demo-Konto** - Kostenloses Demo ohne Ablaufdatum (obwohl Demo-Konten in der Regel 30 Tage halten und dann inaktiv werden).

- ✅ **Gute Spreads** - Niedrigere Spreads = niedrigere Handelskosten.

- ✅ **Kundensupport** - Reaktionsschneller Support in Ihrer Sprache.

---

## Wie geht es weiter?

Da Sie nun ein Demo-Konto haben und die Grundlagen verstehen, sind Sie bereit für:

### 1. PyMT5 einrichten

Folgen Sie unserem Haupt-Einstiegsleitfaden, um PyMT5 mit Ihrem MT5-Konto zu verbinden:

👉 **[Erste Schritte mit PyMT5](GETTING_STARTED.md)**

### 2. Die API-Architektur verstehen

PyMT5 ist in **drei Ebenen** aufgebaut, von Low-Level bis High-Level. Sie können je nach Bedarf wählen, wo Sie beginnen:

#### Ebene 1: MT5Account (Low-Level-gRPC-Fundament)
👉 **[MT5Account-Übersicht](../MT5Account/MT5Account.Master.Overview.md)**

- **Direkte gRPC-Aufrufe** an das MT5-Terminal
- **Fundament von allem** - alle anderen Ebenen nutzen es intern
- Maximale Kontrolle und Flexibilität
- Am besten für: Fortgeschrittene Anwender, die feingranulare Kontrolle benötigen

#### Ebene 2: MT5Service (komfortable Wrapper)
👉 **[MT5Service-Übersicht](../MT5Service/MT5Service.Overview.md)**

- **Wrapper-Methoden** über den gRPC-Aufrufen von MT5Account
- Vereinfachte Fehlerbehandlung und Antwort-Parsing
- Einfacher zu handhaben als rohes gRPC
- Am besten für: Die meisten gängigen Handelsszenarien

#### Ebene 3: MT5Sugar (High-Level-Helfer)
👉 **[MT5Sugar-API-Übersicht](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntaktischer Zucker** und Komfortmethoden
- Verkettbare Operationen, sinnvolle Standardwerte
- Am intuitivsten und einsteigerfreundlichsten
- Am besten für: Schnelles Prototyping und einfache Strategien

---

## Wichtige Erinnerungen

### 🛡️ Sicherheit

- **Geben Sie Ihr Master-Passwort niemals** an jemanden weiter
- Verwenden Sie das Investor-Passwort für Überwachungs-/Analysewerkzeuge
- Bewahren Sie Ihre Zugangsdaten sicher auf (verwenden Sie Passwortmanager)

### 📊 Risikomanagement

- Demo-Konten sind **risikofrei**, aber entwickeln Sie gute Gewohnheiten:
  - Verwenden Sie immer einen Stop Loss
  - Riskieren Sie nicht mehr als 1-2% pro Trade
  - Verstehen Sie die Berechnungen zur Positionsgröße

### 🧪 Testen

- Testen Sie Ihren gesamten PyMT5-Code **zuerst auf dem Demo-Konto**
- Überprüfen Sie Strategien über Wochen/Monate, nicht Tage
- Paper-Trading (Demo) garantiert keine Live-Ergebnisse

### 📚 Weiterbildung

- Trading hat eine steile Lernkurve
- Konzentrieren Sie sich aufs Lernen, nicht aufs Verdienen
- Ziehen Sie Kurse, Bücher und Communities in Betracht

---

## Nützliche Python-Befehle

### Installation

```bash
# PyMT5-Paket mit allen Abhängigkeiten installieren
pip install MetaRpcMT5
```

### Beispiele ausführen

```bash
# Zuerst in den examples-Ordner navigieren
cd examples

# Option 1: Bestimmtes Beispiel nach Nummer ausführen
python main.py 1

# Option 2: Interaktives Menü
python main.py

# Option 3: Beispieldatei direkt ausführen
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Umgebung prüfen

```bash
# Python-Version überprüfen (erfordert 3.8+)
python --version
```

---

**Bereit, mit dem Programmieren zu beginnen?** Gehen Sie zu [Erste Schritte](GETTING_STARTED.md), um PyMT5 mit Ihrem MT5-Konto zu verbinden!

**Viel Erfolg auf Ihrer Trading-Reise! 🚀**
