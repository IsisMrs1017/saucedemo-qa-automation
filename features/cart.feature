# language: es
@cart
Característica: Carrito de compras en Sauce Demo
  Como cliente de Sauce Demo
  Quiero agregar y quitar productos del carrito
  Para preparar mi compra antes de pagar

  Antecedentes:
    Dado que el usuario inicia sesión con el usuario "estandar"

  @smoke
  Escenario: Agregar un producto al carrito
    Cuando el usuario agrega el producto "Sauce Labs Backpack" al carrito
    Entonces el contador del carrito debería mostrar "1"

  Escenario: Agregar varios productos al carrito
    Cuando el usuario agrega el producto "Sauce Labs Backpack" al carrito
    Y el usuario agrega el producto "Sauce Labs Bike Light" al carrito
    Entonces el contador del carrito debería mostrar "2"

  Escenario: Verificar los productos agregados en la página del carrito
    Dado que el usuario agrega el producto "Sauce Labs Backpack" al carrito
    Cuando el usuario va a la página del carrito
    Entonces el producto "Sauce Labs Backpack" debería aparecer en el carrito con precio "$29.99" y cantidad "1"

  Escenario: Remover un producto del carrito
    Dado que el usuario agrega el producto "Sauce Labs Backpack" al carrito
    Y el contador del carrito debería mostrar "1"
    Cuando el usuario remueve el producto "Sauce Labs Backpack" del carrito
    Entonces el contador del carrito debería mostrar "0"
