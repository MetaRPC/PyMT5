## account_info_string — Wie es funktioniert

---

## 📌 Übersicht

Dieses Beispiel demonstriert, wie man eine **String-Eigenschaft eines Handelskontos** mit der asynchronen Low-Level-Methode `account_info_string()` abruft.

Die Methode wird verwendet, um Werte anzufragen, die in MetaTrader als Zeichenketten dargestellt werden: Servername, Kontoname, Einzahlungswährung und andere Textparameter.

Die Methode führt **eine Anfrage** aus und gibt **einen String-Wert (`str`)** zurück.

---

## Methodensignatur

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Wichtige Punkte:

* Die Methode ist asynchron und muss mit `await` aufgerufen werden
* `property_id` gibt an, **welche String-Eigenschaft** angefragt wird
* `deadline` und `cancellation_event` steuern die Ausführungszeit
* Das Ergebnis wird als gewöhnlicher Python-String (`str`) zurückgegeben

---

## 🧩 Codebeispiel — Serververbindung verifizieren

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Verbunden mit {server}, erwartet {expected_server}")
        return False

    print(f"[OK] Bestätigt: Verbunden mit {server}")
    return True
```

In diesem Beispiel wird `account_info_string()` verwendet, um den Servernamen abzurufen und anschließend zu verifizieren, dass das Konto mit der erwarteten Handelsumgebung verbunden ist.

---

## 🟢 Ausführliche Erklärung

---

### 1️⃣ Eine String-Eigenschaft anfragen

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

In diesem Schritt wird eine einzelne String-Eigenschaft des Kontos angefragt.

* `ACCOUNT_SERVER` gibt an, **welcher Wert abgerufen werden soll**
* Die Methode wartet asynchron auf die Antwort
* Das Ergebnis ist ein gewöhnlicher Python-String

Was hier NICHT geschieht:

* Keine Validierung des String-Inhalts
* Keine Normalisierung der Groß-/Kleinschreibung
* Keine Interpretation des Werts

Die Methode gibt einfach den Textwert zurück, den sie vom Terminal erhalten hat.

---

### 2️⃣ Arbeiten mit dem abgerufenen String

```python
if server.lower() != expected_server.lower():
```

Nach dem Erhalt des Werts beginnt die Anwendungslogik des Benutzers.

In diesem Beispiel:

* `server` — der tatsächliche Servername, der vom Terminal erhalten wurde
* `expected_server` — der vom Benutzer oder von der Strategie erwartete Servername

Beide Werte werden in Kleinbuchstaben umgewandelt, damit der Vergleich unabhängig von der Groß-/Kleinschreibung ist.

---

### 3️⃣ Auf das Ergebnis der Prüfung reagieren

```python
print(f"[WARNING] Verbunden mit {server}, erwartet {expected_server}")
return False
```

Wenn der Server nicht übereinstimmt:

* Wird eine Warnung ausgegeben
* Gibt die Funktion `False` zurück

Dies ist eine bewusste Entscheidung im Anwendungscode. Die Methode `account_info_string()` selbst:

* Weiß nicht, welcher Server als korrekt gilt
* Trifft keine Entscheidungen über die Gültigkeit der Verbindung

---

```python
print(f"[OK] Bestätigt: Verbunden mit {server}")
return True
```

Wenn der Server übereinstimmt:

* Wird eine Bestätigung ausgegeben
* Gibt die Funktion `True` zurück

---

## Zusammenfassung

In diesem Beispiel wird `account_info_string()` als einfache Quelle von String-Kontoparametern verwendet.

Die Methode gibt einen String-Wert zurück, während die gesamte Prüflogik und die Reaktion auf das Ergebnis vollständig im aufrufenden Code liegen.
