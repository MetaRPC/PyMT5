# Placer un ordre SELL LIMIT (`sell_limit`)

> **Méthode Sugar :** place un ordre en attente SELL LIMIT pour vendre au-dessus du prix actuel.

**Informations sur l'API :**

* **Méthode :** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Retourne :** le numéro de ticket de l'ordre (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Symbole de trading (utilise le défaut si non spécifié) |
| `volume` | `float` | Non | `0.01` | Volume de l'ordre en lots |
| `price` | `float` | Oui | `0.0` | Prix limite (doit être AU-DESSUS du BID actuel) |
| `comment` | `str` | Non | `""` | Commentaire de l'ordre (visible dans le terminal) |
| `magic` | `int` | Non | `0` | Magic number pour l'identification de l'ordre |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Numéro de ticket de l'ordre (identifiant unique) |

**Lève :**

- `ValueError` si le symbole n'est pas spécifié et qu'aucun défaut n'est défini
- `RuntimeError` si le placement de l'ordre échoue (returned_code != 10009)

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Crée un ordre en attente SELL LIMIT
- L'ordre se déclenche lorsque le prix BID monte au niveau spécifié
- Se convertit automatiquement en position SELL une fois déclenché
- L'ordre reste en attente jusqu'à son déclenchement ou son annulation

**Comportements clés :**

- Le prix du SELL LIMIT doit être AU-DESSUS du BID actuel
- L'ordre s'exécute uniquement au prix spécifié ou mieux
- Utilisé pour vendre à un prix plus élevé (sell the rally)
- N'utilise pas de slippage (l'ordre limit se remplit au prix exact)

---

## ⚡ Sous le capot

```
MT5Sugar.sell_limit()
    ↓ construit OrderSendRequest
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar construit OrderSendRequest avec TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar appelle Service.place_order() avec la requête
3. Le service transmet à Account.order_send()
4. Le compte envoie la requête gRPC au terminal
5. Sugar valide returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retourne le ticket de l'ordre depuis result.order
7. L'ordre reste en attente dans le terminal jusqu'à ce que le prix soit atteint

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `sell_limit()` lorsque :**

- Vous voulez vendre à un prix plus élevé (attendre un rallye)
- Vous planifiez l'entrée avant que le prix n'atteigne un niveau
- Vous vous attendez à ce que le prix monte puis baisse (sell the top)
- Vous mettez en œuvre une stratégie sell the rally

**Ne l'utilisez pas lorsque :**

- Vous avez besoin d'une position immédiate (utilisez `sell_market()`)
- Vous voulez vendre sous le prix actuel (utilisez `sell_stop()`)
- Le prix pourrait ne jamais atteindre le niveau limite (envisagez un ordre au marché)

---

## 🔗 Exemples

### Exemple 1 : Ordre Sell Limit de base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID actuel : 1.0850
    # Placer un SELL LIMIT à 1.0860 (au-dessus du prix actuel)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Ordre SELL LIMIT placé : #{ticket}")

# Sortie :
# Ordre SELL LIMIT placé : #123456792
```

### Exemple 2 : Objectifs de Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir d'abord une position BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Position BUY : #{buy_ticket}")

    # Définir des ordres SELL LIMIT comme objectifs de profit
    # Prix actuel : 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips : 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips : 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips : 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Objectif de profit #{ticket} à {price}")
```

### Exemple 3 : Vente à un niveau de résistance

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Niveau de résistance connu
    resistance = 1.0900

    # Prix actuel
    bid = await sugar.get_bid()

    # Placer l'ordre seulement si sous la résistance
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT à la résistance {resistance} : #{ticket}")

        # Distance jusqu'à la résistance
        pips_away = (resistance - bid) / 0.0001
        print(f"La résistance est à {pips_away:.1f} pips")
    else:
        print("Déjà au-dessus du niveau de résistance")
```

---

## Pièges courants

**Piège 1 : Prix en dessous du BID actuel**
```python
# ERREUR : le SELL LIMIT doit être AU-DESSUS du prix actuel
# BID actuel : 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Sous le prix actuel
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Solution :** garantissez que le prix limite est au-dessus du BID actuel
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (au-dessus du prix actuel)
ticket = await sugar.sell_limit(price=limit_price)
```

**Piège 2 : Confondre avec la fermeture d'un BUY**
```python
# FAUX : penser que le SELL LIMIT fermera une position BUY
buy_ticket = await sugar.buy_market()

# Ceci ne ferme PAS la position BUY
# Cela crée un NOUVEL ordre en attente SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Pour fermer la position BUY, utilisez :
await sugar.close_position(buy_ticket)
```

**Piège 3 : Trop loin du prix actuel**
```python
# L'ordre pourrait ne jamais se remplir si le prix est trop éloigné
bid = await sugar.get_bid()  # 1.0850

# Placer 500 pips au-dessus (peut ne jamais être atteint)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# L'ordre reste en attente indéfiniment
```

**Solution :** utilisez des objectifs de prix réalistes
```python
bid = await sugar.get_bid()

# Objectif raisonnable : 20 à 50 pips au-dessus
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Astuces de pro

**Astuce 1 : Stratégie de vente en grille**
```python
# Placer plusieurs ordres SELL LIMIT au-dessus du prix actuel
bid = await sugar.get_bid()

# Créer une grille tous les 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Niveau de grille {i} : {price}")
```

**Astuce 2 : Combiner avec support/résistance**
```python
# Analyse technique : placer l'ordre à la résistance
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Placer un SELL LIMIT à la résistance la plus proche au-dessus
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Ordre placé à la résistance : {level}")
        break
```

---

## 📚 Voir aussi

- [buy_limit](buy_limit.md) - Placer un ordre en attente BUY LIMIT
- [sell_stop](sell_stop.md) - Placer un ordre en attente SELL STOP
- [sell_market](sell_market.md) - Ouvrir une position SELL immédiatement
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT avec SL/TP
