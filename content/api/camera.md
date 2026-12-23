# Câmera

Use `open_camera()` (ou a seção `camera:` do `config.yaml`) para obter a câmera certa automaticamente: `AfCamera` (uma `Camera` com controle de foco) na Raspberry Pi, `Webcam` no PC.

Para escolher o foco e ajustar a imagem, veja o guia [Câmera e foco](../camera.md). Como ela foi implementada está no [README do plugin de câmera](https://github.com/Rover-Project/Rover/tree/main/roverlib/src/roverlib/plugins/camera).

::: roverlib.plugins.camera.factory.open_camera

::: roverlib.plugins.camera.interface.CameraInterface

::: roverlib.plugins.camera.camera.Camera

::: roverlib.plugins.camera.auto_focus.AfCamera

### Modos e velocidade do foco

Usados nos parâmetros `afMode` e `afSpeed` da `AfCamera` e nos métodos `set_afMode()` e `set_afSpeed()`.

```python
from roverlib.plugins.camera.auto_focus import AfCamera, AfModeEnum, AfSpeedEnum

cam = AfCamera(height=720, width=1280, afMode=AfModeEnum.Auto, afSpeed=AfSpeedEnum.Fast)
```

::: roverlib.plugins.camera.auto_focus.AfModeEnum

::: roverlib.plugins.camera.auto_focus.AfSpeedEnum

::: roverlib.plugins.camera.webcam.Webcam

::: roverlib.plugins.camera.formats.CameraFormat
