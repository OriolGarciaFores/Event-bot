const CONSTANTS = require('../constants/constants.js');

module.exports = {
    FIELD_NAME_TANK : 'TANK ' + CONSTANTS.TANK,
    FIELD_NAME_DPS : 'DPS ' + CONSTANTS.DPS,
    FIELD_NAME_HEAL : 'HEAL ' + CONSTANTS.HEAL,
    FIELD_NAME_PARTICIPANTES : 'PARTICIPANTES',
    FIELD_PARTICIPANTES_TOTAL : '**Total:** ',
    FOOTER_TEXT : 'Creado por ',
    TITLE_HORARIO : 'HORARIO',
    INFO_ACCOUNT_REGISTERED: 'Se ha registrado la cuenta correctamente.',
    INFO_ACCOUNT_UPDATED: 'Se ha actualizado los datos de la cuenta.',
    INFO_ACCOUNT_DELETED: 'Se ha eliminado la cuenta.',
    INFO_GIF_CREATED: 'Se ha añadido el gif',
    ERROR_ADD_USER_EVENT : 'Error, no es posible añadir el usuario en este tipo de evento.',
    ERROR_REMOVE : 'Error, no es posible ejecutar el comando /remove. No se encuentra el elemento que se desea eliminar.',
    ERROR_ACCOUNT_COMAND : 'No existe el comando indicado.',
    ERROR_ACCOUNT_DUPLICATE: 'Error: La cuenta ya existe.',
    ERROR_ACCOUNT_NOT_EXIST: 'Error: No estas registrado.',
    ERROR_GIF_CREATE: 'Error: No tienes cuenta registrada o ya existe un gif con el nombre indicado.',
    ERROR_GIF_DELETE: 'Error: No tienes cuenta registrada o no existe el gif en tu cuenta con el nombre indicado:'
}