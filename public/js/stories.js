// Story starters: [label, line 1, line 2, line 3, line 4, tagline, words the face is made of]
const TPL={
journey:['My journey','They only see where I am now.','Nobody saw the nights it took.','But every one of them made me.','This is what I am made of.','Still becoming','I started small. I got lost, and I kept walking. I said yes before I was ready. I failed quietly and learned loudly. I thank the people who stayed. I am not finished yet. '],
younger:['To my younger self','Dear younger me,','you were so scared of getting it wrong.','You got some of it wrong. It was fine.','You turned into someone I love.','With love, from the future','You were never too much. You were never behind. The things you cried about became the things you laugh about. Keep the odd little hobbies. Call home more often. You are going to be okay. '],
love:['For someone I love','I tried to describe you.','One word was never going to be enough.','So I used all of them.','And it still looks like home.','Loved more than words','Your laugh in the next room. The way you say my name. Tea at midnight and long drives with no plan. You make ordinary days worth remembering. I would choose you again, every time. '],
friend:['My best friend','You know that one friend','who has seen every bad haircut and worse decision?','They stayed anyway.','Everyone should have one of you.','Best friend, full time','Inside jokes nobody else gets. Voice notes longer than podcasts. Sharing fries but never dessert. You showed up when it was not easy. You make me braver and much louder. '],
birthday:['Birthday','Today is not a normal day.','Somebody rather special arrived on it.','The world got louder, and better.','Happy birthday to you.','Another year of being brilliant','Happy birthday. May this year be kind to you. May your phone be charged and your cake be big. Thank you for every laugh and every rescue. The best of it has not happened yet. '],
code:['I build things','It works on my machine.','It took 214 tries and one missing semicolon.','But I never stopped pressing run.','I am the sum of my commits.','Builder','while (alive) { learn(); build(); breakIt(); fixIt(); ship(); } // coffee is a dependency. const me = ideas.filter(brave).map(make); if (stuck) { askWhy(); } return progress; '],
prove:['They doubted me','They said I was not ready.','So I wrote down every reason they gave me.','And I built this out of them.','Look again.','Ready','Too young. Too late. Too quiet. Too different. Not the right degree. Not the right time. I heard all of it. I kept every word. Then I went to work. '],
begin:['New beginning','I closed a door this year.','It was very quiet for a while.','Then I heard my own voice again.','This is chapter one.','Starting over, on purpose','I packed what mattered and left the rest. I learned to sit with silence. I learned that endings are only beginnings in a dark coat. I am lighter now. I am ready. '],
newjob:['New job','I almost did not apply.','I kept a list of reasons I was not ready.','Someone saw me anyway.','I start this month.','Day one','I am grateful to everyone who opened a door. To the managers who trusted me early. To the friends who read every draft. I am bringing my questions, my curiosity and a very full notebook. '],
mother:['For my mother','You never said you were tired.','I only noticed when I grew up.','Everything I am proud of','started in your kitchen.','My first home','You packed my lunch and my courage. You called to ask if I had eaten. You kept every school photo. You gave me the bigger half and said you were not hungry. Thank you is a very small word. '],
wedding:['Our wedding','We were two separate stories.','Different cities, different songs, one bad first joke.','Then somebody laughed.','And here we are.','Together, from today','We said yes to the long road. To shared umbrellas and burnt toast. To families who became one table. To growing old and staying silly. Come and dance with us. '],
newyear:['New year','This year did not go to plan.','Some doors closed. Some people left.','I am still here.','And I am only getting started.','Hello, new year','Less proving, more living. Fewer apologies for taking up space. More mornings, more music, more phone calls home. I am carrying the lessons and leaving the weight. '],
farewell:['A goodbye','It was only a job.','Then it became inside jokes and late dinners.','Now it is people I will miss.','Thank you for all of it.','Not goodbye, just later','The desk by the window. The meetings that could have been emails. The emails that made us laugh. You taught me more than any course. Stay in touch and stay strange. '],
own:['Write my own','','','','','','']};
/* public-domain lines, already split into the four beats: line 1-4, author */
const QUOTES={Self:[
['Do I contradict myself?','Very well then I contradict myself.','I am large,','I contain multitudes.','Walt Whitman'],
['Trust thyself:','every heart vibrates','to that','iron string.','Ralph Waldo Emerson'],
['I am no bird;','and no net ensnares me:','I am a free human being','with an independent will.','Charlotte Brontë, Jane Eyre'],
['It matters not how strait the gate,','how charged with punishments the scroll,','I am the master of my fate,','I am the captain of my soul.','W. E. Henley, Invictus'],
['This above all:','to thine own self be true,','and it must follow, as the night the day,','thou canst not then be false to any man.','William Shakespeare, Hamlet']],
Motivation:[
['Our doubts are traitors,','and make us lose the good','we oft might win,','by fearing to attempt.','William Shakespeare'],
['Made weak by time and fate,','but strong in will','to strive, to seek, to find,','and not to yield.','Alfred, Lord Tennyson, Ulysses'],
['If you have built castles in the air,','your work need not be lost;','that is where they should be.','Now put the foundations under them.','Henry David Thoreau, Walden'],
["I'm not afraid of storms,",'',"for I'm learning",'how to sail my ship.','Louisa May Alcott, Little Women'],
["Ah, but a man's reach",'should exceed his grasp,',"or what's",'a heaven for?','Robert Browning']],
Life:[
['If you shed tears','when you miss the sun,','you also miss','the stars.','Rabindranath Tagore, Stray Birds'],
["All the world's a stage,",'and all the men and women merely players;','they have their exits and their entrances,','and one man in his time plays many parts.','William Shakespeare'],
['Hope is the thing with feathers','that perches in the soul,','and sings the tune without the words,','and never stops at all.','Emily Dickinson'],
['Where the mind is without fear','and the head is held high;','where knowledge is free;','into that heaven of freedom, let my country awake.','Rabindranath Tagore, Gitanjali'],
['I went to the woods','because I wished','to live','deliberately.','Henry David Thoreau, Walden']],
Love:[
['How do I love thee?','','Let me count','the ways.','Elizabeth Barrett Browning'],
['Whatever our souls','are made of,','his and mine','are the same.','Emily Brontë, Wuthering Heights'],
['Love looks not with the eyes,','but with the mind,',"and therefore is wing'd Cupid",'painted blind.','William Shakespeare'],
['You pierce my soul.','','I am half agony,','half hope.','Jane Austen, Persuasion']],
Friendship:[
['The only way','to have a friend','is to','be one.','Ralph Waldo Emerson'],
['But if the while','I think on thee, dear friend,','all losses are restored','and sorrows end.','William Shakespeare, Sonnet 30'],
['There is nothing I would not do','for those who are really my friends.','I have no notion of loving people by halves;','it is not my nature.','Jane Austen, Northanger Abbey'],
['A friend is a person','with whom I may be sincere.','Before him','I may think aloud.','Ralph Waldo Emerson']]};

/* Which film suits each story and quote topic, until the visitor picks one */
const SUITS={journey:'novel',younger:'typewriter',love:'heart',friend:'halo',birthday:'bang',code:'rain',prove:'split',begin:'ocean',newjob:'galaxy',mother:'ember',wedding:'stars',newyear:'tunnel',farewell:'wind',Self:'novel',Motivation:'ember',Life:'stars',Love:'heart',Friendship:'globe'};

/* Longer films. For each story: the styles of scenes 1-3, then the lines of the middle scene and of the closing scene.
   A 40 second film uses the opening and the closing scene. A one minute film uses all three. */
const ARC={
journey:[['novel','tunnel','city'],['There was a year I do not post about.','I ate dinner standing up, and called it discipline.','Someone asked if I was okay.','I finally said no. That helped.'],['So if you are in the middle of it,','keep the small promises first.','The big ones are made of them.','I am still walking.']],
younger:[['typewriter','ocean','stars'],['You will lose a few people.','Some of them will be hard to forgive.','One of them will be you.','Start there.'],['I kept the drawing you hid.','I still sing in the kitchen.','You did not have to be braver.','You only had to stay.']],
love:[['heart','butterfly','galaxy'],['I noticed the small things first.','You always leave me the last bite','and pretend you were full.','I have never believed you.'],['If I had to do it all again,','the wrong trains, the late replies, the rain,','I would take every one of them','back to you.']],
friend:[['halo','split','fireworks'],['Remember the plan that failed?','All of it. Every single step.','We laughed so hard we missed the bus home.','Best night of my life.'],['One day we will be old and loud,','telling the same four stories','to people who have heard them twice.','Save me a seat.']],
birthday:[['fireworks','heart','bang'],['Here is what a year of you looks like.','People fed. Friends called. Tears dried.','Jokes that took three days to land.','We noticed all of it.'],['So close your eyes.','Wish for something slightly unreasonable.','You have earned it.','Now, cake.']],
code:[['rain','helix','glitch'],['3:12 am. One last try.','The logs said nothing. The coffee was cold.','Then a green tick.','I may have shouted.'],['People ask what I do.','I turn "what if" into "it works".','Then I break it','and make it better.']],
prove:[['split','glitch','city'],['I kept the emails.','We went with someone else. Not at this time.','I read them on the way to work.','My own work.'],['This is not revenge.','It is a door, left open','for the next one they underestimate.','Come in.']],
begin:[['ocean','wind','butterfly'],['The first week, I missed the noise.','The second, I heard birds.','By the third I had bought a plant.','It is thriving. So am I.'],['Nobody tells you','that starting over is mostly small mornings.','You open a window.','And there you are.']],
newjob:[['galaxy','tunnel','city'],['There were 41 applications before this one.','Nine interviews. Two that made me cry.','One kind stranger who rewrote my first line.','I still have her note.'],['So, to anyone refreshing their inbox tonight,','your yes may be written by someone','who has not met you yet.','Keep going.']],
mother:[['ember','stars','heart'],['I found your old photographs.','You were younger than I am now,','holding me like you had done it before.','You had not. You were just brave.'],['I cannot give any of it back.','But I can call more often.','I can cook it your way.','And I can say it. Thank you.']],
wedding:[['stars','butterfly','fireworks'],['There was a question on a Tuesday.','No band. No speech. The rice was burning.','One of us said yes','before the other had finished.'],['So here is the plan.','Good food, old songs, nobody leaves early.','We will keep a chair for you.','Come hungry.']],
newyear:[['tunnel','ember','fireworks'],['Things I am putting down this year.','Other people\'s timelines.','Replying at midnight.','Saying sorry for being tired.'],['Things I am picking up.','A book. The phone. An old friend.','My own side.','Happy new year.']],
farewell:[['wind','typewriter','globe'],['Somebody always saved me a chair.','Somebody always knew the wifi password.','Somebody covered for me, twice.','I never said thank you properly.'],['So this is me, saying it.','Take the good mug. It is yours now.','Keep the group chat alive.','See you out there.']]};
