# Pode Abrir Posição (`can_open_position`)

> **Método Sugar:** Valida se uma posição pode ser aberta com os parâmetros especificados.

**Informações da API:**

* **Método:** `sugar.can_open_position(symbol, volume)`
* **Retorna:** Tupla de (can_open: bool, reason: str)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (ex.: "EURUSD") |
| `volume` | `float` | Sim | - | Volume da posição em lots |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `Tuple[bool, str]` | Primeiro elemento: True se puder abrir, False caso contrário. Segundo elemento: string com o motivo ("OK" ou descrição do erro) |

---

## 🏛️ Essencial

**O que faz:**

- Valida a ordem antes da colocação real
- Verifica os requisitos de margem
- Verifica a disponibilidade do símbolo
- Verifica as restrições de volume
- Retorna o resultado da validação com o motivo

**Comportamentos-chave:**

- Simula uma ordem BUY ao preço ASK atual
- NÃO coloca a ordem de fato
- Usa a função order_check do MT5
- Retorna a tupla (success, message)
- Código de retorno 0 = OK
- Código diferente de zero = validação falhou

---

## ⚡ Nos bastidores

```
MT5Sugar.can_open_position()
    ↓ chama
MT5Service.get_symbol_tick(symbol)
    ↓ cria MrpcMqlTradeRequest (BUY no ASK)
    ↓ envolve em OrderCheckRequest
    ↓ chama
MT5Service.check_order(request)
    ↓ chama
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ o Terminal MT5 valida a ordem
    ↓ retorna (returned_code, comment)
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_symbol_tick() para o preço atual
2. O Sugar cria MrpcMqlTradeRequest com ordem BUY
3. O Sugar envolve a solicitação em OrderCheckRequest
4. O Sugar chama Service.check_order()
5. O Service encaminha para Account.order_check()
6. O Account envia a solicitação de verificação de ordem por gRPC
7. O Terminal valida os parâmetros da ordem
8. Retorna o resultado com código e comment
9. O Sugar retorna a tupla (success: bool, reason: str)

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Quando usar

**Use `can_open_position()` quando:**
- Validar ordens antes da colocação
- Verificar a disponibilidade de margem
- Fazer verificações prévias (pre-flight) em sistemas de trading
- Prevenir erros
- Construir aplicações de trading seguras

**Não use quando:**
- Já estiver confiante de que a ordem terá sucesso
- O desempenho for crítico (adiciona uma chamada extra)
- A validação da ordem for redundante
- Estiver testando com conta demo

---

## 🔗 Exemplos

### Exemplo 1: Validar Antes de Abrir

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Verifica se pode abrir
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validação aprovada: {reason}")

        # Seguro para abrir
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordem aberta: {ticket}")
    else:
        print(f"Não é possível abrir a posição: {reason}")

# Saída:
# Validação aprovada: OK
# Ordem aberta: 123456789
```

### Exemplo 2: Verificar a Margem Antes de Operar

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Quer abrir uma posição grande
    desired_volume = 10.0

    # Verifica se é possível
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Não é possível abrir {desired_volume} lots: {reason}")

        # Tenta um tamanho menor
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Pode abrir {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Aberta: {ticket}")
                break
    else:
        print(f"Pode abrir os {desired_volume} lots completos")

# Saída:
# Não é possível abrir 10.0 lots: Check failed: code=1
# Pode abrir 2.0 lots
# Aberta: 123456789
```

### Exemplo 3: Validar Múltiplos Símbolos

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Verifica múltiplos símbolos
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Verificando quais símbolos podem ser operados:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nOperáveis ({len(tradable)}): {tradable}")
    print(f"Não operáveis ({len(not_tradable)}): {not_tradable}")
```

---

## Armadilhas comuns

**Armadilha 1: Esperar mensagens de erro detalhadas**
```python
# ERRO: A string do motivo pode não ser muito descritiva
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Pode ser apenas "Check failed: code=1"
```

**Solução:** Verifique condições específicas separadamente
```python
# Verifica a margem separadamente
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Margem insuficiente: precisa de ${margin_needed:.2f}, tem ${free_margin:.2f}")
```

**Armadilha 2: Supor que a validação garante o sucesso**
```python
# A validação passou, mas a ordem ainda pode falhar
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # As condições de mercado podem mudar entre a verificação e a execução
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Ainda pode falhar
```

**Solução:** Trate os erros de ordem
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"A ordem falhou apesar da validação: {e}")
```

**Armadilha 3: Validar apenas ordens BUY**
```python
# can_open_position só verifica ordens BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Mas você pode querer abrir SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Solução:** A validação é agnóstica à direção para a margem
```python
# Para fins de margem, a validação de BUY/SELL é semelhante
# O volume e os requisitos de margem são os mesmos
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Qualquer direção deve funcionar
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Dicas profissionais

**Dica 1: Wrapper de trading seguro**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Abre uma posição BUY com validação."""
    # Valida primeiro
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Abre a posição
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Uso
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Aberta: {ticket}")
except ValueError as e:
    print(f"Erro: {e}")
```

**Dica 2: Encontre o volume máximo operável**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Encontra o volume máximo que pode ser aberto."""
    volume = start_volume

    # Busca binária pelo máximo
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Tenta a metade
        volume = volume / 2

    return 0.01  # Mínimo

# Uso
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume máximo: {max_vol} lots")
```

**Dica 3: Checklist de validação pré-trade**
```python
async def validate_trade(sugar, symbol, volume):
    """Validação completa do trade."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Verificação 1: O símbolo existe
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # Verificação 2: Pode abrir posição
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # Verificação 3: Verificação de margem
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# Uso
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validação: {message}")
print(f"Verificações: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Veja também

- [calculate_required_margin](calculate_required_margin.md) - Calcular a margem necessária
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Verificar a margem disponível
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Abrir posição BUY
- [calculate_position_size](calculate_position_size.md) - Calcular o tamanho de posição seguro
