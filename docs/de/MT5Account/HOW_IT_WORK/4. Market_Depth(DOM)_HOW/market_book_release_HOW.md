## market_book_release — Wie es funktioniert

---

## 📌 Übersicht

Die Methode `market_book_release()` ist dafür gedacht, **die Arbeit mit dem Orderbuch (Depth of Market, DOM)** für ein Symbol **explizit zu beenden**.

Sie existiert nicht zum Abrufen von Daten oder zur Marktanalyse, sondern zur **korrekten Verwaltung des Lebenszyklus des DOM als Ressource**.

Diese Methode muss **immer** aufgerufen werden, wenn die Arbeit mit dem Orderbuch abgeschlossen ist.

---

## Warum market_book_release existiert

Das DOM ist **keine einmalige Anfrage**, sondern eine aktive Ressource:

* es wird durch den Aufruf von `market_book_add()` geöffnet
* vom Server und Terminal gepflegt
* verbraucht Ressourcen
* existiert über die Zeit

`market_book_release()` wird benötigt, um dem System **explizit mitzuteilen**, dass:

> „Dieses Orderbuch wird nicht mehr benötigt, die Ressourcen können freigegeben werden"

Ohne diesen Aufruf gilt das DOM als aktiv.

---

## Methodensignatur

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* die Methode ist asynchron
* arbeitet im Rahmen einer bereits aufgebauten Verbindung
* gibt keine Marktdaten zurück
* schließt nicht die Verbindung zum Server

---

## 🧩 Codebeispiel — Garantiertes Abbestellen über einen Kontextmanager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Dieses Beispiel demonstriert das korrekte Verwendungsmuster von `market_book_release()`.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Öffnen des DOM

```python
await account.market_book_add(symbol)
```

Das DOM wird in den aktiven Zustand versetzt:

* das Terminal beginnt, das Orderbuch zu pflegen
* die Daten werden über `market_book_get()` verfügbar

---

### 2️⃣ Arbeit mit dem Orderbuch innerhalb des Kontexts

```python
yield
```

In diesem Block:

* ist das DOM garantiert geöffnet
* kann sein Zustand sicher abgefragt werden
* kann der Benutzercode auf beliebige Weise beendet werden

---

### 3️⃣ Automatisches Abbestellen

```python
await account.market_book_release(symbol)
```

Dieser Code wird **immer** ausgeführt:

* bei normalem Beenden
* bei `return`
* bei einer Ausnahme

Dies ist eine wesentliche Garantie für die korrekte Freigabe der Ressourcen.

---

## Was market_book_release tut und was NICHT

**Tut:**

* schließt das DOM für das Symbol
* gibt Ressourcen des Terminals und des Servers frei
* beendet das Orderbuch-Abonnement

**Tut NICHT:**

* schließt nicht die Verbindung
* beendet nicht die Handelssitzung
* betrifft keine anderen Symbole
* gibt keine Daten zurück

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`market_book_release()`**:

* verwaltet den Lebenszyklus des DOM
* beendet die Arbeit mit der Ressource

**Benutzercode**:

* entscheidet, wann das DOM nicht mehr benötigt wird
* garantiert den Aufruf von release
* legt die Architektur fest (try/finally, Kontextmanager usw.)

---

## Zusammenfassung

Die Methode `market_book_release()` wurde für einen bestimmten Zweck geschaffen:

> **die Arbeit mit dem Orderbuch explizit und sicher beenden**

Sie ist nicht optional und sollte als **obligatorischer Schritt** bei jeder Arbeit mit dem DOM betrachtet werden.

Korrektes Verwendungsmuster:

> **DOM öffnen → arbeiten → Ressource immer freigeben**
