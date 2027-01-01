const { Client, Collection, GatewayIntentBits, ActivityType, Partials, Events, MessageFlags } = require('discord.js');
const fs = require('fs');
const config = require('../config');
const packageInfo = require('../package.json');
const log = require('./modules/logger');
const queueManager = require('./modules/queueManager.js');

const {slashDisabled} = require("./deploySlashCommands.js");
const { startApi } = require("./api/server.js");
require("dotenv").config();

const client = new Client({
	 intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.GuildMessageReactions,
		GatewayIntentBits.GuildMembers
		],
	 partials: [
		Partials.Reaction, 
		Partials.Message
	] 
});

const embedError = {
	color: 0xff0000,
	title: 'La liaste!',
	author: {
		name: 'Event-bot'
	},
	description: 'Error generic.',
	timestamp: new Date()
};

const embedWelcome = {
	color: 0xfbfaff,
	title: '¿¿QUIEN OSA ENTRAR EN NUESTROS DOMINIOS??'
};

const TYPE_REACTION_ADD = 'messageReactionAdd';
const TYPE_REACTION_REMOVE = 'messageReactionRemove';
const VERSION = packageInfo.version;

client.slashCommands = new Collection();

const init = async () => {
    const slashCommandFiles = fs.readdirSync('./src/slashCommands').filter(file => file.endsWith('.js'));
	
	for (const file of slashCommandFiles) {
		const moduleSlash = require(`./slashCommands/${file}`);
		const slash = moduleSlash.slash;

		if (slashDisabled.indexOf(slash.name) > -1) {
			log.warn(`Disabled SlashCommand: ${file}`);
		} else {
			log.info(`Loading... SlashCommand: ${file}`);
			client.slashCommands.set(slash.name, moduleSlash);
			log.correct(`Loaded /${slash.name} OK`);
		}
	}

	client.login(config.token);

	startApi(client);
}

init();

client.once(Events.ClientReady, () => {
	log.info("INICIADO");
	client.user.setActivity(config.status.description + VERSION, { type: ActivityType.Playing });
});

client.on(Events.InteractionCreate, async interaction => {
	if (!interaction.isChatInputCommand()) return;

	const { commandName, options } = interaction;
	const command = client.slashCommands.get(commandName);

	if (!command) return;

	try {
		await command.execute(interaction, options, client);
	} catch (e) {
		log.error(e);

		try {
			if (interaction.deferred && !interaction.deferred) {
				await interaction.editReply({ content: 'Ha habido un error al ejecutar este comando!' });
			} else if (interaction.replied) {
				await interaction.followUp({
					content: 'Ha habido un error al ejecutar este comando!',
					flags: MessageFlags.Ephemeral
				});
			} else {
				await interaction.reply({
					content: 'Ha habido un error al ejecutar este comando!',
					flags: MessageFlags.Ephemeral
				});
			}
		} catch (replyError) {
			log.error(`No se pudo notificar el error al usuario: ${replyError}`);
		}
	}
});

client.on(Events.MessageReactionAdd, async (reaction, user) => {
	try {
		messageReaction(TYPE_REACTION_ADD, reaction, user);
	} catch (e) {
		log.error(e);
	}

});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
	try {
		messageReaction(TYPE_REACTION_REMOVE, reaction, user);
	} catch (e) {
		log.error(e);
	}
});

client.on(Events.GuildMemberAdd, async member => {
	try {
		member.guild.channels.cache.get(member.guild.systemChannelId).send({embeds: [embedWelcome]});
	} catch (e) {
		log.error("Error guildMemberAdd: " + e);
	}
});

async function messageReaction(type, reaction, user){
	if (user.bot) return;

	if (reaction.message.partial) {
		reaction.message.fetch().then(async fullMessage => {
			reactions(type, fullMessage, reaction, user);
		}).catch(e => {
			log.error(e);
		});
	} else {
		reactions(type, reaction.message, reaction, user);
	}
}

async function reactions(type, message, reaction, user) {
	try {
		if (!message.author || message.author.id !== client.user.id) return;
		if (!message.interaction || message.interaction.type !== 2) return;

		let command = client.slashCommands.get(message.interaction.commandName);

		if (!command || !command.reactions) return;

		if (type === TYPE_REACTION_ADD) queueManager.addToQueue({type: 'REACTION_ADD', command, reaction, user});
		if (type === TYPE_REACTION_REMOVE) queueManager.addToQueue({type: 'REACTION_REMOVE', command, reaction, user});
	} catch (e) {
		log.error(e);
	}
}