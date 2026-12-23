# Câmera e foco

O Rover usa uma Arducam IMX519, com lente motorizada (autofoco). No PC, a webcam ocupa o lugar dela. O programa é o mesmo:

```python
from roverlib import Rover

with Rover.from_config("config.yaml") as rover:
    frame = rover.camera.get_frame()     # imagem em BGR, pronta para o OpenCV
    print(frame.shape)                   # (480, 640, 3)
```

Para isso, o `config.yaml` precisa da seção `camera:`. Vazia, ela usa os valores padrão.

## Qual câmera é usada

| Onde | Classe | Foco |
|---|---|---|
| Raspberry Pi com a Picamera2 | `AfCamera` | contínuo, manual ou por pedido, se o módulo tiver autofoco |
| PC, ou `webcam: true` | `Webcam` | não é controlado pela RoverLib |

A `AfCamera` é uma `Camera` com controle de foco. Ela também funciona com módulos de foco fixo, como o Camera Module 2.

## Configuração

```yaml
camera:
  width: 1280
  height: 720
  fps: 30
  vertical_flip: false
  horizontal_flip: false
  format: bgr
  focus: continuous
```

Todas as opções estão em [Configuração](configuracao.md).

## Escolhendo o foco

| `focus` | Comportamento | Quando usar |
|---|---|---|
| `continuous` (padrão) | a câmera reajusta sozinha | o Rover se move e as distâncias mudam |
| número | lente fixa nessa posição | o objeto fica sempre a uma distância parecida; a imagem não oscila |
| `manual` | lente parada; o programa a move | você quer controlar o foco no código |

O número é dado em **dioptrias**, que é 1 dividido pela distância em metros:

| Distância | `focus` |
|---|---|
| infinito | `0` |
| 1 m | `1` |
| 50 cm | `2` |
| 20 cm | `5` |
| 10 cm | `10` |

O foco real pode diferir um pouco da tabela, porque a lente pode não estar calibrada. Faça um ajuste fino olhando a imagem.

## Mudando o foco no programa

```python
cam = rover.camera

cam.focus_time(3)            # ajusta por 3 s e trava a lente (bloqueia o programa)
cam.set_focus_position(2)    # fixa o foco a 50 cm
cam.lock_focus()             # trava a lente onde ela está
cam.unlock_focus()           # volta ao foco contínuo
cam.autofocus_cycle()        # um único ajuste
```

Esses métodos não existem na `Webcam`. Para o mesmo programa rodar no PC e no robô, confira antes:

```python
if hasattr(cam, "has_autofocus") and cam.has_autofocus():
    cam.focus_time(3)
```

Em uma câmera de foco fixo, `has_autofocus()` devolve `False` e os métodos de foco lançam `AutofocusModeInvalid`.

!!! tip "Foco e visão computacional"
    O foco contínuo pode "respirar": a imagem desfoca por instantes enquanto a lente procura a posição. Se isso atrapalhar a detecção, use `focus_time()` no início do programa ou um valor fixo em `focus`.

## Ajustes de imagem

| O que | No `config.yaml` | No programa |
|---|---|---|
| Brilho (-1 a 1; neutro: 0) | `brightness` | `set_brightness()` |
| Contraste (0 a 32; neutro: 1) | `contrast` | `set_contrast()` |
| Saturação (0 a 32; neutro: 1) | `saturation` | `set_saturation()` |
| Formato de cor | `format` | `set_format()` |
| Exposição fixa | — | `set_exposure(expousure_us=10000, gain=2.0)` |
| Exposição automática | — | `enable_exposure()` |
| Corte da imagem | — | `set_region_interest((x, y, largura, altura))` |

Só o formato de cor funciona também na webcam. A exposição fixa evita que as cores mudem entre um frame e outro, o que ajuda na segmentação por cor.

## Foto e vídeo

Só na câmera da Raspberry Pi:

```python
cam.get_picture("foto.jpg")                       # abre uma janela; aperte "s" para salvar
cam.get_video("video.h264", t=10, preview=False)  # grava 10 s, sem janela
```

`get_picture()` e `preview=True` precisam de tela (monitor ou VNC). Para salvar um frame por SSH, use `cv2.imwrite("foto.jpg", cam.get_frame())`. Para converter o vídeo em `.mp4`: `ffmpeg -i video.h264 -c copy video.mp4`.

## Sem o `config.yaml`

`open_camera()` faz a mesma escolha automática e devolve a câmera já iniciada:

```python
from roverlib.plugins.camera import open_camera

cam = open_camera(height=720, width=1280, focus=2)
try:
    frame = cam.get_frame()
finally:
    cam.cleanup()
```

O `cleanup()` libera a câmera para outros programas. Com o `Rover` em um bloco `with`, isso é automático.

## Problemas comuns

A câmera não abre
:   Confira se ela aparece em `rpicam-hello --list-cameras` e se nenhum outro programa a está usando.

Apareceu "câmera da Raspberry Pi (picamera2) não disponível. Usando a webcam"
:   No PC, é o esperado. Na Raspberry Pi, a `picamera2` não foi encontrada: crie o ambiente virtual com `--system-site-packages` (veja [Instalação](instalacao.md)).

Apareceu "esta câmera tem foco fixo. A opção de foco foi ignorada"
:   O módulo não informa ter autofoco. Se for a IMX519 do Rover, confira a instalação do driver dela.

`AttributeError` ao chamar um método de foco
:   O programa está usando a `Webcam`. Use a verificação com `has_autofocus` mostrada acima.

A imagem está de cabeça para baixo
:   Use `vertical_flip: true` e `horizontal_flip: true`.

## Para saber mais

- [Câmera](api/camera.md), na referência da API.
- [Imagem e cor](aprender/aula3-imagem.md): como usar os frames para encontrar objetos.
- [Exemplos](exemplos.md): `continuousFocus` e `slideFocus`.
