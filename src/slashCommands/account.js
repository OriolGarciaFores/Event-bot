const constant = require('../constants/constants.js');
const log = require('../modules/logger');
const literal = require('../constants/literals.js');
const { MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const { registerAccount, deleteAccount, updateAccount } = require('../api/client.js');

module.exports = {
    slash : {
        name : 'account',
        description : 'Comandos para gestionar una cuenta.',
        options : [
            {
                name: 'register',
                description: 'Registrar usuario',
                type: constant.SLASH_TYPE_SUB_COMMAND,
                options : [
                    {
                        name : "nickname",
                        description : "Apodo",
                        type : constant.SLASH_OPTION_TYPE_STRING,
                        required : true
                    }
                ]
            },
            {
                name: 'delete',
                description: 'Eliminar cuenta registrada',
                type: constant.SLASH_TYPE_SUB_COMMAND
            },
            {
                name: 'update-nickname',
                description: 'Cambiar apodo de la cuenta',
                type: constant.SLASH_TYPE_SUB_COMMAND,
                options : [
                    {
                        name : "nickname",
                        description : "Apodo",
                        type : constant.SLASH_OPTION_TYPE_STRING,
                        required : true
                    }
                ]
            },
        ]
    },
    reactions: false,
    async execute(interaction,  options, client) {
        const subcommand = interaction.options.getSubcommand();
        const user = interaction.user;

        switch (subcommand) {
            case 'register': {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });

                const nickname = options.getString('nickname');
                const response = await registerAccount(user.id, nickname);

                if (response.ok) {
                    await interaction.editReply({content: literal.INFO_ACCOUNT_REGISTERED});
                    log.info(literal.INFO_ACCOUNT_REGISTERED + ' '  + nickname);
                } else {
                    if (response.status == '500') {
                        await interaction.editReply({content: response.data.message});
                    } else {
                        await interaction.editReply({content: literal.ERROR_ACCOUNT_DUPLICATE});
                    }
                }
                
                break;
            }
            case 'delete': {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });

                const targetMessageConfirmation = await createConfirmation(interaction);

                try {
                    const confirmation = await targetMessageConfirmation.awaitMessageComponent({
                        componentType: ComponentType.Button,
                        filter: (i) => i.user.id === user.id,
                        time: 30_000
                    });

                    if (confirmation.customId === `account_delete_confirm_${user.id}`) {
                        await confirmation.deferUpdate();
                        const response = await deleteAccount(user.id);

                        console.log(response);

                        if (response.ok) {
                            const embed = {
                                color: 0xff0000,
                                title: literal.INFO_ACCOUNT_DELETED
                            };

                            await confirmation.editReply({ embeds: [embed], components: [] });
                            log.info(literal.INFO_ACCOUNT_DELETED + ' ' + user.username);
                        } else {
                            const errorMessage = response.status == '500'
                                ? response.data.message
                                : literal.ERROR_ACCOUNT_NOT_EXIST;

                            const embed = {
                                color: 0xff0000,
                                title: errorMessage
                            };

                            await confirmation.editReply({ embeds: [embed], components: [] });
                        }
                    } else {
                        const embed = {
                            color: 0xff0000,
                            title: 'Eliminación cancelada.'
                        };

                        await confirmation.update({
                            embeds: [embed],
                            components: []
                        });
                    }
                } catch {
                    //Si pasa el timer de respuesta.
                    const embed = {
                        color: 0xff0000,
                        title: 'Tiempo agotado. Eliminación cancelada.'
                    };

                    await interaction.editReply({
                        embeds: [embed],
                        components: []
                    }).catch(() => null);
                }

                break;
            }
            case 'update-nickname': {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });

                const nickname = options.getString('nickname');
                const response = await updateAccount(user.id, nickname);

                if (response.ok) {
                    await interaction.editReply({content: literal.INFO_ACCOUNT_UPDATED});
                } else {
                    if (response.status == '500') {
                        await interaction.editReply({content: response.data.message});
                    } else {
                        await interaction.editReply({content: literal.ERROR_ACCOUNT_NOT_EXIST});
                    }
                }
                
                break;
            }
            default: {
                await interaction.reply({content: literal.ERROR_ACCOUNT_COMAND, flags: MessageFlags.Ephemeral});
                log.error(literal.ERROR_ACCOUNT_COMAND); 
                break;
            }
        }
    }
};

async function createConfirmation(interaction) {
    const user = interaction.user;

    const confirmButton = new ButtonBuilder()
        .setCustomId(`account_delete_confirm_${user.id}`)
        .setLabel('Confirmar')
        .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
        .setCustomId(`account_delete_cancel_${user.id}`)
        .setLabel('Cancelar')
        .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    const embed = {
        color: 0xff0000,
        title: `¿Estás seguro de que quieres eliminar tu cuenta? También se van eliminar los gifs que añadistes.`
    };

    const replyMessage = await interaction.editReply({
        embeds: [embed],
        components: [row]
    });

    return replyMessage;
}