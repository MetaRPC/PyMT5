# Obter digits do símbolo (`get_symbol_digits`)

> **Método Sugar:** Retorna o número de casas decimais no preço do símbolo.

**Informações da API:**

* **Método:** `sugar.get_symbol_digits(symbol)`
* **Retorna:** Número de dígitos após a vírgula decimal (inteiro)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Default | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (por exemplo, "EURUSD") |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número de casas decimais (por exemplo, 5 para EURUSD, 3 para USDJPY, 2 para XAUUSD) |

---

## 🏛️ Essencial

**O que faz:**

- Obtém a precisão decimal dos preços do símbolo
- Essencial para a formatação de preços
- Usado em cálculos de preço
- Valor específico do broker

**Comportamentos principais:**

- Os principais pares forex normalmente têm 5 digits (EURUSD: 1.08432)
- Pares com JPY normalmente têm 3 digits (USDJPY: 149.385)
- Metais normalmente têm 2 digits (XAUUSD: 2043.50)
- Necessário para exibir o preço corretamente
- Usado em cálculos de arredondamento

---

## ⚡ Nos bastidores

```
MT5Sugar.get_symbol_digits()
    ↓ chama
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ chama
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ retorna o valor de digits
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_symbol_integer() com a propriedade SYMBOL_DIGITS
2. O Service encaminha para Account.symbol_info_integer()
3. O Account envia a solicitação gRPC com o enum da propriedade
4. O terminal recupera o valor de digits do símbolo
5. Retorna um inteiro (número de casas decimais)

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Quando usar

**Use `get_symbol_digits()` quando:**

- Formatar preços para exibição
- Arredondar preços para a precisão válida
- Calcular diferenças de preço
- Registrar valores de preço em log
- Construir validação de entrada de preços

**Não use quando:**

- Já tiver o SymbolInfo (use info.digits)
- Símbolos fixos no código com digits conhecidos
- Não precisar de formatação precisa
- Trabalhar com volumes (não com preços)

---

## 🔗 Exemplos

### Exemplo 1: Formatar preços corretamente

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Obter digits
        digits = await sugar.get_symbol_digits(symbol)

        # Obter o preço atual
        bid = await sugar.get_bid(symbol)

        # Formatar com a precisão correta
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Saída:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Exemplo 2: Arredondar o preço para a precisão válida

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # O usuário calcula um preço personalizado
    calculated_price = 1.084567890123  # Casas decimais em excesso

    # Obter a precisão válida
    digits = await sugar.get_symbol_digits(symbol)

    # Arredondar para a precisão válida
    valid_price = round(calculated_price, digits)

    print(f"Calculado: {calculated_price}")
    print(f"Arredondado ({digits} digits): {valid_price:.{digits}f}")

    # Agora é seguro usar na ordem
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Saída:
# Calculado: 1.084567890123
# Arredondado (5 digits): 1.08457
```

### Exemplo 3: Calcular o valor em pips

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obter dois preços
    price1 = 1.08432
    price2 = 1.08567

    # Obter digits para determinar o tamanho do pip
    digits = await sugar.get_symbol_digits(symbol)

    # Calcular a diferença
    diff = abs(price2 - price1)

    # Converter em pips com base nos digits
    if digits == 5 or digits == 3:
        # Precificação de 5 dígitos: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Precificação de 4 dígitos: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Preço 1: {price1:.{digits}f}")
    print(f"Preço 2: {price2:.{digits}f}")
    print(f"Diferença: {pips:.1f} pips")

# Saída:
# EURUSD (5 digits):
# Preço 1: 1.08432
# Preço 2: 1.08567
# Diferença: 13.5 pips
```

---

## Armadilhas comuns

**Armadilha 1: Fixar os digits no código**
```python
# ERRO: Os digits podem variar conforme o broker
price = 1.08432
formatted = f"{price:.5f}"  # Presume 5 digits

# Funciona para alguns brokers, falha para outros
```

**Solução:** Sempre busque dinamicamente
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Armadilha 2: Confundir digits com point**
```python
# ERRO: digits != valor do point
digits = await sugar.get_symbol_digits("EURUSD")  # Retorna 5

# Isto NÃO é o mesmo que point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Solução:** Use SymbolInfo para obter o point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Armadilha 3: Usar o separador decimal errado**
```python
# A localidade do sistema pode usar vírgula
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Pode exibir "1,08432" em algumas localidades

# O MT5 espera ponto, não vírgula
```

**Solução:** Force o separador de ponto
```python
# Sempre use ponto para o MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Ou use formatação explícita
formatted = "{:.{}f}".format(price, digits)
```

---

## Dicas de especialista

**Dica 1: Função auxiliar de formatação de preço**
```python
async def format_price(sugar, symbol, price):
    """Formatar o preço com a precisão correta para o símbolo."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Uso
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Dica 2: Validador de preço**
```python
async def validate_price_precision(sugar, symbol, price):
    """Verificar se o preço tem precisão válida."""
    digits = await sugar.get_symbol_digits(symbol)

    # Arredondar para a precisão válida
    rounded = round(price, digits)

    # Verificar se mudou
    if rounded != price:
        print(f"Aviso: Preço {price} arredondado para {rounded:.{digits}f}")
        return rounded

    return price

# Uso
price = 1.084567890  # Casas decimais em excesso
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Dica 3: Tabela de preços de múltiplos símbolos**
```python
async def price_table(sugar, symbols):
    """Exibir preços formatados para múltiplos símbolos."""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Uso
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Saída:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Veja também

- [get_symbol_info](get_symbol_info.md) - Obter as informações completas do símbolo (inclui digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Obter o preço BID atual
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Obter o preço ASK atual
