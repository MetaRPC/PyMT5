## market_book_get — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die asynchrone Low-Level-Methode `market_book_get()` verwendet wird, um **die aktuelle Momentaufnahme des Orderbuchs (Depth of Market, DOM)** abzurufen und **eigene Liquiditätsberechnungen** nach den Seiten BUY und SELL durchzuführen.

In diesem Szenario wird das DOM als Quelle des momentanen Marktzustands verwendet, während die gesamte Analytik und Interpretation auf der Client-Seite durchgeführt werden.

---

## Methodensignatur

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* die Methode ist asynchron und wird mit `await` aufgerufen
* gibt **die aktuelle DOM-Momentaufnahme** zurück, nicht einen Strom von Aktualisierungen
* aggregiert oder analysiert keine Daten
* setzt voraus, dass das DOM-Abonnement bereits geöffnet ist

---

## 🧩 Codebeispiel — Berechnung der Gesamtliquidität

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. DOM öffnen
        await account.market_book_add(symbol)

        # 2. Aktuelle DOM-Momentaufnahme abrufen
        dom_data = await account.market_book_get(symbol)

        # 3. Gesamtvolumen nach Seite berechnen
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-Level gesamt: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-seitiges Volumen: {buy_volume:.2f} lots")
        print(f"  SELL-seitiges Volumen: {sell_volume:.2f} lots")
        print(f"  Gesamtvolumen: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Starke BUY-seitige Liquidität")
            elif sell_percent > 60:
                print("  [SIGNAL] Starke SELL-seitige Liquidität")
            else:
                print("  [SIGNAL] Ausgeglichene Liquidität")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Dieses Beispiel demonstriert eine vollständige Liquiditätsberechnung auf Benutzerebene auf Grundlage von DOM-Daten.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Öffnen des DOM

```python
await account.market_book_add(symbol)
```

In diesem Schritt:

* beginnt das Terminal, das Orderbuch für das Symbol zu pflegen
* ohne diesen Aufruf kann `market_book_get` leere Daten zurückgeben

---

### 2️⃣ Abrufen der DOM-Momentaufnahme

```python
dom_data = await account.market_book_get(symbol)
```

Die Methode gibt zurück:

* eine Liste von Order-Ebenen `mql_book_infos`
* jedes Element stellt eine Ebene des Orderbuchs dar

Dies ist **eine momentane Momentaufnahme**, kein Strom.

---

### 3️⃣ Trennung der Orders nach Seiten

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Der Order-Typ bestimmt die Marktseite:

* SELL — Liquiditätsangebote
* BUY — Liquiditätsnachfrage

Die Interpretation des Typs wird vom Benutzer durchgeführt.

---

### 4️⃣ Aggregation der Volumina

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

In diesem Schritt:

* werden die Volumina nach Seiten summiert
* die API führt keine Aggregation durch

---

### 5️⃣ Analytik auf Benutzerebene

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Die Schwellenwerte:

* werden vom Benutzer gewählt
* haben keine festen Werte in der API

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`market_book_get()`**:

* gibt den aktuellen Zustand des Orderbuchs zurück
* speichert keine Historie
* berechnet keine Liquidität
* erzeugt keine Signale

**Benutzercode**:

* aggregiert die Volumina
* berechnet die Prozentsätze
* interpretiert das Gleichgewicht von Angebot und Nachfrage

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Muster der DOM-Analyse:

> **Orderbuch-Momentaufnahme abrufen → Ebenen aggregieren → Liquidität bewerten → Schlussfolgerungen ziehen**

Die Methode `market_book_get()` stellt die Roh-DOM-Daten bereit, während die gesamte Analytik und die Signale vollständig auf Seiten des Benutzers gebildet werden.
