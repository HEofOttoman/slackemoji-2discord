import { ActionRowBuilder, AttachmentBuilder, AutocompleteInteraction, ButtonBuilder, ButtonInteraction, ButtonStyle, ChatInputCommandInteraction, EmbedBuilder, Interaction, MessageFlags, SlashCommandBuilder, StringSelectMenuBuilder, StringSelectMenuInteraction } from "discord.js";

export default {
    data: new SlashCommandBuilder()
        .setName('slack-emoji').setDescription('Get a slack emoji by name (+100 aura super tuff)')
        .addStringOption((option) => option.setName('emoji-name').setDescription('The name of the emoji to send (without colons)').setRequired(true).setAutocomplete(true))
        .addBooleanOption((option) => option.setName('send-to-channel').setDescription('Send this bot, letting people know it exists, to the channel?')),
    async execute(interaction: ChatInputCommandInteraction) {
        // await fetch("https://badger.hackclub.dev/emoji");
        const emojiName = interaction.options.getString('emoji-name');
        if (!emojiName) {await interaction.reply(`That emoji name is invalid.`); return;};

        const channelSend = interaction.options.getBoolean('send-to-channel');

        const reqURL = await getEmoji(emojiName);
        if (!reqURL) { await interaction.reply({content: `The emoji you have chosen is undefined or doesn't exist.`, flags: [MessageFlags.Ephemeral]}); return;}

        // const infoEmbed = new EmbedBuilder()            .setTitle(emojiName).setThumbnail(reqURL).setImage(reqURL).setDescription(` \`\`\`${reqURL}\`\`\` `);
        // const imageAttachment = new AttachmentBuilder(reqURL); // dont need unless hosting directly
        const sendToChannel = new ButtonBuilder().setCustomId(`send-to-channel: ${reqURL}`)/*setCustomId('channelsend')*/.setLabel('Send This Emoji To Channel').setStyle(ButtonStyle.Primary);
        // const emojiSearch = new StringSelectMenuBuilder().setCustomId('emoji-search').setOptions(emojiload());
        const addToServer = new ButtonBuilder().setCustomId(`add-to-server: ${reqURL}`).setLabel('').setLabel('Add this emoji as a custom channel emoji').setStyle(ButtonStyle.Secondary);
        const buttons : ActionRowBuilder<ButtonBuilder> = new ActionRowBuilder<ButtonBuilder>().addComponents(sendToChannel, addToServer);

        if (channelSend) {
            await interaction.deferReply(); // more time to stop crash if > 3 secs
            await interaction.editReply({content: `${reqURL}`, /*files: [imageAttachment],*/}); // sends real thing as bot
            // await interaction.reply(`${reqURL}`); // sends real thing as bot
            await interaction.followUp({content: ` \`\`\`${reqURL}\`\`\` `, flags: [MessageFlags.Ephemeral]}); // sends thing as copyable text block
        } else {
            await interaction.deferReply({flags: [MessageFlags.Ephemeral]});
            await interaction.editReply({content: ` \`\`\`${reqURL}\`\`\` \n ${reqURL}`, /*embeds: [infoEmbed],*/ /*components: [buttons],*/ });
            // await interaction.reply({content: ` \`\`\`${reqURL}\`\`\` `, flags: [MessageFlags.Ephemeral]});
            await interaction.followUp({content: ` ${reqURL} `, flags: [MessageFlags.Ephemeral], /*components: [buttons]*/ }); // sends thing as copyable text block
        }
        // console.log(`Sent emoji ${emojiName} to ${interaction.user.username} in ${interaction.guild?.name}`) // Logging?
        // await interaction.reply(`${reqURL}`); // sends real thing as bot
        // interaction.reply({content: ` \`\`\`${reqURL}\`\`\` `}); // sends thing as copyable text block
        // await interaction.followUp({content: ` \`\`\`${reqURL}\`\`\` `}); // sends thing as copyable text block
    },
    async autocomplete(interaction: AutocompleteInteraction) {
        await emojiAutocomplete(interaction);
    },
    async buttonPress(interaction: ButtonInteraction, reqEmoji?: string) {
        // await interaction.reply(reqEmoji);
        await interaction.reply(interaction.customId);
    },
    async emojiSearch(interaction: StringSelectMenuInteraction) { // future interactive clickable button
        const emojis = await loadEmojiCache();
        const emojiOption = interaction.valueOf();

        const emojiMatches = emojis.filter((name: any) => name.toLowerCase().includes(emojiOption)).slice(0,25);
        await interaction.update({content: emojiMatches[0]});
        
    },
    async addEmoji(interaction: Interaction, emoji: string, emojiUrl: string) { // Add emoji to server with something, might need a bigger bot scope tho
        try {
            /*if (interaction.isButton()) {                const [, emojiUrl] = interaction.customId.split(',');                await interaction.reply(emojiUrl);                 return;            };*/
            const response = await interaction.guild?.emojis.create({
                attachment: emojiUrl,
                name: emoji,
            }); 
            console.log(`Successfully added ${emoji}`);
            if (interaction.isRepliable()) { await interaction.reply({content: `Successfully added ${emoji}`, }) };
        } catch (error) {
            console.error(error);
            if (interaction.isRepliable()) await interaction.reply({content: `Could not add emoji, ${error}`, flags: [MessageFlags.Ephemeral]});
        }
    },
}

interface emojiResponse {
    name: string; imageUrl: string; alias: string;
}

export async function emojiAutocomplete(interaction: AutocompleteInteraction) {
    const emojiCache : string[] = Object.keys(JSON.parse(await Deno.readTextFile("./emojis.json"))); // emoji .json I save on from https://badger.hackclub.dev/emoji
    // console.log(emojiCache)
    const emojiOption = interaction.options.getFocused().toLowerCase();

    const emojiMatches = emojiCache.filter((name: any) => name.toLowerCase().includes(emojiOption)).slice(0,25);
    await interaction.respond(emojiMatches.map((name) => ({ name, value: name.slice(0,100)})) );
}

export async function loadEmojiCache(cache?: string[]) {
    const emojiCache : string[] = Object.keys(JSON.parse(await Deno.readTextFile("./emojis.json"))); // emoji .json I save on from https://badger.hackclub.dev/emoji
    return emojiCache;
}

async function getEmoji(emojiName: string) {
    try {
        // const EVERYemoji = (await fetch('https://badger.hackclub.dev/emojis'));
        const emojiRes = await fetch(`https://cachet.hackclub.com/emojis/${emojiName}`);
        if (!emojiRes.ok) return;
        const emoji : emojiResponse = await emojiRes.json();
        return emoji.imageUrl;

    // EVERYemoji.find
    } catch (error) {console.error('getEmoji error:', error);}
}
