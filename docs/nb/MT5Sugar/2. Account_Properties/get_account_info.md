# Hent kontoinformasjon (`get_account_info`)

> **Sugar-metode:** returnerer fullstendig kontoinformasjon som en strukturert dataclass.

**API-informasjon:**

* **Metode:** `sugar.get_account_info()`
* **Returverdi:** `AccountInfo`-dataclass med 10 felt
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_account_info(self) -> AccountInfo
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `AccountInfo` | Fullstendig kontoinformasjon |

**AccountInfo-felt:**

- `login` (int) — kontonummer
- `balance` (float) — kontosaldo
- `equity` (float) — gjeldende egenkapital
- `profit` (float) — flytende resultat
- `margin` (float) — brukt margin
- `free_margin` (float) — fri margin
- `margin_level` (float) — margin-nivå i %
- `leverage` (int) — kontoens leverage
- `currency` (str) — kontovaluta
- `company` (str) — meglernavn

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter ALLE kontodata med ett metodekall
- Pakker resultatet i en `AccountInfo`-dataclass
- Erstatter mange separate kall

**Viktig oppførsel:**

- Mer effektivt enn å kalle 10+ separate metoder
- Ett API-kall i stedet for flere forespørsler
- Feltene leses direkte, for eksempel `info.balance` og `info.equity`

---

## ⚡ Under panseret

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar-laget kaller service og pakker resultatet i `AccountInfo`-dataclass
2. Service-laget gjør 5 interne gRPC-kall og returnerer `AccountSummary`
3. Account-laget kombinerer `account_summary()` + 4 kall til `account_info_double()`
4. Resultatet er et komplett øyeblikksbilde av kontoen i én dataclass

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Når du bruker den

**Kontodashbord** — vis alle kontomålinger

**Risikosjekk** — verifiser flere parametere samtidig

**Logging** — registrer full kontotilstand

**Beslutninger** — få tilgang til alle data for handelslogikk

**Effektivitet** — erstatt flere enkeltkall

---

## 🔗 Eksempler

### Eksempel 1: hent alle kontodata på én gang

```python
info = await sugar.get_account_info()

print(f"Konto:        {info.login}")
print(f"Saldo:        ${info.balance:.2f}")
print(f"Egenkapital:  ${info.equity:.2f}")
print(f"Resultat:     ${info.profit:+.2f}")
print(f"Fri margin:   ${info.free_margin:.2f}")
print(f"Margin-nivå:  {info.margin_level:.2f}%")
print(f"Leverage:     1:{info.leverage}")
print(f"Valuta:       {info.currency}")
```

---

### Eksempel 2: effektiv mot ineffektiv tilnærming

```python
# INEFFEKTIVT — 6 separate kall
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFEKTIVT — 1 kall henter alt
info = await sugar.get_account_info()
# Tilgang: info.balance, info.equity, info.margin, osv.
```

---

### Eksempel 3: full helsesjekk av kontoen

```python
info = await sugar.get_account_info()

print("=" * 50)
print("HELSESTATUS FOR KONTOEN")
print("=" * 50)
print(f"Megler:        {info.company}")
print(f"Konto:         {info.login}")
print(f"Valuta:        {info.currency}")
print(f"Leverage:      1:{info.leverage}")
print("-" * 50)
print(f"Saldo:         ${info.balance:>12,.2f}")
print(f"Egenkapital:   ${info.equity:>12,.2f}")
print(f"Gevinst/tap:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Brukt margin:  ${info.margin:>12,.2f}")
print(f"Fri margin:    ${info.free_margin:>12,.2f}")
print(f"Margin-nivå:   {info.margin_level:>11.2f}%")
print("=" * 50)

# Helsesjekk
if info.margin_level < 100:
    status = "KRITISK"
elif info.margin_level < 200:
    status = "ADVARSEL"
elif info.free_margin < 100:
    status = "LAV MARGIN"
else:
    status = "SUNN"

print(f"Status: {status}")
```

---

## Relaterte metoder

**Metoder som henter én verdi (mindre effektivt):**

* `get_balance()` — bare saldo
* `get_equity()` — bare egenkapital
* `get_margin()` — bare margin
* `get_free_margin()` — bare fri margin
* `get_margin_level()` — bare margin-nivå
* `get_floating_profit()` — bare flytende resultat

**Anbefalt mønster:**

```python
# Hvis du trenger 1–2 verdier:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Hvis du trenger 3+ verdier:
info = await sugar.get_account_info()
# Bruk info.balance, info.equity, info.margin, osv.
```

---

## Vanlige feil

**Feil 1: flere kall når ett er nok**
```python
# FEIL — sløsing
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 separate gRPC-rundturer!
```

**Løsning:** hent alt med ett kall
```python
# RIKTIG — effektivt
info = await sugar.get_account_info()
# 1 kall, tilgang til alle felt
```

**Feil 2: dataclass brukes feil**
```python
# FEIL — gjenskaper det som allerede finnes
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Bruk info direkte!
```

**Løsning:** bruk dataclassen som den er
```python
# RIKTIG — bruk dataclassen som den er
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Egenkapital: ${info.equity:.2f}")
```

---

## Tips

**Tips 1: bruk til dashbord** — passer godt til å vise full kontotilstand

**Tips 2: mellomlagre for effektivitet** — hvis du trenger flere felt, kall én gang og gjenbruk

**Tips 3: fordeler med dataclass** — typehint og autofullføring i IDE

**Tips 4: sjekk margin-helse** — bruk `margin_level` og `free_margin` til risikoovervåking

**Tips 5: ett kall** — mer effektivt enn flere enkeltmetoder

---

## 📚 Se også

- [get_balance](get_balance.md) — hent gjeldende kontosaldo
- [get_equity](get_equity.md) — hent egenkapital (saldo + flytende resultat)
- [get_margin](get_margin.md) — hent brukt margin
