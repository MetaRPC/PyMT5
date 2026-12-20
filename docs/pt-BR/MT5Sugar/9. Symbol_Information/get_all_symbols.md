# Obter todos os símbolos (`get_all_symbols`)

> **Método Sugar:** Retorna a lista completa de todos os símbolos de trading disponíveis.

**Informações da API:**

* **Método:** `sugar.get_all_symbols()`
* **Retorna:** Lista de nomes de símbolos (strings)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Parâmetros de entrada

Nenhum parâmetro necessário.

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `List[str]` | Lista com todos os nomes de símbolos disponíveis (por exemplo, ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Essencial

**O que faz:**

- Obtém a lista completa de todos os símbolos disponíveis no broker
- Usa busca em lote otimizada com paginação
- Retorna 100 símbolos por página
- Mais eficiente do que consultas individuais por símbolo

**Comportamentos principais:**

- Trata a paginação automaticamente
- Retorna TODOS os símbolos (não apenas os visíveis)
- Busca 100 símbolos por solicitação
- Pode retornar centenas de símbolos
- Retorna apenas os nomes dos símbolos (não as informações completas)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_all_symbols()
    ↓ itera com paginação (100 por página)
    ↓ chama
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ chama
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extrai os nomes dos símbolos de SymbolParams
```

**Cadeia de chamadas:**

1. O Sugar inicia o laço de paginação (page=1, size=100)
2. O Sugar chama Service.get_symbol_params_many() sem filtro
3. O Service encaminha para Account.symbol_params_many()
4. O Account envia a solicitação gRPC ao terminal
5. O Sugar extrai o nome de cada SymbolParams
6. Continua a paginação até buscar todos os símbolos
7. Retorna a lista completa de nomes de símbolos

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Quando usar

**Use `get_all_symbols()` quando:**

- Construir uma interface de seleção de símbolos
- Varrer todos os símbolos em busca de oportunidades
- Validar listas de símbolos
- Descobrir instrumentos disponíveis
- Implementar autocompletar de símbolos

**Não use quando:**

- Precisar apenas de símbolos específicos (defina-os diretamente no código)
- Precisar apenas de pares forex (use uma abordagem com filtro)
- Precisar das informações completas do símbolo (use `get_symbol_info()`)
- Verificar se um único símbolo existe (use `is_symbol_available()`)

---

## 🔗 Exemplos

### Exemplo 1: Listar todos os símbolos disponíveis

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obter todos os símbolos
    symbols = await sugar.get_all_symbols()

    print(f"Total de símbolos disponíveis: {len(symbols)}")
    print(f"Primeiros 10 símbolos: {symbols[:10]}")

# Saída:
# Total de símbolos disponíveis: 358
# Primeiros 10 símbolos: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Exemplo 2: Encontrar apenas pares forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obter todos os símbolos
    all_symbols = await sugar.get_all_symbols()

    # Códigos de moeda forex comuns
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtrar pares forex (ambas as moedas na lista comum)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Pares forex: {len(forex_pairs)}")
    print(forex_pairs)

# Saída:
# Pares forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Exemplo 3: Buscar símbolos específicos

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obter todos os símbolos
    all_symbols = await sugar.get_all_symbols()

    # Encontrar símbolos de ouro
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Símbolos de ouro: {gold_symbols}")

    # Encontrar pares com EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Pares com EUR ({len(eur_pairs)}): {eur_pairs}")

    # Encontrar cripto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Cripto: {crypto}")
```

---

## Armadilhas comuns

**Armadilha 1: Esperar resultados ordenados**
```python
# Os símbolos podem não estar em ordem alfabética
symbols = await sugar.get_all_symbols()
# A ordem depende da resposta do broker
```

**Solução:** Ordene manualmente se necessário
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Armadilha 2: Não armazenar os resultados em cache**
```python
# Buscar todos os símbolos repetidamente é lento
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Lento!
    # Fazer algo com os símbolos
```

**Solução:** Armazene a lista em cache
```python
# Buscar uma vez
symbols_cache = await sugar.get_all_symbols()

# Usar a lista em cache
for i in range(10):
    # Usar symbols_cache
    pass
```

**Armadilha 3: Presumir que todos os símbolos são negociáveis**
```python
# Nem todos os símbolos podem estar negociáveis no momento
symbols = await sugar.get_all_symbols()

# Alguns podem estar desativados ou restritos
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Pode falhar!
```

**Solução:** Verifique se o símbolo é negociável primeiro
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Verificar disponibilidade
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Agora é seguro operar
        pass
```

---

## Dicas de especialista

**Dica 1: Armazene os símbolos em cache com TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Obter os símbolos com cache de 1 hora."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Uso
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Dica 2: Agrupe os símbolos por tipo**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Agrupar os símbolos em categorias."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Provavelmente forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} símbolos")
```

**Dica 3: Crie um autocompletar de símbolos**
```python
async def autocomplete_symbol(prefix: str):
    """Autocompletar nomes de símbolos."""
    all_symbols = await sugar.get_all_symbols()

    # Encontrar correspondências
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Retornar as 10 principais correspondências

# Uso
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Veja também

- [get_symbol_info](get_symbol_info.md) - Obter os parâmetros completos do símbolo
- [is_symbol_available](is_symbol_available.md) - Verificar se um símbolo existe
- [get_symbol_digits](get_symbol_digits.md) - Obter o número de casas decimais do símbolo
