# Vérifier si un symbole existe

> **Requête :** vérifier si un symbole portant le nom spécifié existe sur la plateforme de trading.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_exist(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolExist` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Vérifier si un symbole existe et s'il est standard ou personnalisé.
* **Pourquoi en avez-vous besoin.** Valider les noms de symboles avant de trader ou d'interroger des données.
* **Quand l'utiliser.** Avant de trader ou de vous abonner aux données d'un symbole.

---

## 🎯 Objectif

Utilisez-le pour valider des symboles :

* Vérifier si un symbole existe sur la plateforme
* Identifier les symboles standard et personnalisés
* Valider les données saisies par l'utilisateur
* Éviter les erreurs lors de l'interrogation de symboles inexistants
* Validation avant trade

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_exist - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Message de requête :**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Message de réponse :**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obligatoire)     | Nom du symbole à vérifier                               |
| `deadline`    | `datetime` (optionnel)  | Date limite de l'appel gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

---

## ⬆️ Sortie - `SymbolExistData`

| Champ       | Type   | Type Python | Description                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True si le symbole existe                        |
| `is_custom` | `bool` | `bool`      | True si le symbole est personnalisé (non standard) |

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires.
* **Sensible à la casse :** les noms de symboles sont sensibles à la casse.

---

## 🔗 Exemples d'utilisation

### 1) Vérifier si un symbole existe

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD existe ({symbol_type})")
    else:
        print("[ERROR] EURUSD n'existe pas")
```

### 2) Valider un symbole avant de trader

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Valide que le symbole existe avant de trader"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Le symbole {symbol} n'existe pas")
        return False

    print(f"[OK] Symbole {symbol} validé")
    return True

# Utilisation :
if await validate_symbol(account, "EURUSD"):
    # Passer un trade
    pass
```

### 3) Vérifier plusieurs symboles

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Vérifie quels symboles existent"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Afficher les résultats
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existe' if exists else 'introuvable'}")

    return results

# Utilisation :
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrer les symboles valides

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtre les symboles inexistants"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} symboles valides sur {len(symbols)}")
    return valid_symbols

# Utilisation :
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identifier les symboles personnalisés

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Obtient le type de symbole (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Utilisation :
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Type d'EURUSD : {symbol_type}")
```

---

## Modèles courants

### Vérification rapide d'existence

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Vérifie rapidement si un symbole existe"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Voir aussi

* [symbols_total](./symbols_total.md) - Obtenir le nombre total de symboles
* [symbol_name](./symbol_name.md) - Obtenir le nom d'un symbole par son index
* [symbol_select](./symbol_select.md) - Ajouter/retirer un symbole du Market Watch
