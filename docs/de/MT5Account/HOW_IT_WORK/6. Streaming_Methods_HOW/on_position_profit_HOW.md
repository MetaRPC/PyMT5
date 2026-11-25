## on_position_profit — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Streaming-Methode `on_position_profit()` verwendet wird, um **in Echtzeit auf Änderungen des Gewinns offener Positionen zu reagieren** und automatische Handelsaktionen auszuführen, wenn eine festgelegte Bedingung erfüllt ist.

In diesem Fall wird ein logischer Take-Profit implementiert:

> wenn der Gewinn einer Position einen festgelegten Wert erreicht — wird die Position automatisch geschlossen.

Wichtig: Dies ist **kein serverseitiger TP**, sondern eine Benutzerlogik, die auf dem Aktualisierungsstrom aufgebaut ist.

---

## Methodensignatur

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Wichtige Punkte:

* die Methode ist asynchron und streamend (`async for`)
* arbeitet über die Zeit, nicht als einmaliger Aufruf
* gibt **Aktualisierungen** zurück, nicht eine vollständige Momentaufnahme des Zustands
* trifft keine Handelsentscheidungen

---

## 🧩 Codebeispiel — Automatischer Take-Profit beim Zielgewinn

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} geschlossen")
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"Beschreibung: {result.returned_code_description}")
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abonnieren des Gewinn-Aktualisierungsstroms

```python
async for update in account.on_position_profit(...):
```

In dieser Phase:

* wird ein Abonnement für Gewinnaktualisierungen erstellt
* sendet der Server periodisch Daten
* läuft die Schleife bis zum expliziten Stopp

Dies ist ein **Strom**, keine gewöhnliche Anfrage.

---

### 2️⃣ Aktualisierungsintervall

```python
interval_ms=500
```

Der Parameter legt fest:

* die Häufigkeit der Serverabfrage
* das Gleichgewicht zwischen Aktualität und Last

Die Methode arbeitet nicht „bei einem Marktereignis", sondern in einem festgelegten Intervall.

---

### 3️⃣ Filtern leerer Aktualisierungen

```python
ignore_empty=True
```

Bei Aktivierung:

* werden Frames ohne Änderungen übersprungen
* erhält der Benutzercode nur bedeutsame Ereignisse

Dies vereinfacht die Verarbeitung und reduziert das Rauschen.

---

### 4️⃣ Arbeit nur mit geänderten Positionen

```python
for pos in update.updated_positions:
```

Wichtig:

* nicht alle Positionen kommen in jeder Aktualisierung
* nur diejenigen, deren Gewinn sich geändert hat
* dies ist ein typisches ereignisorientiertes Muster

---

### 5️⃣ Prüfung der Benutzerbedingung

```python
if pos.profit >= target_profit:
```

Hier wird die **Geschäftslogik des Benutzers** ausgeführt:

* die API weiß nicht, was ein Zielgewinn ist
* die API vergleicht keine Werte
* die API meldet nur Fakten

---

### 6️⃣ Auslösen der Handelsaktion

```python
result = await account.order_close(close_req)
```

Bei Erfüllung der Bedingung:

* wird ein Befehl zum Schließen der Position gesendet
* kann sich der Kontozustand ändern
* wird eine reale Handelsoperation ausgeführt

---

### 7️⃣ Prüfung des Schließergebnisses

```python
if result.returned_code == 10009:
```

Auch das automatische Schließen:

* gilt standardmäßig nicht als erfolgreich
* erfordert eine Prüfung des Ergebnisses (Code 10009 = erfolgreiche Ausführung)
* kann vom Server abgelehnt werden

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`on_position_profit()`**:

* liefert den Gewinn-Aktualisierungsstrom
* trifft keine Entscheidungen
* schließt keine Positionen

**`order_close()`**:

* führt die Handelsaktion aus
* versucht, die Position zu schließen
* gibt das Ergebnis zurück

**Benutzercode**:

* legt den Zielgewinn fest
* trifft die Entscheidung zum Schließen
* verbindet Ereignis und Aktion

---

## Architektonisches Muster

Dieses Beispiel veranschaulicht ein grundlegendes Muster:

> **Strom → Bedingung → Aktion**

Oder in Begriffen der Handelsstrategie:

> **Beobachtung → Auslöser → Ausführung**

---

## Zusammenfassung

Die Methode `on_position_profit()` ist für die **reaktive Kontrolle des Positionszustands** gedacht.

Sie ermöglicht den Aufbau eigener Verwaltungsstrategien:

* Take-Profit
* Trailing-Logik
* risikobasierte Ausstiege

und bleibt dabei streng eine Low-Level-Datenquelle, kein Mechanismus zur Entscheidungsfindung.
