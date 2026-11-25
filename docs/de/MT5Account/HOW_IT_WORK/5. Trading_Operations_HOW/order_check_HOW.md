## order_check — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie die Low-Level-Methode `order_check()` verwendet wird, um **die Ausführbarkeit einer Handelsanfrage zu prüfen**, bevor sie tatsächlich an den Server gesendet wird.

Die Methode wird in der Phase der *Vor-Handels-Validierung* verwendet und beantwortet eine zentrale Frage:

> „Wird der Server einen solchen Trade jetzt unter den aktuellen Bedingungen akzeptieren?"

Wichtig: `order_check()` **eröffnet keinen Trade** und **verändert den Kontozustand nicht**. Sie wird ausschließlich zur Prüfung verwendet.

---

## Methodensignatur

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Wichtige Punkte:

* die Methode ist asynchron
* nimmt eine nahezu vollständige Handelsanfrage entgegen
* führt eine serverseitige Validierung durch
* erstellt keine Order und reserviert keine Mittel

---

## 🧩 Codebeispiel — Prüfung mehrerer Volumina

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Prüfe Volumina für EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Frei: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Detaillierte Erklärung

---

### 1️⃣ Durchlaufen möglicher Volumina

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Hier macht der Benutzercode Folgendes:

* legt mögliche Positionsgrößen fest
* weiß im Voraus nicht, welche davon akzeptabel sind
* verwendet `order_check()` als Prüfwerkzeug

---

### 2️⃣ Bildung der Handelsanfrage

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Wichtig:

* die Struktur der Anfrage entspricht einer echten Order
* alle kritisch wichtigen Parameter sind gesetzt
* dies ist ein *geplanter*, kein tatsächlicher Trade

---

### 3️⃣ Serverseitige Validierung der Order

```python
result = await account.order_check(request)
```

In dieser Phase prüft der Server:

* die Korrektheit der Parameter
* die Ausreichendheit der Mittel
* die Handelsbeschränkungen des Brokers
* die aktuellen Marktbedingungen
* die Ausführungsmöglichkeit (filling, deviation)

Es finden keine Änderungen des Kontozustands statt.

---

### 4️⃣ Analyse des Validierungsergebnisses

```python
result.mql_trade_check_result.returned_code
```

Interpretation:

* `0` — die Order kann ausgeführt werden
* ein Wert ungleich null — die Order wird abgelehnt

Zusätzlich wird zurückgegeben:

* die berechnete Margin
* die freie Margin nach dem Trade
* ein Textkommentar mit der Erklärung des Ablehnungsgrundes

---

### 5️⃣ Bestimmung des Bereichs zulässiger Volumina

Durch das Durchlaufen der Volumina macht der Benutzercode Folgendes:

* findet das maximal zulässige Volumen
* sieht, wo die Ablehnung beginnt
* erhält den genauen Grund für die Beschränkung

Dies ist die letzte Phase vor dem tatsächlichen Handel.

---

## Die Rolle der Low-Level-Methode

Klare Verantwortungsgrenze:

**`order_check()`**:

* validiert die Handelsanfrage auf dem Server
* gibt das technische Prüfergebnis zurück
* trifft keine Handelsentscheidungen

**Benutzercode**:

* bildet die Trade-Parameter
* durchläuft die Volumina
* interpretiert das Ergebnis
* entscheidet, ob die Order gesendet wird

---

## Zusammenfassung

Dieses Beispiel veranschaulicht den letzten sicheren Schritt vor dem Handel:

> **Ausführbarkeit prüfen → Ergebnis analysieren → Entscheidung treffen**

Die Methode `order_check()` ist für eine strenge Vor-Handels-Validierung gedacht und sollte **vor `order_send()`** verwendet werden, insbesondere bei der dynamischen Auswahl des Volumens und im automatisierten Handel.
