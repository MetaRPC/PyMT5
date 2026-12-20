## order_calc_margin — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové metody `order_calc_margin()` **odhadnout přijatelnou velikost pozice na základě zadaného rizika**.

Důležité: v tomto příkladu se **neprovádí žádná obchodní operace**. Metoda slouží výhradně k výpočtu — jako kalkulačka, nikoli jako akce.

Hlavní úkol příkladu:

> pochopit, jaký objem pozice lze otevřít, aniž by došlo k překročení zadaného rizika účtu.

---

## Signatura metody

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Klíčové body:

* metoda je asynchronní
* neotevírá obchody
* nerezervuje prostředky
* nemění stav účtu
* vrací pouze vypočtenou hodnotu marže

---

## 🧩 Příklad kódu — Dimenzování pozice podle rizika

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Výpočet velikosti pozice na základě procenta rizika"""

    # Získání souhrnných informací o účtu
    summary = await account.account_summary()

    # Maximální přijatelné riziko v penězích
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Dimenzování pozice podle rizika pro {symbol}:")
    print(f"  Zůstatek účtu: ${summary.account_balance:,.2f}")
    print(f"  Riziko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Kontrola několika možných objemů
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Objem':<10} {'Marže':<15} {'% ze zůstatku':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # vypočtená cena
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání zůstatku účtu

```python
summary = await account.account_summary()
```

V tomto kroku:

* se získá aktuální zůstatek účtu
* použije se jako základ pro výpočet rizika

Jde o zdrojová data, která se netýkají obchodování.

---

### 2️⃣ Převod rizika z procent na peníze

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Příklad:

* zůstatek = $10 000
* riziko = 2 %
* přijatelné riziko = $200

Jde o **čistou uživatelskou business logiku**, nikoli o součást API.

---

### 3️⃣ Sestavení hypotetického obchodu

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Důležité pochopit:

* obchod se **neotevírá**
* parametry se používají pouze pro výpočet
* `open_price` může být podmíněná hodnota

Požadavek popisuje *plánovanou*, nikoli reálnou operaci.

---

### 4️⃣ Výpočet potřebné marže

```python
result = await account.order_calc_margin(request)
```

V tomto kroku:

* server vypočítá marži
* zohlední se nastavení účtu, symbol a typ pokynu
* vrátí se jediné číslo — `result.margin`

Během procesu se nemění žádný stav účtu.

---

### 5️⃣ Porovnání s přijatelným rizikem

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Zde uživatelský kód:

* porovnává vypočtenou marži s přijatelným rizikem
* rozhoduje, zda je tento objem přijatelný

API se tohoto kroku neúčastní.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_calc_margin()`**:

* provádí výpočet marže na straně serveru
* nic neotevírá
* neovlivňuje účet

**Uživatelský kód**:

* definuje riziko
* vybírá objemy
* interpretuje výsledek
* činí obchodní rozhodnutí

---

## Shrnutí

Tento příklad ilustruje bezpečný a správný vzor:

> **naplánuj obchod → vypočti marži → posuď riziko → rozhodni se**

Metoda `order_calc_margin()` je určena právě pro fázi plánování a měla by se používat **před otevřením obchodu**, nikoli po něm.

Umožňuje činit informovaná rozhodnutí bez rizika pro stav účtu.
