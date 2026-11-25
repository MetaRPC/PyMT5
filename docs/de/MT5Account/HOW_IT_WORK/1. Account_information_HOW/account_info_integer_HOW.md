## account_info_integer — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel zeigt, wie man **ganzzahlige Kontoeigenschaften** mit der asynchronen Low-Level-Methode `account_info_integer()` abruft.

Die Methode wird verwendet, um Werte anzufragen, die in MetaTrader als Ganzzahlen dargestellt werden: ob Handel erlaubt ist, die Höhe des Hebels, das Konto-Login, der Handelsmodus und andere Flags oder Parameter.

Im Gegensatz zu `account_info_double()` gibt diese Methode immer eine **Ganzzahl (`int`)** zurück.

---

## Methodensignatur

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Wichtige Punkte:**

* Die Methode ist asynchron und wird mit `await` aufgerufen.
* `property_id` gibt an, **welche ganzzahlige Eigenschaft** des Kontos angefragt wird.
* `deadline` und `cancellation_event` steuern die Ausführungszeit des Aufrufs.
* Das Ergebnis wird als gewöhnlicher Python-`int` zurückgegeben.

---

## 🧩 Codebeispiel — Vorabprüfung des Kontos vor dem Handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Prüfung: ist Handel auf dem Konto erlaubt
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Der Handel ist auf diesem Konto deaktiviert")
        return False

    # Prüfung: ist der Hebel korrekt konfiguriert
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ungültige Hebeleinstellung")
        return False

    print(f"[OK] Konto bereit zum Handeln (Hebel: 1:{leverage})")
    return True
```

In diesem Beispiel wird `account_info_integer()` als Quelle von **Flags und Parametern** verwendet, die für eine grundlegende Prüfung der Handelsbereitschaft des Kontos benötigt werden.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Handelserlaubnis prüfen

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Hier wird eine Anfrage für eine einzelne ganzzahlige Kontoeigenschaft ausgeführt — ein Flag, das angibt, ob Handel erlaubt ist.

* die Methode führt einen asynchronen Aufruf aus
* der Rückgabewert ist eine Ganzzahl (`int`)

In der Praxis wird dieser Wert als boolesches Flag verwendet:

* `0` — Handel ist deaktiviert
* Wert ungleich null — Handel ist erlaubt

Die Methode selbst **interpretiert** diesen Wert **nicht** — sie gibt nur eine Zahl zurück.

---

### 2️⃣ Den Wert in der Anwendungslogik verwenden

```python
if not trade_allowed:
    print("[ERROR] Der Handel ist auf diesem Konto deaktiviert")
    return False
```

In diesem Stadium beginnt die gewöhnliche Benutzerlogik:

* der von `account_info_integer()` erhaltene Wert wird in einer Bedingung verwendet
* wenn Handel deaktiviert ist, wird die Ausführung der Funktion beendet

Diese Entscheidung liegt vollständig **außerhalb der Verantwortung der Low-Level-API**.

---

### 3️⃣ Hebel prüfen

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Hier wird ein zweiter Aufruf derselben Methode ausgeführt, jedoch mit einem anderen `property_id`.

Wichtig:

* jeder Aufruf fragt **genau eine Eigenschaft** an
* die Methode zwischenspeichert keine Werte
* jeder Wert wird unabhängig abgerufen

---

### 4️⃣ Die Prüfung anwenden

```python
if leverage < 1:
    print("[ERROR] Ungültige Hebeleinstellung")
    return False
```

Der erhaltene Wert wird direkt verwendet:

* er wird mit einem erwarteten Schwellenwert verglichen
* wenn der Wert ungültig ist, wird die Ausführung abgebrochen

Wie im vorherigen Fall:

* die Methode weiß nicht, welcher Hebel als akzeptabel gilt
* die Interpretation des Werts ist Aufgabe des aufrufenden Codes

---

## Zusammenfassung

In diesem Beispiel wird `account_info_integer()` als einfache Quelle ganzzahliger Kontoparameter verwendet.

Die Methode wird mehrfach mit verschiedenen `property_id` aufgerufen, und die gesamte Entscheidungslogik baut auf den zurückgegebenen Werten auf.

Dieser Ansatz ermöglicht:

* das Abrufen der Daten von ihrer Interpretation zu trennen
* die Low-Level-API in verschiedenen Strategien wiederzuverwenden
* das Verhalten der Handelslogik explizit zu steuern
