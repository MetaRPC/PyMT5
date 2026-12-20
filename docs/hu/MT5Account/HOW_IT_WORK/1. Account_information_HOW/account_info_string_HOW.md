## account_info_string — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **szöveges számlatulajdonságot** az alacsony szintű aszinkron `account_info_string()` metódussal.

A metódus olyan értékekhez használatos, amelyek MetaTraderben szövegként jelennek meg: szervernév, számlanév, befizetési pénznem és egyéb szöveges paraméterek.

**Egy** kérést indít, és **egy** sztring értéket (`str`) ad vissza.

---

## Metódus szignatúra

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Fontos:

* A metódus aszinkron, `await`-tel kell hívni
* A `property_id` határozza meg, **melyik szöveges tulajdonságot** kéred
* A `deadline` és `cancellation_event` a végrehajtás idejét szabályozza
* Az eredmény sima Python sztring (`str`)

---

## 🧩 Kódpélda — szerverkapcsolat ellenőrzése

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connected to {server}, expected {expected_server}")
        return False

    print(f"[OK] Confirmed: Connected to {server}")
    return True
```

Ebben a példában az `account_info_string()` a szervernév lekérésére szolgál, majd ellenőrzi, hogy a számla a várt kereskedési környezethez csatlakozik-e.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Szöveges tulajdonság kérése

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Ebben a lépésben a számla egy szöveges tulajdonságát kéred.

* Az `ACCOUNT_SERVER` határozza meg, **melyik értéket** kapod
* a metódus aszinkron módon vár a válaszra
* az eredmény sima Python sztring

Itt **nem** történik:

* szövegtartalom validálása
* kis-/nagybetű normalizálás
* érték értelmezése

A metódus egyszerűen visszaadja a termináltól kapott szöveget.

---

### 2️⃣ A lekért sztring használata

```python
if server.lower() != expected_server.lower():
```

Az érték megérkezése után kezdődik az alkalmazáslogika.

Ebben a példában:

* `server` — a termináltól kapott tényleges szervernév
* `expected_server` — a felhasználó vagy stratégia által várt szervernév

Mindkét értéket kisbetűssé alakítjuk, hogy az összehasonlítás ne legyen case-sensitive.

---

### 3️⃣ Reakció az ellenőrzés eredményére

```python
print(f"[WARNING] Connected to {server}, expected {expected_server}")
return False
```

Ha a szerver nem egyezik:

* figyelmeztetés kerül kiírásra
* a függvény `False`-t ad vissza

Ez szándékos döntés az alkalmazás kódjában. Maga az `account_info_string()`:

* nem tudja, melyik szervert tartod helyesnek
* nem dönt a kapcsolat érvényességéről

---

```python
print(f"[OK] Confirmed: Connected to {server}")
return True
```

Ha a szerver egyezik:

* megerősítés kerül kiírásra
* a függvény `True`-t ad vissza

---

## Összefoglalás

Ebben a példában az `account_info_string()` egyszerű forrása a szöveges számlaparamétereknek.

A metódus egy sztringet ad vissza; az ellenőrzés és az eredményre adott reakció teljes egészében a hívó kód felelőssége.