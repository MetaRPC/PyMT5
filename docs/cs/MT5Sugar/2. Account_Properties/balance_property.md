# Vlastnost Balance (`balance`)

> **Asynchronní vlastnost:** Alternativní syntaxe k `get_balance()`.

**Informace o API:**

* **Vlastnost:** `await sugar.balance`
* **Vrací:** Aktuální zůstatek jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura vlastnosti

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `balance` | `float` | Aktuální zůstatek účtu |

---

## 🏛️ Základy

* **Co to je:** Syntaxe vlastnosti v Pythonu pro získání zůstatku.
* **Proč ji použít:** Čistší, více pythonovská syntaxe než `get_balance()`.
* **Rozdíl:** `await sugar.balance` vs `await sugar.get_balance()` – obě jsou identické.

---

## ⚡ Pod kapotou

```
await sugar.balance
    ↓ interně volá
sugar.get_balance()
    ↓ volá
MT5Service.get_account_summary()
    ↓ volá
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Co se děje:**

1. **Vlastnost:** Přesměruje na metodu `get_balance()`
2. **Stejný řetězec:** Identické s přímým voláním `get_balance()`

**Související soubory:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Kdy použít

**Čistší syntaxe** – Když dáváte přednost stylu vlastnosti

**Rychlý přístup** – Kratší kód pro kontrolu zůstatku

**Pythonovský kód** – Přirozenější syntaxe Pythonu

---

## 🔗 Příklady použití

### 1) Syntaxe vlastnosti vs metody

```python
# Použití vlastnosti (čistší)
balance = await sugar.balance
print(f"Zůstatek: ${balance:.2f}")

# Použití metody (tradiční)
balance = await sugar.get_balance()
print(f"Zůstatek: ${balance:.2f}")

# Obě jsou IDENTICKÉ
```

---

### 2) Použití ve výrazech

```python
# Syntaxe vlastnosti vypadá čistěji
if await sugar.balance < 1000:
    print("Nízký zůstatek")

# vs syntaxe metody
if await sugar.get_balance() < 1000:
    print("Nízký zůstatek")
```

---

### 3) Více vlastností dohromady

```python
# Velmi čisté s vlastnostmi
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Zůstatek: ${balance:.2f}")
print(f"Vlastní kapitál:  ${equity:.2f}")
print(f"Zisk:  ${profit:+.2f}")
```

---

## Související vlastnosti

**Další asynchronní vlastnosti:**

* `equity` – Aktuální vlastní kapitál
* `margin` – Použitá marže
* `free_margin` – Volná marže
* `margin_level` – Úroveň marže %
* `profit` – Plovoucí zisk/ztráta

**Ekvivalentní metody:**

* `get_balance()` – Stejný výsledek, jiná syntaxe
* `get_account_info()` – Získá všechna data účtu najednou

---

## Časté chyby

### 1) Opomenutí await

```python
# ŠPATNĚ – chybí await
balance = sugar.balance  # Vrací coroutine!

# SPRÁVNĚ – vlastnosti vždy awaitujte
balance = await sugar.balance
```

### 2) Pokus o nastavení vlastnosti

```python
# ŠPATNĚ – vlastnosti jsou jen pro čtení
sugar.balance = 10000  # Není povoleno!

# Vlastnosti slouží POUZE ke ČTENÍ
balance = await sugar.balance  # Správně
```

---

## Tipy od profíků

1. **Zvolte si svůj styl** – Vlastnosti vs metody – obě fungují identicky

2. **Stále asynchronní** – Vlastnosti musíte awaitovat stejně jako metody

3. **Jen pro čtení** – Hodnoty nelze přes vlastnosti nastavovat

4. **Podpora IDE** – Vlastnosti se zobrazují v automatickém dokončování

5. **Použijte get_account_info()** – Efektivnější pro více hodnot

---

## 📚 Viz také

- [get_balance](get_balance.md) – Přístup k zůstatku ve stylu metody
- [get_equity](get_equity.md) – Získání vlastního kapitálu (zůstatek + plovoucí P/L)
