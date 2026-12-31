const log = require('../modules/logger');

const API_INTERNAL_SERVICE = process.env.API_INTERNAL_SERVICE ?? 'http://localhost:8080/api';

async function registerAccount(userDiscordId, nickname) {
    try {
        const response = await fetch(`${API_INTERNAL_SERVICE}/accounts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userDiscordId,
                nickname
            })
        });

        const body = await response.json().catch(() => null);

        if (!response.ok) {
            return {
                ok: false,
                status: response.status,
                data: body
            }
        }

        return {
            ok: true,
            status: response.status,
            data: body
        }
    } catch (error) {
        log.error('Error de conexión: ' + error);
        return {
            ok: false,
            status: 500,
            data: {message: 'Ha habido un error en la conexión. Vuelva a intentarlo.'}
        }
    }
}

async function deleteAccount(userDiscordId) {
    try {
        const response = await fetch(`${API_INTERNAL_SERVICE}/accounts/${userDiscordId}`, {
            method: 'DELETE'
        });

        const body = await response.json().catch(() => null);

        if (!response.ok) {
            return {
                ok: false,
                status: response.status,
                data: body
            }
        }

        return {
            ok: true,
            status: response.status,
            data: body
        }
    } catch (error) {
        log.error('Error de conexión: ' + error);
        return {
            ok: false,
            status: 500,
            data: {message: 'Ha habido un error en la conexión. Vuelva a intentarlo.'}
        }
    }
}

async function updateAccount(userDiscordId, nickname) {
    try {
        const response = await fetch(`${API_INTERNAL_SERVICE}/accounts`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userDiscordId,
                nickname
            })
        });

        const body = await response.json().catch(() => null);

        if (!response.ok) {
            return {
                ok: false,
                status: response.status,
                data: body
            }
        }

        return {
            ok: true,
            status: response.status,
            data: body
        }
    } catch (error) {
        log.error('Error de conexión: ' + error);
        return {
            ok: false,
            status: 500,
            data: {message: 'Ha habido un error en la conexión. Vuelva a intentarlo.'}
        }
    }
}


module.exports = { registerAccount, deleteAccount, updateAccount };