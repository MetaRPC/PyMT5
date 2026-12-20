# Hent flytende resultat (`get_floating_profit`)

> **Sugar-metode:** returnerer totalt urealisert resultat fra alle åpne posisjoner.

**API-informasjon:**

* **Metode:** `sugar.get_floating_profit()`
* **Returverdi:** flytende gevinst/tap som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_floating_profit(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Totalt flytende gevinst (positiv) eller tap (negativ) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Summerer urealisert gevinst/tap fra alle åpne posisjoner
- Oppdateres i sanntid uten at posisjonene lukkes
- Endrer ingen tilstand

**Viktig oppførsel:**

- Trengs for å følge ytelse i sanntid uten å lukke posisjoner
- Formel: flytende resultat = egenkapital − saldo

---

## ⚡ Under panseret

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar-laget kaller service med konstanten `ACCOUNT_PROFIT`
2. Service-laget ber kontoen om egenskapen profit
3. Account-laget gjør gRPC-kall til terminalen
4. Resultatet er summen av resultat på alle åpne posisjoner, og oppdateres ved hver tick

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Når du bruker den

**Ytelsesmåling** — følg gevinst uten å lukke

**Risikostyring** — sjekk om tapene overstiger grensene

**TP-beslutninger** — avgjør når lønnsomme posisjoner skal lukkes

**SL-overvåking** — følg om tapene er akseptable

**Dashbord** — vis kontoresultat i sanntid

---

## 🔗 Eksempler

### Eksempel 1: enkel sjekk av flytende resultat

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Gevinst: +${profit:.2f}")
else:
    print(f"Tap: ${profit:.2f}")

# Utdata: Gevinst: +$125.50
```

---

### Eksempel 2: følg ytelse mot saldo

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Sjekk: egenkapital skal være lik saldo + flytende resultat
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Startsaldo:            ${balance:.2f}")
print(f"Flytende resultat:     ${floating_pl:+.2f}")
print(f"Gjeldende egenkapital: ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Avkastning:            {profit_percent:+.2f}%")
```

---

### Eksempel 3: risikostyring — lukk hvis tapsgrensen er overskredet

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:             ${balance:.2f}")
print(f"Flytende resultat: ${floating_pl:+.2f}")
print(f"Maks tap:          -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Tapsgrensen er overskredet — lukker alle posisjoner")
    await sugar.close_all_positions()
```

---

## Relaterte metoder

**Metoder for å følge resultat:**

* `get_balance()` — startkapital + lukkede handler
* `get_equity()` — saldo + flytende resultat
* `get_total_profit()` — alias for `get_floating_profit()`
* `get_profit_by_symbol()` — resultat for et bestemt symbol
* `get_profit()` — historisk resultat for en periode

**Sammenhenger for resultat:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Disse er likeverdige:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Vanlige feil

**Feil 1: flytende og realisert gevinst forveksles**
```python
# FEIL — flytende gevinst er IKKE realisert
floating_pl = await sugar.get_floating_profit()
print(f"Jeg har tjent ${floating_pl:.2f}")  # Ikke ennå!
```

**Løsning:** tell gevinsten først når posisjonene er lukket
```python
# RIKTIG — bare når posisjonene er lukket
balance_before = await sugar.get_balance()
# ... lukk posisjoner ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realisert gevinst: ${realized_profit:.2f}")
```

**Feil 2: negative verdier håndteres ikke**
```python
# FEIL — antar at gevinsten alltid er positiv
profit = await sugar.get_floating_profit()
print(f"Gevinst: ${profit:.2f}")  # Forvirrende hvis negativ!
```

**Løsning:** vis fortegnet eksplisitt
```python
# RIKTIG — vis fortegnet eksplisitt
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Gevinst: +${profit:.2f}")
else:
    print(f"Tap: ${profit:.2f}")
```

---

## Tips

**Tips 1: oppdateres i sanntid** — flytende resultat endres ved hver tick

**Tips 2: ikke realisert før lukking** — flytende gevinst kan forsvinne før lukking

**Tips 3: bruk til overvåking** — følg med, men stol ikke bare på det i beslutninger

**Tips 4: formel for egenkapital** — egenkapital = saldo + flytende resultat (alltid)

**Tips 5: følg per symbol** — bruk `get_profit_by_symbol()` for enkeltvise symboler

---

## 📚 Se også

- [get_equity](get_equity.md) — hent egenkapital (saldo + flytende resultat)
- [get_balance](get_balance.md) — hent gjeldende kontosaldo
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — hent resultat for et bestemt symbol
