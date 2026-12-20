## account_info_string — Sådan virker det

---

## 📌 Overblik

Dette eksempel demonstrerer, hvordan man henter en **streng-egenskab for en handelskonto** ved hjælp af den lav-niveau asynkrone metode `account_info_string()`.

Metoden bruges til at anmode om værdier, der i MetaTrader er repræsenteret som strenge: servernavn, kontonavn, indskudsvaluta og andre tekstparametre.

Metoden udfører **én anmodning** og returnerer **én strengværdi (`str`)**.

---

## Metodesignatur

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Vigtige punkter:

* Metoden er asynkron og skal kaldes med `await`
* `property_id` angiver, **hvilken streng-egenskab** der skal anmodes om
* `deadline` og `cancellation_event` styrer udførelsestiden
* Resultatet returneres som en almindelig Python-streng (`str`)

---

## 🧩 Kodeeksempel — Verificering af serverforbindelse

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Forbundet til {server}, forventede {expected_server}")
        return False

    print(f"[OK] Bekræftet: Forbundet til {server}")
    return True
```

I dette eksempel bruges `account_info_string()` til at hente servernavnet og efterfølgende verificere, at kontoen er forbundet til det forventede handelsmiljø.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Anmodning om en streng-egenskab

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

I dette trin anmodes om en enkelt streng-egenskab for kontoen.

* `ACCOUNT_SERVER` angiver, **hvilken værdi der skal hentes**
* Metoden afventer asynkront svaret
* Resultatet er en almindelig Python-streng

Hvad der IKKE sker her:

* Ingen validering af strengens indhold
* Ingen normalisering af store/små bogstaver
* Ingen fortolkning af værdien

Metoden returnerer blot den tekstværdi, der er modtaget fra terminalen.

---

### 2️⃣ Arbejde med den hentede streng

```python
if server.lower() != expected_server.lower():
```

Efter modtagelsen af værdien begynder brugerapplikationslogikken.

I dette eksempel:

* `server` — det faktiske servernavn modtaget fra terminalen
* `expected_server` — det servernavn, som brugeren eller strategien forventer

Begge værdier konverteres til små bogstaver, så sammenligningen er ufølsom over for store/små bogstaver.

---

### 3️⃣ Reaktion på verificeringsresultatet

```python
print(f"[WARNING] Forbundet til {server}, forventede {expected_server}")
return False
```

Hvis serveren ikke matcher:

* En advarsel udskrives
* Funktionen returnerer `False`

Dette er en bevidst beslutning i applikationskoden. Metoden `account_info_string()` selv:

* Ved ikke, hvilken server der anses for korrekt
* Træffer ingen beslutninger om forbindelsens gyldighed

---

```python
print(f"[OK] Bekræftet: Forbundet til {server}")
return True
```

Hvis serveren matcher:

* En bekræftelse udskrives
* Funktionen returnerer `True`

---

## Opsummering

I dette eksempel bruges `account_info_string()` som en simpel kilde til streng-konto-parametre.

Metoden returnerer én strengværdi, mens al verificeringslogik og reaktion på resultatet fuldstændig ligger i den kaldende kode.
