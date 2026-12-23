# GPIO (plugin pin)

Controle de baixo nível dos pinos GPIO e do PWM da Raspberry Pi. O `Robot` (motores) usa este plugin por dentro; use-o diretamente só para ligar outros componentes, como LEDs, botões ou servos ligados direto à GPIO.

```python
from roverlib.plugins.pin import Pin, PinMode

with Pin(17, PinMode.DIGITAL_OUT) as led:
    led.on()
```

O trabalho é feito por um módulo nativo em C++ (`_pin_native`), compilado durante o `pip install` na Raspberry Pi. A classe `Pin` em Python repassa os comandos para ele. No PC, ou na Raspberry Pi sem o módulo compilado, o plugin continua importável, mas criar um `Pin` ou chamar `gpio_base()` gera `PinNotAvailable`. Os erros do módulo nativo (pino inválido, modo errado, valor fora da faixa) chegam como `RuntimeError`.

A explicação de como ele foi implementado e compilado está no [README do plugin pin](https://github.com/Rover-Project/Rover/tree/main/roverlib/src/roverlib/plugins/pin).

## Disponibilidade

| Nome | Tipo | Descrição |
|---|---|---|
| `HARDWARE_AVAILABLE` | `bool` | `True` se o módulo nativo foi carregado (Raspberry Pi com o módulo compilado). |
| `NATIVE_IMPORT_ERROR` | `ImportError` ou `None` | Motivo da falha ao carregar o módulo nativo, para diagnóstico. |
| `is_raspberry_pi()` | função | Indica se o código está rodando em uma Raspberry Pi. |
| `has_pio_pwm(pino)` | função | Indica se o pino tem PWM por hardware pelo overlay `pwm-pio` (Raspberry Pi 5). |
| `gpio_base()` | função | Número do pino BCM 0 no sysfs (Pi 5: 571; Pi 4: 512). |

```python
from roverlib.plugins.pin import HARDWARE_AVAILABLE, NATIVE_IMPORT_ERROR

if not HARDWARE_AVAILABLE:
    print("GPIO indisponível:", NATIVE_IMPORT_ERROR)
```

## PinMode

| Valor | Uso |
|---|---|
| `PinMode.DIGITAL_IN` | Entrada digital: `read()`. |
| `PinMode.DIGITAL_OUT` | Saída digital: `on()`, `off()`, `write()`; também aceita `pwm()` (PWM por software). |
| `PinMode.PWM` | PWM por hardware: `pwm()`. Nos pinos 12, 13, 18 e 19 ou, na Raspberry Pi 5, em até 4 pinos com o overlay `pwm-pio` (veja [PWM dos motores](../pwm-motores.md)). |

Na Raspberry Pi, `PinMode` vem do módulo nativo; sem ele, é usada uma versão em Python com os mesmos nomes e valores, documentada abaixo.

::: roverlib.plugins.pin.pin.PinMode

## Pin

::: roverlib.plugins.pin.pin.Pin

## Exemplos

```python
from roverlib.plugins.pin import Pin, PinMode

with Pin(4, PinMode.DIGITAL_IN) as botao:       # entrada digital
    print(botao.read())                         # 0 ou 1

with Pin(18, PinMode.PWM) as servo:             # servo ligado direto à GPIO
    servo.pwm(0.075)                            # 1,5 ms a 50 Hz: posição central
```

### Pinos com PWM por hardware

Os pinos 12, 13, 18 e 19 precisam de um overlay no `/boot/firmware/config.txt` (ex.: `dtoverlay=pwm-2chan`). Na Pi 4 e anteriores, 12 e 18 dividem o mesmo canal, assim como 13 e 19, e não podem ter sinais diferentes ao mesmo tempo. Na Pi 5, os quatro são independentes. Para usar outros pinos, veja [PWM dos motores](../pwm-motores.md).

### Permissão negada

O usuário precisa estar no grupo `gpio`. O `rover_setup.sh` faz isso; à mão, rode o comando abaixo e entre de novo na sessão:

```bash
sudo usermod -aG gpio $USER
```

## Pino simulado

O `VirtualPin` tem os mesmos métodos do `Pin` e funciona em qualquer computador. Ele imprime as mudanças e gera os mesmos erros de uso. Em uma entrada, `set_input()` faz o papel do botão:

```python
from roverlib.plugins.pin import HARDWARE_AVAILABLE, Pin, PinMode, VirtualPin

Pino = Pin if HARDWARE_AVAILABLE else VirtualPin    # o mesmo programa no PC e no Rover

with Pino(22, PinMode.DIGITAL_OUT) as led:
    led.on()
```

::: roverlib.plugins.pin.virtual.VirtualPin

## Interface

::: roverlib.plugins.pin.interface.PinInterface

## Funções

::: roverlib.plugins.pin.pin.gpio_base

::: roverlib.plugins.pin.pin.has_pio_pwm

::: roverlib.plugins.pin.pin.is_raspberry_pi

## Exceção

::: roverlib.plugins.pin.exceptions.PinNotAvailable
