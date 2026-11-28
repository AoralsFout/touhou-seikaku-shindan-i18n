import { profiles } from './profiles.mjs';

// Simplified Chinese and English copy, keyed by the original data's identities.
// The Japanese game data remains the source for scoring.
export const questions = {
  q01: ['听说神社有宴会，即使没人邀请我，我也会想去。', 'If I hear there’s a feast at the shrine, I want to go even if I wasn’t invited.'],
  q02: ['我喜欢想象「要是……会怎样」。', 'I like imagining “what if” scenarios.'],
  q03: ['朋友找我商量烦恼时，我会先想怎么解决，再跟对方说「我懂你的感受」。', 'When a friend tells me what’s troubling them, I tend to think about solutions before saying “I know how you feel.”'],
  q04: ['不提前定好安排，我就会觉得不踏实。', 'I feel uneasy if I haven’t made plans in advance.'],
  q05: ['我通常对自己的能力和想法有信心。', 'I’m generally confident in my abilities and ideas.'],
  q06: ['没有独处的安静时间，我就会累得不行。', 'Without some quiet time alone, I end up feeling drained.'],
  q07: ['比起不知道有没有用的说法，我更喜欢能马上用上的知识。', 'I prefer knowledge I can use right away to ideas whose usefulness is uncertain.'],
  q08: ['即使我说得对，如果可能伤到对方，我也会换个说法，或者干脆不说。', 'Even if I’m right, I’ll soften what I say or keep it to myself if it might hurt someone.'],
  q09: ['做作业或履行约定时，我往往拖到最后关头才认真起来。', 'With homework or commitments, I usually get serious at the last minute.'],
  q10: ['为了达到目的，我觉得隐藏真心或和人周旋很平常。', 'I think hiding my true feelings or outmaneuvering people is a normal part of getting what I want.'],
  q11: ['就算是初次见面的人，我也常会主动搭话。', 'I’m usually comfortable striking up a conversation with someone I’ve just met.'],
  q12: ['比起细节，我更想知道整体是什么意思，以及为什么会这样。', 'I’m more interested in the big picture and why things happen than in the details.'],
  q13: ['做决定时，比起感受，我更看重是否合乎道理。', 'When making a decision, I care more about whether it makes sense than how I feel about it.'],
  q14: ['我的书桌周围和房间通常收拾得很整齐。', 'My desk and room are usually neat and tidy.'],
  q15: ['有人向我挑战，我就忍不住要应战。', 'When someone challenges me, I can’t resist taking them on.'],
  q16: ['比起一大群人热热闹闹，我更喜欢和几个人慢慢聊。', 'I feel more at ease talking things through in a small group than making noise in a crowd.'],
  q17: ['比起尝试新方法，我更相信经得起时间考验的老办法。', 'I trust tried-and-true methods more than experimenting with new ones.'],
  q18: ['看到有人遇到困难，无论对我有没有好处，我都没法袖手旁观。', 'When someone is in trouble, I can’t just leave them to it, whether helping benefits me or not.'],
  q19: ['按当天的心情改计划，对我来说反而挺有意思。', 'I actually enjoy changing my plans to suit my mood that day.'],
  q20: ['别人常说我很沉稳，或是很成熟。', 'People often tell me I seem calm or mature.'],
  q21: ['比起自己在脑子里想，我更愿意一边和人聊，一边理清思路。', 'I’d rather sort out my thoughts by talking them through with someone than keep them in my head.'],
  q22: ['像结界另一边那样从未有人见过的世界，对我很有吸引力。', 'I’m drawn to worlds no one has seen, like what might lie beyond the barrier.'],
  q23: ['讨论时发现对方说得不对，我总想当场指出来。', 'When I notice a flaw in someone’s argument, I find it hard not to point it out.'],
  q24: ['即使有点麻烦，我也想遵守规则和约定。', 'I want to stick to rules and promises, even when it’s a little inconvenient.'],
  q25: ['做过的错事或别人说过的话，会在我心里留很久。', 'I dwell on my mistakes or other people’s remarks long after they happen.'],
  q26: ['我的想法很快就会表现在脸上或态度里。', 'What I’m thinking tends to show on my face or in my behavior right away.'],
  q27: ['如果眼看就要吵起来，我宁愿退一步，让事情平息。', 'If something is about to turn into an argument, I’d rather give way and keep the peace.'],
  q28: ['一发现好玩的东西，我就会不顾之后的事，一头扎进去。', 'When I find something that looks fun, I get absorbed without thinking about what comes next.'],
  q29: ['休息日，我最喜欢待在自己的房间或图书馆里。', 'My favorite way to spend a day off is tucked away in my room or at the library.'],
  q30: ['比起谈论遥远的梦想，我更想享受眼前的饭菜、茶和四季景色。', 'I’d rather enjoy the meal, tea, or seasonal scenery in front of me than talk about distant dreams.'],
  q31: ['大家心情愉快、相处融洽，对我来说比什么都重要。', 'A pleasant atmosphere where everyone feels at ease matters more to me than anything else.'],
  q32: ['即使还有事要做，看到有意思的东西，我也会不由自主地跑去看。', 'Even when I have work to do, I get sidetracked if something more interesting catches my eye.'],
  q33: ['就算出了意料之外的事，我通常也不会慌。', 'I usually stay calm when something unexpected happens.'],
  q34: ['我挺擅长捉弄人，或者三言两语把别人说服。', 'I’m rather good at teasing people or talking them around.'],
  q35: ['碰上不能认同的事，不管对方是谁，我都会明确反驳。', 'If I can’t agree with something, I’ll speak up no matter who said it.'],
  q36: ['照顾年纪比我小的孩子，这个任务经常落到我头上。', 'I often end up looking after younger kids.'],
};

export const choices = [
  ['同意', 'Agree'],
  ['比较同意', 'Somewhat agree'],
  ['不确定', 'Neither agree nor disagree'],
  ['不太同意', 'Somewhat disagree'],
  ['不同意', 'Disagree'],
];

// Positive label, negative label. Direction and numeric scoring stay in logic.js.
export const axes = {
  ei: [['外向', '内向'], ['Extraverted', 'Introverted']],
  sn: [['直觉', '感觉'], ['Intuitive', 'Sensing']],
  tf: [['思考', '情感'], ['Thinking', 'Feeling']],
  jp: [['计划', '随性'], ['Planned', 'Spontaneous']],
  at: [['沉着', '敏感'], ['Composed', 'Sensitive']],
  hs: [['善谋', '率直'], ['Cunning', 'Frank']],
  ag: [['好战', '温和'], ['Combative', 'Peaceful']],
  mt: [['老成', '天真'], ['Mature', 'Innocent']],
};

export const types = {
  INTJ: [['孤高的谋划者', '独自推演长远的局势，写好剧本，再悄悄付诸行动。'], ['The Solitary Strategist', 'Looks far ahead, works out a plan alone, and quietly sets it in motion.']],
  INTP: [['书斋里的探索者', '喜欢追根究底，常沉浸在逻辑与知识的世界里。'], ['The Studious Inquirer', 'Delights in getting to the bottom of things and lives in a world of logic and knowledge.']],
  ENTJ: [['从容的统率者', '定下远大的目标，调动人手和资源，把它变成现实。'], ['The Commanding Leader', 'Sets ambitious goals and brings people and circumstances together to make them real.']],
  ENTP: [['打破常规的搅局者', '凭好奇心和歪理颠覆常识，一不留神就成了异变的导火索。'], ['The Unorthodox Instigator', 'Uses curiosity and clever arguments to turn convention upside down, often sparking an incident along the way.']],
  INFJ: [['沉静的引路人', '默默关心他人和世事的走向，用自己的信念支撑身边的人。'], ['The Quiet Guide', 'Thinks quietly about where people and the world are headed, and supports others with conviction.']],
  INFP: [['爱做梦的幻想家', '珍视内心世界和自己的感受，细腻而富有想象力。'], ['The Dreamer', 'Cherishes an inner world and feelings, with a sensitive nature and a vivid imagination.']],
  ENFJ: [['热心的领路人', '善于用理想打动别人，带着大家一起往更好的方向走。'], ['The Compassionate Champion', 'Draws people in with ideals and tries to lead everyone toward something better.']],
  ENFP: [['无拘无束的自由人', '追着灵感和好奇心到处跑，也把周围的人拉进热闹里。'], ['The Free Spirit', 'Follows every spark of curiosity and brings everyone along for the fun.']],
  ISTJ: [['踏实的守护者', '尽职守规，踏踏实实把事情做完，值得信赖。'], ['The Dependable Guardian', 'Honors duties and rules, getting things done quietly and reliably.']],
  ISFJ: [['尽心的照料者', '为珍视的人和地方默默付出，连小事也照顾周到。'], ['The Devoted Supporter', 'Quietly takes care of the little things for the people and places that matter.']],
  ESTJ: [['讲规矩的主事人', '是非分明，善于用务实的办法把事务安排妥当。'], ['The Orderly Organizer', 'Draws clear lines and takes a practical approach to running things.']],
  ESFJ: [['爱操心的万人迷', '善于和人打交道，也愿意照顾大家，让整个场子暖起来。'], ['The Caring Socialite', 'Brings warmth to a group by looking out for others and keeping everyone involved.']],
  ISTP: [['独来独往的行家', '不爱扎堆，靠自己的手艺和直觉把事情办好。'], ['The Lone Craftsperson', 'Keeps to themselves and relies on skill and instinct to get things done.']],
  ISFP: [['随心的雅士', '温和而敏锐，按自己的节奏生活，珍惜喜欢的事物。'], ['The Easygoing Aesthete', 'Gentle and attuned to the senses, living at their own pace and treasuring what they love.']],
  ESTP: [['豪爽的挑战者', '先动手再想办法，喜欢挑战和刺激。'], ['The Bold Challenger', 'Acts first and thinks on their feet, relishing a contest and a little excitement.']],
  ESFP: [['宴会的主角', '尽情享受当下，走到哪里都能把气氛带起来。'], ['The Life of the Party', 'Makes the most of the moment and lifts the mood wherever they go.']],
};

export const groups = {
  NT: [['谋略派', '直觉 × 思考', '谋略'], ['Strategists', 'Intuition × Thinking', 'Strategy']],
  NF: [['理想派', '直觉 × 情感', '理想'], ['Idealists', 'Intuition × Feeling', 'Ideals']],
  SJ: [['秩序派', '感觉 × 计划', '秩序'], ['Guardians', 'Sensing × Planning', 'Order']],
  SP: [['自由派', '感觉 × 随性', '自由'], ['Free Spirits', 'Sensing × Spontaneity', 'Freedom']],
};

export const works = {
  東方紅魔郷: ['东方红魔乡', 'Embodiment of Scarlet Devil'],
  東方妖々夢: ['东方妖妖梦', 'Perfect Cherry Blossom'],
  東方永夜抄: ['东方永夜抄', 'Imperishable Night'],
  東方花映塚: ['东方花映塚', 'Phantasmagoria of Flower View'],
  妖精大戦争: ['妖精大战争', 'Great Fairy Wars'],
  東方天空璋: ['东方天空璋', 'Hidden Star in Four Seasons'],
  東方萃夢想: ['东方萃梦想', 'Immaterial and Missing Power'],
  東方緋想天: ['东方绯想天', 'Scarlet Weather Rhapsody'],
  東方非想天則: ['东方非想天则', 'Touhou Hisoutensoku'],
  東方三月精: ['东方三月精', 'Touhou Sangetsusei'],
  東方剛欲異聞: ['东方刚欲异闻', 'Sunken Fossil World'],
  東方儚月抄: ['东方儚月抄', 'Silent Sinner in Blue'],
  東方紺珠伝: ['东方绀珠传', 'Legacy of Lunatic Kingdom'],
  東方文花帖: ['东方文花帖', 'Shoot the Bullet'],
  東方獣王園: ['东方兽王园', 'Unfinished Dream of All Living Ghost'],
  蓮台野夜行: ['莲台野夜行', 'Ghostly Field Club'],
  夢違科学世紀: ['梦违科学世纪', 'Changeability of Strange Dream'],
  卯酉東海道: ['卯酉东海道', 'Retrospective 53 minutes'],
  大空魔術: ['大空魔术', 'Magical Astronomy'],
  東方香霖堂: ['东方香霖堂', 'Curiosities of Lotus Asia'],
  東方茨歌仙: ['东方茨歌仙', 'Wild and Horned Hermit'],
  東方深秘録: ['东方深秘录', 'Urban Legend in Limbo'],
  東方憑依華: ['东方凭依华', 'Antinomy of Common Flowers'],
  東方風神録: ['东方风神录', 'Mountain of Faith'],
  東方心綺楼: ['东方心绮楼', 'Hopeless Masquerade'],
  東方求聞史紀: ['东方求闻史纪', 'Perfect Memento in Strict Sense'],
  東方求聞口授: ['东方求闻口授', 'Symposium of Post-mysticism'],
  東方鈴奈庵: ['东方铃奈庵', 'Forbidden Scrollery'],
  東方錦上京: ['东方锦上京', 'Fossilized Wonders'],
  ダブルスポイラー: ['东方文花帖 DS', 'Double Spoiler'],
  東方地霊殿: ['东方地灵殿', 'Subterranean Animism'],
  東方星蓮船: ['东方星莲船', 'Undefined Fantastic Object'],
  東方神霊廟: ['东方神灵庙', 'Ten Desires'],
  東方智霊奇伝: ['东方智灵奇传', 'Foul Detective Satori'],
  弾幕アマノジャク: ['弹幕天邪鬼', 'Impossible Spell Card'],
  東方文果真報: ['东方文果真报', 'Alternative Facts in Eastern Utopia'],
  東方鬼形獣: ['东方鬼形兽', 'Wily Beast and Weakest Creature'],
  東方輝針城: ['东方辉针城', 'Double Dealing Character'],
  秘封ナイトメアダイアリー: ['秘封噩梦日记', 'Violet Detector'],
  バレットフィリア達の闇市場: ['弹幕狂们的黑市', '100th Black Market'],
  東方酔蝶華: ['东方醉蝶华', 'Lotus Eaters, Drunk and Sober'],
  東方虹龍洞: ['东方虹龙洞', 'Unconnected Marketeers'],
};

// Display name, tagline, traits, and profile. The build never overlays scores or links.
export const characters = {
  reimu: [
    ['博丽灵梦', '在空中飞翔的率直巫女', ['我行我素', '表里如一', '直觉敏锐', '毫不留情'], '灵梦喜怒分明，不善说谎，也不爱与人周旋。平日里她常懒洋洋地坐在走廊上喝茶，修行能免则免。她对谁都一视同仁，保持同样的距离，人和妖怪却总会不知不觉聚到她身边。真到了办正事的时候，她会凭直觉一路往前，对拦路的人毫不留情。'],
    ['Reimu Hakurei', 'A straight-talking shrine maiden who flies', ['Does things her way', 'Frank', 'Sharp instincts', 'Merciless'], 'Reimu wears her feelings openly and has little patience for lies or games. Most days she sips tea on the veranda and avoids practice whenever she can. She keeps everyone at the same distance, yet humans and youkai alike naturally gather around her. When duty calls, she trusts her instincts and shows no mercy to anyone in the way.'],
  ],
  marisa: [
    ['雾雨魔理沙', '不服输，努力也不让人看见', ['不服输', '勤奋', '爱唱反调', '会照顾人'], '魔理沙说话干脆，偶尔撒起谎来也脸不红心不跳，骨子里却很直率，也肯照顾人。她渴望力量，表现得满不在乎又自信，私下却下了不少苦功。好奇心让她到处凑热闹，哪怕给人添了麻烦也很难让人讨厌。真遇到困局，她也能冷静查资料，用出其不意的办法破局。'],
    ['Marisa Kirisame', 'Hates losing and keeps the hard work out of sight', ['Competitive', 'Hardworking', 'Contrary', 'Looks after others'], 'Marisa talks bluntly and lies with a straight face, but she is honest at heart and looks after others. She longs for power and acts supremely confident while putting in steady work out of sight. Curiosity leads her everywhere, making her a nuisance who is hard to dislike. When she needs a way out, she can research the problem and outthink it.'],
  ],
  cirno: [
    ['琪露诺', '自信满满的最强妖精', ['自信', '单纯', '爱挑战', '爱恶作剧'], '琪露诺深信自己就是最强的，孩子气十足，气势一点也不小。还没想清楚就先动手，即使对方明显比她强，她也照样上去挑战。她喜欢冻青蛙这类恶作剧，失败了也全然不长记性。没什么心眼的她靠着一股冲劲带动身边的妖精，倒也颇像个领头人。'],
    ['Cirno', 'The strongest fairy, just ask her', ['Self-assured', 'Uncomplicated', 'Combative', 'Mischievous'], 'Cirno is a spirited, childlike fairy who has no doubt that she’s the strongest. She acts before she thinks and will pick a fight with anyone, even a much stronger opponent. She enjoys pranks like freezing frogs and never seems to learn from a failed attempt. Open and full of energy, she is a natural ringleader among the other fairies.'],
  ],
  patchouli: [
    ['帕秋莉·诺蕾姬', '有书就心满意足的魔女', ['沉着', '爱讲道理', '足不出户', '求知欲强'], '帕秋莉只要被书包围就很满足，平时很少出门，对旁人也不太上心。她遇事冷静，爱讲道理，总能不动声色地吐槽任性的朋友和迷糊的仆人。她的知识大多来自书本，看事情的角度有些独特。她没外表那么阴沉，遇上感兴趣的研究会乐在其中，紧要关头也绝不退让。'],
    ['Patchouli Knowledge', 'A witch who’s happy as long as she has books', ['Unflappable', 'Logical', 'Reclusive', 'Knowledge-hungry'], 'Patchouli is perfectly content surrounded by books and has little interest in other people. She stays calm, speaks in reasoned terms, and deadpans at her demanding friend and absent-minded attendant. Learning mostly from books has given her a perspective all her own. She’s less gloomy than she looks, lights up over a research topic, and holds her ground under pressure.'],
  ],
  sakuya: [
    ['十六夜咲夜', '完美潇洒，偶尔有点天然呆', ['完美主义', '天然', '我行我素', '忠诚'], '咲夜做事无可挑剔，举止优雅，是一位完美的女仆。可她偶尔会冒出不着边际的话，或是担心根本不值得担心的事，让身边的人哭笑不得。她不太热衷社交，更专注于眼前的工作。平时从容不迫，一到交手却会露出争强好胜、咄咄逼人的一面。'],
    ['Sakuya Izayoi', 'Impeccably elegant, with an oblivious streak', ['Perfectionist', 'Oblivious at times', 'Does things her way', 'Loyal'], 'Sakuya is graceful and faultless at her job. Yet she occasionally baffles people with an offhand remark or a worry that misses the point. Reserved around others, she tends to concentrate on the assignment in front of her. She never seems flustered, but in a fight she can be forceful and fiercely competitive.'],
  ],
  remilia: [
    ['蕾米莉亚·斯卡蕾特', '任性又大度的大小姐', ['高傲', '善变', '自尊心强', '会照顾人'], '这位馆主骄傲任性，又很容易厌倦，常心血来潮地拉着别人一起解闷。她以自己的种族为傲，被人看轻时会真的动怒。平时她却能笑着放过别人的失礼，也会关心手下的身体和休息。她脑子转得快，更爱凭兴致行事，偶尔也像个小孩一样胡闹。'],
    ['Remilia Scarlet', 'A spoiled lady with a generous streak', ['Haughty', 'Fickle', 'Proud', 'Considerate'], 'The mistress of the mansion is proud, demanding, and easily bored, drawing everyone into her diversions on a whim. Insulting her kind genuinely angers her. Most of the time, however, she laughs off rudeness and takes care that her staff are healthy and get their rest. Quick-witted and impulsive, she enjoys goofing off like a child.'],
  ],
  flandre: [
    ['芙兰朵露·斯卡蕾特', '聪慧又狂放的深闺吸血鬼', ['情绪起伏', '敏锐善推理', '好战', '喜欢独处'], '芙兰朵露平时说话优雅有礼，也能从几条线索中推理出事情的来龙去脉。可一旦被什么事触动，她暴烈的一面就会冒出来，发自内心地享受破坏和闹腾。她常不解释自己的想法就直接行动，让人摸不着头脑。她不怕一个人待着，偶尔也会露出孩子般天真的一面。'],
    ['Flandre Scarlet', 'A sheltered vampire with a sharp and unruly mind', ['Volatile', 'Perceptive', 'Combative', 'Reclusive'], 'Flandre usually speaks with poise and courtesy, and can piece things together from very few clues. A sudden turn can bring out a fiercer side that delights in breaking things and making trouble. She acts without explaining her reasoning, so her behavior can be hard to follow. She is comfortable on her own and sometimes shows a childlike innocence.'],
  ],
  youmu: [
    ['魂魄妖梦', '认真过头的半吊子剑士', ['认真', '全力以赴', '容易被捉弄', '胆小'], '妖梦不论做什么都全力以赴，却经常使错了劲。她太过直率，遇到性格古怪的人就容易被捉弄。她一旦认定一件事，可能二话不说一路挥刀过去，偏偏又常把难懂的话当作耳旁风。说到鬼怪和恐怖故事，她其实比谁都怕。'],
    ['Youmu Konpaku', 'A swordswoman in training who takes things too seriously', ['Earnest', 'Gives her all', 'Easy to tease', 'Easily scared'], 'Youmu gives every task her all, though her efforts often go astray. She is so straightforward that more eccentric people find her easy to tease. Once she has made up her mind, she tends to slash first and let complicated explanations go past her. Behind all that resolve, she is easily spooked by ghosts and scary stories.'],
  ],
  yukari: [
    ['八云紫', '让人始终摸不透的贤者', ['难以信任', '神出鬼没', '健谈', '眷恋故乡'], '这位资历深厚的妖怪总让人猜不透在想什么。她意外地健谈，也愿意解释很多事，可谁也不知道哪些话是真的。她冷静地留意四方动静，并在幕后安排局势。她对幻想乡有很深的感情，谁要冒犯这里，她会真正动怒。平日里她大多在睡觉，麻烦事都交给式神。'],
    ['Yukari Yakumo', 'A sage you can never quite read', ['Elusive', 'Unpredictable', 'Chatty', 'Loves her home'], 'This ancient youkai never lets anyone see what she is really thinking. She can be surprisingly chatty and informative, though it is hard to know what to believe. Calmly keeping an eye on everything, she arranges matters behind the scenes. Her devotion to Gensokyo runs deep, and anyone who threatens it will earn her anger. Most days she sleeps and leaves the chores to her shikigami.'],
  ],
  reisen: [
    ['铃仙·优昙华院·因幡', '胆小却一直努力的月兔', ['诚恳', '容易得意', '胆小', '敢于行动'], '这只月兔开朗又好奇，事情一顺利就容易得意忘形。她本性诚恳善良，哪怕杂事堆成山，嘴上抱怨也会一件件做完。惊慌时她会逃跑，一旦拿定主意，却又可能没等上头同意就冲出去。交手时她会变得强势，也常把不满憋在心里。她正一点一点成长。'],
    ['Reisen Udongein Inaba', 'A timid moon rabbit who keeps trying', ['Earnest', 'Gets carried away', 'Timid', 'Quick to act'], 'This cheerful, curious moon rabbit gets carried away as soon as things go well. She is kind and sincere, and works through a mountain of chores even when she grumbles. Fear can send her running, yet once she gets an idea she sometimes acts before asking permission. She grows bolder in a fight, keeps many frustrations to herself, and is slowly coming into her own.'],
  ],
  ...profiles,
};
