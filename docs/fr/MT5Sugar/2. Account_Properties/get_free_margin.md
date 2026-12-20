# Obtenir la marge libre (`get_free_margin`)

> **Méthode Sugar :** retourne la marge disponible pour de nouvelles positions en une ligne.

**Informations sur l'API :**

* **Méthode :** `sugar.get_free_margin()`
* **Retourne :** la marge libre en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `free_margin` | `float` | Marge disponible pour trader |

---

## 🏛️ Essentiels

* **Ce que c'est :** l'equity moins la marge utilisée - les fonds disponibles pour ouvrir de nouvelles positions.
* **Pourquoi en avez-vous besoin :** vérifier que vous avez assez de marge avant d'ouvrir des trades.
* **Formule :** Marge libre = Equity - Marge utilisée

---

## ⚡ Sous le capot

```
MT5Sugar.get_free_margin()
    ↓ appelle
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ appelle
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** appelle le service avec la constante ACCOUNT_MARGIN_FREE
2. **Couche Service :** demande la propriété précise au compte
3. **Couche Account :** appel gRPC avec l'enum de propriété
4. **Résultat :** la marge disponible calculée par MT5

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quand l'utiliser

**Avant de trader** - Vérifiez toujours avant d'ouvrir de nouvelles positions

**Dimensionnement de position** - Calculer le volume maximal sûr

**Gestion du risque** - Garantir une marge de sécurité suffisante

**Ordres multiples** - Vérifier la marge pour les trades prévus

**Éviter les échecs** - Éviter les erreurs « not enough money »

---

## 🔗 Exemples d'utilisation

### 1) Vérifier avant d'ouvrir une position

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Marge insuffisante pour trader")
    return

# Possible de continuer en toute sécurité
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Calculer la taille de position maximale

```python
free_margin = await sugar.get_free_margin()
# Supposer qu'1 lot nécessite ~1000 de marge
max_lots = free_margin / 1000

print(f"Marge libre:  ${free_margin:.2f}")
print(f"Lots max:     {max_lots:.2f}")

# Mieux : utilisez calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Surveiller la santé de la marge

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Marge utilisée : ${margin:.2f}")
print(f"Marge libre :  ${free_margin:.2f}")
print(f"Niveau de marge : {margin_level:.0f}%")

if free_margin < 500:
    print("ATTENTION : marge libre faible !")
```

---

## Méthodes associées

**Méthodes liées à la marge :**

* `get_margin()` - Marge actuellement utilisée
* `get_equity()` - Valeur totale du compte
* `get_margin_level()` - Pourcentage du niveau de marge
* `calculate_required_margin()` - Calculer la marge pour un trade prévu
* `can_open_position()` - Valider si un trade est possible

**Schéma de vérification de la marge :**
```python
# Vérification manuelle
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Possible de trader en sécurité
    pass

# Ou utilisez l'assistant
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Pièges courants

### 1) Ne pas vérifier la marge avant de trader

```python
# FAUX - trader sans vérifier la marge
ticket = await sugar.buy_market("EURUSD", 1.0)  # Peut échouer !

# CORRECT - vérifier d'abord la marge libre
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Estimation approximative
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Utiliser une valeur de marge obsolète

```python
# FAUX - vérifier une fois et réutiliser
free_margin = await sugar.get_free_margin()
# ... plus tard ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # La marge a pu changer !

# CORRECT - vérifier avant chaque trade
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Astuces de pro

1. **Vérifiez toujours** - Ne tradez jamais sans vérifier la marge libre

2. **Utilisez calculate_required_margin()** - Plus précis que des estimations approximatives

3. **Gardez une marge de sécurité** - N'utilisez pas 100 % de la marge libre (gardez 20 à 30 % de sécurité)

4. **La marge change** - La marge libre s'actualise à chaque tick de prix

5. **Utilisez can_open_position()** - Combine la vérification de la marge avec d'autres validations

---

## 📚 Voir aussi

- [get_margin](get_margin.md) - Obtenir la marge utilisée
- [get_margin_level](get_margin_level.md) - Obtenir le pourcentage du niveau de marge
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Calculer la marge requise pour un trade
