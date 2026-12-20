# Obtenir le prix BID (`get_bid`)

> **Méthode Sugar :** retourne le prix BID actuel pour un symbole.

**Informations sur l'API :**

* **Méthode :** `sugar.get_bid(symbol)`
* **Retourne :** le prix BID en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbole de trading (p. ex. "EURUSD"). Utilise default_symbol si None |

| Sortie | Type | Description |
|--------|------|-------------|
| `bid` | `float` | Prix BID actuel |

---

## 🏛️ Essentiels

* **Ce que c'est :** le prix BID - le prix auquel vous pouvez vendre (fermer long / ouvrir short).
* **Pourquoi en avez-vous besoin :** vérifier le prix de marché actuel, calculer les points d'entrée/sortie.
* **À retenir :** BID < ASK toujours (spread = ASK - BID)

---

## ⚡ Sous le capot

```
MT5Sugar.get_bid(symbol)
    ↓ appelle
MT5Service.get_symbol_tick(symbol)
    ↓ appelle
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** valide le symbole, extrait le champ bid du tick
2. **Couche Service :** retourne la dataclass SymbolTick
3. **Couche Account :** appel gRPC pour obtenir le dernier tick
4. **Résultat :** le prix BID actuel

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quand l'utiliser

**Fermer des positions longues** - Vendre au prix BID

**Ouvrir des positions courtes** - Prix d'entrée pour les shorts

**Surveillance du prix** - Suivre le prix de marché actuel

**Calcul du spread** - Comparer BID et ASK

**Validation d'ordre** - Vérifier si le prix est favorable

---

## 🔗 Exemples d'utilisation

### 1) Obtenir le prix BID actuel

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Sortie : EURUSD BID: 1.08530
```

---

### 2) Vérifier si le prix est favorable avant de fermer un long

```python
# Vous avez une position longue à 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Objectif atteint ! Profit : {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"En attente... Profit actuel : {profit_pips:.1f} pips")
```

---

### 3) Calculer le spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convertir en pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Méthodes associées

**Méthodes de prix :**

* `get_ask()` - Prix ASK (prix d'achat)
* `get_spread()` - Spread en points
* `get_price_info()` - Données de prix complètes (BID, ASK, spread, time)
* `wait_for_price()` - Attendre une mise à jour du prix

**BID vs ASK :**

```python
# BID = prix auquel vous VENDEZ (fermer long, ouvrir short)
bid = await sugar.get_bid("EURUSD")

# ASK = prix auquel vous ACHETEZ (ouvrir long, fermer short)
ask = await sugar.get_ask("EURUSD")

# Spread = commission du courtier
spread = ask - bid
```

---

## Pièges courants

### 1) Utiliser BID alors que vous avez besoin d'ASK

```python
# FAUX - utiliser BID pour ouvrir une position longue
bid = await sugar.get_bid("EURUSD")
# Les positions longues s'ouvrent au ASK, pas au BID !

# CORRECT - utilisez ASK pour ouvrir des longs
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Ne pas spécifier le symbole

```python
# FAUX - aucun symbole par défaut défini
sugar = MT5Sugar(service)  # Pas de default_symbol
bid = await sugar.get_bid()  # ValueError !

# CORRECT - spécifier le symbole ou définir un défaut
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Fonctionne
# OU
bid = await sugar.get_bid("EURUSD")  # Fonctionne toujours
```

---

## Astuces de pro

1. **BID pour fermer des longs** - Vous vendez au prix BID

2. **BID pour ouvrir des shorts** - Entrée d'un short au BID

3. **Toujours inférieur au ASK** - BID + spread = ASK

4. **Utilisez get_price_info()** - Obtenir BID, ASK, spread en une fois

5. **Actualisé en temps réel** - Le prix change à chaque tick

---

## 📚 Voir aussi

- [get_ask](get_ask.md) - Obtenir le prix ASK
- [get_spread](get_spread.md) - Obtenir le spread bid-ask
- [get_price_info](get_price_info.md) - Obtenir BID, ASK et spread ensemble
