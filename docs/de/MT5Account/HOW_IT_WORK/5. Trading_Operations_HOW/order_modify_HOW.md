## order_modify — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Methode `order_modify()` verwendet wird, um **Parameter einer bereits existierenden Order zu ändern**, insbesondere — **den Einstiegskurs einer Pending-Order zu ändern**.

Wichtig zu verstehen:

* die Order **existiert bereits**
* sie hat ein `ticket`
* die Methode **erstellt keine neue Order**
* die Methode **eröffnet keine Position**

Sie wird verwendet, wenn eine zuvor platzierte Order an die aktuelle Marktsituation angepasst werden muss.

---

## Methodensignatur

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Wichtige Punkte:

* die Methode ist asynchron
* führt eine reale Handelsaktion aus
* arbeitet mit einer existierenden Order über `ticket`
* ändert **nur explizit angegebene Parameter**

---

## 🧩 Codebeispiel — Ändern des Kurses einer Pending-Order

```python
# Aktuellen Kurs des Instruments abrufen
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Neuen Kurs berechnen (15 Pips unter dem Markt)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Anfrage zum Ändern der Order bilden
request = OrderModifyRequest(
    ticket=789012,      # Ticket der existierenden Pending-Order
    stop_loss=0,        # SL wird nicht geändert
    take_profit=0,      # TP wird nicht geändert
    price=new_price     # neuer Einstiegskurs
)

result = await account.order_modify(request)
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Abrufen des aktuellen Marktkurses

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

In diesem Schritt:

* wird der letzte Tick für das Symbol abgefragt
* wird der aktuelle Bid-Kurs verwendet
* gibt die API nur Marktdaten zurück, ohne Handelslogik

Der Kurs wird als Basis für die Berechnung des neuen Order-Kurses verwendet.

---

### 2️⃣ Berechnung des neuen Kurses für die Pending-Order

```python
new_price = current_bid - (15 * pip_size)
```

Dies ist die Handelslogik des Benutzers:

* die Order wird unter den aktuellen Kurs verschoben
* ein typisches Szenario für BUY LIMIT
* der Betrag der Verschiebung (15 Pips) wird von der Strategie festgelegt

Die API ist an diesem Schritt nicht beteiligt.

---

### 3️⃣ Bildung von OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Wichtige Punkte:

* `ticket` — Identifikator der zu ändernden Order
* **nur der Parameter `price` wird geändert**
* die Parameter SL und TP sind explizit als unverändert angegeben

Die Methode `order_modify()` trifft keine Annahmen und ändert keine Parameter, die nicht übergeben wurden.

---

### 4️⃣ Senden des Änderungsbefehls

```python
result = await account.order_modify(request)
```

In dieser Phase:

* wird ein Handelsbefehl an den Server gesendet
* prüft der Server die Korrektheit des neuen Kurses
* werden die Beschränkungen des Brokers und die Handelsregeln berücksichtigt

Die Order wird entweder geändert oder die Operation wird abgelehnt.

---

### 5️⃣ Ergebnis der Operation

Die Antwort enthält:

* den Code der Operationsausführung
* die Beschreibung des Ergebnisses
* die aktualisierten Informationen über die Order

Das Ergebnis **muss** vom Benutzercode **geprüft werden**.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_modify()`**:

* nimmt die Anfrage zur Änderung der Order entgegen
* versucht, die Änderungen auf dem Server anzuwenden
* gibt das technische Ergebnis zurück
* berechnet keine Handelslogik

**Benutzercode**:

* entscheidet, wann und warum die Order geändert wird
* berechnet den neuen Kurs
* wählt die zu ändernden Parameter aus
* analysiert das Ergebnis der Operation

---

## Zusammenfassung

Die Methode `order_modify()` wird für die **präzise Änderung der Parameter einer existierenden Order** verwendet.

Korrektes Verwendungsmuster:

> **Marktdaten abrufen → neue Parameter berechnen → Änderung senden → Ergebnis prüfen**

Sie ist ein zentrales Werkzeug für die dynamische Verwaltung von Pending-Orders in automatisierten Handelsstrategien.
