const { EmbedBuilder } = require('discord.js');
const color = require('../constants/colors.js');
const constant = require('../constants/constants.js');

const TITLE_EMBED = 'PING';

module.exports = {
    slash: {
        name: 'ping',
        description: 'Realiza un test de velocidad con la comunicación.',
        type: constant.SLASH_TYPE_INPUT
    },
    reactions: false,
    async execute(interaction, options, client) {
        const embed = initEmbed();
        const response = await interaction.reply({ embeds: [embed], withResponse: true });
        const msg = response.resource.message;
        const pingBot = msg.createdTimestamp - interaction.createdTimestamp;

        embed.setDescription('Resultado del test de velocidad.');
        embed.setFields(
            { name: 'Bot ping', value: `${pingBot} ms`, inline: true },
            { name: 'Api ping', value: `${client.ws.ping} ms`, inline: true }
        );
        embed.setTimestamp(new Date());

        await interaction.editReply({ embeds: [embed] });
    }
};

function initEmbed() {
    return new EmbedBuilder()
        .setColor(color.GREY)
        .setTitle(TITLE_EMBED)
        .setDescription('Calculando ping...')
        .setTimestamp(new Date())
}