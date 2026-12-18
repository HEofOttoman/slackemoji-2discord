/**
 * Future interaction handler for bot, replaces main thing in bot.ts. Modified from examples in docs.
 * 
 */
import { Events, Interaction } from "discord.js";

export default {
    data: name = Events.InteractionCreate,
    async execute(interaction: Interaction) {
        if (interaction.isAutocomplete()){
                try {
                    // await slackEmojiCommand.autocomplete(interaction);
                } catch (error) {
                    throw new Error(String(error));
                } 
            }
        
        if (interaction.isButton()) { await interaction.reply(interaction.customId); return;}

        if (!interaction.isChatInputCommand()) return;
        /*if (interaction.isChatInputCommand()) {
            // let command = interaction.client.application.commands.get(interaction.commandName); // what is ts pain
            // if (!command) { throw new Error(`No command matching ${interaction.commandName}`) }
        } else if (interaction.isButton()) {

        }*/
        
        try {          
            if (interaction.commandName === 'slack-emoji') {
                try {
                    // await slackEmojiCommand.execute(interaction);
                } catch (error) {
                    await interaction.reply(`Hi ${interaction.user.username}, an error occurred & I don't have the image yet: ${error}`); 
                }
            }
        } catch (error) {
            console.error(error);
        }
    }
}