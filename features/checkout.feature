# language: es
@checkout
Característica: Proceso de compra en Sauce Demo
  Como cliente de Sauce Demo
  Quiero iniciar sesión, agregar productos al carrito y completar una compra
  Para poder adquirir los productos que necesito

  @smoke
  Escenario: Compra exitosa de un producto
    Dado que el usuario inicia sesión con el usuario "estandar"
    Y el usuario agrega el producto "Sauce Labs Backpack" al carrito
    Cuando el usuario va a la página del carrito
    Y el usuario procede al checkout
    Y el usuario completa los datos de envío
    Y el usuario continúa a la página de resumen de la compra
    Y el usuario finaliza la compra
    Entonces el usuario debería ver el mensaje de confirmación "Thank you for your order!"
