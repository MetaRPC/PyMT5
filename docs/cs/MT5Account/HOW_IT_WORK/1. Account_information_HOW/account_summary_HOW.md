## account_summary — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **souhrn obchodního účtu** pomocí nízkoúrovňové asynchronní metody `account_summary()`.

Na rozdíl od metod `account_info_*`, které vracejí jednu konkrétní hodnotu, se `account_summary()` používá, když potřebujete **více souvisejících parametrů účtu najednou**.

Metoda provede **jeden požadavek** a vrátí objekt s předem shromážděnými daty o stavu účtu.

---

## Signatura metody

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* Parametry `deadline` a `cancellation_event` řídí dobu provádění
* Metoda nepřijímá `property_id`, protože vrací **sadu hodnot**, nikoli jedno pole

---

## 🧩 Příklad kódu — Posouzení obchodního rizika

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Výpočet rizikových faktorů
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Rizikové skóre
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Kontrola aktuálních ztrát
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Hodnocení rizika: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Zůstatek: ${balance:.2f}")
    print(f"  Vlastní kapitál: ${equity:.2f}")

    return risk
```

V tomto příkladu se `account_summary()` používá k získání aktuálního stavu účtu a následnému posouzení úrovně obchodního rizika.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání souhrnných dat účtu

```python
summary = await account.account_summary()
```

V tomto kroku se provádí jedno asynchronní volání.

* Metoda si vyžádá celý stav účtu
* Výsledkem je objekt `summary`
* Pro čtení jednotlivých polí nejsou potřeba žádná opakovaná volání API

Po tomto řádku jsou již všechna potřebná data dostupná lokálně.

---

### 2️⃣ Extrakce hodnot ze souhrnu

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Zde nedochází k žádné komunikaci se serverem.

* `summary` je běžný objekt Pythonu
* Hodnoty jsou přístupné jako atributy
* Čtení polí je lokální operace

Každý řádek jednoduše extrahuje potřebný parametr z již získaného snímku stavu účtu.

---

### 3️⃣ Prvotní posouzení rizika podle leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Začíná aplikační logika pro posouzení rizika.

* Používá se pouze hodnota leverage
* Jsou definovány prahové hodnoty
* Je zvolena základní úroveň rizika

Tyto prahy jsou součástí uživatelské logiky a nesouvisejí s fungováním API.

---

### 4️⃣ Dodatečná kontrola aktuálních ztrát

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Druhá kontrola doplňuje prvotní posouzení.

* Aktuální vlastní kapitál se porovnává se zůstatkem
* Pokud ztráty překročí zadaný práh, riziko se zvýší

Používá se zde běžné aritmetické porovnání bez jakýchkoli zvláštních pravidel.

---

### 5️⃣ Výstup a návrat výsledku

```python
print(f"Hodnocení rizika: {risk}")
...
return risk
```

Na konci funkce:

* Je vytištěno finální posouzení rizika
* Je vrácena řetězcová hodnota úrovně rizika

Co s tímto výsledkem dál, je na volajícím kódu.

---

## Shrnutí

V tomto příkladu se `account_summary()` používá jako zdroj **snímku stavu účtu**.

Jedno volání API vrátí sadu souvisejících parametrů, načež se veškerá analytika a rozhodovací logika provádí lokálně, bez dalších požadavků na server.
