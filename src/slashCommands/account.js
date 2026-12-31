const constant = require('../constants/constants.js');
const log = require('../modules/logger');
const literal = require('../constants/literals.js');
const { MessageFlags } = require('discord.js');
const { registerAccount, deleteAccount, updateAccount } = require('../api/client.js');

module.exports = {
    slash : {
        name : 'account',
        description : 'Comando para añadir un usuario en un evento existente.',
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
                const nickname = options.getString('nickname');
                const response = await registerAccount(user.id, nickname);

                if (response.ok) {
                    await interaction.reply({content: literal.INFO_ACCOUNT_REGISTERED, flags: MessageFlags.Ephemeral});
                    log.info(literal.INFO_ACCOUNT_REGISTERED + ' '  + nickname);
                } else {
                    if (response.status == '500') {
                        await interaction.reply({content: response.data.message, flags: MessageFlags.Ephemeral});
                    } else {
                        await interaction.reply({content: literal.ERROR_ACCOUNT_DUPLICATE, flags: MessageFlags.Ephemeral});
                    }
                }
                
                break;
            }
            case 'delete': {
                const response = await deleteAccount(user.id);

                if (response.ok) {
                    await interaction.reply({content: literal.INFO_ACCOUNT_DELETED, flags: MessageFlags.Ephemeral});
                    log.info(literal.INFO_ACCOUNT_DELETED + ' ' + user.username);
                } else {
                    if (response.status == '500') {
                        await interaction.reply({content: response.data.message, flags: MessageFlags.Ephemeral});
                    } else {
                        await interaction.reply({content: literal.ERROR_ACCOUNT_NOT_EXIST, flags: MessageFlags.Ephemeral});
                    }
                }

                break;
            }
            case 'update-nickname': {
                const nickname = options.getString('nickname');
                const response = await updateAccount(user.id, nickname);

                if (response.ok) {
                    await interaction.reply({content: literal.INFO_ACCOUNT_UPDATED, flags: MessageFlags.Ephemeral});
                } else {
                    if (response.status == '500') {
                        await interaction.reply({content: response.data.message, flags: MessageFlags.Ephemeral});
                    } else {
                        await interaction.reply({content: literal.ERROR_ACCOUNT_NOT_EXIST, flags: MessageFlags.Ephemeral});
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