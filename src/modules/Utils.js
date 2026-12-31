const CONSTANTS = require('../constants/constants.js');
const COLOR = require('../constants/colors.js');
const { PermissionsBitField } = require('discord.js');

function progressBar (value, maxValue, size) {
    if(maxValue <= 0) maxValue = 1;

    const percentage = value / maxValue;
    const progress = Math.round((size * percentage));
    const emptyProgress = size - progress;
  
    const progressText = '█'.repeat(progress);
    const emptyProgressText = ' '.repeat(emptyProgress);
    const percentageText = Math.round(percentage * 100) + '%';

    const bar = '|`' + progressText + emptyProgressText + '`| ' + percentageText + '';
    return bar;
  };

  function textNegrita(text){
    return '**' + text + '**'
  }

  async function getOldReactionByUser(reaction, user) {
    let maps = reaction.message.reactions.cache;
    let emoji = reaction.emoji.name;
    let oldReaction;
  
    for (let [key, value] of maps) {
      if (key !== CONSTANTS.DELETE_REACT && key !== emoji && emoji !== CONSTANTS.DELETE_REACT) {
        let users = await value.users.fetch();
        let us = users.get(user.id);
  
        if (us !== undefined) oldReaction = key
      }
    }
  
    return oldReaction;
  }

  function generarMensajeError(mensaje){
    const embedError = {
      color: COLOR.RED,
      title: 'La liaste!',
      description: mensaje,
      timestamp: new Date()
    };

    return embedError;
  }

  function isImage(url){
    return /\.(jpg|jpeg|png|webp|avif|gif|svg)(\?.*)?$/i.test(url);
  }

  function isUrl(url){
    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function isValidMediaUrl(inputUrl) {
  try {
    const parsed = new URL(inputUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return /\.(webp|mp4|gif)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

  function validateMemberPermissionEdit(member){
    return member.permissions.has(PermissionsBitField.Flags.ManageMessages);
  }

  async function findRol(client, guildId, rolId){
    const guild = await client.guilds.fetch(guildId);
    let role = await guild.roles.cache.find(r => r.id === rolId);

    return role;
  }

  function getBooleanSiNo(siNo) {
    if (siNo === 'S') return true;
    return false;
  }


module.exports = {progressBar, textNegrita, getOldReactionByUser, generarMensajeError, isImage, isUrl, validateMemberPermissionEdit, findRol, getBooleanSiNo, isValidMediaUrl}