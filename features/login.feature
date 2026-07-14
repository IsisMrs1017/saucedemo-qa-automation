# language: es
@login
Característica: Inicio de sesión en Sauce Demo
  Como cliente de Sauce Demo
  Quiero iniciar sesión en la aplicación con mis credenciales
  Para poder acceder al catálogo de productos y comprar

  Antecedentes:
    Dado que el usuario está en la página de login de Sauce Demo

  @smoke
  Escenario: Login exitoso con un usuario estándar
    Cuando el usuario inicia sesión con el usuario "estandar"
    Entonces el usuario debería ver la página de productos

  @negative
  Esquema del escenario: Login fallido según el tipo de usuario
    Cuando el usuario inicia sesión con el usuario "<tipoUsuario>"
    Entonces el sistema debería mostrar el mensaje de error de tipo "<tipoError>"

    Ejemplos:
      | tipoUsuario | tipoError             |
      | bloqueado   | usuarioBloqueado      |
      | invalido    | credencialesInvalidas |
