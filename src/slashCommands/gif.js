const constant = require('../constants/constants.js');
const log = require('../modules/logger');
const literal = require('../constants/literals.js');
const { isValidMediaUrl } = require('../modules/Utils.js');
const { MessageFlags, ActionRowBuilder, StringSelectMenuBuilder, ComponentType, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createGif, findGifByTitle, findGifById, findGifsCandidatesToDelete, deleteGif } = require('../api/client.js');
const color = require('../constants/colors.js');

module.exports = {
    slash: {
        name: 'gif',
        description: 'Comandos para gestionar gifs.',
        options: [
            {
                name: 'add',
                description: 'Añadir un gif',
                type: constant.SLASH_TYPE_SUB_COMMAND,
                options: [
                    {
                        name: "title",
                        description: "Título identificativo del gif.",
                        type: constant.SLASH_OPTION_TYPE_STRING,
                        required: true,
                        min_length: 3,
                        max_length: 80
                    },
                    {
                        name: "url",
                        description: "Enlace web del gif",
                        type: constant.SLASH_OPTION_TYPE_STRING,
                        required: true
                    }
                ]
            },
            {
                name: 'delete',
                description: 'Eliminar un gif existente y que sea de tu cuenta.',
                type: constant.SLASH_TYPE_SUB_COMMAND,
                options: [
                    {
                        name: "title",
                        description: "Título identificativo del gif.",
                        type: constant.SLASH_OPTION_TYPE_STRING,
                        required: true,
                        min_length: 3,
                        max_length: 80
                    }
                ]
            },
            {
                name: 'show',
                description: 'Mostrar gif.',
                type: constant.SLASH_TYPE_SUB_COMMAND,
                options: [
                    {
                        name: "title",
                        description: "Buscar por nombre.",
                        type: constant.SLASH_OPTION_TYPE_STRING,
                        required: true,
                        min_length: 3,
                        max_length: 80
                    }
                ]
            }
        ]
    },
    reactions: false,
    async execute(interaction, options, client) {
        const subcommand = interaction.options.getSubcommand();
        const user = interaction.user;

        switch (subcommand) {
            case 'add': {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });

                const title = options.getString('title');
                const url = options.getString('url');
                const request = {
                    userDiscordId: user.id,
                    title: title,
                    url: url
                }

                if (!isValidMediaUrl(url)) {
                    await interaction.editReply({ content: 'URL no válida.' });
                    return;
                }

                const response = await createGif(request);

                if (response.ok) {
                    await interaction.editReply({ content: url });
                    log.info(literal.INFO_GIF_CREATED + ' ' + title + ' url: ' + url);
                } else {
                    if (response.status == '500') {
                        await interaction.editReply({ content: response.data.message });
                    } else {
                        await interaction.editReply({ content: literal.ERROR_GIF_CREATE });
                    }
                }

                break;
            }
            case 'delete': {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });

                const title = options.getString('title');
                const responseGifsCandidates = await findGifsCandidatesToDelete(user.id, title);

                if (!responseGifsCandidates.ok) {
                    const errorMessage = responseGifsCandidates.status == '500'
                        ? responseGifsCandidates.data.message
                        : literal.ERROR_GIF_DELETE + ' ' + title

                    await interaction.editReply({ content: errorMessage });
                    return;
                }

                const gifs = Array.isArray(responseGifsCandidates.data) ? responseGifsCandidates.data : [];

                if (gifs.length === 0) {
                    await interaction.editReply({ content: `No se ha encontrado ningún GIF en tu cuenta con nombre ${title}` });
                    return;
                }

                if (gifs.length === 1) {
                    const response = await deleteGif(gifs[0].id);

                    if (!response.ok) {
                        await interaction.editReply({ content: response.data.message });
                        return;
                    }

                    await interaction.editReply({ content: `Se ha eliminado el GIF ${title}: ` + gifs[0].url });
                    return;
                }


                await createSelectMenuCandidatesToDelete(interaction, gifs);

                break;
            }
            case 'show': {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });

                const title = options.getString('title');
                const response = await findGifByTitle(title);

                if (!response.ok) {
                    await interaction.editReply({ content: response.data.message });
                    return;
                }

                const gifs = Array.isArray(response.data) ? response.data : [];

                if (gifs.length === 0) {
                    await interaction.editReply({ content: 'No se ha encontrado GIFs.' });
                    return;
                }

                if (gifs.length === 1) {
                    await interaction.editReply({ content: `Gif seleccionado: ${title}` });
                    await interaction.channel.send(gifs[0].url);
                    return;
                }

                await createSelectMenu(interaction, gifs);

                break;
            }
            default: {
                await interaction.reply({ content: literal.ERROR_ACCOUNT_COMAND, flags: MessageFlags.Ephemeral });
                log.error(literal.ERROR_ACCOUNT_COMAND);
                break;
            }
        }
    }
};

async function createSelectMenu(interaction, gifs, firstReply = true) {
    const user = interaction.user;

    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`gif_show_select_${user.id}`)
        .setPlaceholder('Selecciona un GIF')
        .addOptions(
            gifs.slice(0, 25).map((gif) => ({
                label: String(gif.title || 'Sin título').slice(0, 100),
                value: String(gif.id)
            }))
        );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    const embed = {
        color: 0xff0000,
        title: `Se encontraron ${gifs.length} GIFs. Elige cuál mostrar:`,
        description: 'Actualmente solo se puede mostrar los primeros 25.'
    };

    const replyMessage = firstReply ?
        await interaction.editReply({
            embeds: [embed],
            components: [row]
        })
        : await interaction.update({
            content: '',
            embeds: [embed],
            components: [row],
            withResponse: true
        });

    const targetMessage = firstReply ? replyMessage : replyMessage.resource?.message;

    const collector = targetMessage.createMessageComponentCollector({
        componentType: ComponentType.StringSelect,
        time: 30_000,
        max: 1
    });

    collector.on('collect', async (selectInteraction) => {
        await selectInteraction.deferUpdate();

        const selectedId = selectInteraction.values[0];
        const gifResponse = await findGifById(selectedId);

        if (!gifResponse.ok || !gifResponse.data?.url) {
            const embed = {
                color: color.RED,
                title: gifResponse.data?.message || 'No se pudo obtener el GIF seleccionado.'
            };

            await selectInteraction.editReply({
                embeds: [embed],
                components: []
            });
            return;
        }

        const targetMessageConfirmation = await createConfirmationSelected(selectInteraction, gifResponse);

        try {
            const confirmation = await targetMessageConfirmation.awaitMessageComponent({
                componentType: ComponentType.Button,
                filter: (i) => i.user.id === user.id,
                time: 30_000
            });

            if (confirmation.customId === `gif_selected_confirm_${user.id}`) {
                await confirmation.update({
                    content: `GIF seleccionado: ${gifResponse.data.title}`,
                    embeds: [],
                    components: []
                });

                await interaction.channel.send(gifResponse.data.url);
            } else {
                createSelectMenu(confirmation, gifs, false).catch((error) => {
                    log.error(`Error al recrear el selector de GIFs: ${error}`);
                });
            }
        } catch {
            //Si pasa el timer de respuesta.
            const embed = {
                color: color.RED,
                title: 'Tiempo agotado para seleccionar un GIF.'
            };

            await interaction.editReply({
                content: '',
                embeds: [embed],
                components: []
            }).catch(() => null);
        }
    });

    collector.on('end', async (collected) => {
        if (collected.size === 0) {
            const embed = {
                color: color.RED,
                title: 'Tiempo agotado para seleccionar un GIF.'
            };

            await interaction.editReply({
                content: '',
                embeds: [embed],
                components: []
            }).catch(() => null);
        }
    });
}

async function createConfirmationSelected(interaction, gifResponse) {
    const user = interaction.user;

    const confirmButton = new ButtonBuilder()
        .setCustomId(`gif_selected_confirm_${user.id}`)
        .setLabel('Confirmar')
        .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
        .setCustomId(`gif_selected_cancel_${user.id}`)
        .setLabel('Cancelar')
        .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    const replyMessage = await interaction.editReply({
        embeds: [],
        content: `¿Quieres enviar este GIF? ${gifResponse.data.url}`,
        components: [row]
    });

    return replyMessage;
}


async function createSelectMenuCandidatesToDelete(interaction, gifs, firstReply = true) {
    const user = interaction.user;

    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`gif_delete_select_${user.id}`)
        .setPlaceholder('Selecciona un GIF que deseas eliminar')
        .addOptions(
            gifs.slice(0, 25).map((gif) => ({
                label: String(gif.title || 'Sin título').slice(0, 100),
                value: String(gif.id)
            }))
        );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    const embed = {
        color: 0xff0000,
        title: `Se encontraron ${gifs.length} GIFs. Elige cuál eliminar:`,
        description: 'Actualmente solo se puede seleccionar los primeros 25.'
    };

    const replyMessage = firstReply ?
        await interaction.editReply({
            embeds: [embed],
            components: [row]
        })
        : await interaction.update({
            content: '',
            embeds: [embed],
            components: [row],
            withResponse: true
        });

    const targetMessage = firstReply ? replyMessage : replyMessage.resource?.message;

    const collector = targetMessage.createMessageComponentCollector({
        componentType: ComponentType.StringSelect,
        time: 30_000,
        max: 1
    });

    collector.on('collect', async (selectInteraction) => {
        await selectInteraction.deferUpdate();

        const selectedId = selectInteraction.values[0];
        const gifResponse = await findGifById(selectedId);

        if (!gifResponse.ok || !gifResponse.data?.url) {
            const embed = {
                color: color.RED,
                title: gifResponse.data?.message || 'No se pudo obtener el GIF seleccionado.'
            };

            await selectInteraction.editReply({
                embeds: [embed],
                components: []
            });
            return;
        }

        const targetMessageConfirmation = await createConfirmationSelectedToDelete(selectInteraction, gifResponse);

        try {
            const confirmation = await targetMessageConfirmation.awaitMessageComponent({
                componentType: ComponentType.Button,
                filter: (i) => i.user.id === user.id,
                time: 30_000
            });

            if (confirmation.customId === `gif_selected_confirm_${user.id}`) {
                await confirmation.deferUpdate();
                const response = await deleteGif(gifResponse.data.id);

                if (!response.ok) {
                    await confirmation.editReply({
                        content: response.data.message,
                        embeds: [],
                        components: []
                    });
                    return;
                }

                await confirmation.editReply({
                    content: `Se ha eliminado el GIF ${gifResponse.data.title}: ` + gifResponse.data.url,
                    embeds: [],
                    components: []
                });
            } else {
                createSelectMenuCandidatesToDelete(confirmation, gifs, false).catch((error) => {
                    log.error(`Error al recrear el selector de GIFs: ${error}`);
                });
            }
        } catch {
            //Si pasa el timer de respuesta.
            const embed = {
                color: color.RED,
                title: 'Tiempo agotado para seleccionar un GIF.'
            };

            await interaction.editReply({
                content: '',
                embeds: [embed],
                components: []
            }).catch(() => null);
        }
    });

    collector.on('end', async (collected) => {
        if (collected.size === 0) {
            const embed = {
                color: color.RED,
                title: 'Tiempo agotado para seleccionar un GIF.'
            };

            await interaction.editReply({
                content: '',
                embeds: [embed],
                components: []
            }).catch(() => null);
        }
    });
}

async function createConfirmationSelectedToDelete(interaction, gifResponse) {
    const user = interaction.user;

    const confirmButton = new ButtonBuilder()
        .setCustomId(`gif_selected_confirm_${user.id}`)
        .setLabel('Confirmar')
        .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
        .setCustomId(`gif_selected_cancel_${user.id}`)
        .setLabel('Cancelar')
        .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    const replyMessage = await interaction.editReply({
        embeds: [],
        content: `¿Quieres eliminar este GIF? ${gifResponse.data.url}`,
        components: [row]
    });

    return replyMessage;
}