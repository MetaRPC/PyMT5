## account_info_double — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man **eine bestimmte numerische Kontoeigenschaft** mit der asynchronen Low-Level-Methode `account_info_double()` abruft.

Die Methode ist dafür ausgelegt, **genau einen Kontowert** anzufragen, der als Gleitkommazahl gespeichert ist (z. B. Kontostand, Equity, Margin-Level).

Sie führt **eine Anfrage** aus und gibt **einen Wert vom Typ `float`** zurück.

Die Methode führt keine Aggregation, Validierung oder Handelslogik aus.

Einfach ausgedrückt:

> Die Methode fragt lediglich *„gib mir diese numerische Kontoeigenschaft“*
> und gibt das Ergebnis als gewöhnlichen Python-`float` zurück.

---

## Methodensignatur

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Wichtige Punkte:**

* Die Methode ist **asynchron** und muss mit `await` aufgerufen werden.
* `property_id` gibt an, **welche Kontoeigenschaft** angefragt wird.
* `deadline` und `cancellation_event` steuern die **Ausführungszeit des Aufrufs**.
* Der Rückgabewert ist ein **gewöhnlicher Python-`float`**.

---

## 🧩 Codebeispiel — Margin-Level vor dem Handel prüfen

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin-Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

In diesem Beispiel wird `account_info_double()` als **Baustein** für eine einfache Sicherheitsprüfung vor dem Eröffnen von Trades verwendet.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Methodenaufruf

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Diese Zeile führt **eine Anfrage** für eine einzelne numerische Kontoeigenschaft aus.

* `ACCOUNT_MARGIN_LEVEL` gibt an, **welcher Wert abgerufen werden soll**
* die Methode wartet asynchron auf die Antwort des Terminals
* bei erfolgreicher Ausführung wird ein `float` zurückgegeben

In diesem Stadium:

* wird keine Validierung durchgeführt
* findet keine Interpretation des Werts statt
* wird die Zahl genau so zurückgegeben, wie sie das Terminal geliefert hat

---

### 2️⃣ Arbeiten mit dem Rückgabewert

```python
print(f"Margin-Level: {margin_level:.2f}%")
```

Der Rückgabewert ist eine **gewöhnliche Python-Zahl**.

* keine protobuf-Objekte
* keine verschachtelten Strukturen
* kein zusätzliches Parsen der Daten erforderlich

Der Wert kann sofort in Berechnungen, Logs oder Bedingungen verwendet werden.

---

### 3️⃣ Geschäftslogik anwenden

```python
if margin_level < min_level:
    raise ValueError(...)
```

Nach dem Erhalt des numerischen Werts beginnt die **gewöhnliche Anwendungslogik des Benutzers**.

In diesem Beispiel:

* `margin_level` ist der von `account_info_double()` zurückgegebene Wert
* `min_level` ist ein Schwellenwert, der durch die Strategielogik oder das Risikomanagement definiert wird

Der Code vergleicht einfach zwei Zahlen und trifft eine Entscheidung:

* liegt das Margin-Level unter dem akzeptablen Wert — wird die Ausführung abgebrochen
* ist die Bedingung erfüllt — wird die Funktion erfolgreich abgeschlossen

Es ist wichtig, die Verantwortungsgrenze zu verstehen:

* `account_info_double()` **gibt nur eine Zahl zurück**
* Vergleich, Interpretation und Reaktion auf den Wert **sind nicht Teil der API**

Genau so sollen Low-Level-Methoden verwendet werden — als Datenquelle, auf der Ihre eigene Strategielogik aufbaut.

---

## Was diese Methode tut

* Fragt **eine numerische Kontoeigenschaft** an
* Führt **einen asynchronen Aufruf** aus
* Gibt **einen Wert vom Typ `float`** zurück

Typische Anwendungsfälle:

* Prüfung des Kontostands
* Überwachung der Equity
* Kontrolle von Margin und freier Margin
* Bedingungen des Risikomanagements


---

## Zusammenfassung

* `account_info_double()` ist ein **Low-Level-Getter** für numerische Kontoeigenschaften.
* Er ruft **genau eine Eigenschaft** pro Aufruf ab.
* Die Methode gibt einen **sauberen Python-`float`** zurück, der sofort einsatzbereit ist.
* Die gesamte Entscheidungslogik verbleibt auf der Seite des aufrufenden Codes.
