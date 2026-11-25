## order_send — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Methode `order_send()` für das **tatsächliche Senden einer Handelsorder** an den Server mit Ergebnisbehandlung und Wiederholungslogik verwendet wird.

Die Methode `order_send()` ist der zentrale Punkt der gesamten Handelskette:

* vor ihr werden Berechnungen und Prüfungen durchgeführt
* nach ihr kann sich der Kontozustand ändern

Genau hier wird die Handelsentscheidung zur Aktion.

---

## Methodensignatur

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Wichtige Punkte:

* die Methode ist asynchron
* führt eine reale Handelsoperation aus
* sendet die Order an den Server
* gibt das Ausführungsergebnis zurück

---

## 🧩 Codebeispiel — Order mit Wiederholungslogik

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Order bei Versuch {attempt} ausgeführt")
        print(f"Deal: #{result.deal}, Preis: {result.price}")
        break
    else:
        print(f"[FAILED] Code: {result.returned_code}")
        print(f"Grund: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Bildung der Handelsanfrage

```python
request = OrderSendRequest(...)
```

In dieser Phase:

* wird eine vollständige Handelsorder gebildet
* werden alle erforderlichen Parameter angegeben
* beschreibt die Anfrage den zukünftigen Trade vollständig

Dies ist dasselbe Objekt, das im realen Handel verwendet wird.

---

### 2️⃣ Senden der Order an den Server

```python
result = await account.order_send(request)
```

Bei jedem Aufruf:

* wird die Anfrage an den Handelsserver gesendet
* versucht der Server, die Order auszuführen
* wird das Ausführungsergebnis zurückgegeben

Wichtig: das Ausbleiben einer Ausnahme **bedeutet keinen Erfolg**.

---

### 3️⃣ Prüfung des Ausführungsergebnisses

```python
result.returned_code
```

Der Rückgabecode bestimmt den Ausgang der Operation:

* `10009` — die Order wurde erfolgreich ausgeführt
* jeder andere Wert — Ablehnung

Zusätzlich gibt der Server zurück:

* die Deal-Nummer (`deal`)
* den Ausführungskurs (`price`)
* eine Textbeschreibung des Ablehnungsgrundes

---

### 4️⃣ Wiederholungslogik

```python
for attempt in range(...)
```

Die Wiederholungslogik wird **vollständig im Benutzercode** implementiert:

* die API wiederholt die Versuche nicht automatisch
* der Benutzer entscheidet, wie oft es versucht wird
* zwischen den Versuchen wird eine Pause eingehalten

Dies ermöglicht eine Anpassung an sich ändernde Marktbedingungen.

---

### 5️⃣ Abschluss der Schleife

Die Schleife endet:

* bei erfolgreicher Ausführung der Order
* oder nach Erschöpfung aller Versuche

In beiden Fällen kennt der Benutzercode den Ausgang der Operation genau.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_send()`**:

* sendet die Handelsorder
* versucht, sie auf dem Server auszuführen
* gibt das technische Ergebnis zurück
* garantiert keinen Erfolg
* wiederholt keine Versuche

**Benutzercode**:

* bildet die Handelsentscheidung
* legt die Wiederholungsstrategie fest
* analysiert das Ergebnis
* steuert das Risiko wiederholter Übermittlungen

---

## Zusammenfassung

Die Methode `order_send()` ist der letzte Schritt der Handelskette:

> **Berechnung → Validierung → Senden → Ergebnis**

Die korrekte Verwendung setzt immer voraus:

* die Prüfung von `returned_code`
* die Behandlung von Ablehnungen
* die bewusste Steuerung der Wiederholungsversuche

Dieser Ansatz macht Handelssysteme robust und vorhersehbar unter realen Marktbedingungen.
