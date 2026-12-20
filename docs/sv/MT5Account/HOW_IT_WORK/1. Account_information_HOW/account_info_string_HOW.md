## account_info_string — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar en **strängegenskap för ett trading-konto** med den asynkrona lågnivåmetoden `account_info_string()`.

Metoden används för att begära värden som i MetaTrader representeras som strängar: servernamn, kontonamn, insättningsvaluta och andra textparametrar.

Metoden utför **en begäran** och returnerar **ett strängvärde (`str`)**.

---

## Metodsignatur

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* `property_id` anger **vilken strängegenskap** som ska begäras
* `deadline` och `cancellation_event` styr exekveringstiden
* Resultatet returneras som en vanlig Python-sträng (`str`)

---

## 🧩 Kodexempel — Verifiera serveranslutningen

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Ansluten till {server}, förväntade {expected_server}")
        return False

    print(f"[OK] Bekräftat: Ansluten till {server}")
    return True
```

I detta exempel används `account_info_string()` för att hämta servernamnet och därefter verifiera att kontot är anslutet till den förväntade trading-miljön.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Begära en strängegenskap

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

I detta steg begärs en enda strängegenskap för kontot.

* `ACCOUNT_SERVER` anger **vilket värde som ska hämtas**
* Metoden inväntar asynkront svaret
* Resultatet är en vanlig Python-sträng

Vad som INTE händer här:

* Ingen validering av strängens innehåll
* Ingen normalisering av versaler/gemener
* Ingen tolkning av värdet

Metoden returnerar helt enkelt textvärdet som tas emot från terminalen.

---

### 2️⃣ Att arbeta med den hämtade strängen

```python
if server.lower() != expected_server.lower():
```

Efter att värdet tagits emot börjar applikationens egen logik.

I detta exempel:

* `server` — det faktiska servernamnet som tas emot från terminalen
* `expected_server` — servernamnet som förväntas av användaren eller strategin

Båda värdena konverteras till gemener så att jämförelsen blir skiftlägesokänslig.

---

### 3️⃣ Reagera på verifieringsresultatet

```python
print(f"[WARNING] Ansluten till {server}, förväntade {expected_server}")
return False
```

Om servern inte matchar:

* En varning skrivs ut
* Funktionen returnerar `False`

Detta är ett medvetet beslut i applikationskoden. Själva metoden `account_info_string()`:

* Vet inte vilken server som anses korrekt
* Fattar inga beslut om anslutningens giltighet

---

```python
print(f"[OK] Bekräftat: Ansluten till {server}")
return True
```

Om servern matchar:

* En bekräftelse skrivs ut
* Funktionen returnerar `True`

---

## Sammanfattning

I detta exempel används `account_info_string()` som en enkel källa för strängparametrar för kontot.

Metoden returnerar ett strängvärde, medan all verifieringslogik och reaktion på resultatet helt ligger inom den anropande koden.
