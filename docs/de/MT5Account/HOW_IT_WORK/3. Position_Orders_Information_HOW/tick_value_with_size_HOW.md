## tick_value_with_size — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die asynchrone Low-Level-Methode `tick_value_with_size()` verwendet wird, um **den Tick-Wert und die Tick-Größe eines Instruments** abzurufen und diese Daten für die **Berechnung des zulässigen Stop-Loss-Abstands** bei einem festgelegten maximalen Verlust zu nutzen.

Die Methode wird als Quelle für die Marktparameter des Instruments verwendet, während alle Risikoberechnungen auf Seiten des Benutzercodes durchgeführt werden.

---

## Methodensignatur

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* die Methode ist asynchron und wird mit `await` aufgerufen
* nimmt eine Liste von Symbolen entgegen (auch wenn nur eines benötigt wird)
* gibt die Parameter Tick-Wert und Tick-Größe zurück
* führt keine Risiko- oder SL-Berechnungen durch

---

## 🧩 Codebeispiel — Berechnung des Stop-Loss-Abstands

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Zulässige Anzahl an Pips berechnen
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop-Loss-Berechnung für {symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Max. Verlust: ${max_loss:.2f}")
    print(f"  Gewinn pro pip: ${profit_per_pip:.2f}")
    print(f"  Max. SL-Abstand: {max_pips:.1f} pips")

    return max_pips
```

Dieses Beispiel demonstriert eine vollständige Berechnung der Stop-Loss-Parameter auf Benutzerebene auf Grundlage von Marktdaten.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abrufen der Tick-Parameter des Instruments

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

In diesem Schritt:

* wird eine asynchrone Anfrage durchgeführt
* der Server gibt die Parameter des Instruments zurück
* die Daten kommen als Liste `symbol_tick_size_infos` an

Die Methode weiß nicht, wie diese Werte verwendet werden.

---

### 2️⃣ Prüfen der Verfügbarkeit von Symboldaten

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Dies ist ein Schutz auf Benutzerebene:

* es wird geprüft, ob der Server Daten zurückgegeben hat
* die Berechnung wird gestoppt, wenn Daten fehlen

---

### 3️⃣ Extrahieren der Symboldaten

```python
info = data.symbol_tick_size_infos[0]
```

Jedes Element enthält:

* `TradeTickValue` — den Wert eines Ticks
* Tick-Größe und Kontraktparameter

Der Benutzer wählt aus, welche Felder verwendet werden.

---

### 4️⃣ Berechnung des Pip-Werts

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Hier beginnt die Geschäftslogik:

* der Tick-Wert wird skaliert
* das Positionsvolumen in Lots wird berücksichtigt
* es wird eine Annahme über die Pip-Größe verwendet

Die API führt diese Berechnung nicht durch.

---

### 5️⃣ Berechnung des zulässigen Stop-Loss-Abstands

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

In diesem Schritt:

* wird der maximal zulässige Verlust in Pips umgerechnet
* wird ein Schutz gegen Division durch null hinzugefügt

Dies ist vollständig eine Entscheidung auf Benutzerebene.

---

### 6️⃣ Ausgabe und Rückgabe des Ergebnisses

```python
return max_pips
```

Die Funktion gibt einen bereits interpretierten Wert zurück, der für den Einsatz in Handelsentscheidungen bereit ist.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`tick_value_with_size()`**:

* gibt die Parameter Tick-Wert und Tick-Größe zurück
* kennt das Positionsvolumen nicht
* kennt das zulässige Risiko nicht
* berechnet keinen Stop Loss

**Benutzercode**:

* legt Volumen und Risiko fest
* führt alle Berechnungen durch
* trifft Handelsentscheidungen

---

## Zusammenfassung

Dieses Beispiel veranschaulicht ein grundlegendes Risiko-Muster:

> **Marktparameter abrufen → Risiko berechnen → Handelsniveaus bestimmen**

Die Methode `tick_value_with_size()` stellt die Ausgangsdaten bereit, während die gesamte Logik des Risikomanagements auf Seiten des Benutzers implementiert wird.
