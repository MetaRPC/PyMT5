# Calculer la taille d'une position (`calculate_position_size`)

> **Méthode Sugar :** calcule la taille de position optimale en fonction du pourcentage de risque du compte et du stop loss.

**Informations sur l'API :**

* **Méthode :** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Renvoie :** la taille de position en lots (float)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading (p. ex. "EURUSD") |
| `risk_percent` | `float` | Oui | - | Risque en pourcentage du solde (p. ex. 2.0 pour 2 %) |
| `sl_pips` | `float` | Oui | - | Distance du Stop Loss en pips |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `float` | Taille de position optimale en lots, ajustée aux contraintes du symbole |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Calcule la taille de position selon un pourcentage de risque fixe
- Utilise la formule standard de gestion du risque forex
- S'ajuste automatiquement aux contraintes de volume du symbole
- Renvoie un volume prêt à utiliser dans les ordres

**Comportements clés :**

- Formule : `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Valeur du pip calculée comme : `point × 10 × contract_size`
- Arrondit au volume_step du symbole
- Borne à volume_min et volume_max
- Basé sur le solde actuel du compte

**Formule de gestion du risque :**

1. Calculer le montant du risque dans la devise du compte
2. Calculer la valeur du pip pour 1 lot
3. Calculer volume = risk_amount / (sl_pips × pip_value)
4. Arrondir et borner aux contraintes du symbole

---

## ⚡ Sous le capot

```
MT5Sugar.calculate_position_size()
    ↓ appelle
MT5Sugar.get_balance()
    ↓ appelle
MT5Sugar.get_symbol_info(symbol)
    ↓ calcule :
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ arrondit à volume_step
    ↓ borne à volume_min/volume_max
    ↓ renvoie le volume ajusté
```

**Chaîne d'appels :**

1. Sugar appelle get_balance() pour obtenir le solde actuel
2. Sugar appelle get_symbol_info() pour les paramètres du symbole
3. Sugar calcule risk_amount à partir du solde et de risk_percent
4. Sugar calcule pip_value avec point et contract_size
5. Sugar calcule le volume brut avec la formule
6. Sugar arrondit le volume à volume_step
7. Sugar borne à volume_min et volume_max
8. Renvoie le volume final

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1724`
- Utilise : get_balance (ligne 386), get_symbol_info (ligne 1615)

---

## Quand l'utiliser

**Utilisez `calculate_position_size()` quand :**

- Vous implémentez une gestion du risque à pourcentage fixe
- Vous construisez des systèmes de trading automatisés
- Vous calculez des tailles de position sûres
- Dimensionnement de position basé sur le risque
- Vous suivez des règles de money management

**À éviter quand :**

- Vous utilisez des tailles de lot fixes
- Dimensionnement de position manuel
- Vous n'utilisez pas de stop loss
- Vous avez besoin de calculs de risque plus complexes
- La taille de position est prédéterminée

---

## 🔗 Exemples

### Exemple 1 : risque de base de 2 % par trade

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risque de 2 % par trade
    sl_pips = 50  # Stop loss de 50 pips

    # Calcule la taille de position
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Récupère les infos du compte
    balance = await sugar.get_balance()

    print(f"Solde du compte : ${balance:.2f}")
    print(f"Risque par trade : {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss : {sl_pips} pips")
    print(f"Taille de position : {volume} lots")

    # Place l'ordre avec la taille calculée
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Ordre placé : {ticket}")

# Sortie :
# Solde du compte : $10000.00
# Risque par trade : 2.0% = $200.00
# Stop loss : 50 pips
# Taille de position : 0.4 lots
# Ordre placé : 123456789
```

### Exemple 2 : différents niveaux de risque

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Teste différents niveaux de risque
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Tailles de position pour {symbol} avec SL de {sl_pips} pips :")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  risque {risk_pct}% : {volume} lots")

# Sortie :
# Tailles de position pour EURUSD avec SL de 30 pips :
#   risque 0.5% : 0.17 lots
#   risque 1.0% : 0.33 lots
#   risque 2.0% : 0.67 lots
#   risque 5.0% : 1.67 lots
```

### Exemple 3 : stop loss serré vs large

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Différentes tailles de stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Tailles de position à {risk_percent}% de risque :")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL de {sl_pips} pips : {volume} lots")

# Sortie :
# Tailles de position à 2.0% de risque :
#   SL de 20 pips : 1.0 lots
#   SL de 50 pips : 0.4 lots
#   SL de 100 pips : 0.2 lots
#   SL de 200 pips : 0.1 lots
```

---

## Pièges courants

**Piège 1 : utiliser des points au lieu de pips**
```python
# ERREUR : sl_pips attend des pips, pas des points
sl_points = 200  # 200 points = 20 pips pour EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Calcule pour 200 pips au lieu de 20 pips, le volume sera 10x trop petit
```

**Solution :** convertissez les points en pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Piège 2 : ne pas vérifier le volume minimal**
```python
# Un SL très serré ou un faible risque peut donner un volume < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Renvoie volume_min (0.01) même si le calcul donne 0.001
```

**Solution :** vérifiez ce que vous obtenez
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Avertissement : utilisation du volume minimal {volume}")
    print("Envisagez d'augmenter le risque % ou d'élargir le stop loss")
```

**Piège 3 : le solde change pendant le trading**
```python
# Volume calculé à partir du solde de départ
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Après plusieurs trades, le solde a changé
# Mais on utilise l'ancien calcul de volume
await sugar.buy_market("EURUSD", volume=volume)  # Peut risquer plus/moins que 2 %
```

**Solution :** recalculez avant chaque trade
```python
# Recalculez toujours avant chaque trade
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Utilisez-le immédiatement
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Conseils de pro

**Conseil 1 : dimensionneur de position sûr avec validation**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calcule la taille de position avec validation."""
    # Calcule
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Récupère les contraintes
    info = await sugar.get_symbol_info(symbol)

    # Vérifie si au minimum
    if volume == info.volume_min:
        print(f"AVERTISSEMENT : au volume minimal {volume}")
        print(f"Le risque réel peut être supérieur à {risk_pct}%")

    # Vérifie si au maximum
    if volume == info.volume_max:
        print(f"AVERTISSEMENT : au volume maximal {volume}")
        print(f"Le risque dépasse {risk_pct}% - réduisez le risque ou élargissez le SL")

    return volume

# Utilisation
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Conseil 2 : calculer le risque réel en dollars**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calcule et affiche le risque en dollars."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Récupère les infos du symbole
    info = await sugar.get_symbol_info(symbol)

    # Calcule la valeur du pip
    pip_value = info.point * 10 * info.contract_size

    # Calcule le risque en dollars
    dollar_risk = sl_pips * pip_value * volume

    print(f"Solde : ${balance:.2f}")
    print(f"Risque : {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume : {volume} lots")
    print(f"SL : {sl_pips} pips")
    print(f"Risque réel : ${dollar_risk:.2f}")

# Utilisation
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Conseil 3 : répartition du risque sur plusieurs positions**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Répartit le risque total sur plusieurs positions."""
    # Répartit le risque équitablement
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Utilisation
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Chaque position risque 2 % (6 % / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol} : {volume} lots")
```

---

## 📚 Voir aussi

- [calculate_required_margin](calculate_required_margin.md) - Calculer la marge d'une position
- [can_open_position](can_open_position.md) - Vérifier si une position peut être ouverte
- [get_balance](../2.%20Account_Properties/get_balance.md) - Obtenir le solde du compte
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Obtenir les paramètres du symbole
