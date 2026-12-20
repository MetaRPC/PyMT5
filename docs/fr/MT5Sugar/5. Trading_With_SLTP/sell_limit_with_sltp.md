# Placer un SELL LIMIT avec SL/TP (`sell_limit_with_sltp`)

> **Méthode Sugar :** place un ordre en attente SELL LIMIT avec Stop Loss et Take Profit.

**Informations sur l'API :**

* **Méthode :** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Renvoie :** le numéro de ticket de l'ordre (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Symbole de trading (utilise la valeur par défaut si non spécifié) |
| `volume` | `float` | Non | `0.01` | Volume de l'ordre en lots |
| `price` | `float` | Oui | `0.0` | Prix limite (doit être SUPÉRIEUR au BID actuel) |
| `sl` | `Optional[float]` | Non | `None` | Prix du Stop Loss (prix absolu) |
| `tp` | `Optional[float]` | Non | `None` | Prix du Take Profit (prix absolu) |
| `sl_pips` | `Optional[float]` | Non | `None` | Stop Loss en pips depuis l'entrée (alternative à sl) |
| `tp_pips` | `Optional[float]` | Non | `None` | Take Profit en pips depuis l'entrée (alternative à tp) |
| `comment` | `str` | Non | `""` | Commentaire de l'ordre (visible dans le terminal) |
| `magic` | `int` | Non | `0` | Numéro magique pour l'identification de l'ordre |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Numéro de ticket de l'ordre (identifiant unique) |

**Lève :**

- `ValueError` si le symbole n'est pas spécifié et qu'aucune valeur par défaut n'est définie
- `RuntimeError` si le placement de l'ordre échoue (returned_code != 10009)

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Place un ordre SELL LIMIT au-dessus du prix actuel
- Définit le SL/TP sur l'ordre en attente
- Lorsque l'ordre est exécuté, le SL/TP est automatiquement actif
- Prend en charge à la fois les prix absolus et les pips depuis l'entrée

**Comportements clés :**

- Le prix du SELL LIMIT doit être SUPÉRIEUR au BID actuel
- Le SL/TP est calculé à partir du prix d'entrée (pas du prix actuel)
- SELL : SL au-dessus de l'entrée, TP en dessous de l'entrée
- Le calcul des pips utilise le prix d'entrée comme référence
- L'ordre reste en attente jusqu'à ce que le prix soit atteint

---

## ⚡ Sous le capot

```
MT5Sugar.sell_limit_with_sltp()
    ↓ si des pips sont fournis, récupère
MT5Sugar.get_symbol_info()
    ↓ calcule le SL/TP à partir du prix d'entrée
    ↓ construit OrderSendRequest avec SL/TP
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Chaîne d'appels :**

1. Sugar valide le paramètre de prix d'entrée
2. Si sl_pips ou tp_pips est fourni, récupère les informations du symbole pour la valeur du point
3. Calcule le SL/TP à partir du prix d'entrée : SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Construit OrderSendRequest avec TMT5_ORDER_TYPE_SELL_LIMIT et SL/TP
5. Envoie l'ordre via Service → Account → gRPC
6. Renvoie le ticket de l'ordre ; l'ordre reste en attente

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1059`
- Service : `src/pymt5/mt5_service.py:929`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `sell_limit_with_sltp()` quand :**

- Vous voulez vendre à un prix plus élevé avec une gestion du risque automatique
- Vous planifiez une entrée avec un SL/TP prédéfini
- Stratégie de vente sur rebond (sell the rally) avec protection
- Vous préparez des ordres avant que le marché ne bouge

**À éviter quand :**

- Vous avez besoin d'une entrée immédiate (utilisez `sell_market_with_sltp()`)
- Vous voulez modifier le SL/TP après l'exécution de l'ordre
- Le prix pourrait ne jamais atteindre le niveau limite

---

## 🔗 Exemples

### Exemple 1 : vente sur rebond avec protection en pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID actuel : 1.0850
    # Place un SELL LIMIT à 1.0870 avec SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips au-dessus de l'entrée 1.0870
        tp_pips=100,  # 100 pips en dessous de l'entrée 1.0870
        comment="Sell rally protected"
    )

    print(f"Ordre SELL LIMIT : #{ticket} à 1.0870")
    print(f"Une fois exécuté : SL=1.0920, TP=1.0770")
```

### Exemple 2 : entrée sur un niveau de résistance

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

    # Résistance à 1.0900
    resistance = 1.0900

    # Place un SELL LIMIT à la résistance avec SL/TP absolus
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips au-dessus de la résistance
        tp=resistance - 0.0100,  # TP 100 pips en dessous
        comment="Resistance rejection"
    )

    print(f"Ordre à la résistance {resistance} : #{ticket}")
```

### Exemple 3 : échelle de prises de profit

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvre d'abord une position SELL
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Puis place des ordres SELL LIMIT comme objectifs de profit
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips : ferme 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips : ferme 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips : ferme 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Objectif de profit #{ticket} à {entry}")
```

---

## Pièges courants

**Piège 1 : prix d'entrée en dessous du BID actuel**
```python
# ERREUR : le SELL LIMIT doit être AU-DESSUS du prix actuel
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # En dessous du BID actuel
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solution :** assurez-vous que le prix limite est au-dessus du BID actuel
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (au-dessus)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Piège 2 : mauvais sens du SL/TP pour un SELL**
```python
# ERREUR : SL en dessous de l'entrée, TP au-dessus de l'entrée (à l'envers !)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # FAUX : en dessous de l'entrée
    tp=1.0900   # FAUX : au-dessus de l'entrée
)
```

**Solution :** SELL = SL au-dessus, TP en dessous
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Au-dessus de l'entrée (1.0920)
    tp=entry - 0.0100   # En dessous de l'entrée (1.0770)
)
```

**Piège 3 : calculer depuis le prix actuel au lieu de l'entrée**
```python
# FAUX : SL/TP relatif au prix actuel, pas à l'entrée
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # FAUX : depuis le prix actuel (1.0900)
    tp=bid - 0.0100   # FAUX : depuis le prix actuel (1.0750)
)
# Quand l'ordre est exécuté à 1.0870, le SL n'est qu'à 30 pips !
```

**Solution :** utilisez les pips ou calculez à partir du prix d'entrée
```python
entry = 1.0870

# Option 1 : utiliser les pips (automatique)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips depuis l'entrée
    tp_pips=100   # 100 pips depuis l'entrée
)

# Option 2 : calculer à partir de l'entrée
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Depuis l'entrée
    tp=entry - 0.0100   # Depuis l'entrée
)
```

---

## Conseils de pro

**Conseil 1 : pré-placez des ordres sur des niveaux clés**
```python
# Placez des ordres avant que le marché n'atteigne la résistance
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} ordres de résistance placés")
```

**Conseil 2 : SL dynamique selon la distance d'entrée**
```python
# SL plus serré pour les objectifs proches
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Objectif proche = SL serré
    (1.0880, 40),  # Objectif moyen = SL moyen
    (1.0900, 50)   # Objectif lointain = SL plus large
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Conseil 3 : combinez avec un étalement de position**
```python
# Ouvrez une petite position, ajoutez-en avec des limites
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Ajoutez davantage si le prix monte jusqu'à la résistance
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips au-dessus
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initiale : #{initial}, Ajout : #{add_on}")
```

---

## 📚 Voir aussi

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT avec SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL au marché avec SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT sans SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifier le SL/TP après exécution
