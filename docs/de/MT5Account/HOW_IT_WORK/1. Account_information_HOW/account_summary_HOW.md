## account_summary — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man eine **Zusammenfassung eines Handelskontos** mit der asynchronen Low-Level-Methode `account_summary()` abruft.

Im Gegensatz zu den `account_info_*`-Methoden, die einen bestimmten Wert zurückgeben, wird `account_summary()` verwendet, wenn man **mehrere zusammenhängende Kontoparameter auf einmal** benötigt.

Die Methode führt **eine Anfrage** aus und gibt ein Objekt mit vorab gesammelten Daten zum Kontozustand zurück.

---

## Methodensignatur

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* Die Parameter `deadline` und `cancellation_event` steuern die Ausführungszeit
* Die Methode akzeptiert kein `property_id`, da sie **eine Menge von Werten** zurückgibt und nicht ein einzelnes Feld

---

## 🧩 Codebeispiel — Handelsrisiko bewerten

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Risikofaktoren berechnen
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risikobewertung
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Aktuelle Verluste prüfen
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risikobewertung: {risk}")
    print(f"  Hebel: 1:{leverage}")
    print(f"  Kontostand: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

In diesem Beispiel wird `account_summary()` verwendet, um den aktuellen Kontozustand abzurufen und anschließend das Niveau des Handelsrisikos zu bewerten.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Die Daten der Kontozusammenfassung abrufen

```python
summary = await account.account_summary()
```

In diesem Schritt wird ein asynchroner Aufruf ausgeführt.

* Die Methode fragt den gesamten Kontozustand an
* Das Ergebnis ist ein `summary`-Objekt
* Es sind keine wiederholten API-Aufrufe erforderlich, um einzelne Felder zu lesen

Nach dieser Zeile sind bereits alle benötigten Daten lokal verfügbar.

---

### 2️⃣ Werte aus der Zusammenfassung extrahieren

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Hier findet kein Austausch mit dem Server statt.

* `summary` ist ein gewöhnliches Python-Objekt
* Die Werte sind als Attribute zugänglich
* Das Lesen der Felder ist eine lokale Operation

Jede Zeile extrahiert einfach den benötigten Parameter aus der bereits abgerufenen Momentaufnahme des Kontozustands.

---

### 3️⃣ Erste Risikobewertung anhand des Hebels

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Die Anwendungslogik zur Risikobewertung beginnt.

* Es wird nur der Hebelwert verwendet
* Es werden Schwellenwerte definiert
* Es wird ein Basis-Risikoniveau ausgewählt

Diese Schwellenwerte sind Teil der Benutzerlogik und stehen nicht im Zusammenhang mit der Funktionsweise der API.

---

### 4️⃣ Zusätzliche Prüfung der aktuellen Verluste

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Eine zweite Prüfung ergänzt die anfängliche Bewertung.

* Die aktuelle Equity wird mit dem Kontostand verglichen
* Wenn die Verluste den festgelegten Schwellenwert übersteigen, wird das Risiko erhöht

Hier wird ein gewöhnlicher arithmetischer Vergleich ohne besondere Regeln verwendet.

---

### 5️⃣ Ausgabe und Rückgabe des Ergebnisses

```python
print(f"Risikobewertung: {risk}")
...
return risk
```

Am Ende der Funktion:

* Wird die finale Risikobewertung ausgegeben
* Wird ein String-Wert des Risikoniveaus zurückgegeben

Was mit diesem Ergebnis als Nächstes geschieht, entscheidet der aufrufende Code.

---

## Zusammenfassung

In diesem Beispiel wird `account_summary()` als Quelle einer **Momentaufnahme des Kontozustands** verwendet.

Ein API-Aufruf gibt eine Menge zusammenhängender Parameter zurück, woraufhin die gesamte Analyse- und Entscheidungslogik lokal ausgeführt wird, ohne zusätzliche Anfragen an den Server.
