# Obtenir le spread (`get_spread`)

> **Méthode Sugar :** retourne le spread actuel (ASK - BID) en unités de prix.

**Informations sur l'API :**

* **Méthode :** `sugar.get_spread(symbol)`
* **Retourne :** le spread en tant que `float` (en unités de prix, pas en pips)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbole de trading (p. ex. "EURUSD"). Utilise default_symbol si None |

| Sortie | Type | Description |
|--------|------|-------------|
| `spread` | `float` | Spread actuel (ASK - BID) en unités de prix |

---

## 🏛️ Essentiels

* **Ce que c'est :** Spread = ASK - BID, les frais du courtier par trade.
* **Pourquoi en avez-vous besoin :** évaluer les coûts de trading, choisir les moments à faible spread.
* **Formule :** Spread (pips) = (ASK - BID) × 10000 (pour EURUSD)

---

## ⚡ Sous le capot

```
MT5Sugar.get_spread(symbol)
    ↓ appelle
MT5Service.get_symbol_tick(symbol)
    ↓ appelle
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Calcul :** la couche Sugar calcule `tick.ask - tick.bid`

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quand l'utiliser

**Analyse des coûts** - Comprendre les frais de trading

**Chronométrage des trades** - Choisir les périodes à faible spread

**Comparaison de courtiers** - Comparer les coûts d'exécution

**Scalping** - Essentiel pour les stratégies à court terme

**Calcul du risque** - Intégrer le spread dans le P/L

---

## 🔗 Exemples d'utilisation

### 1) Vérifier le spread actuel

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convertir en pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Sortie : Spread (pips): 1.2
```

---

### 2) Attendre un faible spread avant de trader

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Bon spread : {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread trop élevé : {spread_pips:.1f} pips - en attente")
```

---

### 3) Calculer le prix du seuil de rentabilité

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Après un achat au ASK, le prix doit monter du spread pour atteindre le seuil de rentabilité
breakeven = ask + spread

print(f"Entrée (ASK): {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Seuil renta:  {breakeven:.5f}")
print(f"Doit bouger : {spread * 10000:.1f} pips pour être rentable")
```

---

## Méthodes associées

**Méthodes de prix :**

* `get_bid()` - Prix BID
* `get_ask()` - Prix ASK
* `get_price_info()` - Données de prix complètes, spread inclus
* `get_symbol_info()` - Paramètres du symbole, spread typique inclus

**Calcul manuel :**

```python
# La méthode retourne ceci automatiquement :
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Ou utilisez get_spread() directement :
spread = await sugar.get_spread("EURUSD")
```

---

## Pièges courants

### 1) Confondre les unités de prix avec les pips

```python
# FAUX - le spread est en unités de prix, pas en pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Faux ! Affiche 0.00012, pas 1.2

# CORRECT - convertir en pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Ne pas tenir compte du spread dans les calculs de profit

```python
# FAUX - ignorer le spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Ne tient pas compte du spread !

# CORRECT - le spread est déjà intégré
# Quand vous achetez au ASK et vendez au BID, le spread est un coût automatique
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Inclut le coût du spread
```

---

## Astuces de pro

1. **Varie selon l'heure** - Le spread augmente en période de faible liquidité (actualités, ouverture/fermeture du marché)

2. **Plus bas est mieux** - Spread EURUSD typique : 0,5 à 2 pips

3. **Coût caché** - Le spread est payé sur chaque trade, à l'entrée comme à la sortie

4. **Fléau du scalping** - Un spread élevé rend le trading à court terme non rentable

5. **Utilisez get_price_info()** - Obtenir BID, ASK et spread en un seul appel

---

## 📚 Voir aussi

- [get_bid](get_bid.md) - Obtenir le prix BID
- [get_ask](get_ask.md) - Obtenir le prix ASK
- [get_price_info](get_price_info.md) - Obtenir BID, ASK et spread ensemble
