/**
 * Elementary-friendly Bible-era decoys for Review Studio.
 *
 * Every entry is ONE familiar word (a person, place, animal, object, or other
 * concrete Bible-era term), at most 12 letters so it works for both Odd Words
 * and Checkboxes. The categories make this list easier to edit intentionally.
 *
 * Suggestions are NOT automatically false or unrelated to the current lesson:
 * teachers must review the five random selections before accepting them.
 * Existing selection logic excludes known story-related words.
 */
const ELEMENTARY_DECOY_GROUPS={
 people:`Adam Eve Cain Abel Seth Noah Abraham Sarah Isaac Rebekah Jacob Esau Leah Rachel Joseph Benjamin Judah Moses Aaron Miriam Joshua Caleb Rahab Ruth Naomi Boaz Hannah Samuel Saul David Jonathan Abigail Solomon Elijah Elisha Jonah Job Daniel Esther Mordecai Gideon Samson Delilah Deborah Jeremiah Isaiah Mary Jesus Elizabeth Zechariah Gabriel John Peter Andrew James Matthew Mark Luke Paul Timothy Thomas Judas Martha Lazarus Zacchaeus Stephen Philip Barnabas Silas Lydia Herod Pilate Caesar Pharaoh`,
 family:`mother father parent son daughter sister brother baby child boy girl man woman husband wife bride groom grandfather grandmother aunt uncle cousin family twins friend neighbor guest visitor stranger helper widow orphan`,
 roles:`king queen prince princess ruler leader captain judge priest prophet shepherd teacher preacher disciple apostle angel soldier guard servant slave master owner worker messenger farmer fisherman carpenter builder baker cook sailor traveler hunter singer dancer`,
 biblePlaces:`Eden Egypt Israel Canaan Jerusalem Bethlehem Nazareth Jericho Jordan Galilee Judea Samaria Babylon Nineveh Rome Sinai Bethany Damascus Sodom Gomorrah`,
 outdoorPlaces:`city town village country kingdom land farm garden vineyard field desert wilderness forest woods valley hill mountain cave island shore beach river stream lake pond pool well road path trail street market gate courtyard`,
 buildings:`house home room kitchen bedroom roof floor doorway door window wall stairs tower palace temple church prison inn stable barn shed hut tent camp fort shelter porch altar throne`,
 landAnimals:`lion lamb sheep ram goat cow calf ox bull donkey camel horse mule dog puppy cat kitten wolf fox bear deer rabbit mouse rat leopard elephant monkey pig lizard snake turtle crocodile`,
 birds:`dove pigeon raven crow eagle sparrow robin owl hawk stork pelican ostrich peacock quail rooster hen chicken chick duck goose swan vulture bird feather wing beak nest egg`,
 waterAnimals:`fish whale dolphin shark seal crab lobster shrimp clam oyster eel frog toad turtle octopus squid`,
 insects:`bee wasp ant beetle bug fly gnat mosquito moth butterfly grasshopper locust cricket worm caterpillar spider scorpion snail flea tick`,
 treesPlants:`tree trees branch branches trunk trunks bark leaf leaves root roots twig twigs bush bushes shrub shrubs grass weed weeds flower flowers rose roses lily lilies vine vines grapevine olive olives fig figs palm palms cedar cedars oak oaks pine pines willow willows acacia apple apples pear pears peach peaches plum plums apricot apricots cherry cherries date dates almond almonds walnut walnuts nut nuts berry berries thistle thorns thorn wheat barley grain grains corn seeds seed sprout sprouts stalk stalks stem stems bud buds blossom blossoms reed reeds bamboo moss fern ferns lavender`,
 foods:`bread loaf flour dough yeast honey milk butter cheese cream oil olive fig grape raisin wheat barley bean pea stew soup meat lamb beef fish chicken egg onion garlic cucumber melon lettuce cabbage carrot salt water wine juice mustard mint cinnamon spice seed fruit apple pear peach plum pomegranate cake dinner supper breakfast lunch meal feast manna`,
 clothes:`robe coat cloak shirt skirt dress belt scarf veil sandals shoes boots cloth clothes wool cotton silk leather fur fabric thread yarn needle pocket sleeve collar hat hood blanket sheet towel apron`,
 jewelry:`ring crown necklace bracelet earring jewel gem diamond ruby pearl beads gold silver bronze copper iron chain buckle coin money treasure purse pouch bag`,
 kitchenThings:`cup bowl plate dish pot pan kettle jar jug pitcher bucket spoon fork knife oven firewood tray table chair stool bench shelf cupboard chest box basket bottle lid cloth broom sponge soap mirror comb brush bed mat pillow cushion`,
 tools:`hammer nail saw axe shovel rake plow rope string cord wire hook net needle wheel cart wagon ladder fence key lock hinge pole staff rod stick torch lantern candle lamp`,
 weapons:`sword spear shield bow arrow sling stone dagger club armor helmet battle army trumpet horn`,
 travel:`boat ship raft chariot cart wagon saddle reins oar sail mast anchor rope wheel carriage donkey mule horse camel traveler journey trip path road bridge gate caravan`,
 worship:`Bible scripture book scroll page letter command law promise prayer blessing praise hymn psalm song worship altar offering sacrifice temple church priest prophet robe oil lamp candle fire ark trumpet harp flute drum bell baptism water bread cup wine shepherd lamb dove cross crown thorn faith angel heaven glory mercy forgiveness`,
 skyWeather:`sun sunshine moon moonlight star sky cloud rain raindrop snow snowflake hail ice frost fog wind breeze storm thunder lightning rainbow flood wave ocean sea shore sand dirt dust mud clay soil earth ground rock hill mountain valley cliff cave grass tree flower wood forest leaf fire flame smoke ashes darkness light shadow morning evening day night sunrise sunset season spring summer autumn winter harvest`,
 stories:`pit prison ladder basket ark flood bricks tower coat crown dream well bush sandals manna quail tablets idol calf statue jar torch wool sheep lion sling giant wall altar ram lamb manger star fish bread cup donkey rooster thorns nails cross tomb stone scroll oil robe cloak palace temple rainbow serpent garden fruit angel boat storm whale fire furnace cave trumpet chariot river mountain miracle`,
 bibleNouns:`creation universe earth heaven garden tree fruit serpent sin brother offering sacrifice flood ark rainbow dove tower bricks language tent promise altar visitor baby birth blessing birthright stew dream ladder family shepherd flock coat robe slave servant prison prisoner palace famine grain sack silver cup basket river bush fire staff snake plague blood frog locust darkness Passover lamb doorpost sea wilderness cloud manna quail water rock mountain thunder lightning law commandments tablets calf idol tabernacle priest spy rope wall trumpet battle soldier army judge fleece torch jar sword strength hair honey lion wheat harvest widow king queen crown throne oil harp music giant sling stone friendship cave spear shield wisdom temple kingdom prophet drought rain flour miracle chariot whirlwind fish scroll statue furnace flame den angel prayer star manger inn stable gold incense gift carpenter baptism dove desert temptation disciple fisherman net boat storm wine wedding bread loaves basket crowd spirit daughter faith sickness mat roof mud eyes tears tomb coin sheep son father neighbor Samaritan parable seed soil farmer mustard yeast treasure pearl vineyard worker donkey branches supper towel basin garden kiss betrayal rooster cross nails thorn darkness curtain earthquake grave resurrection forgiveness road mission missionary journey ship anchor shipwreck island snake church gospel salvation trumpet glory`,
} as const;

const unique=new Map<string,string>();
for(const group of Object.values(ELEMENTARY_DECOY_GROUPS)){
 for(const word of group.split(/\s+/u)){
  const key=word.toLocaleLowerCase('en');
  if(!unique.has(key))unique.set(key,word);
 }
}
export const REVIEW_DECOY_POOL:readonly string[]=Object.freeze([...unique.values()]);
