# Obtenir l'ensemble des paramètres d'un symbole

> **Requête :** récupérer tous les paramètres d'un symbole d'un coup (RECOMMANDÉ pour obtenir plusieurs propriétés de manière efficace).

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_params_many(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `SymbolParamsMany` (défini dans `mt5-term-api-account-helper.proto`)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir un ensemble complet de paramètres du symbole en un seul appel (plus de 100 champs : prix, spreads, marges, swaps, volumes).
* **Pourquoi en avez-vous besoin.** La méthode la plus efficace pour obtenir plusieurs propriétés d'un symbole - un seul appel au lieu de dizaines d'appels `symbol_info_*`.
* **Quand l'utiliser.** Utilisez-la pour obtenir des informations complètes sur le symbole. Utilisez `symbol_info_*` uniquement pour des propriétés spécifiques individuelles.

---

## 🎯 Objectif

Utilisez-le pour récupérer efficacement les données du symbole :

* Obtenir tous les paramètres du symbole en un seul appel efficace
* Récupérer les données d'un symbole spécifique ou de tous les symboles
* Construire des tableaux comparatifs complets de symboles
* Calculer efficacement les coûts de trading et les marges
* Filtrer et trier les symboles selon divers critères
* Paginer de grandes listes de symboles
* Éviter plusieurs appels RPC pour un même symbole

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_params_many - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Message de requête :**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Message de réponse :**

```protobuf
message SymbolParamsManyReply {
  oneof response {
    SymbolParamsManyData data = 1;
    Error error = 2;
  }
}

message SymbolParamsManyData {
  repeated SymbolParameters symbol_infos = 1;
  int32 symbols_total = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Structure `SymbolParameters` :**

Le message `SymbolParameters` contient **116 champs** regroupés par catégorie :

**1. Données de prix (9 champs)**

- `bid`, `ask`, `last` - Prix actuels
- `bid_high`, `bid_low` - Plage de prix Bid
- `ask_high`, `ask_low` - Plage de prix Ask
- `last_high`, `last_low` - Plage du dernier prix

**2. Données de volume (10 champs)**

- `volume`, `volume_high`, `volume_low` - Volume en lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Volume réel
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Contraintes de volume

**3. Spread et précision (4 champs)**

- `spread` - Spread actuel en points
- `spread_float` - Indicateur de spread flottant
- `digits` - Décimales
- `point` - Valeur du point

**4. Paramètres de contrat et de trading (10 champs)**

- `trade_contract_size` - Taille du contrat
- `trade_tick_size` - Taille du tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Valeurs du tick

- `trade_accrued_interest` - Intérêts courus
- `trade_face_value` - Valeur nominale
- `trade_liquidity_rate` - Taux de liquidité
- `trade_stops_level`, `trade_freeze_level` - Niveaux de stops

**5. Exigences de marge (4 champs)**

- `margin_initial`, `margin_maintenance` - Marges initiale et de maintenance
- `margin_hedged` - Marge couverte
- `margin_hedged_use_leg` - Utiliser la jambe pour la marge couverte

**6. Données de swap (11 champs)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swaps journaliers
- `swap_mode` - Mode de calcul du swap
- `swap_rollover_3days` - Jour de swap triple

**7. Statistiques de session (14 champs)**

- `session_volume`, `session_turnover`, `session_interest` - Totaux de session
- `session_buy_orders_volume`, `session_sell_orders_volume` - Volumes d'ordres
- `session_open`, `session_close`, `session_aw` - Prix de session
- `session_price_settlement` - Prix de règlement
- `session_price_limit_min`, `session_price_limit_max` - Limites de prix
- `session_deals` - Nombre de transactions
- `session_buy_orders`, `session_sell_orders` - Nombre d'ordres

**8. Données d'options (3 champs)**

- `option_strike` - Prix d'exercice
- `option_mode` - Mode de l'option
- `option_right` - Droit de l'option (call/put)

**9. Greeks et valorisation (8 champs)**

- `price_theoretical` - Prix théorique
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Sensibilité du prix

**10. Statistiques de marché (2 champs)**

- `price_change` - Variation du prix
- `price_volatility` - Volatilité

**11. Horodatages (8 champs)**

- `time`, `time_msc` - Heure de la dernière mise à jour (fuseau horaire du serveur du broker)
- `start_time` - Heure de début de la négociation
- `expiration_time` - Heure d'expiration
- `time_utc`, `time_msc_utc` - Heure de la dernière mise à jour en UTC
- `start_time_utc`, `expiration_time_utc` - Heure de début de la négociation / d'expiration en UTC

**12. Modes de trading (9 champs)**

- `trade_calc_mode` - Mode de calcul
- `trade_mode` - Mode de trading
- `trade_exe_mode` - Mode d'exécution
- `expiration_mode` - Mode d'expiration des ordres
- `filling_mode` - Mode de remplissage des ordres
- `order_mode` - Mode d'ordre
- `order_gtc_mode` - Mode GTC
- `chart_mode` - Mode du graphique
- `ticks_book_depth` - Profondeur du carnet

**13. Identifiants et description (11 champs)**

- `name` - Nom du symbole
- `sym_description` - Description du symbole (note : le nom du champ est `sym_description`, pas `description`)
- `path` - Chemin du symbole
- `currency_base`, `currency_profit`, `currency_margin` - Devises
- `isin` - Code ISIN
- `basis` - Actif sous-jacent
- `category` - Catégorie
- `page` - Page
- `formula` - Formule

**14. Classification (6 champs)**

- `sector`, `sector_name` - Secteur
- `industry`, `industry_name` - Industrie
- `country` - Pays
- `bank` - Banque

**15. Affichage et état (6 champs)**

- `exist` - Le symbole existe
- `select` - Le symbole est sélectionné
- `visible` - Le symbole est visible
- `subscription_delay` - Délai d'abonnement
- `background_color` - Couleur de fond
- `custom` - Données personnalisées

**16. Place boursière (1 champ)**

- `exchange` - Nom de la place boursière

**Total : 116 champs** fournissant des informations complètes sur le symbole en un seul appel efficace.

---

## 🔽 Entrée

| Paramètre     | Type                                              | Description                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (obligatoire)           | Objet de requête avec paramètres de filtrage/pagination         |
| `deadline`    | `datetime` (optionnel)                            | Date limite de l'appel gRPC (datetime UTC)                      |
| `cancellation_event` | `asyncio.Event` (optionnel)                | Événement pour annuler l'opération                              |

### Champs de la requête :

| Champ           | Type                                | Description                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optionnel)                | Filtrer par nom de symbole (omis ou vide = tous les symboles) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optionnel) | Ordre de tri des résultats              |
| `page_number`   | `int32` (optionnel)                 | Numéro de page pour la pagination (base 0, défaut 0) |
| `items_per_page`| `int32` (optionnel)                 | Éléments par page (0 ou omis = tous les éléments) |

---

## ⬆️ Sortie

| Champ          | Type                        | Type Python              | Description                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Liste d'objets de paramètres de symboles |
| `symbols_total`| `int32`                     | `int`                    | Nombre total de symboles                 |
| `page_number`  | `int32` (optionnel)         | `int`                    | Numéro de la page actuelle               |
| `items_per_page`| `int32` (optionnel)        | `int`                    | Éléments par page                        |

**Valeur de retour :** la méthode renvoie un objet `SymbolParamsManyData` avec une liste de paramètres de symboles et des informations de pagination.

---

## 🧱 Enums associés (du proto)

> **Note :** tous les enums sont accessibles depuis le module `mt5_term_api_account_helper_pb2`. Cette méthode utilise **14 enums** avec **231 constantes** au total.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (paramètre de requête)

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nom du symbole croissant (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nom du symbole décroissant (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Index MQL croissant |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Index MQL décroissant |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (pour le champ `chart_mode`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Barres basées sur les prix Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Barres basées sur les prix Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (pour le champ `filling_mode`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - exécuter complètement ou annuler |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - exécuter le volume disponible |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Mode d'exécution Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - placer l'ordre dans le carnet |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (pour le champ `industry`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Non défini |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Intrants agricoles |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Matériaux de construction |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Produits chimiques |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Charbon à coke |
| `BMT5_INDUSTRY_COPPER` | 6 | Cuivre |
| `BMT5_INDUSTRY_GOLD` | 7 | Or |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Bois et produits du bois |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Métaux industriels |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Métaux précieux |
| `BMT5_INDUSTRY_PAPER` | 11 | Papier |
| `BMT5_INDUSTRY_SILVER` | 12 | Argent |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Produits chimiques spécialisés |
| `BMT5_INDUSTRY_STEEL` | 14 | Acier |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Publicité |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Radiodiffusion |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Jeux vidéo et multimédia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Divertissement |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Contenu Internet |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Édition |
| `BMT5_INDUSTRY_TELECOM` | 21 | Télécommunications |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Fabrication de vêtements |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Vente au détail de vêtements |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Constructeurs automobiles |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Pièces automobiles |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Concessionnaires automobiles |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Grands magasins |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Chaussures et accessoires |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Ameublement |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Jeux d'argent |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Vente au détail de produits de bricolage |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Commerce de détail en ligne |
| `BMT5_INDUSTRY_LEISURE` | 33 | Loisirs |
| `BMT5_INDUSTRY_LODGING` | 34 | Hébergement |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Produits de luxe |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Emballages et conteneurs |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Services aux particuliers |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Véhicules de loisirs |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Construction résidentielle |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Complexes hôteliers et casinos |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restaurants |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Commerce de détail spécialisé |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Fabrication textile |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Services de voyage |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Boissons - Brasseries |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Boissons - Non alcoolisées |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Boissons - Établissements vinicoles |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Confiseries |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Magasins discount |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Éducation et formation |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Produits agricoles |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Distribution alimentaire |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Épiceries |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Produits ménagers |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Aliments conditionnés |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tabac |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Forage pétrolier et gazier |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Exploration et production de pétrole et de gaz |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Équipements pétroliers et gaziers |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Pétrole et gaz intégrés |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Transport et stockage de pétrole et de gaz |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Raffinage du pétrole et du gaz |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Charbon thermique |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uranium |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Fonds négocié en bourse (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Gestion d'actifs |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Banques - Diversifiées |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Banques - Régionales |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Marchés de capitaux |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Fonds fermé - Dette |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Fonds fermé - Actions |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Fonds fermé - Étranger |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Services de crédit |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Conglomérat financier |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Données et bourses financières |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Courtiers en assurance |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Assurance - Diversifiée |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Assurance - Vie |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Assurance - Dommages |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Assurance - Réassurance |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Assurance - Spécialisée |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Financement hypothécaire |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Sociétés écrans |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biotechnologie |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostics et recherche |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Fabricants de médicaments - Généralistes |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Fabricants de médicaments - Spécialisés |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Régimes de santé |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Services d'information sur la santé |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Établissements de soins médicaux |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Dispositifs médicaux |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribution de produits médicaux |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Instruments et fournitures médicaux |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Détaillants pharmaceutiques |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Aérospatiale et défense |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Compagnies aériennes |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Aéroports et services aériens |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Produits et équipements de construction |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Équipements et fournitures de bureau |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Conglomérats |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Services de conseil |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Équipements et pièces électriques |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Ingénierie et construction |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Machines agricoles et lourdes |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Distribution industrielle |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Exploitation d'infrastructures |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Services de fret et de logistique |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Transport maritime |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Fabrication métallique |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Contrôle de la pollution et traitement |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Chemins de fer |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Services de location et de crédit-bail |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Services de sécurité et de protection |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Services aux entreprises spécialisés |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Machines industrielles spécialisées |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Services de recrutement et d'emploi |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Outils et accessoires |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Transport routier |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Gestion des déchets |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Immobilier - Promotion |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Immobilier - Diversifié |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Services immobiliers |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Diversifié |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Établissements de santé |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hôtels et motels |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industriel |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Hypothécaire |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Bureaux |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Résidentiel |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Commerce de détail |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Spécialisé |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Équipements de communication |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Matériel informatique |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Électronique grand public |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Composants électroniques |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribution d'électronique et d'informatique |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Services de technologies de l'information |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Instruments scientifiques et techniques |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Équipements et matériaux pour semi-conducteurs |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Semi-conducteurs |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Logiciels - Applications |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Logiciels - Infrastructure |
| `BMT5_INDUSTRY_SOLAR` | 143 | Énergie solaire |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Services publics - Diversifiés |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Services publics - Producteurs d'énergie indépendants |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Services publics - Renouvelables |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Services publics - Électricité réglementée |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Services publics - Gaz réglementé |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Services publics - Eau réglementée |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Premier des services publics (marqueur de plage) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Dernier des services publics (marqueur de plage) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (pour le champ `option_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Option européenne - exercice uniquement à l'expiration |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Option américaine - exercice à tout moment |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (pour le champ `option_right`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Option Call - droit d'acheter |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Option Put - droit de vendre |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (pour le champ `order_gtc_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Ordres Good Till Cancelled autorisés |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Ordres journaliers uniquement |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Journaliers hors stops |

### `BMT5_ENUM_ORDER_TYPE` (pour le champ `order_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordre d'achat au marché |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordre de vente au marché |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordre en attente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordre en attente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordre en attente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordre en attente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordre en attente Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordre en attente Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordre Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (pour le champ `sector`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Secteur non défini |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Matériaux de base |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Services de communication |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Consommation cyclique |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Consommation défensive |
| `BMT5_SECTOR_CURRENCY` | 5 | Devises |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Cryptomonnaies |
| `BMT5_SECTOR_ENERGY` | 7 | Énergie |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finance |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Santé |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industrie |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Immobilier |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Technologie |
| `BMT5_SECTOR_UTILITIES` | 13 | Services publics |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (pour le champ `swap_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Aucun swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swaps en points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swaps dans la devise de base du symbole |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swaps dans la devise de marge |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swaps dans la devise du dépôt |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swaps dans la devise de profit |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Intérêt annuel à partir du prix actuel |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Intérêt annuel à partir du prix d'ouverture |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Réouverture au prix actuel |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Réouverture au prix Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (pour le champ `swap_rollover_3days`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Dimanche |
| `BMT5_MONDAY` | 1 | Lundi |
| `BMT5_TUESDAY` | 2 | Mardi |
| `BMT5_WEDNESDAY` | 3 | Mercredi |
| `BMT5_THURSDAY` | 4 | Jeudi |
| `BMT5_FRIDAY` | 5 | Vendredi |
| `BMT5_SATURDAY` | 6 | Samedi |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (pour le champ `trade_calc_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Mode Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex sans effet de levier |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | Indice CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD avec effet de levier |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Actions en bourse |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures en bourse |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Obligations en bourse |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Actions MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Obligations MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Garantie de service |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (pour le champ `trade_exe_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Exécution sur demande |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Exécution instantanée |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Exécution au marché |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Exécution en bourse |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (pour le champ `trade_mode`)

**Constantes Python :**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Trading désactivé |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Positions longues uniquement autorisées |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Positions courtes uniquement autorisées |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Clôture uniquement |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Mode de trading complet |

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Méthode RECOMMANDÉE :** c'est la manière la plus efficace d'obtenir les données du symbole - un seul appel renvoie plus de 100 champs.
* **Performance :** obtenir tous les paramètres en un seul appel est nettement plus rapide que plusieurs appels `symbol_info_*`.
* **Construction de la requête :** créez un objet `SymbolParamsManyRequest` et définissez les champs souhaités.
* **Requête pour un seul symbole :** définissez `symbol_name` dans la requête pour obtenir les données d'un symbole spécifique.
* **Requête pour tous les symboles :** laissez `symbol_name` vide pour obtenir tous les symboles.
* **Pagination :** utilisez `page_number` et `items_per_page` pour les grandes listes de symboles afin de contrôler la taille du payload.
* **Ordre de tri :** utilisez `sort_type` pour contrôler l'ordre des résultats (alphabétique ou par index MQL).
* **Accès aux champs :** accédez directement aux champs des objets `SymbolParameters` (par exemple, `info.bid`, `info.spread`).
* **Données complètes :** chaque `SymbolParameters` contient 112 champs, dont les prix, volumes, marges, swaps, horaires de session, etc.
* **Valeurs à zéro :** certains champs peuvent être à zéro s'ils ne s'appliquent pas au type de symbole.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir tous les paramètres d'un symbole (RECOMMANDÉ)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Créer une requête pour un seul symbole
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Obtenir tous les paramètres d'EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbole : {info.name}")
    print(f"Description : {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Décimales : {info.digits}")
    print(f"Taille du contrat : {info.trade_contract_size}")
    print(f"Valeur du tick : {info.trade_tick_value}")
    print(f"Volume min : {info.volume_min}")
    print(f"Volume max : {info.volume_max}")
    print(f"Pas de volume : {info.volume_step}")
    print(f"Swap long : {info.swap_long}")
    print(f"Swap short : {info.swap_short}")
```

### 2) Obtenir tous les symboles avec pagination

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Créer une requête avec pagination
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Obtenir la première page
data = await account.symbol_params_many(request)

print(f"Total de symboles : {data.symbols_total}")
print(f"Récupérés : {len(data.symbol_infos)} symboles sur la page {data.page_number}")
print(f"Éléments par page : {data.items_per_page}")

# Afficher les 10 premiers symboles
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Parcourir toutes les pages

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Récupère tous les symboles à l'aide de la pagination"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Créer une requête pour la page actuelle
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Obtenir la page
        data = await account.symbol_params_many(request)

        # Ajouter les symboles à la liste
        all_symbols.extend(data.symbol_infos)

        print(f"Page {page_number} : {len(data.symbol_infos)} symboles récupérés")

        # Vérifier si tous les symboles ont été obtenus
        if len(all_symbols) >= data.symbols_total:
            break

        # Vérifier si cette page était vide
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total de symboles récupérés : {len(all_symbols)}")
    return all_symbols

# Utilisation
symbols = await get_all_symbols(account)
```

### 4) Comparer les spreads entre symboles

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenir tous les symboles
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Trier par spread (du plus bas au plus haut)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symboles avec les spreads les plus bas :")
print(f"{'Symbole':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Trouver des symboles négociables selon des critères spécifiques

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenir tous les symboles
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filtrer selon les critères
tradeable = []
for info in data.symbol_infos:
    # Vérifier si le symbole respecte les critères de trading
    if (info.spread < 50 and
        info.volume_min <= 0.01 and
        info.volume_max >= 1.0 and
        info.trade_contract_size > 0):

        tradeable.append({
            'name': info.name,
            'spread': info.spread,
            'min_volume': info.volume_min,
            'max_volume': info.volume_max,
            'contract_size': info.trade_contract_size
        })

print(f"{len(tradeable)} symboles négociables trouvés :")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"VolMin={symbol['min_volume']}, VolMax={symbol['max_volume']}")
```

### 6) Construire un tableau comparatif de symboles

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenir des symboles spécifiques
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Valeur du tick : {info.trade_tick_value}")
        print(f"  Taille du contrat : {info.trade_contract_size}")
        print(f"  Volume min/max : {info.volume_min} / {info.volume_max}")
        print(f"  Swap long/short : {info.swap_long} / {info.swap_short}")
        print(f"  Marge initiale : {info.margin_initial}")
```

### 7) Obtenir des symboles avec un timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Créer la requête
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Définir la date limite
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}: Bid={info.bid}, Ask={info.ask}")

except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

### 8) Calculer les coûts de trading à partir des paramètres du symbole

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Calcule le coût du spread et l'exigence de marge"""

    # Obtenir les paramètres du symbole
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbole {symbol} introuvable")
        return

    info = data.symbol_infos[0]

    # Calculer le coût du spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Exigence de marge
    margin_initial = info.margin_initial

    print(f"\nCoûts de trading de {symbol} (Volume : {volume}) :")
    print(f"  Spread: {spread_points} points")
    print(f"  Coût du spread : ${spread_cost:.2f}")
    print(f"  Marge initiale : ${margin_initial:.2f}")
    print(f"  Valeur du tick : ${tick_value:.2f}")
    print(f"  Taille du contrat : {info.trade_contract_size}")
    print(f"  Devise : {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Utilisation
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Voir aussi

* [symbol_info_double](./symbol_info_double.md) - Obtenir une seule propriété double
* [symbol_info_integer](./symbol_info_integer.md) - Obtenir une seule propriété integer
* [symbol_info_string](./symbol_info_string.md) - Obtenir une seule propriété string
* [symbol_info_tick](./symbol_info_tick.md) - Obtenir les données du tick actuel
* [symbol_name](./symbol_name.md) - Obtenir le nom d'un symbole par index
