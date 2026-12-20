# Obtenir le prix ASK (`get_ask`)

> **Méthode Sugar :** retourne le prix ASK actuel pour un symbole.

**Informations sur l'API :**

* **Méthode :** `sugar.get_ask(symbol)`
* **Retourne :** le prix ASK en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbole de trading (p. ex. "EURUSD"). Utilise default_symbol si None |

| Sortie | Type | Description |
|--------|------|-------------|
| `ask` | `float` | Prix ASK actuel |

---

## 🏛️ Essentiels

* **Ce que c'est :** le prix ASK - le prix auquel vous pouvez acheter (ouvrir long / fermer short).
* **Pourquoi en avez-vous besoin :** ouvrir des positions longues, fermer des positions courtes, vérifier le prix d'exécution.
* **À retenir :** ASK > BID toujours (vous payez le spread)

---

## ⚡ Sous le capot

```
MT5Sugar.get_ask(symbol)
    ↓ appelle
MT5Service.get_symbol_tick(symbol)
    ↓ appelle
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quand l'utiliser

**Ouvrir des positions longues** - Acheter au prix ASK

**Fermer des positions courtes** - Prix de sortie pour les shorts

**Calculer le coût d'entrée** - ASK + spread

**Surveillance du spread** - ASK - BID

**Validation d'ordre** - Vérifier un prix favorable

---

## 🔗 Exemples d'utilisation

### 1) Ouvrir une position longue au prix ASK actuel

```python
ask = await sugar.get_ask("EURUSD")
print(f"Ouverture long à ASK : {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# La position s'ouvre au prix ASK
```

---

### 2) Calculer le coût total d'entrée avec le spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Coût :  ASK + spread = {ask:.5f}")
```

---

### 3) Attendre un prix ASK favorable

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Bon prix ! ASK : {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Méthodes associées

**Méthodes de prix :**

* `get_bid()` - Prix BID (prix de vente)
* `get_spread()` - Spread en points
* `get_price_info()` - Données de prix complètes
* `wait_for_price()` - Attendre une mise à jour du prix

**Relations entre prix :**
```python
# ASK = prix auquel vous ACHETEZ
ask = await sugar.get_ask("EURUSD")

# BID = prix auquel vous VENDEZ
bid = await sugar.get_bid("EURUSD")

# Toujours vrai :
assert ask > bid
```

---

## Pièges courants

### 1) Utiliser ASK alors que vous avez besoin de BID

```python
# FAUX - utiliser ASK pour fermer un long
ask = await sugar.get_ask("EURUSD")
# Les positions longues se ferment au BID, pas au ASK !

# CORRECT - fermer les longs au BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Oublier le coût du spread

```python
# FAUX - ne pas tenir compte du spread
ask = await sugar.get_ask("EURUSD")
# Pour atteindre le seuil de rentabilité, le prix doit bouger du montant du spread !

# CORRECT - intégrer le spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Il faut {spread_pips:.1f} pips juste pour atteindre le seuil de rentabilité")
```

---

## Astuces de pro

1. **ASK pour ouvrir des longs** - Vous achetez au prix ASK

2. **ASK pour fermer des shorts** - Sortie d'un short au ASK

3. **Toujours supérieur au BID** - ASK = BID + spread

4. **Le spread est votre coût** - Il faut surmonter le spread pour être rentable

5. **Utilisez get_price_info()** - Obtenir BID et ASK ensemble

---

## 📚 Voir aussi

- [get_bid](get_bid.md) - Obtenir le prix BID
- [get_spread](get_spread.md) - Obtenir le spread bid-ask
- [get_price_info](get_price_info.md) - Obtenir BID, ASK et spread ensemble
