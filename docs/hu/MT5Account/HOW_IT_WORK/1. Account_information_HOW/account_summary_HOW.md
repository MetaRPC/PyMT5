## account_summary — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **kereskedési számla összefoglalót** az alacsony szintű aszinkron `account_summary()` metódussal.

Az `account_info_*` metódusokkal ellentétben, amelyek egy konkrét értéket adnak vissza, az `account_summary()` akkor hasznos, ha **több kapcsolódó számlaparamétert egyszerre** szeretnél.

**Egy** kérést indít, és egy objektumot ad vissza előre összegyűjtött számlaállapot-adatokkal.

---

## Metódus szignatúra

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel kell hívni
* A `deadline` és `cancellation_event` paraméterek a végrehajtás idejét szabályozzák
* A metódus nem fogad `property_id`-t, mert **értékkészletet** ad vissza, nem egy mezőt

---

## 🧩 Kódpélda — kereskedési kockázat felmérése

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Kockázati tényezők számítása
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Kockázati pontszám
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Aktuális veszteségek ellenőrzése
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk Assessment: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

Ebben a példában az `account_summary()` az aktuális számlaállapot lekérésére szolgál, majd a kereskedési kockázati szint felmérésére.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Számla összefoglaló adatok lekérése

```python
summary = await account.account_summary()
```

Ebben a lépésben egy aszinkron hívás fut le.

* A metódus a teljes számlaállapotot kéri
* Az eredmény egy `summary` objektum
* Az egyes mezők olvasásához nem kell ismételt API hívás

Ezután minden szükséges adat helyben elérhető.

---

### 2️⃣ Értékek kinyerése az összefoglalóból

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Itt nincs szerverkommunikáció.

* A `summary` sima Python objektum
* Az értékek attribútumként érhetők el
* A mezők olvasása helyi művelet

Minden sor csak a szükséges paramétert veszi ki a már lekért pillanatképből.

---

### 3️⃣ Kezdeti kockázatfelmérés tőkeáttétel alapján

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Kezdődik a kockázatfelmérés alkalmazáslogikája.

* Csak a tőkeáttétel értékét használja
* Küszöbértékek vannak meghatározva
* Alap kockázati szint kerül kiválasztásra

Ezek a küszöbök a felhasználói logika részei, nem az API működéséhez tartoznak.

---

### 4️⃣ További ellenőrzés az aktuális veszteségekre

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Egy második ellenőrzés kiegészíti a kezdeti felmérést.

* Az aktuális equity összevetése az egyenleggel
* Ha a veszteség meghaladja a küszöböt, a kockázat emelkedik

Itt sima aritmetikai összehasonlítás történik, különleges szabályok nélkül.

---

### 5️⃣ Kiírás és eredmény visszaadása

```python
print(f"Risk Assessment: {risk}")
...
return risk
```

A függvény végén:

* Kiírásra kerül a végső kockázatfelmérés
* A kockázati szint szöveges értéke visszaadásra kerül

A további lépéseket a hívó kód dönti el.

---

## Összefoglalás

Ebben a példában az `account_summary()` **számlaállapot-pillanatkép** forrása.

Egy API hívás kapcsolódó paraméterek halmazát adja vissza; utána minden elemzés és döntés helyben fut, további szerverkérések nélkül.