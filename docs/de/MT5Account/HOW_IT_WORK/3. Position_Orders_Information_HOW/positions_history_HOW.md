## positions_history — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die asynchrone Low-Level-Methode `positions_history()` verwendet wird, um **die Historie geschlossener Positionen für einen bestimmten Zeitraum** abzurufen und sie für den **Export von Daten in ein externes Format (CSV)** zu nutzen.

In diesem Szenario dient die Methode als Quelle historischer Daten, während die gesamte Logik der Formatierung, Berechnung und Speicherung des Ergebnisses auf Seiten des Benutzercodes implementiert wird.

---

## Methodensignatur

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* die Methode ist asynchron und wird mit `await` aufgerufen
* `open_from` / `open_to` legen den Zeitbereich der Positionseröffnung fest
* `size=0` bedeutet, dass alle Datensätze in einer Antwort zurückgegeben werden
* die Methode gibt nur historische Daten ohne jegliche Aggregation zurück

---

## 🧩 Codebeispiel — Export der Positionshistorie nach CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export closed positions to CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} Positionen nach {filename} exportiert")
```

Dieses Beispiel demonstriert ein vollständiges Datenexport-Szenario auf Benutzerebene, das auf einer Low-Level-Methode aufbaut.

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Aufruf der Methode positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

In diesem Schritt:

* wird eine asynchrone Anfrage an den Server gesendet
* der Server filtert die historischen Positionen nach Eröffnungszeit
* die Daten werden als Liste `history_positions` zurückgegeben

Die Methode führt keine Berechnungen durch und verändert die Daten nicht.

---

### 2️⃣ Vorbereiten der CSV-Datei

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Dies ist vollständig Benutzerlogik:

* Auswahl des Formats (CSV)
* Kodierung
* Methode zum Schreiben der Daten

Die API ist an diesem Prozess nicht beteiligt.

---

### 3️⃣ Schreiben der Kopfzeile

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Die Spaltenüberschriften:

* werden vom Benutzer festgelegt
* spiegeln den ausgewählten Satz von Feldern wider

---

### 4️⃣ Durchlaufen der historischen Positionen

```python
for pos in data.history_positions:
```

Jedes `pos`-Element stellt eine geschlossene Position dar und enthält:

* Identifikatoren
* Eröffnungs- und Schlusskurse
* finanzielle Kennzahlen

---

### 5️⃣ Zeitumwandlung

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Die Zeitwerte:

* kommen im protobuf-Format an
* werden zur bequemen Formatierung in `datetime` umgewandelt

---

### 6️⃣ Benutzerberechnungen

```python
total = pos.profit - pos.commission + pos.swap
```

Berechnung des endgültigen Positionsergebnisses:

* wird auf der Client-Seite durchgeführt
* die API berechnet keine aggregierten Werte

---

### 7️⃣ Schreiben einer Zeile in die CSV-Datei

```python
writer.writerow([...])
```

In diesem Schritt:

* werden die benötigten Positionsfelder ausgewählt
* die Daten werden in das Zeichenkettenformat umgewandelt
* eine Zeile der CSV-Datei wird gebildet

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`positions_history()`**:

* gibt die Positionshistorie auf Grundlage der angegebenen Filter zurück
* führt Sortierung und zeitliche Filterung durch
* analysiert oder formatiert keine Daten

**Benutzercode**:

* legt das Exportformat fest
* führt Berechnungen durch
* steuert die Datenausgabe

---

## Zusammenfassung

Dieses Beispiel veranschaulicht das Standardmuster für die Arbeit mit historischen Daten:

> **Historie abrufen → Daten transformieren → in ein externes Format speichern**

Die Methode `positions_history()` stellt den Zugriff auf historische Positionen bereit, während die gesamte Logik des Exports und der Datenverarbeitung vollständig auf Seiten des Benutzers implementiert wird.
