import * as dotenv from 'dotenv';

dotenv.config();

export interface Credentials {
  username: string;
  password: string;
}

export const users: Record<string, Credentials> = {
  standard: {
    username: process.env.STANDARD_USER || 'standard_user',
    password: process.env.STANDARD_PASSWORD || 'secret_sauce',
  },
  lockedOut: {
    username: process.env.LOCKED_OUT_USER || 'locked_out_user',
    password: process.env.LOCKED_OUT_PASSWORD || 'secret_sauce',
  },
  invalid: {
    username: 'usuario_inventado',
    password: 'clave_incorrecta',
  },
};

/**
 * Mapea las claves de usuario usadas en los .feature (lenguaje de negocio)
 * a las claves de `users`, evitando credenciales hardcodeadas en los steps.
 */
export const userTypeMap: Record<string, keyof typeof users> = {
  estandar: 'standard',
  bloqueado: 'lockedOut',
  invalido: 'invalid',
};

export const errorMessages = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  invalidCredentials: 'Epic sadface: Username and password do not match any user in this service',
};

/**
 * Mapea las claves de tipo de error usadas en los .feature al mensaje real
 * mostrado por la aplicación, evitando repetir el texto en varios steps.
 */
export const errorTypeMap: Record<string, keyof typeof errorMessages> = {
  usuarioBloqueado: 'lockedOut',
  credencialesInvalidas: 'invalidCredentials',
};

export const checkoutInfo = {
  firstName: 'Isis',
  lastName: 'QA',
  postalCode: '00000',
};

export const confirmationMessage = 'Thank you for your order!';
