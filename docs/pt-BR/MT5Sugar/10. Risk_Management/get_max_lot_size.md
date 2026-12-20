# Obter Tamanho Máximo de Lot (`get_max_lot_size`)

> **Método Sugar:** Retorna o tamanho máximo de posição permitido para o símbolo de trading.

**Informações da API:**

* **Método:** `sugar.get_max_lot_size(symbol)`
* **Retorna:** Volume máximo em lots (float)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (ex.: "EURUSD") |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `float` | Volume máximo em lots (ex.: 100.0 para a maioria dos pares forex) |

---

## 🏛️ Essencial

**O que faz:**

- Recupera o tamanho máximo de lot permitido pelo broker
- Restrição específica do símbolo
- Essencial para a validação de volume
- Parte dos parâmetros de trading do símbolo

**Comportamentos-chave:**

- Retorna o máximo definido pelo broker
- Tipicamente 100.0 lots para os majors do forex
- Pode variar por tipo de símbolo
- Exceder esse limite causa a rejeição da ordem
- Igual a SymbolInfo.volume_max

---

## ⚡ Nos bastidores

```
MT5Sugar.get_max_lot_size()
    ↓ chama
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ chama
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ Terminal MT5
    ↓ retorna o volume máximo
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_symbol_double() com a propriedade SYMBOL_VOLUME_MAX
2. O Service encaminha para Account.symbol_info_double()
3. O Account envia a solicitação gRPC com o enum da propriedade
4. O Terminal recupera o volume máximo para o símbolo
5. Retorna o valor float (lots máximos)

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Quando usar

**Use `get_max_lot_size()` quando:**

- Validar tamanhos grandes de posição
- Construir validadores de tamanho de posição
- Verificar limites de trading
- Limitar (clamp) volumes calculados
- Construir sistemas de gerenciamento de risco

**Não use quando:**

- Já tiver o SymbolInfo (use info.volume_max)
- Operar posições pequenas (improvável atingir o limite)
- O máximo estiver fixo no código e for conhecido
- Não estiver validando volumes

---

## 🔗 Exemplos

### Exemplo 1: Verificar o Tamanho Máximo de Lot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Tamanhos máximos de lot:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Saída:
# Tamanhos máximos de lot:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Exemplo 2: Validar o Volume Antes de Operar

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Grande demais

    # Obtém o máximo
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERRO: {desired_volume} lots excede o máximo de {max_volume}")
        print(f"Reduzindo para o máximo: {max_volume}")
        desired_volume = max_volume

    # Agora é seguro operar
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Ordem colocada: {ticket} ({desired_volume} lots)")

# Saída:
# ERRO: 150.0 lots excede o máximo de 100.0
# Reduzindo para o máximo: 100.0
# Ordem colocada: 123456789 (100.0 lots)
```

### Exemplo 3: Limitar (Clamp) o Volume Calculado

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Calcula o tamanho da posição com base no risco
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Risco alto
        sl_pips=10  # SL apertado
    )

    print(f"Volume calculado: {calculated_volume} lots")

    # Obtém os limites
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Limita (clamp) ao intervalo
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume limitado para: {final_volume} lots")

    # Opera com o volume seguro
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Ordem colocada: {ticket}")

# Saída:
# Volume calculado: 200.0 lots
# Volume limitado para: 100.0 lots
# Ordem colocada: 123456789
```

---

## Armadilhas comuns

**Armadilha 1: Supor o mesmo máximo para todos os símbolos**
```python
# ERRO: O máximo varia por símbolo
max_forex = 100.0  # Fixo no código para forex

# Cripto pode ter um máximo diferente
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Pode falhar
```

**Solução:** Sempre busque dinamicamente
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Armadilha 2: Não verificar o mínimo também**
```python
# Verificando apenas o máximo
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Mas o mínimo pode ser 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Falha
```

**Solução:** Verifique tanto o mínimo quanto o máximo
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Armadilha 3: Exceder por um pequeno erro de arredondamento**
```python
# O cálculo pode exceder ligeiramente devido ao ponto flutuante
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# A comparação estrita falha
if calculated > max_vol:
    # Arredonda para baixo desnecessariamente
```

**Solução:** Arredonde ao volume step primeiro
```python
info = await sugar.get_symbol_info("EURUSD")

# Arredonda ao step
volume = round(calculated / info.volume_step) * info.volume_step

# Depois limita (clamp)
volume = min(volume, info.volume_max)
```

---

## Dicas profissionais

**Dica 1: Auxiliar validador de volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Valida e ajusta o volume às restrições."""
    info = await sugar.get_symbol_info(symbol)

    # Arredonda ao step
    volume = round(volume / info.volume_step) * info.volume_step

    # Limita (clamp) ao intervalo
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Uso
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Ajustado de {desired} para {safe_volume}")
```

**Dica 2: Obtenha todas as restrições de volume**
```python
async def get_volume_constraints(sugar, symbol):
    """Obtém todas as restrições relacionadas ao volume."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Uso
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Intervalo de volume: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Valores possíveis: {constraints['step_count']}")

# Saída:
# Intervalo de volume: 0.01 - 100.0
# Step: 0.01
# Valores possíveis: 9991
```

**Dica 3: Calculadora de volume seguro**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calcula o volume garantindo todas as restrições."""
    info = await sugar.get_symbol_info(symbol)

    # Arredonda ao step
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Limita (clamp) ao intervalo
    if volume < info.volume_min:
        print(f"Volume {desired_volume} abaixo do mínimo {info.volume_min}, usando o mínimo")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} acima do máximo {info.volume_max}, usando o máximo")
        volume = info.volume_max

    # Validação final
    if volume != desired_volume:
        print(f"Volume ajustado: {desired_volume} → {volume}")

    return volume

# Uso
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Saída: Volume 150.0 acima do máximo 100.0, usando o máximo
# Saída: Volume ajustado: 150.0 → 100.0
```

---

## 📚 Veja também

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Obter informações completas do símbolo (inclui volume_max)
- [calculate_position_size](calculate_position_size.md) - Calcular o tamanho da posição com risco
- [can_open_position](can_open_position.md) - Validar se a posição pode ser aberta
