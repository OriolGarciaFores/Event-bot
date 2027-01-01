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
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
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
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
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
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
        }
    }
}

async function createGif(request) {
    try {
        const { userDiscordId, title, url } = request;
        const response = await fetch(`${API_INTERNAL_SERVICE}/gifs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userDiscordId,
                title,
                url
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
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
        }
    }
}

async function deleteGif(id) {
    try {
        const response = await fetch(`${API_INTERNAL_SERVICE}/gifs/${id}`, {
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
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
        }
    }
}

async function findGifsCandidatesToDelete(userDiscordId, title) {
    try {
        const params = new URLSearchParams({
            title,
            userDiscordId
        });
        const response = await fetch(`${API_INTERNAL_SERVICE}/gifs?${params.toString()}`, {
            method: 'GET'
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
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
        }
    }
}

async function findGifByTitle(title) {
    try {
        const response = await fetch(`${API_INTERNAL_SERVICE}/gifs/search?title=${title}`);
        const body = await response.json().catch(() => null);

        return {
            ok: response.ok,
            status: response.status,
            data: body
        }
    } catch (error) {
        log.error('Error de conexión: ' + error);
        return {
            ok: false,
            status: 500,
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
        }
    }
}

async function findGifById(id) {
    try {
        const response = await fetch(`${API_INTERNAL_SERVICE}/gifs/${id}`);
        const body = await response.json().catch(() => null);

        return {
            ok: response.ok,
            status: response.status,
            data: body
        }
    } catch (error) {
        log.error('Error de conexión: ' + error);
        return {
            ok: false,
            status: 500,
            data: { message: 'Ha habido un error en la conexión. Vuelva a intentarlo.' }
        }
    }
}


module.exports = { registerAccount, deleteAccount, updateAccount, createGif, findGifByTitle, findGifById, findGifsCandidatesToDelete, deleteGif };