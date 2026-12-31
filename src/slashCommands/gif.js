const constant = require('../constants/constants.js');
const log = require('../modules/logger');
const literal = require('../constants/literals.js');
const { isValidMediaUrl } = require('../modules/Utils.js');
const { MessageFlags, ActionRowBuilder, StringSelectMenuBuilder, ComponentType } = require('discord.js');
const { createGif, findGifByTitle, findGifById } = require('../api/client.js');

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
                        required: true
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
                        name: "id",
                        description: "Identificador para eliminar el gif.",
                        type: constant.SLASH_OPTION_TYPE_STRING,
                        required: true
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
                        required: true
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
                const title = options.getString('title');
                const url = options.getString('url');
                const request = {
                    userDiscordId: user.id,
                    title: title,
                    url: url
                }

                if (!isValidMediaUrl(url)) {
                    await interaction.reply({ content: 'URL no válida.', flags: MessageFlags.Ephemeral });
                    return;
                }

                const response = await createGif(request);

                if (response.ok) {
                    await interaction.reply({ content: url, flags: MessageFlags.Ephemeral });
                    log.info(literal.INFO_GIF_CREATED + ' ' + title + ' url: ' + url);
                } else {
                    if (response.status == '500') {
                        await interaction.reply({ content: response.data.message, flags: MessageFlags.Ephemeral });
                    } else {
                        await interaction.reply({ content: literal.ERROR_GIF_CREATE, flags: MessageFlags.Ephemeral });
                    }
                }

                break;
            }
            case 'delete': {
                await interaction.reply({ content: 'Actualmente no es posible eliminar gifs.', flags: MessageFlags.Ephemeral });

                break;
            }
            case 'show': {
                const title = options.getString('title');
                const response = await findGifByTitle(title);

                if (!response.ok) {
                    await interaction.reply({ content: response.data.message, flags: MessageFlags.Ephemeral });
                    return;
                }

                const gifs = Array.isArray(response.data) ? response.data : [];

                if (gifs.length === 0) {
                    await interaction.reply({ content: 'No se ha encontrado GIFs.', flags: MessageFlags.Ephemeral });
                    return;
                }

                if (gifs.length === 1) {
                    await interaction.reply({ content: gifs[0].url });
                    return;
                }

                const selectMenu = new StringSelectMenuBuilder()
                    .setCustomId(`gif_show_select_${user.id}`)
                    .setPlaceholder('Selecciona un GIF')
                    .addOptions(
                        gifs.slice(0, 25).map((gif) => ({
                            label: String(gif.title || 'Sin título').slice(0, 100),
                            description: `ID: ${gif.id}`.slice(0, 100),
                            value: String(gif.id)
                        }))
                    );

                const row = new ActionRowBuilder().addComponents(selectMenu);

                const embed = {
                    color: 0xff0000,
                    title: `Se encontraron ${gifs.length} GIFs. Elige cuál mostrar:`,
                    description: 'Actualmente solo se puede mostrar los primeros 25.'
                };

                const replyMessage = await interaction.reply({
                    embeds: [embed],
                    components: [row],
                    flags: MessageFlags.Ephemeral,
                    withResponse: true
                });

                const targetMessage = replyMessage.resource?.message;

                const collector = targetMessage.createMessageComponentCollector({
                    componentType: ComponentType.StringSelect,
                    time: 30_000,
                    max: 1
                });

                collector.on('collect', async (selectInteraction) => {
                    const selectedId = selectInteraction.values[0];
                    const gifResponse = await findGifById(selectedId);

                    if (!gifResponse.ok || !gifResponse.data?.url) {
                        const embed = {
                            color: 0xff0000,
                            title: gifResponse.data?.message || 'No se pudo obtener el GIF seleccionado.'
                        };

                        await selectInteraction.update({
                            embeds: [embed],
                            components: []
                        });
                        return;
                    }

                    await selectInteraction.update({
                        content: 'GIF mostrado en el canal.',
                        components: []
                    });

                    await interaction.channel.send(gifResponse.data.url);
                });

                collector.on('end', async (collected) => {
                    if (collected.size === 0) {
                        const embed = {
                            color: 0xff0000,
                            title: 'Tiempo agotado para seleccionar un GIF.'
                        };

                        await interaction.editReply({
                            embeds: [embed],
                            components: []
                        }).catch(() => null);
                    }
                });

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


