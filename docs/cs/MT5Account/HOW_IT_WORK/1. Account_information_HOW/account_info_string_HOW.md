## account_info_string — Jak to funguje

---

## 📌 Přehled

Tento příklad demonstruje, jak získat **řetězcovou vlastnost obchodního účtu** pomocí nízkoúrovňové asynchronní metody `account_info_string()`.

Metoda se používá k vyžádání hodnot, které jsou v MetaTraderu reprezentovány jako řetězce: název serveru, jméno účtu, měna vkladu a další textové parametry.

Metoda provede **jeden požadavek** a vrátí **jednu řetězcovou hodnotu (`str`)**.

---

## Signatura metody

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* `property_id` určuje, **kterou řetězcovou vlastnost** si vyžádat
* `deadline` a `cancellation_event` řídí dobu provádění
* Výsledek je vrácen jako běžný řetězec Pythonu (`str`)

---

## 🧩 Příklad kódu — Ověření připojení k serveru

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Připojeno k {server}, očekáváno {expected_server}")
        return False

    print(f"[OK] Potvrzeno: Připojeno k {server}")
    return True
```

V tomto příkladu se `account_info_string()` používá k získání názvu serveru a následnému ověření, že je účet připojen k očekávanému obchodnímu prostředí.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Vyžádání řetězcové vlastnosti

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

V tomto kroku se vyžádá jedna řetězcová vlastnost účtu.

* `ACCOUNT_SERVER` určuje, **kterou hodnotu získat**
* Metoda asynchronně čeká na odpověď
* Výsledkem je běžný řetězec Pythonu

Co se zde NEděje:

* Žádná validace obsahu řetězce
* Žádná normalizace velikosti písmen
* Žádná interpretace hodnoty

Metoda jednoduše vrátí textovou hodnotu obdrženou z terminálu.

---

### 2️⃣ Práce se získaným řetězcem

```python
if server.lower() != expected_server.lower():
```

Po obdržení hodnoty začíná uživatelská aplikační logika.

V tomto příkladu:

* `server` — skutečný název serveru obdržený z terminálu
* `expected_server` — název serveru očekávaný uživatelem nebo strategií

Obě hodnoty jsou převedeny na malá písmena, takže porovnání nerozlišuje velikost písmen.

---

### 3️⃣ Reakce na výsledek ověření

```python
print(f"[WARNING] Připojeno k {server}, očekáváno {expected_server}")
return False
```

Pokud se server neshoduje:

* Je vytištěno varování
* Funkce vrátí `False`

Jde o záměrné rozhodnutí v aplikačním kódu. Samotná metoda `account_info_string()`:

* Neví, který server je považován za správný
* Nerozhoduje o platnosti připojení

---

```python
print(f"[OK] Potvrzeno: Připojeno k {server}")
return True
```

Pokud se server shoduje:

* Je vytištěno potvrzení
* Funkce vrátí `True`

---

## Shrnutí

V tomto příkladu se `account_info_string()` používá jako jednoduchý zdroj řetězcových parametrů účtu.

Metoda vrací jednu řetězcovou hodnotu, zatímco veškerá ověřovací logika a reakce na výsledek je zcela v rámci volajícího kódu.
