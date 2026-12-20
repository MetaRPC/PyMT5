## account_info_string — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je een **string-eigenschap van een trading-account** kunt ophalen met de asynchrone low-level methode `account_info_string()`.

De methode wordt gebruikt om waarden op te vragen die in MetaTrader als strings worden weergegeven: servernaam, accountnaam, stortingsvaluta en andere tekstparameters.

De methode voert **één verzoek** uit en geeft **één string-waarde (`str`)** terug.

---

## Methodesignatuur

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* `property_id` geeft aan **welke string-eigenschap** wordt opgevraagd
* `deadline` en `cancellation_event` bepalen de uitvoeringstijd
* Het resultaat wordt teruggegeven als een gewone Python-string (`str`)

---

## 🧩 Codevoorbeeld — De serververbinding verifiëren

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Verbonden met {server}, verwacht {expected_server}")
        return False

    print(f"[OK] Bevestigd: verbonden met {server}")
    return True
```

In dit voorbeeld wordt `account_info_string()` gebruikt om de servernaam op te halen en vervolgens te verifiëren dat het account verbonden is met de verwachte trading-omgeving.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Een string-eigenschap opvragen

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Bij deze stap wordt een enkele string-eigenschap van het account opgevraagd.

* `ACCOUNT_SERVER` geeft aan **welke waarde moet worden opgehaald**
* De methode wacht asynchroon op het antwoord
* Het resultaat is een gewone Python-string

Wat hier NIET gebeurt:

* Geen validatie van de inhoud van de string
* Geen normalisatie van hoofd-/kleine letters
* Geen interpretatie van de waarde

De methode geeft eenvoudigweg de tekstwaarde terug die van de terminal is ontvangen.

---

### 2️⃣ Werken met de opgehaalde string

```python
if server.lower() != expected_server.lower():
```

Nadat de waarde is ontvangen, begint de applicatielogica van de gebruiker.

In dit voorbeeld:

* `server` — de werkelijke servernaam die van de terminal is ontvangen
* `expected_server` — de servernaam die de gebruiker of strategie verwacht

Beide waarden worden naar kleine letters omgezet, zodat de vergelijking niet hoofdlettergevoelig is.

---

### 3️⃣ Reageren op het verificatieresultaat

```python
print(f"[WARNING] Verbonden met {server}, verwacht {expected_server}")
return False
```

Als de server niet overeenkomt:

* Wordt er een waarschuwing afgedrukt
* Geeft de functie `False` terug

Dit is een bewuste beslissing in de applicatiecode. De methode `account_info_string()` zelf:

* Weet niet welke server als correct wordt beschouwd
* Neemt geen beslissingen over de geldigheid van de verbinding

---

```python
print(f"[OK] Bevestigd: verbonden met {server}")
return True
```

Als de server wel overeenkomt:

* Wordt er een bevestiging afgedrukt
* Geeft de functie `True` terug

---

## Samenvatting

In dit voorbeeld wordt `account_info_string()` gebruikt als eenvoudige bron van string-accountparameters.

De methode geeft één string-waarde terug, terwijl alle verificatielogica en de reactie op het resultaat volledig binnen de aanroepende code liggen.
