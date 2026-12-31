// Museums shown on the home screen. Each work below names its museum by id.
window.MUSEUMS = [
  {
    id:"uffizi", name:"The Uffizi", city:"Florence, Italy",
    card:"Goddesses, angels, heroes, and a garden full of spring.",
    intro:"Paintings made in Italy more than 500 years ago. Pick one to look at slowly.",
    cover:"images/venus.jpg"
  },
  {
    id:"whitney", name:"The Whitney", city:"New York",
    card:"A brass band at night, a sleepy street, a counter full of pie, and a glowing bridge.",
    intro:"American art from the last hundred years. Pick one to look at slowly.",
    cover:"images/early-sunday-morning.jpg"
  },
  {
    // a special exhibit: American Stories from Sargent to O'Keeffe (works on loan from the Newark Museum of Art)
    id:"bruce", name:"The Bruce", city:"Greenwich, Connecticut",
    card:"American Stories from Sargent to O'Keeffe: bold portraits, an arch in Rome, a square in Paris, a mountain lake, a giant flower, and paintings made of nothing but color and line.",
    intro:"A special exhibit of American art, on loan from the Newark Museum of Art. It's at the Bruce until October 10, 2027.",
    cover:"images/mrs-charles-thursby.jpg", coverPos:"50% 26%"
  },
  {
    // eight works in four pairs: each compare (in PAIRS) comes right after its two works
    id:"met", name:"The Met: The\u00a0American\u00a0Wing", city:"New York",
    card:"A general in an icy boat, a circle of sharks, a snowy mountain, a bucking horse, and a little girl in a pink hat.",
    intro:"American art from more than a hundred years ago. The works come in pairs: look at two, then compare them side by side.",
    cover:"images/washington-crossing.jpg", coverPos:"42% 50%"
  }
];

// Each work is one self-contained object. Add a new painting by appending a block here.
// stops: cx/cy = point (0-1). box{x,y,w,h} = reveal+tap rectangle (0-1). Tune via the grown-ups tool.
//   spot:{ask, see, compare, places, card, flat} = pick your spot: turn the 3D model (model3d) to the best place to stand.
// Optional per stop: areas/exclude = exact tap region (tap anywhere inside areas, outside exclude), hint = custom hint wording.
//   tap = instead of "Tap it!" after the question.
//   An area with quiet:true counts when it is tapped, but the hint and the gold outline leave it out.
//   then:{title, body, box} = one more page about it after it is found; the picture glides over to box.
//   anywhere:true = no wrong answer: any tap counts, and the picture zooms in there (near = how much of it to show, as a fraction).
//     places = [{title, body, areas}, ...]: what to say about each part (the first one that fits); title and body = anywhere else.
// Activity stops (instead of tap-to-find), zoomed to box:
//   paint:{look, check, brushes, brush, colors, say, mirror?, wobble?} = paint along. (palette:{tubes} instead of colors:
//     tap a tube, tap the palette where the paint goes, smear to mix, tap the mix to pick it.) look = how strokes look
//     (wax, oil, frosting, gold, wire, soft, glow, streak); check = how the painting is judged
//     (any, shortBroad, broadSwoosh, thinLong, colorUsed, oneLine, sameSlant, smoothLong); say = words for each result.
//   stickers:{set, ground, area, real, done, word, start, outside, depth?, flip?, jitter?} = place stickers, then slide a
//     divider to compare with the real painting (there's no right way). set = the tray (each sticker's size w,h in painting
//     pixels, its anchor ax,ay = the point that sits where you tap, spin = how much it can tilt, y = where it was cut from);
//     ground = an image drawn over the painting first; area = where stickers can go; depth = {y0,s0,y1,s1}, sizes at two
//     heights for things that shrink with distance.
//   light:{hopper, horizon, objects, walls, patches, relight} = drag the sun. objects stand on the ground and cast
//     shadows along it (len = painted shadow length at the artist's sun, hopper in degrees; back = how much a long
//     shadow drifts up; offscreen = standing outside the painting); walls = flat signs sticking straight out of the
//     wall (dx, dy = where the painted shadow's far edge is at the artist's sun). The painted shadows are hidden:
//     relight brightens a shadow's shape back to the lit color; patches cover it with nearby clean background
//     (copied from sx,sy; a narrower source width sw is repeated across).
//   frames:{canvas, wall, frames, real, ask} = try other frames on the painting, pick the one that suits it, then
//     compare with the artist's own. canvas = the painted area (the photo includes the real frame); wall = the photo
//     with the real frame taken out; frames = [{name, src, x,y,w,h, dot, say} | {name, real:true} | {name} (none)].
//   fill:{map, colors, real} = tap a flat shape to fill it with a color. map = an image whose red value at each
//     pixel is the number of the shape there.
//   collage:{figure, wallpapers, real} = draw shapes on the background and fill them with wallpapers. figure = the
//     painting with its background see-through (drawn back on top, so people and things stay in front);
//     wallpapers = [{name, src} (a tile at the painting's own scale) or {name, color}].
//   squiggle:{blank, towers, band, zoom, pace, ink, real} = draw on a blank canvas while it slides slowly past; a
//     line that crosses itself fills its loop with red, gold or black, and so does a line that closes a shape with
//     the lines already there. blank = the canvas with nothing on it;
//     towers = [[x0, y0, x1, y1], ...] (spread a little wider than the artist's, so a kid's towers keep some space
//     between them): the camera goes up the left side of each and down the right, then along
//     band = [x0, y0, x1, y1] (fractions); zoom = how much of the width is in view; pace = how fast the canvas
//     slides (screen pixels a second); ink = [thin, thick] line widths (fractions of the width). At the end it
//     pulls back and the real painting slides in next to yours.
//   through:{view, mask, box, top, h, start, same, sameSay, real} = choose what shows through an opening: slide a wide
//     view behind the painting, then compare. mask = a see-through picture that is solid only where the opening is;
//     box = where it sits; top, h = where the view sits up and down (all fractions of the painting); start and same =
//     where along the view (0 to 1) it begins, and where it matches the artist's own; sameSay = said if you land there.
//   count:{chips, start, hint, all} = count the colors: tap a color and it joins a collection below, until all are
//     found. chips = [{name, color (the swatch), match = block colors it covers (from the painting's play blocks), say?, again?}].
//   nest:{frames, says, start, miss} = boxes inside boxes: tap the box in the middle and the view zooms into it,
//     again and again, then floats back out. frames = [{x,y,w,h}, ...] biggest first; says = words after each zoom.
//   bloom:{bg, center, len, count, real} = build flowers: pick a middle, tap to add petals around it, drag one to
//     turn it (or stretch it); after count flowers they all show side by side with the real painting. bg = the
//     painting without its flower; center = where the middle goes; len = a petal's usual length (of the height).
//   play:{map, bands, start} = play the painting: touch a color to hear it. map = an image whose red value >> 5 is the
//     band at each pixel; bands = [{name, sound, freq, glow, ring, say}]. Or, for a painting built of rectangles,
//     play:{blocks, voices, tempo, start, wait, stillSay, hushSay}: every block {x,y,w,h, c = its color, ring} plays
//     the same short tune, like the voices of a fugue, over a walking bass: ring 0 (the outside) slow and low, and
//     each ring in twice as fast and an octave higher; still:true = the block that stops the band. voices = what each
//     color plays (kind: vibes or piano, from = scale steps up to start the tune; or drum, with drums:[one drum,
//     or a high and a low one for the tune's zigzag]).
//   face:{crop, erase, parts, up, down, presets, ask, rest, real, back} = move parts of a painted face (eyebrows).
//     crop (optional) = a sharp close-up laid over the zoomed-in painting; parts = the painter's own strokes as see-through
//     cut-outs (inner = which side is nearer the nose, line = where the stroke's middle runs at its inner end,
//     middle and outer end, as fractions of the cut-out's height); erase = bare skin laid where they were painted;
//     up, down = how far a point may go (fractions of the painting's height); presets = shapes to try, per part
//     [inner, middle, outer], 1 = all the way up, -1 = all the way down; ask = questions shown in turn after a change.
//   story:{crowd, people, steps} = a little story told a step at a time, just talking, no answers. people = {name:[cut-out
//     picture, width, height, how far down the mouth is]}, they pop up in the corner with a speech bubble. steps = [{say (big, on top), more (below),
//     box (the part of the painting to look at), who + quote, expert:{quote, who, what} (a museum label instead of a cartoon),
//     crowd:true (show the crowd picture), two:[{src, name, alt} x 2] (two paintings side by side), start (words to get the family going), flip (they turn the quote into a compliment,
//     and the person topples over), line (something to say out loud, big and gold, after more)}]. crowd and people can be left out; name = what the test page calls it.
//   dress:{dir, w, h, fixed, thumbs, tabs, save} = dress up the painting. Every choice is a see-through layer, dir + key-id.webp,
//     placed at [x, y, w, h] on a w by h picture. tabs = [{key, name, tile (its first square in thumbs), none, hint, at,
//     items:[{id, name (said when picked), words (for "You gave her ..."), at}]}]; without none, the first item is the artist's own.
//   trio:{works, steps} = three pictures at once, on their own screen. Tap one to zoom in. works = {a, b, c, yours}; yours is the
//     picture made in the dress-up game. steps = [{q, answer ("b" or "bc", leave out when any answer is fine), say:{a, b, c},
//     view:{a:box...} (where a tapped picture zooms to), note (nothing to answer, just talk), loud (a big gold headline),
//     show (which pictures), names, years, ask (counts as a question), label}].
//   valley:{save} = cut pieces out of the artist's own sketches and paste them into one valley, on its own screen. Its words, pages and
//     pieces are all in valley.js, and its pictures in images/valley/. save = the name it's remembered by.
//   crossing:{} = Leutze's story, on its own screen: a map, a storybook that opens, a photograph that talks, a painting to fix, two
//     pictures to compare, and The End. Its words are at the top of crossing.js, and its pictures in images/crossing/.
// meet = two or three sentences introducing the artist, shown after the looking time and before the first clue.
// Optional: role = its part in the visit (shown on the card), kind = "sculpture" etc. (default "painting"),
// onView:false = not on display right now (card is darkened; still playable),
// tiles = what the zoomable viewer opens: the image itself, or a .dzi zoom pyramid for a very detailed painting,
// maxZoom = how far past full size the zoom can go (default 20; less for a very big pyramid),
// tall = on a phone held sideways, its clues sit beside it instead of underneath (for a tall painting, or one that needs the room),
// explore = a huge painting full of tiny things: big + and - buttons on the picture, a tap within a finger's width of the thing counts
//   however far in you've zoomed, and the hint is a ring around the right spot (outline:true on a clue draws its exact shape instead),
// ride = a look that moves: one view {x,y,w,h} for each prompt, and the picture glides there slowly while the words are up.
//   A touch stops it. It picks up again at a later prompt, once nobody has touched it for a while,
// thumbPos = which part of a tall picture a wide thumbnail shows (CSS object-position; coverPos for a museum's cover).
window.WORKS = [
  {
    id:"venus", museum:"uffizi", title:"The Birth of Venus", artist:"Sandro Botticelli",
    card:"A sea breeze, a shell, and a goddess arriving on shore.",
    subtitle:"Let's slow down, then go exploring.",
    alt:"The Birth of Venus by Sandro Botticelli",
    meet:"Sandro Botticelli lived in Florence, Italy, more than 500 years ago. Botticelli was a nickname: it means 'little barrel'! He painted this for the Medici, the most powerful family in the city.",
    intro:"You looked at the whole painting. Now let's find some things hiding inside it.",
    src:"images/venus.jpg", tiles:"images/venus.jpg",
    music:"audio/la-mer.mp3", musicStart:75,
    prompts:[
      "Just look. You don't have to say anything yet.",
      "Where is she? What is she standing on?",
      "Look at her eyes. What do you think she's dreaming about?",
      "Is anything falling from the sky? Who is blowing the wind?",
      "How does this painting make you feel?"
    ],
    stops:[
      {find:"Can you find Venus's face?", cx:0.549, cy:0.155, hit:0.16, z:2, r:0.22, title:"Her dreaming eyes", body:"Here she is — Venus, the goddess of love. Look at her eyes, gazing far, far away, like someone just waking from a dream. This is the very first moment she has ever been in the world."},
      {find:"Can you find the giant seashell she stands on?", cx:0.395, cy:0.8, hit:0.17, z:2.2, r:0.26, title:"A seashell cradle", body:"She floated to shore standing on a giant shell — her cradle and her little boat. Long ago, a shell like this meant something new and precious had been born out of the sea."},
      {find:"Can you find the two flying friends blowing the wind?", cx:0.356, cy:0.2, hit:0.19, z:2.1, r:0.3, title:"The breath that carries her", body:"These two are the wind. The West Wind holds his flower-wife close, and together they breathe out a soft spring breeze — puff out your cheeks like them! Their gentle breath carries Venus safely to land."},
      {find:"Can you find the pink roses falling through the air?", cx:0.423, cy:0.347, hit:0.16, z:2.3, r:0.22, areas:[{x:0.33, y:0.24, w:0.125, h:0.33},{x:0.261, y:0.35, w:0.05, h:0.07},{x:0.269, y:0.505, w:0.05, h:0.07},{x:0.058, y:0.000, w:0.05, h:0.07},{x:0.075, y:0.015, w:0.05, h:0.07},{x:0.005, y:0.025, w:0.05, h:0.07},{x:0.015, y:0.085, w:0.05, h:0.07},{x:0.092, y:0.145, w:0.05, h:0.07},{x:0.139, y:0.102, w:0.05, h:0.07},{x:0.200, y:0.049, w:0.05, h:0.07},{x:0.245, y:0.071, w:0.05, h:0.07},{x:0.228, y:0.142, w:0.05, h:0.07},{x:0.219, y:0.205, w:0.05, h:0.07},{x:0.045, y:0.205, w:0.05, h:0.07},{x:0.015, y:0.160, w:0.05, h:0.07},{x:0.125, y:0.248, w:0.05, h:0.07},{x:0.028, y:0.295, w:0.05, h:0.07},{x:0.114, y:0.355, w:0.05, h:0.07},{x:0.105, y:0.385, w:0.05, h:0.07},{x:0.008, y:0.365, w:0.05, h:0.07},{x:0.203, y:0.435, w:0.05, h:0.07},{x:0.108, y:0.575, w:0.05, h:0.07},{x:0.000, y:0.650, w:0.05, h:0.07}], focus:{x:0.31, y:0.24, w:0.15, h:0.20}, hint:"all around the wind, floating toward Venus", title:"The very first roses", body:"Watch the flowers fall. The old story says these were the first roses that ever bloomed in the whole world — they opened the moment Venus was born, and the wind sends them tumbling after her."},
      {find:"Can you find her long, flowing hair?", cx:0.622, cy:0.32, hit:0.16, z:2.2, r:0.24, title:"Rivers of gold", body:"See how her hair flows on and on, like rivers of gold in the wind? The painter brushed it with real gold so it would shine — as if Venus glows with a light from somewhere deep inside."},
      {find:"Can you find the lady holding a cloak full of flowers?", cx:0.784, cy:0.403, hit:0.19, z:2, r:0.3, title:"Spring comes to greet her", body:"This is Spring herself, hurrying to meet Venus. Her dress is sprinkled with tiny flowers, and she holds out a soft cloak — covered in blossoms — to wrap around the new goddess and keep her warm."},
      {find:"Look how fine each strand of Venus's hair is! Pick a brush and a gold from her hair, and paint some strands blowing in the wind.", cx:0.586, cy:0.135, box:{x:0.566, y:0.102, w:0.04, h:0.065},
        paint:{ look:"hair", check:"thinLong", brushes:[0.003, 0.006, 0.012, 0.03], brush:1,
          colors:[{name:"Deep gold", hex:"#5a3617"}, {name:"Gold", hex:"#6b461f"}, {name:"Light gold", hex:"#815b2b"}, {name:"Shining gold", hex:"#9c763d"}],
          say:{ good:"Beautiful! Long, thin, flowing strands, just like Botticelli's golden hair.",
                notThin:"Try the thinnest brush. Botticelli painted each golden strand as a fine line.",
                notLong:"Try long, flowing lines, like hair blowing in the wind.",
                more:"Lovely! Add a few more long, flowing strands." } },
        title:"Real gold", body:"Botticelli painted Venus's hair with thin lines of real gold, so it would shimmer and catch the light. Each strand flows and curls, as if the sea breeze is blowing it."}
    ],
    done:[
      "Here's a secret. This painting isn't really about a lady in the sea. Long ago, people believed Venus <em>was</em> beauty itself — and this is the moment beauty first arrives in the whole world, carried on the wind, with the very first flowers blooming to welcome her.",
      "A painter named Sandro Botticelli made her stand just like the smooth stone goddesses carved thousands of years ago, and brushed her with real gold so it would shine. He painted it in Italy more than 500 years ago.",
      "It lives in a museum called the Uffizi, in a city named Florence — and you're going to stand in front of the real one very soon. When you do, find her dreaming eyes, the wind's puffed-out cheeks, the falling roses, and her rivers of golden hair."
    ]
  },
  {
    id:"primavera", museum:"uffizi", title:"Primavera", artist:"Sandro Botticelli",
    card:"A warm, drifting grove of flowers, dancers, and wind.",
    subtitle:"A warm, drifting garden. Move through it slowly and let each figure show you what is waking.",
    alt:"Primavera by Sandro Botticelli",
    meet:"Sandro Botticelli started learning to paint as a teenager, in the workshop of an older painter in Florence. He loved to draw long, flowing lines, and he filled this garden with hundreds of real kinds of plants and flowers.",
    intro:"You let the whole garden settle around you. Now move slowly from figure to figure — each one is part of what is happening here.",
    src:"images/primavera.jpg", tiles:"images/primavera.jpg",
    music:"audio/vivaldi-spring.mp3",
    prompts:[
      "Let your eyes drift slowly into the grove. Feel the cool green shade settle around you.",
      "Breathe in. Imagine orange blossom, crushed grass, and the sweetness of ripe fruit in the air.",
      "Feel the warmth moving through the trees — a soft breeze, bare feet on damp earth, silk against skin.",
      "Listen. Somewhere there is dancing, a rush of wind, the hush of petals falling.",
      "Something is waking here, all at once. Hold the feeling. What season is breathing through this garden?"
    ],
    stops:[
      {find:"Right at the center of the garden, beneath the arch of leaves, one figure stands perfectly still.", cx:0.534, cy:0.318, hit:0.13, z:2, r:0.2, title:"Venus — the heart of the garden", body:"This is Venus, the goddess of love. She stands so still that the whole grove seems to turn gently around her. She is not in a hurry; love never is. She presides over this place, and wherever she is, life softens, opens, and begins to grow."},
      {find:"Look up into the branches above her head — something small is hovering there.", cx:0.517, cy:0.029, hit:0.12, z:2.4, r:0.18, title:"Cupid — blind, glowing love", body:"High above Venus floats her son, Cupid. He is blindfolded, yet he aims a burning arrow into the garden below. Love arrives without looking and without warning — a sudden warmth that lands where it will and makes the heart bloom like everything else here."},
      {find:"To the left, three figures dance with their hands woven lightly together.", cx:0.3, cy:0.327, hit:0.17, z:2, r:0.26, title:"The Three Graces — beauty given and returned", body:"These three dancers are the Graces, companions of Venus. Their thin gowns drift like mist and their fingers barely touch, passing something between them. They stand for the gentle gifts we give, receive, and give again — beauty and kindness flowing in a circle that never stops."},
      {find:"At the far left edge, someone reaches a wand up toward the last grey clouds.", cx:0.109, cy:0.381, hit:0.14, z:2.1, r:0.22, title:"Mercury — keeper of clear skies", body:"This is Mercury, messenger of the gods. With his wand he stirs away the last clouds so no storm can reach the grove. He is the guardian here, holding the sky open so this warm season can stay. Spring is being protected, kept safe to last."},
      {find:"A cold gust is sweeping in from the right, where a blue figure rushes into the garden.", cx:0.817, cy:0.317, hit:0.15, z:2.1, r:0.23, title:"Zephyr — the warm west wind", body:"This blue, breathless figure is Zephyr, the wind of spring. He blows in from the edge of the world and reaches for the nymph fleeing before him. His breath is the first warm gust that wakes the cold earth — wild, alive, and impossible to hold back."},
      {find:"On the right, follow the falling petals to the woman whose dress overflows with flowers.", cx:0.683, cy:0.511, hit:0.16, z:2, r:0.24, title:"Flora — spring made visible", body:"Touched by Zephyr's warm breath, the fleeing nymph is changing — becoming Flora, the goddess of flowers. She steps forward scattering roses from her gown, and wherever she walks the ground blooms. She is spring itself, made into someone you can see."},
      {find:"Oh no, someone picked all the flowers! Choose a flower, then tap the ground to plant it.", cx:0.585, cy:0.88, box:{x:0.505, y:0.785, w:0.16, h:0.19},
        stickers:{ ground:{src:"images/primavera-meadow-cleared.jpg", x:0.40, y:0.74, w:0.40, h:0.2398},
          area:{x:0.40, y:0.795, w:0.40, h:0.1848}, real:"Botticelli's", word:["flower", "flowers"],
          start:"Choose a flower, then tap the ground.", outside:"Flowers grow on the ground. Try lower down!",
          set:[
            {id:"pink-rose", name:"Pink rose", src:"images/stickers/primavera/pink-rose.png", w:85, h:35, ax:0.51, ay:0.55, spin:25},
            {id:"white-rose", name:"White rose", src:"images/stickers/primavera/white-rose.png", w:70, h:47, ax:0.5, ay:0.55, spin:25},
            {id:"red-flower", name:"Red flower", src:"images/stickers/primavera/red-flower.png", w:79, h:41, ax:0.5, ay:0.55, spin:25},
            {id:"daisies", name:"Daisies", src:"images/stickers/primavera/daisies.png", w:61, h:53, ax:0.52, ay:0.55, spin:30},
            {id:"dandelion", name:"Dandelion", src:"images/stickers/primavera/dandelion.png", w:34, h:37, ax:0.5, ay:0.5, spin:40},
            {id:"campion", name:"Red campion", src:"images/stickers/primavera/campion.png", w:56, h:121, ax:0.5, ay:0.97, spin:6},
            {id:"orange-flowers", name:"Orange flowers", src:"images/stickers/primavera/orange-flowers.png", w:104, h:141, ax:0.49, ay:0.98, spin:5},
            {id:"golden-flowers", name:"Golden flowers", src:"images/stickers/primavera/golden-flowers.png", w:70, h:110, ax:0.5, ay:0.98, spin:6},
            {id:"star-flowers", name:"White star flowers", src:"images/stickers/primavera/star-flowers.png", w:72, h:85, ax:0.5, ay:0.97, spin:6},
            {id:"purple-flowers", name:"Purple flowers", src:"images/stickers/primavera/purple-flowers.png", w:58, h:73, ax:0.48, ay:0.95, spin:6},
            {id:"strawberry", name:"Wild strawberry", src:"images/stickers/primavera/strawberry.png", w:88, h:79, ax:0.49, ay:0.9, spin:6} ],
          done:"Slide to compare your meadow with Botticelli's!" },
        title:"A carpet of flowers", body:"Botticelli painted about 500 kinds of plants in this painting, including almost 200 kinds of flowers, and scientists who study plants have been able to name most of them! He scattered his flowers all over the dark ground, like a carpet, or like the flower-covered tapestries people hung on their walls in his time."}
    ],
    done:[
      "Now the whole garden makes sense. This painting is called <em>Primavera</em> — the Italian word for <em>Spring</em>. Every figure you found is a different part of one season waking up: love at the calm center, the warm wind on one side, flowers spilling out on the other.",
      "Sandro Botticelli gathered old myths into a single warm afternoon. Zephyr's breath turns a fleeing nymph into Flora, who scatters blossoms; Venus presides while Cupid's arrow sparks love; the Three Graces dance and Mercury keeps the sky clear. Together they tell how spring arrives — wind, then love, then flowers everywhere.",
      "It hangs in the Uffizi in Florence, in the same rooms as <em>The Birth of Venus</em>. When you stand before the real one, move slowly again: find Venus's calm face, the dancing hands of the Graces, the blue wind rushing in, and the roses falling from Flora's dress — and feel the whole garden breathing spring."
    ]
  },
  {
    id:"fruit", museum:"uffizi", title:"Fruit and Insects", artist:"Rachel Ruysch",
    card:"A quiet still life that starts to move when you look closely.",
    subtitle:"A slow mystery: is anything truly still?",
    alt:"Fruit and Insects by Rachel Ruysch",
    meet:"Rachel Ruysch lived in Amsterdam about 300 years ago. Her father was a scientist with a famous collection of plants, insects and animals, and she grew up drawing them. She painted flowers and fruit for almost seventy years, and she had ten children, too!",
    intro:"You looked at the whole painting. Now let's hunt for the little creatures hiding inside it.",
    src:"images/fruit.jpg", tiles:"images/fruit.jpg",
    music:"audio/gnossienne-1.mp3",
    prompts:[
      "First, let it be quiet. Just look at the fruit and the dark leaves.",
      "Imagine the smell here. Is it sweet, damp, sharp, or earthy?",
      "What sound would this little world make if you leaned close?",
      "Is the air cool, warm, heavy, or still?",
      "Now look again. I wonder if anything here is truly still."
    ],
    stops:[
      {find:"I spy a tiny fly that has landed on a ripe peach.", cx:0.478, cy:0.665, box:{x:0.42, y:0.582, w:0.122, h:0.16}, title:"The fly", body:"Look at the fly's feet — notice the tiny shadow Ruysch paints just beneath them. That shadow is what makes the fly sit on the peach instead of floating, and it tricks the eye into reading it as real and close. A painted fly was a way to show off that illusion, and a quiet symbol too: where fruit is this ripe, decay has already arrived."},
      {find:"I spy a butterfly with bright open wings near the bottom.", cx:0.436, cy:0.903, box:{x:0.375, y:0.806, w:0.129, h:0.169}, title:"The butterfly", body:"Look at the wings — notice how Ruysch builds their glow from thin, see-through layers of paint, so light seems to pass through them like stained glass. Setting that warm red against the near-black background makes the colour jump forward and pulls your eye across the canvas. The butterfly carries a meaning as well: reborn from a dull chrysalis, it long stood for the soul and for transformation."},
      {find:"I spy a leaf with little holes nibbled right through it.", cx:0.284, cy:0.587, box:{x:0.129, y:0.421, w:0.2, h:0.262}, title:"The nibbled leaf", body:"Look at the holes — notice how Ruysch lets the dark background show straight through the chewed gaps and browns the torn edges. By painting the damage instead of a perfect leaf, she tells you this little world is being eaten and is already passing. The flaw is the technique: the leaf reads as true precisely because it isn't flawless."},
      {find:"I spy a little nest of pale, speckled eggs in the shadows.", cx:0.252, cy:0.838, box:{x:0.153, y:0.712, w:0.199, h:0.261}, title:"The bird's nest", body:"Look at the eggs — notice how Ruysch keeps them in soft shadow with the faintest speckles, so they whisper while the ripe fruit above shouts in the light. Placing new life down in the dark and ripe decay up in the light is deliberate: birth and ending share one picture, the whole cycle gathered in a single corner."},
      {find:"I spy a lizard creeping along the bottom edge.", cx:0.586, cy:0.848, box:{x:0.46, y:0.79, w:0.22, h:0.16}, title:"The lizard", body:"Look at the pose — notice the arched back and lifted foot caught mid-step, with a crisp highlight along the spine that makes the body feel round and alive. Ruysch uses that diagonal of movement to slip real action into a 'still' life. The lizard is hunting the very insects we just found, turning the tabletop into a tiny stage."},
      {find:"I spy a beetle climbing among the leaves near the top.", cx:0.805, cy:0.233, box:{x:0.724, y:0.117, w:0.154, h:0.202}, title:"The beetle", body:"Look at the beetle's back — notice the small, sharp points of white Ruysch sets along its hard wing-cases. A glossy shell catches light in tiny, bright pinpricks, and placing those exactly is what tells your eye the surface is smooth and polished, not soft. Set high among the drying leaves and wheat, it is one more small life threaded quietly through the scene."}
    ],
    done:[
      "So — was that really a <em>still</em> life? We found a fly feeding, a leaf with nibbled holes, a lizard hunting, a butterfly resting, and a nest of eggs waiting in the dark.",
      "A peach becomes softer. An egg becomes a bird. A caterpillar becomes a butterfly. Nothing here has finished becoming what it will be.",
      "Maybe a still life is not still at all. It is a slow life — and the longer and more carefully you look, the more it begins to move."
    ]
  },
  {
    id:"perseus", museum:"uffizi", title:"Perseus Frees Andromeda", artist:"Piero di Cosimo",
    card:"A flying hero, a sea dragon, and a rescue by the shore.",
    subtitle:"A hero, a chained princess, and a sea dragon.",
    alt:"Perseus Freeing Andromeda by Piero di Cosimo",
    meet:"Piero di Cosimo lived in Florence about 500 years ago. People said he was a bit odd: he loved wild animals and let his garden grow any way it liked. This painting tells an old Greek story about a hero, a princess and a sea monster.",
    intro:"You looked at the whole painting. Now let's find the people and the monster in this rescue story.",
    src:"images/perseus.jpg", tiles:"images/perseus.jpg",
    music:"audio/vivaldi-2-cellos.mp3",
    prompts:[
      "Just look. Something big and frightening is happening by the sea — can you feel it?",
      "Where is the water? What strange creature is rising up out of it?",
      "Look for someone in danger. Now look for someone rushing in to help.",
      "Are all the people feeling the same thing? Find someone afraid, and someone full of hope.",
      "How does this painting make you feel — scared, excited, or a little of both?"
    ],
    stops:[
      {find:"Can you find the sea dragon rising out of the water?", cx:0.405, cy:0.52, box:{x:0.27, y:0.38, w:0.31, h:0.31}, title:"The sea monster", body:"Here is the monster — a sea dragon sent to eat the princess. Piero invented his own beast: the snout of a wild pig, the body of a great fish, and a long curling tail. It looks fierce and a little sad at once, like a creature that does not quite belong anywhere."},
      {find:"Can you find the hero standing right on the monster's back?", cx:0.435, cy:0.33, box:{x:0.37, y:0.2, w:0.14, h:0.28}, title:"Perseus the hero", body:"That brave young man balancing on the monster is Perseus. He has leapt straight onto its back and raises his curved sword to strike. He is not fighting from a safe distance — he is right on top of the danger, which is exactly what makes him a hero."},
      {find:"Can you find the same hero a second time, up in the sky?", cx:0.77, cy:0.11, box:{x:0.7, y:0.02, w:0.17, h:0.2}, title:"The hero, twice", body:"Look up! There is Perseus again, flying in on winged sandals. The painter shows him twice in one picture — first swooping down from the sky, then landing on the monster — so we can watch the whole rescue happen at once, like two moments in a single breath."},
      {find:"Can you find the girl tied to the rock?", cx:0.19, cy:0.43, box:{x:0.12, y:0.3, w:0.14, h:0.3}, title:"Andromeda", body:"This is Princess Andromeda, chained to a rock and left for the monster. See how still and pale she stands against the dark cliff. She is the reason Perseus came — and in a moment, she will be free."},
      {find:"Can you find the people playing music?", cx:0.64, cy:0.76, box:{x:0.55, y:0.62, w:0.21, h:0.3}, title:"The music begins", body:"Over on the right, people have already begun to play strange, beautiful instruments. They are so sure Perseus will win that they start the celebration before the fight is even over. Music is how the painter tells us this story has a happy ending."},
      {find:"Can you find the people who are too scared to watch?", cx:0.11, cy:0.64, box:{x:0.01, y:0.5, w:0.21, h:0.34}, areas:[{x:0.01, y:0.5, w:0.21, h:0.45},{x:0.16, y:0.72, w:0.34, h:0.26}], focus:{x:0.01, y:0.5, w:0.21, h:0.34}, hint:"on the left side of the beach", title:"The watching crowd", body:"On the shore, Andromeda's family huddle together. Some point, some cover their faces, some can hardly look. Piero fills the edges with all these feelings — fear, hope, and wonder — so the whole beach seems to hold its breath along with us."}
    ],
    done:[
      "And he does it. Perseus saves Andromeda, the monster falls, and the waiting music turns into a real celebration. A scary story becomes a happy one, right in front of our eyes.",
      "A painter named Piero di Cosimo made this more than 500 years ago. He loved odd and wonderful animals, and he invented this sea dragon out of his own imagination — which is why it looks like nothing you have ever seen.",
      "It lives in the Uffizi in Florence. When you stand before the real one, find the monster's curling tail, the hero up in the sky and again on the monster's back, the chained princess, and the people who could not stop themselves from making music."
    ]
  },
  {
    id:"annunciation", museum:"uffizi", title:"The Annunciation", artist:"Leonardo da Vinci",
    card:"An angel arrives in a garden with the most important news in the world.",
    subtitle:"Two faces, one message, a meadow full of secrets.",
    alt:"The Annunciation by Leonardo da Vinci",
    meet:"Leonardo da Vinci was a painter, an inventor and a scientist, and he filled notebooks with drawings of everything he was curious about. He painted this when he was only about twenty, while he was still learning in another artist's workshop in Florence.",
    intro:"You've looked at the two people and their expressions. Now let's go closer and find what's hiding in this painting.",
    src:"images/annunciation.jpg", tiles:"images/annunciation.jpg",
    music:"audio/biber-annunciation.mp3",
    prompts:[
      "Just look. Two people are in a garden. Something has just happened between them.",
      "Find their faces. Before you know anything about this painting, what do you think each of them is feeling right now?",
      "One is kneeling, one is sitting. What do you think that tells you?",
      "Now look down at the ground between them. What is growing there?",
      "Look far behind them, past the dark trees. What kind of place do you see way in the distance?"
    ],
    stops:[
      {find:"Can you find the wings?", cx:0.224, cy:0.304, box:{x:0.113, y:0.119, w:0.190, h:0.388}, title:"Wings no painter had seen before", body:"Most painted angels have soft, pretty wings that could never really work. Leonardo studied real birds first. Then he painted real feathers: the thick brown-and-gold kind you see on an eagle, growing in rows just the way they actually do. These wings look like they could truly lift something."},
      {find:"Can you find the angel's face?", cx:0.299, cy:0.373, box:{x:0.245, y:0.242, w:0.140, h:0.286}, title:"A messenger who is certain", body:"Gabriel kneels very still. His face is not big or dramatic. He looks focused and calm, like someone who knows exactly what they are doing. He has come all the way from heaven to say one thing, and he is completely sure of it."},
      {find:"Can you find Mary's face?", cx:0.724, cy:0.275, box:{x:0.666, y:0.143, w:0.107, h:0.219}, title:"Ready for whatever comes next", body:"Most people would be very scared if a glowing angel appeared in front of them. But Mary's face is calm. Her eyes are steady. She raises her hand like she is in the middle of a conversation, not running away. She seems ready for whatever is going to come next."},
      {find:"Can you find the white flower the angel is holding?", cx:0.322, cy:0.394, box:{x:0.229, y:0.311, w:0.172, h:0.351}, title:"A flower that carries a message", body:"Gabriel holds a white lily. In paintings made around this time, that one flower always carried the same meaning: a message straight from heaven. So the angel is bringing her the news two ways at once. With his words, and with the flower."},
      {find:"Can you find the meadow of wildflowers in the foreground?", cx:0.432, cy:0.664, box:{x:0.030, y:0.550, w:0.600, h:0.240}, title:"A field guide disguised as a painting", body:"Leonardo was also a scientist. Every flower in this meadow is a real one he would have studied outside: iris, dandelion, daisy, columbine. He painted each one exactly right, like a scientist making drawings in a notebook. Painters from this time cared just as much about getting a daisy right as they cared about getting an angel right."},
      {find:"Can you find the mountains far away in the distance?", cx:0.489, cy:0.287, box:{x:0.419, y:0.145, w:0.126, h:0.257}, title:"A landscape dissolving into haze", body:"Through the gap in the trees, mountains blur into pale mist and a river bends toward a distant harbor. Leonardo painted the faraway world as if it were fading into the air, just the way it looks to your real eyes. He was about twenty years old when he painted this."},
      {find:"Leonardo noticed something about faraway things. Look at the dark trees up close, then at the mountains far away. Mix a color for a faraway mountain: start with the trees' dark green, then try adding white and blue. Paint a mountain in the distance!", cx:0.49, cy:0.26, box:{x:0.33, y:0.08, w:0.32, h:0.36},
        paint:{ look:"oil", check:"farAway", brushes:[0.015, 0.035, 0.065], brush:1,
          palette:{ tubes:[{name:"Tree green", hex:"#2f3f26"}, {name:"White", hex:"#f4f1ea"}, {name:"Sky blue", hex:"#7aa2c8"}, {name:"Earth", hex:"#6b4a2e"}] },
          say:{ good:"Yes! Pale and blue, just like Leonardo's faraway mountains.",
                dark:"That color looks close up, like the trees. Faraway things look paler. Try mixing in white.",
                notBlue:"Pale is right! Now look at Leonardo's mountains: they're a little blue too. Try mixing in some blue.",
                more:"Mix a color on your palette, then paint a faraway mountain." } },
        title:"Paler and bluer", body:"The more air there is between you and something, the paler and bluer it looks. Leonardo noticed this, wrote about it in his notebooks, and painted it: dark, sharp trees up close, soft blue mountains far away. Painters call it aerial perspective, and it makes a flat painting feel deep."}
    ],
    done:[
      "Here is the story. An angel named Gabriel has come to tell a young woman named Mary that she will be the mother of Jesus. Painters across the Renaissance painted this moment again and again. This is Leonardo's version, made when he was only about twenty, a young painter in Florence.",
      "Now look at their faces again, knowing what you know. Gabriel makes sense: he came straight from God and he is sure. Mary is harder to explain. She has just heard something that will change everything. But she raises her hand not in fear. More like she is saying: yes. As if some quiet part of her already knew.",
      "Leonardo da Vinci painted this around 1472. It lives in the Uffizi in Florence. When you stand in front of the real one, look at the wings first. Everyone does. Then look at their faces. Then look all the way down at the tiny wildflowers blooming in the grass."
    ]
  },
  {
    id:"adoration", museum:"uffizi", title:"Adoration of the Magi", artist:"Gentile da Fabriano",
    card:"The whole world arrives to see one baby, and everyone brings everything they have.",
    subtitle:"Gold everywhere, and a crowd from every corner of the earth.",
    alt:"Adoration of the Magi by Gentile da Fabriano",
    meet:"Gentile da Fabriano was one of the most famous painters in Italy 600 years ago. The richest man in Florence asked him for this painting for his family's chapel, and Gentile covered it in real gold.",
    intro:"You've looked at the whole scene. Now let's go find specific things that prove what you just read.",
    src:"images/adoration.jpg", tiles:"images/adoration.jpg",
    music:"audio/adeste-fideles.mp3",
    prompts:[
      "Just look. In 1423, the richest man in Florence paid for the most expensive painting ever made and hung it in his private chapel. Gold everywhere. Hundreds of people. Animals from three continents.",
      "This is the story of the Magi: three kings who followed a star from the far ends of the earth to bring gifts to the newborn Jesus. The old tradition said they came from every part of the world. So Gentile filled this painting with every face and costume and animal from everywhere he could imagine.",
      "Gentile was the most celebrated painter of his time. He pressed real gold into flowers and animals with a pointed tool, thousands of tiny marks at a time. In 1423, being beautiful and being rich meant the same thing.",
      "This painting is from fifty years before Leonardo's Annunciation. Something new was starting to come into the world, very quietly. See if you can find it hiding here.",
      "The baby is in here somewhere."
    ],
    stops:[
      {find:"Can you find the baby? He has a golden circle above his head.", cx:0.305, cy:0.66, box:{x:0.26, y:0.61, w:0.09, h:0.10}, title:"The smallest person in the room", body:"He is tiny and almost hidden in the corner, while hundreds of people, horses, and a lifetime of gold are all pointing toward him. The oldest and most powerful king in the procession has dropped to his knees to be at the same height as a newborn. That is what this whole painting is about."},
      {find:"Can you find the oldest king kneeling down? Look at his face as he looks at the baby.", cx:0.33, cy:0.67, box:{x:0.27, y:0.58, w:0.12, h:0.14}, title:"The oldest king", body:"He is called Caspar, and he went first. He has dropped to his knees in the grass, his enormous golden robe pooling around him. Look at his face: this is a man who has traveled across the world to be in this exact moment, and he knows it."},
      {find:"Can you find the crown he took off? It is sitting on the ground near his feet.", cx:0.28, cy:0.81, box:{x:0.22, y:0.77, w:0.13, h:0.07}, title:"The crown in the grass", body:"He did not just kneel. He took his crown off first and left it in the grass. That crown represents everything: kingdoms, armies, power over thousands of people. He set it down to kneel before a baby who has none of those things yet. Find the crown, lying there."},
      {find:"Can you zoom into the patterns on the kneeling king's robe?", cx:0.37, cy:0.78, box:{x:0.27, y:0.71, w:0.20, h:0.13}, title:"Flowers made of gold", body:"Look at the tiny patterns pressed into the fabric: flowers, vines, birds, all hammered into real gold leaf with a pointed tool, one small mark at a time. This is how they made beauty in 1423. Not by looking carefully at a real flower in a garden, but by turning the idea of a flower into gold. Fifty years later, Leonardo would go outside and study a real iris, petal by petal. Here, flowers become treasure."},
      {find:"Can you find the ox and the donkey, peeking out of the dark cave?", cx:0.39, cy:0.55, box:{x:0.33, y:0.49, w:0.14, h:0.12}, title:"The original witnesses", body:"While three kings and hundreds of courtiers and horses all arrive for the occasion, the ox and the donkey were already there. They were there at the birth, in the hay, before any star appeared or any king set out. They are the calmest creatures in this entire chaotic painting, because for them, none of this is a surprise."},
      {find:"Can you find the big white horse on the right side?", cx:0.70, cy:0.65, box:{x:0.645, y:0.52, w:0.11, h:0.27}, title:"The one thing that looks real", body:"Almost everything in this painting is decorative: flat, golden, designed to impress. But look at this horse. Gentile watched real horses and painted what he actually saw: the curve of the neck, the weight on each leg, the way the coat catches light differently depending on the angle. This horse could walk off the panel. The Renaissance is hiding right here."},
      {find:"Can you find a greyhound lying down near the bottom of the scene?", cx:0.72, cy:0.75, box:{x:0.63, y:0.70, w:0.18, h:0.105}, title:"The dog who came along", body:"Right at the feet of the crowd, a greyhound lies down and waits. Noblemen in 1423 brought their hunting dogs everywhere, even to the most important event imaginable. This dog has traveled as far as anyone in the procession, seen as much as anyone, and has decided that the right response to this moment is to lie down in the grass."},
      {find:"Can you find a camel somewhere in the procession behind the crowd?", cx:0.54, cy:0.33, box:{x:0.43, y:0.25, w:0.20, h:0.16}, title:"Proof of how far they came", body:"The Magi came from the East, and they traveled the way people traveled from the East in 1423: on camels. Gentile tucked one into the procession winding through the hills behind the main crowd. It is almost hidden. But it tells you something the gold and the crowns don't: this journey was real, and it was very, very long."},
      {find:"Can you find the youngest king? He is wearing the most elaborate crown in the whole painting.", cx:0.55, cy:0.61, box:{x:0.48, y:0.50, w:0.13, h:0.23}, title:"The youngest, from the farthest away", body:"The three kings were said to represent three ages of man and three parts of the world. The youngest one, called Balthasar, traditionally came from the farthest place of all. Look at his crown and his clothes: different from the others, telling you he comes from somewhere else entirely. Gentile made all three of them look like they arrived from different civilizations."},
      {find:"Can you find someone in the crowd wearing a hat or helmet you have never seen before?", cx:0.74, cy:0.51, box:{x:0.64, y:0.40, w:0.17, h:0.20}, areas:[{x:0.50, y:0.37, w:0.37, h:0.15},{x:0.62, y:0.37, w:0.25, h:0.25}], focus:{x:0.64, y:0.40, w:0.17, h:0.20}, title:"Someone from very far away", body:"Gentile painted faces and costumes he would have seen in Florence: traders and ambassadors from the Middle East, from Africa, from Central Asia, passing through on their way somewhere else. He put them all in the procession because the whole point of the Magi story is that the whole world came. Find one person whose hat or face or outfit belongs somewhere far away."}
    ],
    done:[
      "You found the baby. You found the crown in the grass and the greyhound and the camel and the horse that almost looks like a photograph. Gentile put all of it in because the whole point was the whole world arriving in one place.",
      "This painting was finished in 1423. Within seven years, Leonardo da Vinci was born. By the time Leonardo painted his Annunciation, painters had started going outside to study real wildflowers instead of pressing them into gold. This painting is the old world at its most magnificent, right at the moment everything was about to change.",
      "When you stand in front of the real one at the Uffizi, it is much bigger than you expect, and the gold actually glows. Find the crown in the grass first."
    ]
  },

  /* ---------- The Whitney, New York: in visit order (works off view are listed after) ---------- */
  {
    id:"sevenam", museum:"whitney", title:"Seven A.M.", artist:"Edward Hopper",
    card:"A shop at dawn, a clock on the wall, and nobody there yet.",
    subtitle:"Early light, an empty shop, and a clock that tells you the time.",
    alt:"Seven A.M. by Edward Hopper: a white corner shop with a clock and a few bottles in the window, next to a dark green wood, in early morning light",
    meet:"Edward Hopper grew up in a little town on the Hudson River, where he loved to draw boats. He was tall and very quiet, and he sometimes thought about a painting for months before he picked up a brush.",
    intro:"You've watched the morning light. Now let's look closely at this quiet little shop.",
    src:"images/seven-am.jpg", tiles:"images/seven-am.jpg",
    music:"audio/appalachian-spring.mp3",
    prompts:[
      "Just look. It's very early. The sun is just coming up, and nobody is here yet.",
      "Where is the light coming from? Find the brightest spot, and the darkest.",
      "Look at the trees next to the shop. How do they feel: friendly, or a little mysterious?",
      "Look in the shop window. What's for sale? Can you tell what kind of shop this is?",
      "Who do you think will be the first person to walk in today?"
    ],
    stops:[
      {find:"Can you find the clock? What time does it say?", cx:0.525, cy:0.42, box:{x:0.49, y:0.34, w:0.07, h:0.17}, title:"Seven o'clock", body:"The clock on the wall says seven o'clock, just like the painting's name. Look at its shadow, too: the low morning sun throws it sideways across the wall. Hopper uses the clock and the light together to tell you exactly what time it is."},
      {find:"Can you find the green bottles in the window?", cx:0.56, cy:0.76, box:{x:0.47, y:0.72, w:0.18, h:0.08}, title:"A few odd things", body:"A few green bottles and some little signs stand in the window. That's all. The museum says no one can tell what this shop sells. Hopper wanted it to feel a bit mysterious."},
      {find:"Look inside. Can you find the cash register?", cx:0.75, cy:0.63, box:{x:0.71, y:0.58, w:0.08, h:0.1}, title:"Nobody at the register", body:"Inside, a cash register sits on the counter, waiting for the first customer. The shelves behind it look almost empty. Is the shop about to open, or has it been closed for a long time?"},
      {find:"Look upstairs. Can you find a window with its blind pulled down?", cx:0.55, cy:0.05, box:{x:0.5, y:0.0, w:0.1, h:0.11}, title:"Someone upstairs?", body:"An upstairs window has its green blind pulled down, just like the sleepy windows in Early Sunday Morning. In his early sketches Hopper put a person in that window. Then he took them out, so the whole building feels empty."},
      {find:"Can you find the dark woods right next to the shop?", cx:0.2, cy:0.4, box:{x:0.0, y:0.05, w:0.4, h:0.75}, title:"The woods next door", body:"On one side, a bright white shop. On the other, a dark green wood. Hopper put them right next to each other, so the painting feels split in two: light and dark, neat and wild."},
      {find:"Now you be the sun! Drag it to change the time of day, then try a different light. Can you make a sunset? A night by the moon?", cx:0.565, cy:0.5, box:{x:0.33, y:0.13, w:0.47, h:0.74},
        // the sun comes up on the left here and climbs 15 degrees an hour, so Hopper's seven o'clock sun is 15 degrees up
        light:{ hopper:15, rise:"left", snap:2.5, horizon:0.9, hue:true, back:"Back to 7 A.M.", real:"Hopper's",
          // lights to try (tap one again for Hopper's plain morning light): mul is multiplied into the painting, glow screened on top
          filters:[ {name:"Moonlight", dot:"#22346e", mul:[0.16,0.22,0.46], glow:[2,8,26]},
                    {name:"Golden hour", dot:"#e8b14a", mul:[1,0.79,0.44], glow:[40,22,0]},
                    {name:"Sunset", dot:"#d9542f", mul:[1,0.86,0.77], glow:[16,3,0]},
                    {name:"Bright white", dot:"#ffffff", mul:[1,1,1], glow:[72,72,72]} ],
          clock:{ painter:"That's Hopper's time!", shade:"The roof shades the wall." }, mark:"7 A.M.",
          // the wall and the door frame as they would look in full sun (Hopper's painted shadows taken out)
          overlays:[ {src:"images/seven-am-sunlit.webp", x:0.444824, y:0.214426, w:0.373047, h:0.307541} ],
          // the walls under the roof. line rows: [x, where the roof's shade starts, Hopper's shade line, how deep the shade runs where it's level]
          porch:{ zone:{x:0.44, y:0.196, w:0.445, h:0.714}, mask:"images/seven-am-porch-mask.png", color:"rgb(81,127,147)",
            surfaces:[
              { area:[[0.44,0.19],[0.62,0.19],[0.62,0.669],[0.5115,0.669],[0.5115,0.8],[0.44,0.8]],
                line:[[0.4412,0.2685,0.2685,0.0803],[0.4465,0.2673,0.2727,0.0803],[0.47,0.262,0.281,0.0803],[0.5,0.2552,0.2916,0.0803],[0.53,0.2485,0.3035,0.0803],[0.555,0.2429,0.3151,0.0803],[0.567,0.2402,0.3187,0.0803],[0.592,0.2346,0.317,0.0824],[0.598,0.2332,0.3194,0.0862],[0.618,0.2287,0.3297,0.101]] },
              { area:[[0.5115,0.669],[0.7745,0.669],[0.7745,0.81],[0.5115,0.81]],
                line:[[0.5115,0.2527,0.2977,0.045],[0.618,0.2287,0.2737,0.045],[0.668,0.2195,0.2645,0.045],[0.702,0.214,0.259,0.045],[0.7745,0.2165,0.2615,0.045]] },
              { area:[[0.7745,0.19],[0.89,0.19],[0.89,0.91],[0.7745,0.91]],
                line:[[0.7745,0.2165,0.2789,0.0624],[0.795,0.2165,0.2858,0.0693],[0.816,0.2165,0.2949,0.0784],[0.8815,0.2165,0.2949,0.0784]] } ],
            // the clock's shadow: Hopper's own shadow shape, on the first surface (the wall)
            casts:[ { on:0, cx:0.5264, dy:0.0157, color:"rgb(117,163,182)",
                      shape:[[0.5503,0.3718],[0.5391,0.3744],[0.5308,0.3895],[0.5283,0.398],[0.5288,0.4295],[0.5322,0.4341],[0.5366,0.4446],[0.5386,0.4459],[0.5396,0.4734],[0.541,0.4748],[0.541,0.4813],[0.5386,0.4826],[0.5391,0.4898],[0.5381,0.4905],[0.5381,0.4977],[0.5371,0.501],[0.5352,0.5016],[0.5352,0.5043],[0.5322,0.5049],[0.5322,0.5062],[0.5386,0.5108],[0.54,0.5141],[0.5425,0.5148],[0.5449,0.5134],[0.5459,0.5108],[0.5508,0.5102],[0.5537,0.5075],[0.5562,0.4918],[0.5562,0.482],[0.5576,0.4767],[0.5581,0.4649],[0.5625,0.4643],[0.563,0.4662],[0.5679,0.4656],[0.5698,0.463],[0.5752,0.4597],[0.5776,0.4557],[0.584,0.4511],[0.585,0.4479],[0.5874,0.4452],[0.5864,0.4118],[0.5757,0.3869],[0.5698,0.381],[0.564,0.3803]] } ] } },
        title:"Telling time with light", body:"Hopper gives you three clues that it's early morning: the clock, the long slanted shadows, and the cool, pale light. Only a low sun can slip in under the roof and light up the wall inside. By the middle of the day, the whole window is in the shade. At the end of the day the sun is low again, but then the light turns warm and golden."}
    ],
    done:[
      "Edward Hopper painted Seven A.M. in 1948. His wife, Josephine, wrote in her diary that he finished it in just sixteen days, which was very fast for him.",
      "Like Early Sunday Morning, this painting has no people in it. Hopper liked painting places in that quiet moment just before the day begins, when everything seems to be waiting.",
      "When you see it at the Whitney, find the clock first and check the time. Then see if you can find Early Sunday Morning nearby, and compare: which street feels sleepier?"
    ]
  },
  {
    id:"stettheimer", museum:"whitney", title:"New York/Liberty", artist:"Florine Stettheimer",
    card:"Lady Liberty, puffing boats & the carved eagle.",
    subtitle:"New York is throwing a party, and everyone's invited.",
    alt:"New York/Liberty by Florine Stettheimer: a golden Statue of Liberty, a harbor full of ships and flags, and the city skyline, in a frame topped by a carved eagle",
    meet:"Florine Stettheimer was a painter and a poet who lived in New York City. She even designed the costumes and scenery for an opera! She hardly ever sold her paintings. She kept them for herself, her family and her friends.",
    intro:"You've taken in the whole celebration. Now let's go and find the guests at this party.",
    src:"images/new-york-liberty.jpg", tiles:"images/new-york-liberty.jpg",
    music:"audio/stars-and-stripes.mp3",
    prompts:[
      "Just look. This is New York City, and it's having a party. Can you feel it?",
      "Find the colors of the flag: red, white, and blue. How many places can you spot them?",
      "Look at the water. What's floating on it? What's flying above it?",
      "Look up at the tall buildings. Which one would you want to live at the top of?",
      "If you were at this party, where would you want to stand?"
    ],
    stops:[
      {find:"This painting is a party for America! Find the biggest flag, waving in the wind.", cx:0.65, cy:0.69, box:{x:0.52, y:0.62, w:0.26, h:0.15}, title:"Stars and stripes", body:"A giant American flag flaps over the battleship, so big it hangs right off the edge of the ship. Stettheimer painted this as World War I was ending, and the whole city was cheering."},
      {find:"Ships dress up for parties too. Can you find a string of tiny party flags?", cx:0.64, cy:0.58, box:{x:0.52, y:0.54, w:0.24, h:0.08}, title:"Dressed for a party", body:"This gray warship is strung with a line of little colored flags, all the way up to the top of its mast. Sailors call that 'dressing ship,' and they do it to celebrate. Even the battleships came to the party."},
      {find:"Every party needs a guest of honor. Can you find Lady Liberty, shining gold?", cx:0.275, cy:0.55, box:{x:0.2, y:0.4, w:0.15, h:0.28}, title:"The guest of honor", body:"The Statue of Liberty stands for freedom, and here she gets a party all her own. Stettheimer made her gold and built her up with thick paint so she pops right out of the picture, on a tall white base that says LIBERTY."},
      {find:"The party is also for new inventions! Can you find an airplane in the sky?", cx:0.25, cy:0.29, box:{x:0.2, y:0.25, w:0.1, h:0.08}, title:"A brand-new flying machine", body:"An airplane zooms over the city. The first airplane had flown only fifteen years before this painting, so airplanes were still new and amazing. People came out just to watch them fly."},
      {find:"Something else is floating in the sky, shaped like a giant cigar. Can you find it?", cx:0.74, cy:0.29, box:{x:0.68, y:0.26, w:0.12, h:0.06}, title:"An airship", body:"That long floating shape is an airship: a giant balloon with an engine, steered through the sky. In 1918 it was one of the newest, most exciting ways to fly."},
      {find:"Find the tallest skyscraper in the city.", cx:0.39, cy:0.3, box:{x:0.32, y:0.18, w:0.3, h:0.3}, areas:[{x:0.36, y:0.19, w:0.05, h:0.27},{x:0.49, y:0.2, w:0.04, h:0.26}], focus:{x:0.32, y:0.18, w:0.3, h:0.3}, hint:"up in the middle, above the city", title:"Reaching for the sky", body:"In 1918, New York had the tallest buildings in the world. Steel frames and new electric elevators let builders stack floor on floor on floor. Stettheimer painted them shooting up like fireworks."},
      {find:"Stettheimer's frame is part of the party. Try some other frames on her painting. Which one suits it best?", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        frames:{ real:"Stettheimer's", ask:"Does it suit the party?", wall:"images/frames/wall.jpg",
          canvas:{x:0.16396, y:0.18311, w:0.67339, h:0.72412},
          frames:[ {name:"Stettheimer's own", real:true, dot:"background:repeating-linear-gradient(45deg,#b8433a 0 4px,#efe6d2 4px 8px,#3d5878 8px 12px,#efe6d2 12px 16px);", say:"You picked Stettheimer's own frame, the one she made for this painting!"},
                   {name:"Fancy gold", src:"images/frames/gold.webp", x:0.03058, y:0.08301, w:0.94014, h:0.92432, dot:"border:5px solid #c79a35;box-shadow:inset 0 0 0 2px #f5d77a;background:#e9e6df;"},
                   {name:"Plain black", src:"images/frames/black.webp", x:0.11321, y:0.14502, w:0.77489, h:0.80029, dot:"border:3px solid #111;background:#e9e6df;"},
                   {name:"Craftsman oak", src:"images/frames/oak.webp", x:0.03383, y:0.10742, w:0.93364, h:0.87549, dot:"border:5px solid #6e4524;background:#e9e6df;"},
                   {name:"Thin silver", src:"images/frames/silver.webp", x:0.12362, y:0.15283, w:0.75407, h:0.78467, dot:"border:2px solid #c4c6c8;background:#e9e6df;"},
                   {name:"No frame", dot:"border:1px dashed #9aa3ad;background:#e9e6df;"} ] },
        title:"A frame for a party", body:"Stettheimer was painting a loud, happy celebration, so she designed a frame to join the fun: red, white and blue rope with tassels, and a golden eagle on top, like party decorations. Slide across to compare. A plain frame can make a painting feel calm. Hers makes it feel like a parade."}
    ],
    done:[
      "Florine Stettheimer painted New York/Liberty in 1918 and 1919, just as a terrible world war was ending. The city was ready to celebrate, and so was she: flags, ships, airplanes, skyscrapers, and Lady Liberty in gold.",
      "Stettheimer lived in New York with her mother and her sisters, and together they threw famous parties for artists, writers, and dancers. Her paintings often look like parties too: bright, busy, and full of fun little details.",
      "The Whitney got this painting in 2017, so it's one of the newer arrivals at the museum. When you see it, find the flags, the airplane and the airship, then step back and look at the frame: the rope, the tassels and the carved eagle on top."
    ]
  },
  {
    id:"pelton", museum:"whitney", title:"Sea Change", artist:"Agnes Pelton",
    card:"A glowing teardrop rising out of a soft green sea.",
    subtitle:"A painting of change. What do you see?",
    alt:"Sea Change by Agnes Pelton: a glowing white teardrop rises above soft mint-green waves under a deep blue sky",
    meet:"Agnes Pelton grew up in Brooklyn, New York. Most painters of her time painted people and places. She painted glowing shapes that she saw in her imagination, and she liked to live in quiet places, far from the busy city.",
    intro:"Now let's go looking for change.",
    src:"images/sea-change.jpg", tiles:"images/sea-change.jpg",
    music:"audio/danse-sacree-harp.mp3",
    prompts:[
      "Just take it in. Let your eyes wander all over the painting, slowly, without looking for anything.",
      "Now, does it remind you of something? An ocean? A cloud? A storm? A desert? It could be more than one thing. It could be nothing at all.",
      "This is a painting of change. It's called Sea Change, after a song in a play by William Shakespeare.",
      "In the song, a spirit named Ariel sings about a sailor deep under the sea: “Of his bones are coral made; those are pearls that were his eyes. Nothing of him that doth fade, but doth suffer a sea-change into something rich and strange.”",
      "Where can you see change? Look for something rising, opening, melting, or turning into something new."
    ],
    stops:[
      {find:"Can you find the glowing white teardrop?", cx:0.25, cy:0.42, box:{x:0.18, y:0.32, w:0.13, h:0.24}, title:"The glow", body:"A soft white teardrop rises up, glowing like a lamp or a bubble or the moon. Pelton loved painting light that seems to shine from inside things, as if the painting were lit from within."},
      {find:"Can you find a warm orange stripe near the bottom?", cx:0.5, cy:0.88, box:{x:0.05, y:0.82, w:0.9, h:0.12}, title:"A warm stripe", body:"Down at the bottom, layers of dark blue and green are crossed by a stripe of warm orange, like sunset glowing deep under the water. One warm color makes all the cool colors around it look even cooler."},
      {find:"Follow the changes! Slide each bead along the curve it sits on, all the way to the other end.", cx:0.53, cy:0.7, box:{x:0.12, y:0.45, w:0.82, h:0.5},
        // four curves traced over the painting: the pale curl by the teardrop, the big curve over the green form,
        // the little hook below it, and the long edge of the dark green form
        beads:{ r:0.017,
          wires:[ {color:"#eef6ee", path:[[0.2069,0.7299],[0.1909,0.7393],[0.1744,0.7372],[0.1602,0.7281],[0.1482,0.7154],[0.1396,0.6949],[0.1394,0.6731],[0.1394,0.6482],[0.1406,0.6254],[0.1452,0.6015],[0.1543,0.5808],[0.166,0.5646],[0.1806,0.5526],[0.191,0.5385],[0.1971,0.5183],[0.208,0.5028],[0.2203,0.494]]},
                  {color:"#7fdcb8", path:[[0.3078,0.643],[0.2945,0.6601],[0.279,0.6642],[0.2644,0.6541],[0.256,0.6363],[0.2506,0.6143],[0.2488,0.591],[0.2522,0.5699],[0.2608,0.5525],[0.2734,0.5363],[0.2896,0.5254],[0.3105,0.5244],[0.3287,0.5294],[0.3459,0.536],[0.3615,0.5437],[0.3761,0.5532],[0.3886,0.5648],[0.4015,0.5778],[0.4149,0.5933],[0.427,0.6112],[0.4395,0.6296],[0.4495,0.6492],[0.4588,0.6684],[0.4691,0.6841],[0.4711,0.6861]]},
                  {color:"#26a08c", path:[[0.278,0.7736],[0.2644,0.7646],[0.251,0.7541],[0.237,0.7388],[0.2345,0.7157],[0.2496,0.7072],[0.2651,0.7169],[0.2762,0.731],[0.29,0.7395],[0.3054,0.7486],[0.3207,0.7586],[0.3354,0.7652],[0.3534,0.7688],[0.3684,0.7724],[0.3869,0.7753],[0.3911,0.7755]]},
                  {color:"#2f6e58", path:[[0.5123,0.8815],[0.4968,0.8786],[0.4805,0.8728],[0.4673,0.8622],[0.4575,0.8426],[0.459,0.8196],[0.4669,0.8004],[0.4813,0.7875],[0.496,0.7801],[0.5131,0.7777],[0.5302,0.7772],[0.5459,0.7785],[0.5628,0.7799],[0.578,0.7774],[0.5957,0.7781],[0.6135,0.7814],[0.6292,0.7844],[0.6467,0.7886],[0.6641,0.7936],[0.6799,0.7999],[0.6972,0.8061],[0.7143,0.811],[0.7322,0.8157],[0.7502,0.8205],[0.7665,0.8267],[0.7814,0.8352],[0.7963,0.8436],[0.8113,0.8522],[0.8265,0.8605],[0.8404,0.8703],[0.8549,0.879],[0.87,0.8874],[0.8849,0.8961],[0.8994,0.9054],[0.9133,0.9149],[0.9186,0.9287]]} ],
          start:"Slide each bead along its curve to the glowing end.", yay:"All the way along!" },
        title:"Lines that keep moving", body:"Pelton's lines never sit still. They curl, loop and drift like seaweed swaying or smoke rising, so the whole painting seems to be changing as you look."},
      {find:"A sea change is a total transformation: something old turns into something completely new. What looks old to you? Draw a circle around it.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"keep", slot:"old", labels:{ old:"Old", new:"New" },
          start:"Draw a circle around something that looks old.", say:{ small:"Draw a bigger circle, all the way around!" } },
        title:"Your old", body:"There it goes, into the Old box. Now let's find the new."},
      {find:"Now, what looks new? Draw a circle around it.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"keep", slot:"new", labels:{ old:"Old", new:"New" },
          start:"Draw a circle around something that looks new.", say:{ small:"Draw a bigger circle, all the way around!" } },
        title:"Look at the transformation!", body:"Your old on one side, your new on the other. Everyone who looks at Sea Change finds a different old and a different new. There's no one right answer: each person sees the change in their own way."},
      {find:"Pelton built up her glow in thin, see-through layers of color over a bright white ground, painting softly, \u201cwith the moth's wing.\u201d Brush very light coats over the white circle, again and again, and watch your color glow.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // coats: every crossing (even rubbing back and forth) is a new see-through coat that builds on the last
        paint:{ look:"glaze", coats:true, blank:"#1f4c93", light:{ x:0.5, y:0.5, r:0.24 }, check:"layers", brushes:[0.05, 0.09, 0.15], brush:1,
          colors:[{name:"Gold", hex:"#e8b83a"}, {name:"Mint", hex:"#5fd3a6"}, {name:"Sea green", hex:"#1f8f7e"}, {name:"Sky blue", hex:"#2f7fd8"}, {name:"Coral", hex:"#e8643a"}, {name:"Rose", hex:"#d8507a"}],
          say:{ good:"See how it glows? The light goes through your thin layers and bounces off the white underneath.",
                more:"Try brushing over the same spot again and again, and watch the color grow deeper!" } },
        title:"Light, layer by layer", body:"Pelton didn't paint her glow all at once. She laid thin, see-through layers of color over a bright white ground. Light passes through the color, bounces off the white underneath and comes back out, so the painting seems lit from inside."}
    ],
    done:[
      "Agnes Pelton painted Sea Change in 1931, while she was living near the ocean on Long Island, in a house made from an old windmill. The next year, she moved to the California desert.",
      "She didn't paint things she saw with her eyes. She painted feelings and visions that came to her when she sat very still and quiet. She hoped her paintings would make people feel calm and full of light.",
      "The words 'sea change' come from a play by Shakespeare, about something under the sea changing into something 'rich and strange.' When you see it at the Whitney, look for the change: what's old, what's new, and what's still on its way."
    ]
  },
  {
    id:"hopper", museum:"whitney", title:"Early Sunday Morning", artist:"Edward Hopper",
    card:"Quiet sunlight & counting window blinds.",
    subtitle:"A whole city street, still asleep. Let's be quiet with it.",
    alt:"Early Sunday Morning by Edward Hopper: a row of red brick shops and apartments on an empty street in morning sun",
    meet:"Edward Hopper lived and worked in New York City. For years he had to earn his living drawing pictures for magazines and ads, which he didn't enjoy. By the time he painted this, in 1930, he could finally spend every day painting what he wanted.",
    intro:"You've let the quiet street settle around you. Now let's walk along it slowly and notice the small things.",
    src:"images/early-sunday-morning.jpg", tiles:"images/early-sunday-morning.jpg",
    music:"audio/gymnopedie-1.mp3",
    prompts:[
      "Shh. It's very early on a Sunday morning. The whole street is still asleep.",
      "Count the windows upstairs, slowly. One… two… three… Take your time.",
      "Look at the window blinds. Some are pulled down, some are up. Who might still be in bed?",
      "Find where the sunlight is warm and where the shadows are cool. Which one would you sit in?",
      "Listen. What would you hear on this street right now? What wouldn't you hear?"
    ],
    stops:[
      {find:"Can you find a window with its blind pulled all the way down?", cx:0.31, cy:0.37, box:{x:0.22, y:0.26, w:0.18, h:0.21}, title:"Still asleep", body:"These two windows have dark green blinds pulled all the way down. Whoever lives there is still fast asleep! Did you count all the windows upstairs? There are ten, and every one is a little different: blinds up, blinds halfway, curtains, no curtains. Hopper wants you to wonder about the people inside."},
      {find:"Can you find the striped barber pole?", cx:0.633, cy:0.76, box:{x:0.6, y:0.63, w:0.07, h:0.27}, title:"The barber pole", body:"Red, white and blue stripes mean there's a barber shop here. Barbers put these poles outside so you could find them from far down the street. But it's Sunday morning. No haircuts today, so the pole stands all alone."},
      {find:"Can you find the fire hydrant on the sidewalk?", cx:0.262, cy:0.87, box:{x:0.22, y:0.8, w:0.08, h:0.14}, title:"A long morning shadow", body:"Look at the hydrant's shadow stretching across the sidewalk. Shadows get long when the sun is low, just after it comes up. That's how Hopper tells you what time it is without painting a single clock."},
      {find:"Near the top left, a big slanting shadow lies across the bricks. Can you find it?", cx:0.17, cy:0.42, box:{x:0.028, y:0.363, w:0.217, h:0.115}, areas:[{poly:[[0.245,0.363],[0.245,0.478],[0.028,0.478],[0.028,0.452]]}], hint:"on the bricks near the top left, just under the windows", title:"A sign you can barely see", body:"That shadow comes from a sign sticking straight out from the wall, right beside the third window. We're looking at the sign from its thin edge, so it almost disappears. But its shadow gives it away! The yellow sign hanging lower down sticks out the same way, and it casts a slanting shadow too."},
      {find:"Can you find a long, thin shadow stretching all the way across the sidewalk?", cx:0.79, cy:0.908, box:{x:0.58, y:0.68, w:0.42, h:0.3}, areas:[{poly:[[0,0.889],[0.33,0.891],[0.36,0.897],[1,0.897],[1,0.932],[0.30,0.932],[0.25,0.913],[0,0.911]]}], exclude:[{x:0.243, y:0.80, w:0.04, h:0.125}], hint:"on the sidewalk, between the shops and the curb", title:"A shadow from somewhere else", body:"That long, thin shadow comes from something we can't see: a telephone pole standing just past the right edge of the painting. Hopper lets the street keep going beyond the frame, so you can imagine the rest of the block. (The darker stripe below it isn't a shadow. That's the curb.)"},
      {find:"Can you find some letters on a shop window? Try to read them.", cx:0.47, cy:0.695, box:{x:0.42, y:0.64, w:0.1, h:0.11}, areas:[{x:0.02, y:0.64, w:0.10, h:0.09},{x:0.19, y:0.64, w:0.09, h:0.09},{x:0.39, y:0.64, w:0.13, h:0.10},{x:0.61, y:0.64, w:0.09, h:0.08},{x:0.74, y:0.63, w:0.09, h:0.07}], exclude:[{x:0.615, y:0.63, w:0.04, h:0.27}], focus:{x:0.40, y:0.63, w:0.12, h:0.12}, hint:"in the shop windows, down low", title:"Signs you can't read", body:"Try to read the sign... you can't! Hopper painted the letters as smudges on purpose. If you could read them, you'd start thinking about what the shop sells. Instead, you just feel the quiet."},
      {find:"Can you find the tall dark building peeking in at the top right corner?", cx:0.95, cy:0.08, box:{x:0.89, y:0.0, w:0.11, h:0.17}, title:"A big city waiting", body:"A tall dark building pokes up behind the shops. It reminds you that this little street is part of a huge city. In a few hours it will be busy and loud. But not yet."},
      {find:"Now you be the sun! Drag it across the sky and watch every shadow move, even the ones from things you can't see.", cx:0.36, cy:0.5, box:{x:0.0, y:0.0, w:0.72, h:1.0},
        light:{ hopper:18, horizon:0.93,
          objects:[ {name:"fire hydrant", x:0.262, y:0.923, t:0.012, w:0.04, len:0.194, back:0.02},
                    {name:"barber pole", x:0.641, y:0.8875, t:0.009, w:0.027, len:0.225},
                    // its shadow is the thin band across the sidewalk (the darker band below that is the curb). Hopper's own painted
                    // shadow is kept; erase is the sidewalk without it (hydrant left alone), laid over the part the shadow has drawn back from
                    {name:"telephone pole (just past the right edge)", x:1.12, y:0.908, t:0.0098, len:1.3,
                     erase:{src:"images/early-sunday-morning-no-pole-shadow.webp", x:0, y:0.889169, w:1, h:0.032746,
                            mid:[[0,0.9015],[0.1,0.9044],[0.2,0.9063],[0.3,0.9074],[0.5,0.908],[1,0.908]]}} ],
          walls:[ {name:"sign beside the third window, seen edge-on", x:0.2375, top:0.371, bottom:0.476, dx:-0.21, dy:0.081, clip:{x:0, y:0.23, w:1, h:0.246}, color:"40,25,25", alpha:0.5},
                  {name:"yellow hanging sign", x:0.1405, top:0.486, bottom:0.6, dx:-0.16, dy:0.0704, clip:{x:0, y:0.5135, w:1, h:0.036}, color:"40,40,15", alpha:0.42} ],
          patches:[ {x:0.055, y:0.912, w:0.192, h:0.022, sx:0.29, sy:0.912},
                    {x:0.355, y:0.881, w:0.273, h:0.015, sx:0.285, sy:0.881, sw:0.07} ],
          relight:[ {poly:[[0.2375,0.369],[0.2375,0.474],[0.03,0.474],[0.03,0.456],[0.077,0.456],[0.077,0.433]], lit:{x:0.19, y:0.335, w:0.04, h:0.025}, dark:{x:0.19, y:0.43, w:0.04, h:0.035}},
                    {poly:[[0.1405,0.5135],[0.1405,0.5495],[0.0,0.5495],[0.0,0.5455],[0.078,0.5135]], lit:{x:0.003, y:0.52, w:0.04, h:0.015}, dark:{x:0.09, y:0.52, w:0.04, h:0.025}} ] },
        title:"Hopper's sun", body:"When the sun is low, shadows stretch out long, like the telephone pole's shadow reaching across the whole sidewalk. When it's high at noon, they shrink to almost nothing. Hopper chose a low morning sun so the long, quiet shadows would make the street feel sleepy. Here's a secret: on the real Seventh Avenue, the sun could never make shadows like these. Hopper made up the light to get the feeling he wanted."}
    ],
    done:[
      "Did you notice? There isn't a single person in this whole painting. No cars, no dogs, no birds. Just sunlight, shadows, and windows. Hopper made it that quiet on purpose, so you would slow down and feel it.",
      "Edward Hopper lived in New York for more than fifty years. He said this painting was 'almost a literal translation of Seventh Avenue,' a real street not far from the Whitney. But he changed things: he blurred the signs, and made the shadows longer than they could ever really be on that street.",
      "The Whitney bought it in 1931, just months after Hopper finished it. It was the very first Hopper painting the museum owned. When you see it, count the windows, find the barber pole, and stand still for a moment, just like the street."
    ]
  },
  {
    id:"thiebaud", museum:"whitney", title:"Pie Counter", artist:"Wayne Thiebaud",
    card:"Bakery desserts & thick \"frosting\" paint.",
    subtitle:"Rows and rows of cake and pie. Look with your eyes, and your sweet tooth.",
    alt:"Pie Counter by Wayne Thiebaud: rows of cake and pie slices on white plates along a counter",
    meet:"Wayne Thiebaud lived in California. As a teenager he worked for a little while drawing cartoons at Walt Disney's studio! He became a painter and an art teacher, and he loved painting ordinary things like pies, cakes and gumball machines.",
    intro:"You've looked at every slice. Now let's find a few special ones, and look at how the paint itself is made like frosting.",
    src:"images/pie-counter.jpg", tiles:"images/pie-counter.jpg",
    music:"audio/sugar-plum.mp3",
    prompts:[
      "Just look. Rows and rows of cake and pie, all lined up and waiting for you.",
      "Which slice would you choose? Don't say it yet. Just pick it with your eyes.",
      "Imagine the smells: chocolate, lemon, warm pumpkin, sweet whipped cream.",
      "Look at the paint. Is it thin and flat, or thick and swooshy, like frosting on a cake?",
      "Look at the shadows under the plates. What color are they? Is that what you expected?"
    ],
    stops:[
      {find:"Can you find a slice of chocolate layer cake?", cx:0.15, cy:0.75, box:{x:0.0, y:0.23, w:0.34, h:0.77},
        areas:[{poly:[[0.0,0.23],[0.11,0.23],[0.17,0.33],[0.21,0.42],[0.25,0.52],[0.27,0.62],[0.29,0.75],[0.30,1.0],[0.0,1.0]]}], focus:{x:0.06, y:0.655, w:0.19, h:0.12},
        hint:"all down the left side", title:"Thick as frosting", body:"Look at the white frosting on top. Thiebaud didn't paint it flat. He piled the paint on thick and swooshed it around like a baker with a knife, so up close the ridges and swirls stand right up off the canvas, just like real frosting."},
      {find:"Now find a lemon meringue pie, with its fluffy white top.", cx:0.66, cy:0.74, box:{x:0.34, y:0.26, w:0.53, h:0.74},
        areas:[{x:0.340, y:0.260, w:0.100, h:0.080}, {x:0.360, y:0.330, w:0.190, h:0.130}, {x:0.430, y:0.430, w:0.200, h:0.140}, {x:0.510, y:0.540, w:0.210, h:0.150}, {x:0.545, y:0.660, w:0.255, h:0.180}, {x:0.630, y:0.840, w:0.240, h:0.160}], focus:{x:0.58, y:0.655, w:0.17, h:0.12},
        hint:"in the row running down the middle", title:"Meringue mountains", body:"That fluffy top is meringue, and Thiebaud painted it with big, thick strokes so it looks soft and puffy enough to poke. Now look under the plates: the shadows aren't gray, they're bright blue!"},
      {find:"Look up above the counter. What's up there?", cx:0.5, cy:0.12, box:{x:0.0, y:0.0, w:1.0, h:0.25}, areas:[{x:0.0, y:0.0, w:1.0, h:0.25}],
        hint:"at the top", title:"Nothing at all!", body:"Almost half of the painting is plain white wall. No people, no windows, no price tags. Thiebaud left it empty on purpose, so your eyes go straight to the desserts, like a bright, clean bakery case."},
      {find:"Can you find where the artist signed his name?", cx:0.9, cy:0.02, box:{x:0.82, y:0.0, w:0.17, h:0.05}, areas:[{x:0.80, y:0.0, w:0.20, h:0.06}],
        title:"Signed and dated", body:"Up in the top corner Thiebaud signed his name and the year, 1963. He kept painting cakes and pies for the rest of his long life. He lived to be 101!"},
      {find:"Now you be the baker! Pick a brush and a frosting color, and frost this slice of cake.", cx:0.165, cy:0.895, box:{x:0.07, y:0.79, w:0.19, h:0.21},
        paint:{ look:"frosting", check:"broadSwoosh", brushes:[0.02, 0.045, 0.08], brush:1,
          colors:[{name:"Vanilla", hex:"#f3ead6"}, {name:"Pink", hex:"#f1b3bd"}, {name:"Chocolate", hex:"#5b3421"}, {name:"Lemon", hex:"#f3d667"}],
          say:{ good:"Mmm, that looks like real frosting! Big, thick swooshes, just like Thiebaud's.",
                notBroad:"Load up the biggest brush! Thiebaud's paint is thick, like frosting.",
                notLong:"Try a big swoosh, like spreading frosting with a knife.",
                more:"Keep frosting! Try a few big, thick swooshes." } },
        title:"Paint like frosting", body:"Thiebaud loaded his brush with thick, creamy paint and swooped it on, just like a baker spreading frosting. Up close, the paint on his cakes really is thick and swirly, so it looks good enough to eat."},
      {find:"The counter is empty! Choose a dessert, then tap the counter to set it out. Arrange them any way you like.", cx:0.5, cy:0.6, box:{x:0.0, y:0.18, w:1.0, h:0.82},
        stickers:{ ground:{src:"images/pie-counter-empty.jpg", x:0, y:0, w:1, h:1},
          area:{x:0.0, y:0.335, w:1.0, h:0.645}, depth:{y0:0.33, s0:0.64, y1:0.58, s1:1.0}, flip:false, jitter:0.04,
          real:"Thiebaud's", word:["dessert", "desserts"],
          start:"Choose a dessert, then tap the counter.", outside:"Desserts go on the counter. Try lower down!",
          done:"Slide to compare your counter with Thiebaud's!",
          set:[
            {id:"chocolate-cake", name:"Chocolate cake", src:"images/stickers/pie-counter/chocolate-cake.webp", w:373, h:227, ax:0.532, ay:0.629, y:0.785, spin:0},
            {id:"yellow-cake", name:"Yellow layer cake", src:"images/stickers/pie-counter/yellow-cake.webp", w:382, h:225, ax:0.519, ay:0.587, y:0.786, spin:0},
            {id:"lemon-meringue", name:"Lemon meringue pie", src:"images/stickers/pie-counter/lemon-meringue.webp", w:397, h:230, ax:0.517, ay:0.604, y:0.776, spin:0},
            {id:"pumpkin-pie", name:"Pumpkin pie", src:"images/stickers/pie-counter/pumpkin-pie.webp", w:368, h:183, ax:0.524, ay:0.5, y:0.638, spin:0} ] },
        title:"Rows and rows", body:"Thiebaud lined his desserts up in long rows, the way a diner sets them out: triangles of cake and pie on circles of plates, again and again. Up close they look good enough to eat. From farther away they become a pattern of shapes. The rows shrink as they go back, so the counter looks long and deep."}
    ],
    done:[
      "Every slice on this counter is a little bit different, and a little bit the same. Thiebaud said pie felt 'very magical, very special.' You make it out of ordinary things like apples or squash, then wrap it up in a crust like a present.",
      "Wayne Thiebaud grew up in California and worked in restaurants when he was young. He remembered the long rows of pies and cakes in their glass cases, and later painted them from memory, with paint so thick and creamy it looks good enough to eat.",
      "He painted Pie Counter in 1963, and he kept on painting until he was 101 years old. When you see it at the Whitney, step close to look at the thick, swooshy paint. Then step back and choose your slice."
    ]
  },
  {
    id:"johns", museum:"whitney", title:"Three Flags", artist:"Jasper Johns",
    card:"A flag you've seen a thousand times, stacked up three times over.",
    subtitle:"You know this flag. But have you ever really looked at it?",
    alt:"Three Flags by Jasper Johns: three American flags stacked on top of each other, each one smaller and closer than the last",
    meet:"Jasper Johns grew up in South Carolina and moved to New York to be an artist. One night he dreamed that he painted a big American flag. The next morning he got up and started one! He painted this, his most surprising flag, in 1958.",
    intro:"You've looked at the whole stack. Now let's look again, really closely, at something you thought you already knew.",
    src:"images/three-flags.jpg", tiles:"images/three-flags.jpg",
    music:"audio/ives-variations-america.mp3",
    prompts:[
      "Just look. You've seen this flag so many times. Is anything different about this one?",
      "How many flags can you see? Count them slowly.",
      "Which flag looks the closest to you? Which one looks farthest away?",
      "Look at the paint. Is it smooth like a real flag, or bumpy and brushy?",
      "Why do you think the artist painted the same flag three times?"
    ],
    stops:[
      {find:"Can you find the smallest flag?", cx:0.503, cy:0.49, box:{x:0.238, y:0.236, w:0.53, h:0.511}, areas:[{x:0.238, y:0.236, w:0.53, h:0.511}], title:"The smallest is the closest", body:"Here's something surprising: the smallest flag actually sticks out the farthest toward you. Johns stacked three separate canvases, like steps, with the biggest at the back and the smallest in front. Usually far-away things look small. Here it's the opposite!"},
      {find:"Can you find the middle-sized flag, peeking out around the smallest one?", cx:0.5, cy:0.79, box:{x:0.153, y:0.161, w:0.701, h:0.674}, areas:[{x:0.153, y:0.161, w:0.701, h:0.674}], exclude:[{x:0.238, y:0.236, w:0.53, h:0.511}], hint:"all around the edges of the smallest flag", title:"The middle flag", body:"All around the smallest flag you can see a border of the middle one, like a picture frame. Each flag is about one quarter smaller than the one behind it."},
      {find:"Now find the biggest flag, all the way at the back.", cx:0.5, cy:0.9, box:{x:0.044, y:0.059, w:0.917, h:0.881}, areas:[{x:0.044, y:0.059, w:0.917, h:0.881}], exclude:[{x:0.153, y:0.161, w:0.701, h:0.674}], hint:"all around the outside edges", title:"Not fifty stars!", body:"Look at the biggest flag's stars. The top row has 8, and there are 6 rows. That's 48 stars, not 50! When Johns painted this in 1958, there were only 48 states. Alaska and Hawaii joined the next year, and the flag got more stars."},
      {find:"Which brush did Johns use? Try different brushes and reds from his flag, and paint some strokes on the stripe.", cx:0.87, cy:0.38, box:{x:0.78, y:0.24, w:0.18, h:0.28},
        paint:{ look:"wax", check:"shortBroad", brushes:[0.008, 0.02, 0.045, 0.08], brush:0,
          colors:[{name:"Deep red", hex:"#b12a32"}, {name:"Red", hex:"#bc3737"}, {name:"Warm red", hex:"#c54940"}, {name:"Light red", hex:"#c95b49"}],
          say:{ good:"Those look a lot like Johns's strokes! Short and broad, one dab next to another.",
                notBroad:"Try the biggest brush! Johns's strokes are wide and chunky, not thin and careful.",
                notShort:"Try short little dabs instead of long lines. That's how Johns had to paint.",
                more:"Nice painting! Try a few more short, broad dabs and see how close you can get." } },
        title:"Painting with wax", body:"Johns mixed his colors into warm, melted wax. Each stroke cooled and hardened in a few seconds, right where he put it. That's why his flag is covered in short, broad dabs, and why it looks bumpy and handmade up close."}
    ],
    done:[
      "Jasper Johns said the flag was something people saw but didn't really look at. They knew it so well that they stopped noticing it. So he painted it in a way that makes you look again.",
      "He painted with warm wax, so every stroke shows. And he stacked three flags so the smallest one pops out toward you, the opposite of what your eyes expect. When you see the real one, look at it from the side: it sticks out almost like a sculpture.",
      "When you see it at the Whitney, count the flags, count the stars, and then walk to the side to see how far the little flag sticks out. Then try it at home: pick something you see every day, and look at it like it's brand new."
    ]
  },
  {
    id:"okeeffe", museum:"whitney", title:"Music, Pink and Blue No. 2", artist:"Georgia O'Keeffe",
    card:"Soft breathing curves & visual music.",
    subtitle:"No people, no places. Just color, curving like music.",
    alt:"Music, Pink and Blue No. 2 by Georgia O'Keeffe: soft pink, purple and orange curves fold around a deep blue shape",
    meet:"Georgia O'Keeffe grew up on a big farm in Wisconsin. When she was twelve, she told a friend she was going to be an artist, and she did it. She loved to look very, very closely at things, and to paint them big.",
    intro:"You've let the colors move around you. Now let's find some of the different 'notes' in this painting.",
    src:"images/music-pink-blue.jpg", tiles:"images/music-pink-blue.jpg",
    music:"audio/the-swan-cello.mp3",
    prompts:[
      "Just look. You don't have to find anything. Let the colors float in front of you.",
      "Breathe in slowly… and out. Do the curves seem to breathe with you?",
      "If this painting were music, would it be loud or soft? Fast or slow?",
      "Follow one curve with your eyes, all the way from where it starts to where it ends.",
      "Does it remind you of anything? A flower, a shell, a cloud? There's no wrong answer."
    ],
    stops:[
      {find:"Can you find the deep blue shape, like a doorway?", cx:0.66, cy:0.7, box:{x:0.47, y:0.43, w:0.36, h:0.57}, title:"The quiet center", body:"Everything in the painting curves around this deep blue shape. It could be the quiet middle of a song, the inside of a shell, or a window onto the sky. O'Keeffe never said exactly what it was. She wanted you to feel it."},
      {find:"Follow O'Keeffe's curves! Slide each bead along its wire, all the way to the other end: the blue bead on the blue curve, the orange on the orange, the red on the red.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // three wires, each traced along the middle of one color band (blue: just inside the blue shape's edge; orange: the sloping orange stroke at the top)
        beads:{ r:0.024,
          wires:[ {color:"#1f7fc4", path:[[0.669,0.966],[0.632,0.899],[0.604,0.829],[0.584,0.757],[0.539,0.689],[0.506,0.622],[0.485,0.551],[0.49,0.479],[0.564,0.453],[0.642,0.488],[0.705,0.539],[0.749,0.604],[0.771,0.676],[0.792,0.748],[0.804,0.82],[0.811,0.897],[0.812,0.974],[0.812,0.99]]},
                  {color:"#f2853f", path:[[0.231,0.018],[0.271,0.04],[0.305,0.068],[0.336,0.104],[0.362,0.137],[0.398,0.16],[0.43,0.189],[0.467,0.216],[0.508,0.236],[0.555,0.236],[0.604,0.237],[0.653,0.239],[0.7,0.241],[0.75,0.245],[0.793,0.268],[0.828,0.295],[0.869,0.316],[0.906,0.341],[0.94,0.368],[0.95,0.378]]},
                  {color:"#d6332b", path:[[0.231,0.977],[0.213,0.905],[0.196,0.832],[0.183,0.757],[0.179,0.681],[0.193,0.606],[0.219,0.536],[0.263,0.474],[0.346,0.445],[0.417,0.398],[0.498,0.369],[0.585,0.373],[0.671,0.388],[0.758,0.42],[0.835,0.457],[0.899,0.51],[0.948,0.572],[0.959,0.596]]} ],
          start:"Slide each bead along its curve to the glowing end.", yay:"All the way along!" },
        title:"Follow the curve", body:"O'Keeffe's curves carry your eyes around the painting the way the wire carries the beads: up, over and down, smooth the whole way, without a single sharp corner."},
      {find:"Where is there a lot of action? Draw a circle around a busy part of the painting.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"busy", start:"Draw a circle with your finger around a busy part.",
          say:{ good:"Yes! Lots going on in there.", miss:"Hmm, that part looks pretty calm. Look for where lots of colors and lines squeeze together.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one busy part." } },
        title:"Where the curves crowd together", body:"Here the bands squeeze close together: thin lines, deep purples, a bright red-orange edge. Lots of change in a small space feels busy and loud, like the fast part of a song."},
      {find:"Now find a calm part. Draw a circle around a quiet place.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"calm", start:"Draw a circle with your finger around a calm part.",
          say:{ good:"Ahh, nice and calm.", miss:"Hmm, there's a lot going on there. Look for a big, soft area of just one color.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one calm part." } },
        title:"A quiet place", body:"Big, smooth areas of one soft color, like the pale blue on the left or the deep blue in the middle, feel calm and slow, like one long note held for a while. Music needs quiet parts too."},
      {find:"Now play the painting! Touch a color and hold it to hear it hum. Slide across the stripes to strum them like harp strings. Try two fingers!", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // bands match the colors in the map (red value >> 5); notes are all from one D major pentatonic chord
        play:{ map:"images/music-pink-blue-bands.png", start:"Touch a color and hold it.",
          bands:[
            {name:"Deep blue",   sound:"organ",   freq:146.83, glow:"#1aa7ff", ring:"#0a5f96", say:"Deep blue hums low and calm, like an organ."},
            {name:"Deep purple", sound:"cello",   freq:110.00, glow:"#c2318f", ring:"#8a1f66", say:"Deep purple sings low, like a cello."},
            {name:"Violet",      sound:"bassoon", freq:164.81, glow:"#c860d8", ring:"#8e3aa0", say:"Violet hums like a bassoon."},
            {name:"Pink",        sound:"voice",   freq:369.99, glow:"#ff7fb6", ring:"#c23f7c", say:"Pink sounds like someone humming: oooh."},
            {name:"Coral",       sound:"bell",    freq:440.00, glow:"#ff5a3c", ring:"#c9302c", say:"The coral line rings like a church bell."},
            {name:"Mint",        sound:"violin",  freq:493.88, glow:"#4fe0b0", ring:"#1f9a74", say:"Mint green sings like a violin."},
            {name:"Pale blue",   sound:"flute",   freq:739.99, glow:"#7fa8ff", ring:"#4466c4", say:"Pale blue floats like a flute."},
            {name:"Cream",       sound:"chime",   freq:880.00, glow:"#ffd27a", ring:"#b8862a", say:"Cream is the quietest: a tiny glass chime."} ] },
        title:"Colors you can hear", body:"When she was a young artist, O'Keeffe read a book by the painter Wassily Kandinsky. He believed colors have sounds: light blue like a flute, deep blue like a cello or an organ, green like a violin, violet like a bassoon, orange like a church bell. Look how the curves spread out from the blue, ring after ring, like ripples from a sound. You just turned her painting back into music."},
      {find:"Now make your own! Draw with your finger. Your lines will come out curving and swooping, like O'Keeffe's.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        paint:{ look:"swoop", swoop:true, blank:"#f4eee4", check:"any", brushes:[0.025, 0.05, 0.09], brush:1,
          colors:[{name:"Pink", hex:"#ef7fb0"}, {name:"Lavender", hex:"#a98ad6"}, {name:"Blue", hex:"#1f8ccb"}, {name:"Coral", hex:"#f06a52"}, {name:"Mint", hex:"#8fd8bf"}, {name:"Deep purple", hex:"#7d2f7a"}],
          say:{ good:"Look at those swoops!" } },
        title:"Your own music painting", body:"No people, no places: just color and curves, like O'Keeffe. Does yours feel loud or quiet? Fast or slow? Try peeking under to see hers next to it."}
    ],
    done:[
      "This painting doesn't show a person or a place. Georgia O'Keeffe wanted to find out whether colors and shapes alone could make you feel something, the way music does without any words.",
      "Once, in an art class, a teacher played music and asked everyone to draw what they heard. O'Keeffe never forgot it. She talked about 'the idea that music could be translated into something for the eye.' She painted this one in 1918, the year she moved to New York.",
      "Later she became famous for giant flowers and the desert hills of New Mexico, but you can already see her soft, curving shapes here. When you see it at the Whitney, stand still, breathe slowly, and let your eyes follow the curves around the blue."
    ]
  },
  {
    id:"sloan", museum:"whitney", title:"Backyards, Greenwich Village", artist:"John Sloan",
    card:"A snowman, two cats, and laundry flapping in the cold.",
    subtitle:"A snowy backyard in New York, seen from a window.",
    alt:"Backyards, Greenwich Village by John Sloan: children build a snowman in a snowy backyard under clotheslines, while two cats play and a girl watches from a window",
    meet:"John Sloan started out drawing pictures for newspapers, so he learned to sketch quickly and to notice everything. Then he moved to New York City and painted everyday life there: streets, rooftops, laundry lines and neighbors.",
    intro:"You've felt the cold, bright afternoon. Now let's find everyone who's out in the snow.",
    src:"images/backyards-greenwich-village.jpg", tiles:"images/backyards-greenwich-village.jpg",
    music:"audio/traumerei.mp3",
    prompts:[
      "Just look. It snowed in the city! Feel how cold and bright it is.",
      "Look at all the laundry hanging on the lines. Is it blowing in the wind?",
      "Someone is having fun out there. Find them, and see what they're making.",
      "Find the animals. What are they up to?",
      "If you could go out and play here, what would you do first?"
    ],
    stops:[
      {find:"Can you find two kids building a snowman?", cx:0.12, cy:0.53, box:{x:0.02, y:0.43, w:0.21, h:0.2}, title:"The snowman", body:"Two kids in warm coats and hats are finishing their snowman, one reaching up to give him a stick arm. They're far away and small, but they're the happiest part of the whole backyard."},
      {find:"Can you find a black cat leaping through the snow?", cx:0.33, cy:0.66, box:{x:0.28, y:0.57, w:0.13, h:0.2}, title:"The leaping cat", body:"A black cat bounds across the snow, leaving a trail of little pawprints behind it. Can you follow its tracks back to where it started? Sloan caught it in mid-jump, like a snapshot."},
      {find:"Can you find another cat sitting on the fence?", cx:0.51, cy:0.89, box:{x:0.45, y:0.82, w:0.13, h:0.14}, title:"The watching cat", body:"This black-and-white cat isn't jumping anywhere. It's curled up on the fence, keeping its paws out of the snow and watching the other cat play. Two cats, two very different ideas about snow!"},
      {find:"Can you find a girl watching from a window?", cx:0.97, cy:0.37, box:{x:0.93, y:0.29, w:0.07, h:0.15}, title:"Watching from inside", body:"At the very edge, a girl with a bow in her hair peeks out of a window, smiling. Maybe she wishes she were outside too. Sloan painted this scene by watching his neighbors from his own window."},
      {find:"Can you find one red shirt hanging on the line?", cx:0.645, cy:0.17, box:{x:0.62, y:0.12, w:0.05, h:0.1}, title:"Laundry day", body:"Among all the white sheets and shirts, one red one hangs on the line. People in the city hung their washing between the buildings to dry, even in winter. Sloan thought everyday things like laundry were worth painting."},
      {find:"Can you find where the painter signed his name?", cx:0.08, cy:0.95, box:{x:0.02, y:0.92, w:0.12, h:0.07}, title:"John Sloan, '14", body:"Down in the corner it says John Sloan, and under it, 14, for 1914. That's more than a hundred years ago, but kids building snowmen and cats in the snow look almost exactly the same today."},
      {find:"What color is a shadow on snow? Look closely at Sloan's snow. Then squirt some paints onto your palette, smear them together, tap your mix to pick it, and paint a shadow on the snow.", cx:0.51, cy:0.63, box:{x:0.3, y:0.48, w:0.42, h:0.3},
        paint:{ look:"oil", check:"snowShadow", brushes:[0.015, 0.035, 0.065], brush:1,
          palette:{ tubes:[{name:"White", hex:"#f7f4ec"}, {name:"Black", hex:"#22232a"}, {name:"Blue", hex:"#2f4fa8"}, {name:"Red", hex:"#b8343c"}] },
          say:{ good:"Yes! You mixed a blue-violet shadow, just like Sloan's.",
                gray:"That's a gray shadow. Look again at Sloan's snow: his shadows aren't gray. Try mixing blue into your white instead of black.",
                dark:"That shadow is very dark. Sloan's snow shadows are light, because snow bounces light all around. Try mixing in more white.",
                warm:"Look again at Sloan's snow shadows. Are they warm or cool? Try mixing in some blue.",
                more:"Mix a color on your palette, then paint a shadow on the snow." } },
        title:"Blue snow shadows", body:"Look closely at Sloan's snow: the shadows aren't gray at all. They're blue and violet! On a sunny day, a shadow on snow isn't lit by the sun, only by the blue sky, so it really does look blue. Sloan mixed white with blue and a touch of red to paint what he saw."}
    ],
    done:[
      "John Sloan lived in Greenwich Village, a neighborhood in New York. He made sketches from the window of his apartment on West 4th Street, then turned them into this painting in 1914.",
      "Sloan said he found 'beauty in commonplace things and people.' Back then, many art teachers thought painters should paint grand, important subjects, not laundry and alley cats. Sloan painted them anyway.",
      "Greenwich Village is right next to the Whitney's neighborhood. In fact, the Whitney itself first opened in Greenwich Village. When you see the painting, find the snowman, the leaping cat, and the girl in the window."
    ]
  },
  {
    id:"motley", museum:"whitney", title:"Gettin' Religion", artist:"Archibald J. Motley Jr.",
    card:"A blue night, a brass band, and a whole street dancing.",
    subtitle:"It's night, the band is playing, and everybody's out.",
    alt:"Gettin' Religion by Archibald J. Motley Jr.: a crowded street at night in deep blue light, with brass musicians, dancers, and neighbors watching from porches and windows",
    meet:"Archibald Motley Jr. was born in New Orleans and grew up in Chicago, where he went to art school. He loved jazz and city nights, and he painted the people of his city's Black neighborhoods having a good time.",
    intro:"You've soaked up the whole noisy night. Now let's find the people and the tiny details hiding in the blue.",
    src:"images/gettin-religion.jpg", tiles:"images/gettin-religion.jpg",
    music:"audio/canal-street-blues.mp3",
    prompts:[
      "Just look. It's nighttime, and the whole street is full of people. Can you almost hear it?",
      "Everything is blue and purple, like the night is glowing. Where is the brightest light?",
      "Find someone making music. What instrument are they playing?",
      "Find someone dancing, someone walking, and someone just watching. Is everyone here for the same reason?",
      "If you could step into this painting, what would you do first?"
    ],
    stops:[
      {find:"Can you find the glowing streetlamp?", cx:0.63, cy:0.06, box:{x:0.58, y:0.0, w:0.1, h:0.13}, title:"The streetlamp", body:"The streetlamp glows like a little moon, and the whole street is bathed in its blue light. Motley was famous for his night scenes, painted in deep blues and purples, so the darkness feels warm and alive instead of scary."},
      {find:"Can you find someone playing a shiny trumpet?", cx:0.37, cy:0.48, box:{x:0.3, y:0.42, w:0.14, h:0.14}, title:"The trumpet", body:"Here's a man blowing hard on his trumpet, cheeks full of air. A brass band is marching right down the middle of the street, and the music pulls everyone along with it."},
      {find:"Can you find a tambourine?", cx:0.59, cy:0.71, box:{x:0.54, y:0.67, w:0.1, h:0.08}, title:"Shake, shake", body:"Someone is holding a tambourine, ready to shake it in time with the band. Look how many ways people make music here: trumpets, a trombone, a tambourine, and voices."},
      {find:"Can you find a little dog trotting through the crowd?", cx:0.57, cy:0.95, box:{x:0.51, y:0.9, w:0.12, h:0.1}, title:"The little dog", body:"Down at everyone's feet, a small white dog trots along on a leash. Even the dog came out tonight! Motley packed the street so full that you could look for a long time and still find someone new."},
      {find:"Can you find a child sitting on the porch steps?", cx:0.54, cy:0.46, box:{x:0.51, y:0.41, w:0.06, h:0.1}, title:"Front-row seat", body:"A child sits on the porch steps, watching everything go by. Up on the porch, a woman leans on the railing to watch too. Porches and steps are the best seats in the house when the street turns into a party."},
      {find:"Look up at the tall building. Can you find people watching from the windows?", cx:0.86, cy:0.2, box:{x:0.73, y:0.0, w:0.27, h:0.4}, title:"Faces in the windows", body:"High in the windows, neighbors look down at the parade below. Some people join the crowd, and some watch from upstairs. Motley painted everyone, so the whole neighborhood is part of the picture."},
      {find:"If you could step into this street, who would you be? Draw a circle around that person.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"any", start:"Draw a circle around the person you'd be.", say:{ small:"Draw a bigger circle, all the way around!" } },
        title:"That's you!", body:"Look closely at your person. Are they playing, dancing, walking, or just watching? What do you think they can hear right now? Everyone on this street has their own reason for being out tonight."},
      {find:"Can you find where the artist signed his name?", cx:0.92, cy:0.975, box:{x:0.84, y:0.95, w:0.16, h:0.05}, areas:[{x:0.84, y:0.95, w:0.16, h:0.05}], title:"A. J. Motley Jr., 1948", body:"Motley signed his name in red, right on the street. He painted Bronzeville, the Black neighborhood on Chicago's South Side, where he loved to walk at night and watch the music, the dancing and the neighbors on their porches."},
      {find:"We took Motley's night away! Drag your finger around the color wheel to bring the night back. Is it black? Tap Compare to check it against Motley's.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // filter: the painting's overall color (its average, scaled so the brightest channel is 1)
        night:{ filter:[0.406, 0.363, 1.0], real:"Motley's" },
        title:"Night is blue", body:"To take the night away, we took out blue, not black! Motley didn't paint the night black. Black would hide everyone and make the street gloomy. Instead he washed the whole scene in deep blue, so it feels like night but you can still see every dancer. And next to all that cool blue, the red dresses, the yellow windows and the glowing lamp shine even brighter."}
    ],
    done:[
      "Archibald Motley Jr. painted city life in Chicago, especially Bronzeville, the Black neighborhood on the South Side, at night: the music, the dancing, the fancy clothes, and the neighbors talking on their porches.",
      "He loved to fill a painting with people, each one doing something different, and to bathe the whole scene in deep, glowing blue. He painted Gettin' Religion in 1948.",
      "Here's a fun connection: the Whitney got this painting in 2016 by trading in some works left to the museum by Josephine Hopper, Edward Hopper's wife. When you see it, find the streetlamp, the trumpet, the little dog, and the faces in the windows."
    ]
  },
  {
    id:"stella", museum:"whitney", title:"The Brooklyn Bridge", artist:"Joseph Stella",
    card:"Giant glowing castle arches & silver harp strings.",
    subtitle:"A bridge so big and bright it feels like a cathedral.",
    alt:"The Brooklyn Bridge: Variation on an Old Theme by Joseph Stella: the bridge's pointed arches and curving cables glow against a city at night",
    meet:"Joseph Stella grew up in a small mountain town in Italy. He first came to New York to study to be a doctor, like his older brother. But he loved drawing too much, so he became an artist instead.",
    intro:"You've stood under the bridge. Now let's find what Stella hid inside it.",
    src:"images/brooklyn-bridge.jpg", tiles:"images/brooklyn-bridge.jpg",
    music:"audio/rhapsody-in-blue-bernstein.mp3", musicStart:609,
    prompts:[
      "Just look up. You're standing right in the middle of a giant bridge, at night.",
      "Find the two tall pointed arches. Do they remind you of a castle, or a church?",
      "Follow the long curving cables with your eyes. What do they look like to you?",
      "Look for lights: windows, stars, glowing circles. Where is it brightest?",
      "How does it feel to stand here? Do you feel tiny, or huge?"
    ],
    stops:[
      {find:"Can you find the two giant pointed arches?", cx:0.5, cy:0.2, box:{x:0.12, y:0.09, w:0.76, h:0.28}, areas:[{x:0.05, y:0.02, w:0.90, h:0.40}], title:"Castle arches", body:"The real Brooklyn Bridge has two huge stone towers, each with two tall pointed arches, the same shape as the windows of an old castle or cathedral. Stella made them giant and dark, with the glowing city shining through like stained glass."},
      {find:"Can you find the long silver cables that look like harp strings?", cx:0.2, cy:0.65, box:{x:0.02, y:0.45, w:0.35, h:0.4}, areas:[{poly:[[0.445,0.06],[0.425,0.13],[0.4,0.23],[0.355,0.33],[0.315,0.38],[0.285,0.43],[0.255,0.48],[0.215,0.53],[0.18,0.58],[0.145,0.63],[0.095,0.68],[0.03,0.73],[0.0,0.76],[0.0,0.82],[0.135,0.8],[0.19,0.73],[0.225,0.68],[0.273,0.63],[0.31,0.58],[0.342,0.53],[0.37,0.48],[0.413,0.43],[0.43,0.38],[0.455,0.33],[0.48,0.23],[0.5,0.13],[0.51,0.06]]}, {poly:[[0.555,0.06],[0.575,0.13],[0.6,0.23],[0.645,0.33],[0.685,0.38],[0.715,0.43],[0.745,0.48],[0.785,0.53],[0.82,0.58],[0.855,0.63],[0.905,0.68],[0.97,0.73],[1.0,0.76],[1.0,0.82],[0.865,0.8],[0.81,0.73],[0.775,0.68],[0.727,0.63],[0.69,0.58],[0.658,0.53],[0.63,0.48],[0.587,0.43],[0.57,0.38],[0.545,0.33],[0.52,0.23],[0.5,0.13],[0.49,0.06]]}, {poly:[[0.105,0.055],[0.13,0.075],[0.07,0.17],[0.02,0.235],[0.0,0.24],[0.0,0.17],[0.06,0.1]]}, {poly:[[0.895,0.055],[0.87,0.075],[0.93,0.17],[0.98,0.235],[1.0,0.24],[1.0,0.17],[0.94,0.1]]}], exclude:[{x:0.478, y:0.22, w:0.044, h:0.58}], focus:{x:0.0, y:0.45, w:0.45, h:0.35}, hint:"they sweep down from the top of the towers", title:"Silver harp strings", body:"The bridge hangs from thick steel cables, and thinner wires run from them like the strings of a giant harp. Stella painted them shining silver and blue, sweeping down toward you, so you feel like you're standing right underneath."},
      {find:"Inside the arches, can you find a skyscraper with a glowing golden top?", cx:0.71, cy:0.17, box:{x:0.66, y:0.12, w:0.1, h:0.12}, areas:[{x:0.66, y:0.11, w:0.10, h:0.13}, {x:0.26, y:0.13, w:0.10, h:0.17}], focus:{x:0.63, y:0.10, w:0.16, h:0.14}, hint:"inside the pointed arches", title:"The city beyond", body:"Through the arches you can see the skyscrapers of Manhattan, lit up at night. Stella stacked them like crystals and blocks of light, crowded together and climbing toward the sky."},
      {find:"Can you find a red window, glowing like stained glass?", cx:0.2, cy:0.74, box:{x:0.14, y:0.69, w:0.14, h:0.11}, areas:[{x:0.14, y:0.69, w:0.15, h:0.11}, {x:0.60, y:0.64, w:0.23, h:0.16}], focus:{x:0.12, y:0.68, w:0.19, h:0.13}, hint:"low down, on both sides", title:"Stained glass", body:"Deep inside the bridge, a red shape glows like a stained-glass window in a church. Stella wanted the bridge to feel like a holy place. He called it a 'shrine' for the new America."},
      {find:"Look along the bottom of the painting. Can you find a tiny bridge?", cx:0.2, cy:0.86, box:{x:0.03, y:0.82, w:0.36, h:0.07}, areas:[{x:0.02, y:0.80, w:0.96, h:0.09}], focus:{x:0.02, y:0.81, w:0.40, h:0.08}, title:"A bridge inside the bridge", body:"Along the bottom there's a whole little picture of its own: a bridge seen from far away, stretching across the river toward the glittering lights of the city. Old church altarpieces often had a row of small pictures like this along the bottom."},
      {find:"Can you count the glowing circles along the very bottom?", cx:0.5, cy:0.955, box:{x:0.0, y:0.92, w:1.0, h:0.07}, title:"A row of lights", body:"Did you count ten? They glow like lamps, or jewels, or the lights along the front of a stage. A grand finale for the whole painting."},
      {find:"Paint on one side of the bridge, and watch what happens on the other side!", cx:0.5, cy:0.27, box:{x:0.04, y:0.03, w:0.92, h:0.48},
        paint:{ look:"glow", check:"any", mirror:true, brushes:[0.012, 0.03, 0.06], brush:1,
          colors:[{name:"Blue", hex:"#3983bd"}, {name:"Teal", hex:"#2fa59e"}, {name:"Gold", hex:"#e4c017"}, {name:"Red", hex:"#c15562"}, {name:"Silver", hex:"#c9cdce"}],
          say:{ good:"Look, both sides match! Your painting is balanced, just like Stella's bridge." } },
        title:"Both sides match", body:"Stella built his bridge like a giant church window: the left side and the right side are almost the same, like a reflection in a mirror. That balance makes the bridge feel calm, strong, and grand."}
    ],
    done:[
      "Joseph Stella came to New York from Italy when he was nineteen. The city amazed him: the noise, the lights, the steel. And nothing amazed him more than the Brooklyn Bridge.",
      "He loved to stand on the bridge alone at night, with the trains rumbling and the cables humming above him. He painted it again and again for more than twenty years. This one, from 1939, is called <em>The Brooklyn Bridge: Variation on an Old Theme</em>: an old favorite, played one more time, like a song.",
      "It's almost six feet tall, taller than most grown-ups, and it feels like an altar in a cathedral. When you see it at the Whitney, stand right in front of it, look up at the arches, and follow the silver strings down. Then, if you can, go and see the real bridge."
    ]
  },
  {
    id:"calder", museum:"whitney", onView:false, title:"Calder's Circus", artist:"Alexander Calder",
    kind:"sculpture",
    card:"Real miniature toys & recycled creatures.",
    subtitle:"A whole circus small enough to pack in a suitcase.",
    alt:"Calder's Circus by Alexander Calder: tiny wire and cloth performers around a little circus ring",
    meet:"Alexander Calder's father and grandfather were both sculptors. As a boy he made toys, and jewelry for his sister's dolls, out of bits of wire. Before he became an artist, he studied to be an engineer, so he knew how to make things move.",
    intro:"You've looked over the whole circus. Now let's find the performers. Every one of them was made by hand from bits and scraps.",
    src:"images/calder-circus.jpg", tiles:"images/calder-circus.jpg",
    music:"audio/over-the-waves.mp3",
    prompts:[
      "Just look. A whole circus is waiting for you: tents, a ring, and a crowd of tiny performers.",
      "Everything here is small enough to hold in your hand. Which one would you pick up first?",
      "Look closely at what they're made of. Can you spot wire, cloth, string, or a cork?",
      "Who looks like they're about to move? Find someone ready to swing, ride, or jump.",
      "If this circus could make a sound right now, what would you hear?"
    ],
    stops:[
      {find:"Can you find the acrobats hanging high above the ring?", cx:0.47, cy:0.34, box:{x:0.36, y:0.27, w:0.24, h:0.14}, title:"The flying acrobats", body:"Up on the high wires, tiny acrobats dangle from their trapezes, with a net waiting underneath in case anyone falls. Calder bent their bodies out of wire so they could really swing. When he put on the show, he moved them with his own hands while the audience held its breath."},
      {find:"Can you find the ringmaster in his tall black top hat?", cx:0.372, cy:0.6, box:{x:0.34, y:0.555, w:0.07, h:0.1}, title:"The ringmaster", body:"Every circus needs someone to shout, 'Ladies and gentlemen!' This little man in the top hat runs the show. But the real ringmaster was Calder himself. He knelt on the floor, moved every figure, and announced each act in English or French."},
      {find:"Can you find a creature whose head is made from a cork?", cx:0.535, cy:0.75, box:{x:0.5, y:0.7, w:0.075, h:0.1}, title:"A creature made of corks", body:"Its head is a real cork, the kind that plugs a bottle, with two curly wire horns poked into it. Is it a bull? A goat? Calder could find an animal hiding in almost anything: a cork, a button, a bottle cap, a bit of rubber hose."},
      {find:"Can you find someone with big, fluffy legs?", cx:0.635, cy:0.67, box:{x:0.595, y:0.59, w:0.08, h:0.17}, title:"Fluffy legs", body:"Those shaggy legs look like woolly chaps, the furry leggings cowboys wore on cold days, and that long wire could be his lasso. Calder didn't try to make his performers look real. He made them look fun, and ready to move."},
      {find:"Can you find the musician with a giant horn?", cx:0.845, cy:0.71, box:{x:0.79, y:0.6, w:0.12, h:0.22}, title:"The big horn", body:"A huge horn curls around this musician, and a long hose loops all over the floor. That hose is real rubber tubing. Calder's circus had sound, too: he brought whistles, noisemakers, and records, and the audience got to make noise along with him."},
      {find:"Can you find a tiny street lamp with a sign on it?", cx:0.09, cy:0.7, box:{x:0.05, y:0.6, w:0.09, h:0.23}, title:"ONE WAY", body:"Read the little sign: ONE WAY! Calder made a whole street lamp out of wire and metal, like one you'd pass on a city sidewalk. Even the scenery in this circus is homemade."},
      {find:"Can you find a tiny American flag?", cx:0.385, cy:0.7, box:{x:0.355, y:0.64, w:0.06, h:0.13}, title:"A little piece of home", body:"Calder was an American who moved to Paris in 1926, and that's where he built this circus. Somebody in the show is proudly waving the Stars and Stripes."},
      {find:"These are Calder's trapeze artists. He made them from wire, corks and scraps of cloth, and at his shows they really swung! Let's make a new one.", cx:0.48, cy:0.36, box:{x:0.355, y:0.255, w:0.25, h:0.21},
        stickers:{ area:{x:0.3945, y:0.325, w:0.075, h:0.14}, jitter:0.05, turn:45, lightTray:true,
          word:["piece", "pieces"], start:"Pick a piece, then tap to place it.", outside:"Build it on the bar, right here!",
          done:"Look at them swing!",
          // the photo with Calder's own (tiny, side-on) trapeze artists painted out; crisp cut-outs of them hang in their place
          ground:{src:"images/calder-trapeze-cleared.jpg", x:0.36, y:0.2699, w:0.24, h:0.1696},
          scene:{ buildBox:{x:0.3945, y:0.325, w:0.075, h:0.14}, wash:0.5,
            showSay:"Look how each one hangs from its bar.",
            buildFind:"Build a trapeze artist on the bar! Pick a piece and tap to put it on, or pick the wire and draw with your finger. Tap ↻ Turn to turn the last piece.",
            sprites:[
              {src:"images/calder-trapeze/left.webp", pivot:[0.386,0.299], x:0.3736, y:0.3625, w:0.0244, h:0.0593, wires:[0.0385,0.9756]},
              {src:"images/calder-trapeze/middle.webp", pivot:[0.478,0.286], x:0.4608, y:0.3261, w:0.0277, h:0.0752, wires:[0.2595,0.983]},
              {src:"images/calder-trapeze/right.webp", pivot:[0.565,0.276], x:0.5549, y:0.3338, w:0.021, h:0.0685, wires:[0.044,0.9168]} ],
            bar:{ pivot:[0.432, 0.2925], drop:0.0625, w:0.0225 },
            swing:{ amp:12, idle:2.5, periods:[2.6, 2.9, 2.4], kid:2.75 } },
          set:[
            {id:"cork", name:"Cork", src:"images/stickers/calder/cork.png", w:16, h:25, ax:0.5, ay:0.5, spin:4},
            {id:"bead", name:"Wooden bead", src:"images/stickers/calder/bead.png", w:12, h:12, ax:0.5, ay:0.5, spin:0},
            {id:"arm", name:"Wire arm with a hook", src:"images/stickers/calder/arm.png", w:9, h:30, ax:0.5, ay:0.5, spin:0},
            {id:"leg", name:"Bent wire leg", src:"images/stickers/calder/leg.png", w:12, h:32, ax:0.5, ay:0.5, spin:0},
            {id:"spring", name:"Wire spring", src:"images/stickers/calder/spring.png", w:7.5, h:30, ax:0.5, ay:0.5, spin:0},
            {id:"curl", name:"Wire curl", src:"images/stickers/calder/curl.png", w:14, h:14, ax:0.5, ay:0.5, spin:30},
            {id:"felt", name:"Red felt", src:"images/stickers/calder/felt.png", w:18, h:15, ax:0.5, ay:0.5, spin:20},
            {id:"draw", name:"Draw with wire", src:"images/stickers/calder/draw-wire.png", draw:{ w:1.5, color:"#2f2f33" } } ] },
        title:"A circus from the junk drawer", body:"Calder made his whole circus from things most people throw away: wire, corks, buttons, bottle caps, and scraps of cloth and leather. He bent the wire with pliers, like drawing a picture with one long line right in the air, and the performers really worked. He would crouch beside the ring and make the acrobats swing and fly for an audience of friends!"}
    ],
    done:[
      "Here's the secret: Calder's Circus was a real show. In Paris, around 1926, a young American named Alexander Calder started making tiny performers out of wire, cloth, cork, string, buttons, and bottle caps. Then he invited friends over to watch.",
      "Guests sat on crates, munched peanuts, and blew on noisemakers while Calder knelt on the floor and made everything move. A show could last two hours. Famous artists came to watch, and the circus kept growing until it filled five suitcases.",
      "Calder never stopped wanting art to move. A few years later he invented the mobile, a sculpture that hangs and drifts in the air. It all started here. When you see the circus at the Whitney, find the acrobats on their trapezes, the ringmaster's top hat, and the creature with a cork for a head."
    ]
  },
  {
    id:"pippin", museum:"whitney", onView:false, title:"The Buffalo Hunt", artist:"Horace Pippin",
    card:"Charging herds & snow pillows on branches.",
    subtitle:"A snowstorm, a dark forest, and something big on the run.",
    alt:"The Buffalo Hunt by Horace Pippin: dark buffalo charge through deep snow beside a bare tree in a blizzard",
    meet:"Horace Pippin grew up in a small town in New York State. When he was a boy, he won a box of crayons and some paints in a drawing contest, and he never stopped making pictures. He never went to art school. He taught himself.",
    intro:"You've felt the storm. Now let's look closer at what's happening out there in the snow.",
    src:"images/buffalo-hunt.jpg", tiles:"images/buffalo-hunt.jpg",
    music:"audio/new-world-largo.mp3",
    prompts:[
      "Just look. Everything is black, white, and gray. Brrr. Feel how cold it is.",
      "See all the little slanting lines? That's snow blowing sideways in the wind.",
      "Something big is moving fast through the snow. Find it, and follow it with your eyes.",
      "Which way is the wind blowing? Look at the trees and bushes to find out.",
      "Are you safe and warm, watching? Or are you out there in the storm?"
    ],
    stops:[
      {find:"Can you find a buffalo charging through the snow with its head down?", cx:0.68, cy:0.74, box:{x:0.57, y:0.62, w:0.25, h:0.26}, title:"Head down, charging", body:"Here's the buffalo, a huge dark shape plowing through the snow with its head held low. Pippin painted it almost like a shadow, with hardly any details. That makes it look even bigger and faster, the way something looks when it rushes past you."},
      {find:"Is it alone? Find another buffalo right behind it.", cx:0.88, cy:0.72, box:{x:0.77, y:0.6, w:0.23, h:0.26}, title:"A herd on the run", body:"There's another one! Buffalo lived and ran together in herds. Pippin overlapped these two so closely that they almost melt into one giant dark shape, thundering across the white snow."},
      {find:"Can you find snow piled like pillows on the big tree's branches?", cx:0.08, cy:0.54, box:{x:0.0, y:0.45, w:0.2, h:0.2}, title:"Snow pillows", body:"Look at the branches near the trunk: thick, soft lumps of snow are piled on top of them like pillows. Pippin used his white paint thick and heavy, so you can almost feel how cold and wet it is."},
      {find:"Can you find little bushes being blown flat by the wind?", cx:0.66, cy:0.5, box:{x:0.55, y:0.4, w:0.23, h:0.19}, title:"Which way is the wind?", body:"These little bushes are all bent the same way, pushed by the wind. The snow streaks all slant the same way too. Pippin made the whole painting feel windy without ever painting the wind itself."},
      {find:"Can you find a tiny bare bush near the bottom?", cx:0.62, cy:0.9, box:{x:0.57, y:0.85, w:0.1, h:0.11}, title:"Hoofprints in the snow", body:"One little bush hangs on in the snow, right in the buffalo's path. Look at all the gray marks scattered around it. They could be hoofprints, left behind by the herd as it thundered past."},
      {find:"Can you find the painter's name, written in yellow?", cx:0.945, cy:0.975, box:{x:0.89, y:0.94, w:0.11, h:0.06}, title:"H. PIPPIN", body:"The only bright color in the whole painting is the artist's name: H. PIPPIN, in yellow letters down in the corner. It's like he's saying 'I made this' in the warmest color he had."},
      {find:"Pippin painted this whole snowstorm with black, white, and the grays in between. Squirt some black and white, mix a gray you like, tap it, and paint snow streaks across the dark rocks, all slanting the same way, like the wind!", cx:0.31, cy:0.53, box:{x:0.14, y:0.36, w:0.34, h:0.34},
        paint:{ look:"streak", check:"sameSlant", brushes:[0.008, 0.018, 0.035], brush:1,
          palette:{ tubes:[{name:"White", hex:"#f4f1e8"}, {name:"Black", hex:"#1e1d1c"}] },
          say:{ good:"Whoosh! All your snow is slanting the same way. Now it's windy!",
                mixed:"Your snow is swirling every which way! Try making every streak slant the same direction, like Pippin's.",
                more:"Paint a few more snow streaks, all slanting the same way." } },
        title:"Painting the wind", body:"You can't see wind. So how do you paint it? Pippin slanted every snow streak the same way, so your eyes feel the storm blowing across the whole picture. And look at his colors: almost nothing but black, white and gray. He mixed so many different grays that the snow, the sky and the rocks each feel different."}
    ],
    done:[
      "Horace Pippin painted this in 1933. He had never seen buffalo running across the snowy plains. He imagined the whole thing, the storm, the herd, the cold, and painted it so strongly that you can almost feel the wind.",
      "Pippin had to work hard to paint at all. He was a soldier in World War I, and his right arm was badly hurt. Afterward he painted by holding up his right hand with his left. He taught himself, one careful painting at a time, and became one of America's great artists.",
      "The Whitney bought The Buffalo Hunt in 1941. The museum says a shadowy hunter is hiding in it too. When you stand in front of it, look for him among the dark rocks. Then find the snow pillows and the bright yellow name."
    ]
  },
  {
    id:"manray", museum:"whitney", onView:false, title:"La Fortune", artist:"Man Ray",
    card:"A giant green billiard table in the desert.",
    subtitle:"Something is very strange here. Can you figure out what?",
    alt:"La Fortune by Man Ray: a long green billiard table stretches across a desert under brightly colored clouds",
    meet:"Man Ray grew up in Brooklyn, New York. His name was Emmanuel Radnitzky, but he made up a short new one for himself. He moved to Paris and made paintings, photographs and odd objects, and he loved playing games, especially chess.",
    intro:"You've looked at this strange dream. Now let's hunt for the clues.",
    src:"images/la-fortune.jpg", tiles:"images/la-fortune.jpg",
    music:"audio/meditation.mp3",
    prompts:[
      "Just look. Something in this painting is very, very strange. What is it?",
      "Where would you usually see a table like this? Where is it now?",
      "Look at the clouds. What colors are they? Have you ever seen clouds like that?",
      "Is the table sitting on the ground, or tipping up into the sky? Look again.",
      "Make up a story: how did this table get here, and who's coming to play?"
    ],
    stops:[
      {find:"Can you find the one red ball?", cx:0.371, cy:0.754, box:{x:0.33, y:0.72, w:0.08, h:0.07}, title:"The red ball", body:"In billiards, you hit the balls with a long stick called a cue and try to knock them into each other. One red ball and two white ones: that's a real game. But who could possibly play on a table this long?"},
      {find:"Can you find the white ball that has rolled the farthest away?", cx:0.633, cy:0.551, box:{x:0.6, y:0.52, w:0.07, h:0.06}, title:"So far away", body:"This ball is way down at the far end. The table is so long it seems to stretch all the way to the mountains, like a green road. Nobody's arm is long enough for this shot!"},
      {find:"This table has legs, but you can only see one. Can you find it?", cx:0.775, cy:0.73, box:{x:0.73, y:0.54, w:0.09, h:0.37}, title:"One leg on the ground", body:"The fancy carved leg holds the table up, but the table tilts so far it looks like it could lift off into the sky. Man Ray loved putting ordinary things where they don't belong, just to see what our minds would do."},
      {find:"Can you find a cloud that's the same green as the table?", cx:0.3, cy:0.37, box:{x:0.1, y:0.29, w:0.36, h:0.14}, title:"A green cloud", body:"The clouds look like big blobs of paint squeezed out on an artist's palette: red, orange, blue, yellow, and green, the very same green as the table. In a dream, things can match that don't belong together."},
      {find:"Can you find the faraway blue mountains?", cx:0.18, cy:0.6, box:{x:0.0, y:0.56, w:0.36, h:0.09}, areas:[{x:0.0, y:0.56, w:0.36, h:0.09},{x:0.77, y:0.57, w:0.23, h:0.07}], focus:{x:0.0, y:0.55, w:0.36, h:0.11}, hint:"far away, along the yellow sky", title:"The edge of the desert", body:"Far, far away, blue mountains line the horizon, and the ground in between is flat and empty. It's a desert, the last place you'd expect to find a billiard table. That's exactly why Man Ray put it there."},
      {find:"The artist wrote the painting's name right on it. Can you find it?", cx:0.04, cy:0.95, box:{x:0.0, y:0.92, w:0.1, h:0.06}, title:"La Fortune", body:"In the corner it says La Fortune, French for fortune, or luck. Billiards takes skill, but also a bit of luck: one bounce can change everything. Now look in the other corner. Man Ray signed his name there, with the year: 1938."}
    ],
    done:[
      "Man Ray was an American artist who moved to Paris and joined a group of artists called the Surrealists. They wanted to paint the way things look in dreams: real objects in impossible places.",
      "Here, an ordinary game table floats in an empty desert under a sky full of rainbow clouds. None of it makes sense, and that's the point. Your brain keeps trying to solve the riddle, so you keep on looking.",
      "Man Ray is most famous as a photographer, but he painted La Fortune in 1938. When you see it at the Whitney, find the red ball, count the colored clouds, and come up with your own answer to the riddle."
    ]
  },

  {
    id:"thursby", museum:"bruce", title:"Mrs. Charles Thursby", artist:"John Singer Sargent", role:"Identity",
    card:"A lady on the edge of her seat, hands on her hips, ready to jump up.",
    subtitle:"A bold pose, a purple bow, and two eyebrows that say a lot.",
    alt:"Mrs. Charles Thursby by John Singer Sargent: a woman in a dark striped jacket and a deep red skirt sits forward on the edge of a white armchair, hands on her hips, one foot on a footstool, looking straight at us",
    meet:"John Singer Sargent was an American who grew up traveling all over Europe with his family. He became the most popular portrait painter of his time. Rich and famous people in London, Paris and New York lined up to have him paint them.",
    intro:"You've met Mrs. Thursby. Now let's look closely, from her shoes to her eyebrows.",
    src:"images/mrs-charles-thursby.jpg", tiles:"images/mrs-charles-thursby.dzi", thumbPos:"50% 26%",
    music:"audio/study-in-velvet-and-ivory.mp3",
    prompts:[
      "Just look. This is Mrs. Thursby. She has been looking back at people for more than a hundred years.",
      "How is she sitting? Is she resting, or is she about to jump up?",
      "Try her pose! Sit on the edge of your seat, hands on your hips, one foot forward. How do you feel?",
      "Look at her face. If she could talk, what would she say to you?",
      "Now look at the room around her. Which parts are sharp and clear? Which parts are quick and blurry?"
    ],
    stops:[
      {find:"Can you find her purple bow?", cx:0.4993, cy:0.4568, box:{x:0.4394, y:0.4166, w:0.1297, h:0.0904}, title:"One bright spot", body:"Almost everything Mrs. Thursby wears is dark: a striped jacket and a deep red skirt. Then, right in the middle, a splash of purple! Sargent knew your eye would jump straight to it."},
      {find:"Can you find the hand with a ring on it?", cx:0.649, cy:0.5571, box:{x:0.5891, y:0.522, w:0.1198, h:0.0753}, title:"Hands on her hips", body:"Both of her hands are on her hips, with her elbows poking out. Try it! How does it make you feel? Bossy? Brave? Ready for anything?"},
      {find:"Can you find the little footstool?", cx:0.664, cy:0.9185, box:{x:0.4993, y:0.8583, w:0.3293, h:0.1255}, title:"Ready to go", body:"One foot is up on a footstool, and she's sitting right on the edge of her chair. She isn't leaning back to rest. She looks like she might jump up any second. Where do you think she wants to go?"},
      {find:"Can you find the long chain hanging from her neck?", cx:0.4793, cy:0.4618, box:{x:0.3596, y:0.3513, w:0.2395, h:0.2409}, areas:[{poly:[[0.3945,0.3634],[0.4394,0.3634],[0.4244,0.4517],[0.4095,0.527],[0.3696,0.527],[0.3795,0.4417]]},{x:0.5312, y:0.3634, w:0.0449, h:0.2209}], hint:"on both sides of her purple bow", title:"A long, long chain", body:"The chain loops around her neck and hangs all the way down to her waist. Look closely at how Sargent painted it: not link by link, but with quick little dashes of light paint."},
      {find:"Can you find the white flowers on the curtain?", cx:0.7588, cy:0.1004, box:{x:0.659, y:0, w:0.2395, h:0.261}, hint:"up high, on the right", title:"Flowers in a hurry", body:"From far away they're flowers. Up close, each one is only a few dabs of white paint! Sargent painted the room fast and loose, so that your eyes go to Mrs. Thursby instead."},
      {find:"Sargent signed his name on this painting. Can you find it?", cx:0.1999, cy:0.018, box:{x:0.0003, y:0, w:0.4192, h:0.0703}, areas:[{x:0.0203, y:0, w:0.3593, h:0.0402}], hint:"way up at the top, on the left", title:"John S. Sargent", body:"There it is, in the top corner, in dark paint on a dark wall: John S. Sargent. It almost hides in the shadows. He signed it with the same quick, loopy strokes he used for everything else."},
      {find:"Move her eyebrows! Drag them up or down, or tap a pair below. Pinch to look closer. How does her face change?", cx:0.4893, cy:0.3052, box:{x:0.3646, y:0.2389, w:0.2495, h:0.1325},
        face:{ real:"Sargent's", back:"Put them back", rest:"These are the eyebrows Sargent painted.",
          // comparing steps back to the whole painting; the divider rests just right of her face
          whole:{ split:0.6, ask:"What feeling did Sargent give her?" },
          ask:["How does she feel now?", "What is she thinking now?", "What would she say now?"],
          // bare skin for the place the eyebrows were painted
          erase:{src:"images/thursby-brow-erase.png", x:0.4146, y:0.2959, w:0.1071, h:0.0127},
          up:0.0082, down:0.0022,
          // Sargent's two eyebrows (each built of many small brushstrokes): the one on our left, then the one on our right
          parts:[ {src:"images/thursby-brow-l.png", x:0.4161, y:0.2967, w:0.0443, h:0.0075, inner:"right", line:[0.783,0.477,0.578]},
                  {src:"images/thursby-brow-r.png", x:0.4702, y:0.3005, w:0.0503, h:0.0077, inner:"left", line:[0.488,0.439,0.613]} ],
          // shapes to try: both up and arched; inner ends down; inner ends up; one up and one down
          presets:[ [[0.75,1,0.6],[0.75,1,0.6]], [[-1,-0.35,0.55],[-1,-0.35,0.55]], [[0.85,0.3,-0.7],[0.85,0.3,-0.7]], [[0.5,0.9,0.6],[-0.8,-0.6,-0.3]] ] },
        title:"Sargent's choice", body:"You made her surprised, grumpy, worried. Sargent could have painted any of those. Instead he kept her eyebrows quiet and let her whole body do the talking. Slide across her face. What feeling did Sargent give her?"}
    ],
    done:[
      "John Singer Sargent painted Mrs. Charles Thursby around 1898. Her first name was Alice. The painting is six and a half feet tall, so she's just about life-size.",
      "Back then, most ladies in portraits sat still and looked calm. Alice leans forward with her hands on her hips, as if she can't wait to get going. People had a name for women like her: New Women. Busy, bold, and sure of themselves.",
      "At the Bruce, look for the room called Identity. Its wall asks two questions: How do you see yourself? How do you want others to see you? What do you think Alice would say? Then find the big, sparkly portrait near her, Isn't She Lovely, Tracey Norman. How are the two women alike?"
    ]
  },

  {
    id:"thomas", museum:"bruce", title:"Isn't She Lovely, Tracey Norman", artist:"Mickalene Thomas", role:"Identity",
    card:"A famous model in a room full of patterns, rhinestones and color.",
    subtitle:"A room made of patterns, and a woman who knows who she is.",
    alt:"Isn't She Lovely, Tracey Norman by Mickalene Thomas: a woman in a black one-shoulder dress sits on a white wicker stool beside a patterned armchair, with a little dog at her feet, in a room of bright color blocks, wallpapers and black-and-white pictures",
    meet:"Mickalene Thomas grew up in New Jersey and makes her art in New York. Her own mother was a model, and was the first person she loved to make pictures of. The Newark Museum asked her to make this portrait of Tracey Norman, who grew up in Newark.",
    intro:"You've met Tracey. Now let's look closely at all the pieces of her room.",
    src:"images/isnt-she-lovely.jpg", tiles:"images/isnt-she-lovely.jpg", thumbPos:"60% 25%",
    music:"audio/isnt-she-lovely-bossa.mp3?v=2",   // v=2: the softer mix, so a phone doesn't replay the copy it saved
    prompts:[
      "Just look. This is Tracey Norman, sitting in a room full of color.",
      "How many different patterns can you count? Stripes, flowers, checks, zigzags...",
      "Look for sparkles. Parts of this painting are covered in tiny rhinestones!",
      "How is Tracey sitting? How do you think she feels?",
      "If you could step into this room, which spot would you sit in?"
    ],
    stops:[
      {find:"Look for sparkles! Can you find her shiny necklace?", cx:0.61, cy:0.22, box:{x:0.55, y:0.16, w:0.13, h:0.11}, title:"Real rhinestones", body:"Her necklace is made of real rhinestones, glued right onto the painting! Thomas uses them all over: look along the edges of her dress and the chair. In the museum, they sparkle as you walk past."},
      {find:"Can you find the little dog?", cx:0.68, cy:0.85, box:{x:0.6, y:0.72, w:0.16, h:0.28}, title:"A black-and-white friend", body:"A fluffy little dog sits by her feet. Look: the dog is black and white, like an old photograph, even though the room around it is full of color."},
      {find:"Can you find the white stool she's sitting on?", cx:0.575, cy:0.7, box:{x:0.48, y:0.58, w:0.2, h:0.34}, title:"Woven like a basket", body:"Tracey sits on a little wicker stool, woven like a basket. It's black and white too, like the dog. Thomas paints some things to look like old black-and-white photos, right next to bright, flat color."},
      {find:"Find a pattern that looks like wallpaper from long ago.", cx:0.11, cy:0.29, box:{x:0.035, y:0.08, w:0.14, h:0.42}, title:"Groovy waves", body:"Orange and brown waves, just like the wallpaper in lots of homes in the 1970s. That's when Tracey Norman was a famous model. Thomas fills her rooms with patterns from the homes she grew up in."},
      {find:"Can you find a pillow made of lots of different patterns?", cx:0.89, cy:0.45, box:{x:0.79, y:0.33, w:0.21, h:0.3}, title:"Patterns on patterns", body:"Plaid, checks, stripes and spots, all on one pillow, on a chair covered in even more patterns! Thomas cuts and pieces things together, like a quilt or a collage."},
      {find:"Some parts of the room are like black-and-white photos. Can you find the leaves?", cx:0.87, cy:0.15, box:{x:0.73, y:0.0, w:0.27, h:0.34}, areas:[{x:0.74, y:0.0, w:0.26, h:0.3},{poly:[[0.16,0.62],[0.25,0.55],[0.31,0.53],[0.3,0.94],[0.16,0.97]]}], focus:{x:0.73, y:0.0, w:0.27, h:0.34}, hint:"in the top right corner, or on the bottom of her dress", title:"Like an old photo", body:"The leaves in the corner look like a black-and-white photo, set into all that bright color. There are more on the bottom of her long dress. Thomas builds her pictures like a collage, out of lots of pieces: blocks of color, patterns, photo-like patches and rhinestones."},
      {find:"Thomas builds her backgrounds patch by patch. Your turn! Pick a wallpaper, then draw a shape on the wall to cover it. Tap a patch to change it.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        collage:{ figure:"images/isnt-she-lovely-figure.webp", real:"Thomas's",
          // Thomas's own patterns from this painting (tiles at the painting's scale), then a plaid, wood paneling and flat colors
          wallpapers:[ {name:"Groovy waves", src:"images/thomas-wallpapers/waves.jpg"}, {name:"Gold flowers", src:"images/thomas-wallpapers/damask.jpg"},
                       {name:"Blue swirls", src:"images/thomas-wallpapers/paisley.jpg"}, {name:"Zigzags", src:"images/thomas-wallpapers/zigzag.jpg"},
                       {name:"Leaves", src:"images/thomas-wallpapers/leaves.jpg"}, {name:"Plaid", src:"images/thomas-wallpapers/plaid.jpg"},
                       {name:"Wood", src:"images/thomas-wallpapers/wood.jpg"},
                       {name:"Pink", color:"#d652b9"}, {name:"Sky blue", color:"#6ec1ec"}, {name:"Yellow", color:"#f1d23a"}, {name:"Red", color:"#e43a3f"} ] },
        title:"Your room for Tracey", body:"Slide across to see Thomas's room. She chose every patch: bright blocks of color, patterns from the 1970s, black-and-white patches like old photos. Each one says something about Tracey and the world she grew up in. What does your room say about her?"}
    ],
    done:[
      "Mickalene Thomas made Isn't She Lovely, Tracey Norman in 2022, with paint and rhinestones, all put together like a collage. It is eight feet wide!",
      "Tracey Norman grew up in Newark, New Jersey, and became a famous model in the 1970s. Her face was on boxes of hair color in stores all over the country. She was one of the first Black transgender models, and today she is celebrated for being exactly who she is.",
      "At the Bruce, find her in the room called Identity, near Mrs. Charles Thursby. Two women, painted 125 years apart, both sitting in a way that says: here I am. Stand between them. What's the same? What's different?"
    ]
  },

  {
    id:"arch", museum:"bruce", title:"The Arch of Titus", artist:"George Healy, Frederic Church and Jervis McEntee", meetLabel:"Meet the artists",
    card:"An ancient arch in Rome, a poet and his daughter, and three painters who painted themselves.",
    subtitle:"Three friends, one canvas, and a doorway two thousand years old.",
    alt:"The Arch of Titus by George Healy, Frederic Church and Jervis McEntee: a huge carved Roman arch with the Colosseum seen through it, a man and a girl standing beneath it, and three men in dark coats at the right, one of them sketching",
    meet:"Three American friends painted this together in Rome, in 1871. George Healy painted portraits. Frederic Church and Jervis McEntee painted landscapes. Each one did the part he was best at, and then they painted themselves into the picture!",
    intro:"You've stood under the arch. Now let's find who else is there.",
    src:"images/arch-of-titus.jpg", tiles:"images/arch-of-titus.jpg", thumbPos:"50% 75%",
    music:"audio/capriccio-italien.mp3",
    prompts:[
      "Just look. You're standing in Rome, under a stone arch that is almost two thousand years old.",
      "Look up. How big is the arch compared to the people?",
      "Look through the arch. What can you see far away?",
      "Where is the sunlight? Where are the shadows?",
      "Who do you think these people are? What are they doing here?"
    ],
    stops:[
      {find:"Look through the arch. Can you find a huge round building, far away?", cx:0.58, cy:0.64, box:{x:0.38, y:0.56, w:0.4, h:0.17}, title:"The Colosseum", body:"That's the Colosseum, a giant stadium where the ancient Romans watched shows and contests. It was already very old when this was painted, and you can still visit it today."},
      {find:"Can you find a man in a tall hat and a girl in a pink dress?", cx:0.4, cy:0.77, box:{x:0.31, y:0.68, w:0.17, h:0.18}, title:"A poet and his daughter", body:"The man is Henry Wadsworth Longfellow, one of the most famous American poets of his time, out for a walk with his daughter Edith. They were visiting Rome too, far from their home in Massachusetts."},
      {find:"Can you find horses carved into the stone?", cx:0.23, cy:0.56, box:{x:0.08, y:0.48, w:0.3, h:0.16}, title:"A picture made of stone", body:"The Romans carved pictures right into the arch: horses pulling a chariot in a victory parade. The arch was built to celebrate an emperor named Titus."},
      {find:"Look up inside the arch. Can you find the rows of little square boxes?", cx:0.42, cy:0.27, box:{x:0.1, y:0.13, w:0.7, h:0.3}, title:"A ceiling of squares", body:"The curved ceiling is carved into rows of squares, each with a stone flower inside. Look how carefully the painters showed every one, getting smaller as the arch curves away."},
      {find:"Can you find someone drawing?", cx:0.72, cy:0.85, box:{x:0.62, y:0.73, w:0.25, h:0.25}, title:"The sketcher", body:"That's Frederic Church, one of the three painters, sitting with his sketchbook and drawing the arch. Artists often drew outdoors first, then made the big painting later in a studio."},
      {find:"Two more painters are watching him. Can you find the one with a big red beard?", cx:0.87, cy:0.8, box:{x:0.76, y:0.64, w:0.2, h:0.2}, title:"Three painters in their own painting", body:"He's pointing at the drawing, and the third painter leans in close to see it. All three of them put themselves in the painting, like signing it with their faces."},
      {find:"Now you're the painter! What should we see through the arch? Slide the view until you like it.", cx:0.57, cy:0.57, box:{x:0.24, y:0.28, w:0.66, h:0.58},
        through:{ view:"images/arch-of-titus-view.jpg", mask:"images/arch-of-titus-opening.png", box:{x:0.3545, y:0.2938, w:0.4431, h:0.5191}, top:0.289, h:0.5283,
          start:0.1275, same:0.4585, sameSay:"Whoa, you picked the same view they did!", real:"The painters'" },
        title:"What's through the arch?", body:"Slide across to see what the painters chose: the Colosseum, one old ruin inside another. Trees would make it a picture about a garden, and rooftops a picture about a city. Which one feels oldest? (The wide view is make-believe. We made it up so you could choose.)"}
    ],
    done:[
      "The Arch of Titus was painted in 1871 by three American artists working together in Rome. It's unusual for painters to share one canvas, but these three were good friends.",
      "Back then, many American artists sailed across the ocean to Italy to study the old buildings and the famous paintings there. This picture is a bit like a postcard home: look where we are, and look who we met!",
      "At the Bruce, stand back and see how tall the arch is. Then step close and find the poet, his daughter, and the three painters."
    ]
  },

  {
    id:"davis", museum:"bruce", title:"Place des Vosges No. 1", artist:"Stuart Davis",
    card:"A square in Paris turned into flat, bright blocks of color.",
    subtitle:"Pink, lilac, red and yellow: a Paris square made simple.",
    alt:"Place des Vosges No. 1 by Stuart Davis: a row of buildings around an empty gray square, painted as flat blocks of white, pink, lilac, red and yellow with thin black lines for windows and arches",
    meet:"Stuart Davis was an American painter who loved jazz music, city signs and bright color. In 1928 he sailed to Paris and stayed for more than a year. He painted its old streets and squares as flat, cheerful shapes.",
    intro:"You've looked across the square. Now let's find the little things Davis kept.",
    src:"images/place-des-vosges.jpg", tiles:"images/place-des-vosges.jpg",
    music:"audio/american-in-paris.mp3",
    prompts:[
      "Just look. This is a square in Paris, France, on a sunny day.",
      "How many colors can you count on the buildings?",
      "Look at the windows and doors. How did the artist make them?",
      "Is anybody here? Where do you think everyone went?",
      "If you lived here, which building would be yours?"
    ],
    stops:[
      {find:"Can you find a tall red shape with squiggles on it?", cx:0.92, cy:0.76, box:{x:0.86, y:0.63, w:0.11, h:0.26}, title:"A splash of red", body:"It might be a sign or a poster stand. Davis loved the signs and posters on city streets. He didn't copy the words. He turned them into squiggles."},
      {find:"Can you find a green door?", cx:0.775, cy:0.655, box:{x:0.73, y:0.59, w:0.09, h:0.12}, title:"One green door", body:"All the other doorways are just thin black lines. Only this one is filled with green. Why do you think Davis chose this door?"},
      {find:"Can you find a little blue sign with letters?", cx:0.925, cy:0.622, box:{x:0.87, y:0.59, w:0.11, h:0.07}, title:"A street sign", body:"A tiny blue sign with white letters, just like the real street signs in Paris. It's one of the few places Davis used blue, besides the sky."},
      {find:"Can you find a balcony that looks like a see-through box?", cx:0.14, cy:0.52, box:{x:0.03, y:0.46, w:0.22, h:0.12}, title:"Drawn, not painted", body:"Davis drew the balcony with a few black lines, and you can see right through it! He liked to draw on top of his colors, the way you might with a marker."},
      {find:"Can you find a chimney on a roof?", cx:0.825, cy:0.06, box:{x:0.78, y:0.01, w:0.09, h:0.11}, title:"Up on the roof", body:"One skinny chimney pokes up into the blue sky. The roofs are flat gray shapes with little windows drawn on, like a row of hats."},
      {find:"One building wears a pattern of yellow lines. Can you find it?", cx:0.8, cy:0.4, box:{x:0.62, y:0.26, w:0.35, h:0.3}, title:"Bricks, the quick way", body:"The real buildings in this square are made of red brick with pale stone stripes. Davis didn't paint every brick. A few yellow lines are enough to say: brick!"},
      {find:"Davis chose every color. Now you choose! Pick a color, then tap any shape to fill it.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        fill:{ map:"images/place-des-vosges-map.png", real:"Davis's",
          colors:["#e58fb0","#d9c3e6","#c8393b","#f1e58f","#d9a04e","#7fb6d9","#9aa0a6","#f4f1ea","#2f9e77","#f08a2e","#6a4fb3","#2a2f38"] },
        title:"Your square", body:"Slide across to see Davis's colors. The real square is all red brick and gray stone. Davis gave every building its own color instead: pink, lilac, red, yellow. How does your square feel? How does his?"}
    ],
    done:[
      "Stuart Davis painted Place des Vosges No. 1 in 1928, during his stay in Paris. The Place des Vosges is a real square, more than 400 years old, and you can still walk around it today.",
      "The real buildings all match: red brick, gray roofs, stone arches. Davis kept the shapes but changed the colors, and he left out the people, the trees and the fountain. He painted how the square felt to him: bright, simple and sunny.",
      "At the Bruce, it hangs near the big, shadowy Arch of Titus. Two trips to Europe, about sixty years apart. Look from one to the other. Which place would you rather visit?"
    ]
  },
  {
    id:"bierstadt", museum:"bruce", title:"Lake at Franconia Notch, White Mountains", artist:"Albert Bierstadt",
    card:"A still mountain lake, tall pine trees, and one small visitor on the shore.",
    subtitle:"A quiet lake in the mountains of New Hampshire.",
    alt:"Lake at Franconia Notch, White Mountains by Albert Bierstadt: a calm lake between wooded mountains under a pale sky, tall dark pine trees on the right, and a small deer standing on the rocky shore in front",
    meet:"Albert Bierstadt was born in Germany and grew up in Massachusetts. He became famous for huge paintings of the mountains out West, some as wide as a classroom wall. His two brothers were photographers, and they took pictures of these same mountains in New Hampshire.",
    intro:"You've stood by the lake for a while. Now let's look closely along the shore.",
    src:"images/lake-at-franconia-notch.jpg", tiles:"images/lake-at-franconia-notch.jpg",
    music:"audio/moldau.mp3", musicStart:45,
    prompts:[
      "Just look. This is a lake high in the mountains, on a very still day.",
      "Listen with your eyes. Is this place loud or quiet?",
      "Find where the mountains meet the water. Can you tell where the real ones stop and the reflection starts?",
      "Look at the light. What time of day do you think it is?",
      "If you could step into this painting, where would you stand? What would you hear?"
    ],
    stops:[
      {find:"Can you find an animal by the water?", cx:0.6, cy:0.86, box:{x:0.565, y:0.8, w:0.075, h:0.105}, title:"One small deer", body:"A deer has come down to the lake for a drink. It's the only living creature in the whole painting, and it's tiny! Next to it, the trees and mountains look enormous. Bierstadt put it there to show you how big everything else is."},
      {find:"Can you find the rocky shore at the very bottom?", cx:0.56, cy:0.94, box:{x:0.34, y:0.88, w:0.5, h:0.12}, title:"Where you're standing", body:"This is your spot. Bierstadt puts you down low, right at the water's edge, so you have to look up at the mountains. How small do you feel standing here?"},
      {find:"Find the place where your eye can travel the deepest into the painting.", cx:0.665, cy:0.49, box:{x:0.6, y:0.4, w:0.14, h:0.18}, title:"Through the notch", body:"The two mountainsides slope down into a V, and your eye slides right through it, far, far away. A gap between mountains like this is called a notch. That's how Franconia Notch got its name."},
      {find:"Can you find the mountains a second time?", cx:0.3, cy:0.76, box:{x:0.02, y:0.66, w:0.56, h:0.22}, title:"Upside down", body:"The lake is so still it works like a mirror. The mountains, the sky and the trees show up again, upside down in the water. Now the mountains look twice as tall!"},
      {find:"Can you find one tree that has turned gold?", cx:0.885, cy:0.41, box:{x:0.855, y:0.33, w:0.065, h:0.16}, title:"A touch of fall", body:"Most of the trees are dark pines, but this one is turning yellow. It tells you the season: early fall in the mountains, when the leaves start to change."},
      {find:"Look at the trees. Draw a circle around some trees that are close to you.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"zone", zones:[{x:0.74, y:0.08, w:0.26, h:0.66}], hint:{x:0.87, y:0.46},
          start:"Draw a circle with your finger around trees that are close.",
          say:{ good:"Yes! You can almost count the branches.", miss:"Hmm, those look far away. Look for trees where you can see every branch.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just a few close trees." } },
        title:"Close: big, dark and sharp", body:"Trees close to you are tall and dark, and Bierstadt painted their branches and needles one by one. You could almost count them."},
      {find:"Now draw a circle around some trees that are far, far away.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"zone", zones:[{x:0.26, y:0.36, w:0.42, h:0.26}, {x:0.56, y:0.3, w:0.2, h:0.33}], hint:{x:0.5, y:0.48},
          start:"Draw a circle with your finger around trees that are far away.",
          say:{ good:"Yes! Way, way off in the distance.", miss:"Those look pretty close. Look deep into the painting, where the mountains turn pale and soft.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just a few far-away trees." } },
        title:"Far: pale, soft and blue", body:"Far-away trees melt into a smooth blur, and they turn paler and bluer, because there's so much air between you and them. Bierstadt used this trick to push the mountains far back, and that makes them feel huge."},
      {find:"Now you be the artist! Drag the deer anywhere and make it any size you like. Try a giant deer on top of a mountain!", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        deer:{ sprite:"images/bierstadt-deer.png?v=2", bg:"images/lake-at-franconia-notch-nodeer.jpg", box:{x:0.5667, y:0.8075, w:0.068, h:0.1002}, min:0.5, max:9, real:"Bierstadt's" },
        title:"Why such a little deer?", body:"Slide across to see Bierstadt's deer. With a giant deer, the mountains shrink into hills and the lake turns into a puddle. Bierstadt chose a tiny one, so the mountains look enormous, and you feel small standing in front of them. Which one feels more like really being there?"}
    ],
    done:[
      "Albert Bierstadt painted Lake at Franconia Notch in the 1860s. Franconia Notch is a real pass between the mountains of New Hampshire, and its lakes are still there today.",
      "He used tricks to make you feel small: one tiny deer, a low spot on the shore, a lake like a mirror, and far-away mountains painted pale and soft. The real painting is small, painted on paper, but the place feels enormous.",
      "At the Bruce, find O'Keeffe's White Flower on Red Earth too. Bierstadt fit a whole mountain valley onto a small sheet. O'Keeffe made one little flower fill a big canvas. Which one makes you feel smaller?"
    ]
  },
  {
    id:"whiteflower", museum:"bruce", title:"White Flower on Red Earth, No. 1", artist:"Georgia O'Keeffe",
    card:"One giant white flower, so close you could almost fall into it.",
    subtitle:"A desert flower, painted much bigger than life.",
    alt:"White Flower on Red Earth, No. 1 by Georgia O'Keeffe: one huge white flower with soft, rounded petals fills almost the whole canvas, with a green and yellow center, gray-green spiky leaves at the edges and red earth behind",
    meet:"Georgia O'Keeffe first visited New Mexico in 1929 and fell in love with its red hills and big sky. She went back almost every summer, and later moved there for good. She painted this flower there in 1943, and the next year her husband, the photographer Alfred Stieglitz, showed it in his gallery in New York.",
    intro:"You've let the flower open up in front of you. Now let's look even closer.",
    music:"audio/villa-lobos-prelude-1.mp3",
    src:"images/white-flower-on-red-earth.jpg", tiles:"images/white-flower-on-red-earth.jpg",
    prompts:[
      "Just look. One flower, painted much, much bigger than a real one.",
      "Pretend you're a tiny bee flying into the middle. Where would you land?",
      "How many petals can you count? Do they look soft or stiff?",
      "Look at the edges. What's peeking out from behind the flower?",
      "Why do you think she painted it so big? How does it make you feel?"
    ],
    stops:[
      {find:"Can you find a petal that's too big to fit in the painting?", cx:0.62, cy:0.05, box:{x:0.42, y:0, w:0.4, h:0.14},
        areas:[{x:0.42, y:0, w:0.4, h:0.12}, {x:0.22, y:0.88, w:0.38, h:0.12}],
        title:"Too big to fit", body:"This petal runs right off the edge of the canvas, and so does the one at the bottom. O'Keeffe zoomed in so close that the flower doesn't fit, like looking at it through a magnifying glass. A real flower like this could sit in your hand!"},
      {find:"Can you find the little green ball right in the middle?", cx:0.484, cy:0.468, box:{x:0.44, y:0.42, w:0.09, h:0.1},
        title:"The bullseye", body:"Every petal and every curly yellow line points to this green ball, like the rings on a target. Wherever you look, your eye ends up back here, at the heart of the flower."},
      {find:"Can you find a gray shadow where one petal tucks under another?", cx:0.525, cy:0.7, box:{x:0.42, y:0.56, w:0.2, h:0.28},
        areas:[{x:0.49, y:0.58, w:0.07, h:0.24}, {x:0.58, y:0.35, w:0.24, h:0.09}, {x:0.33, y:0.56, w:0.13, h:0.1}, {x:0.06, y:0.4, w:0.12, h:0.08}, {x:0.6, y:0.05, w:0.08, h:0.28}], focus:{x:0.3, y:0.45, w:0.44, h:0.45},
        title:"Soft as clay", body:"O'Keeffe used gentle gray shadows where the petals fold and overlap. They make the petals look round and thick, almost like they're shaped from clay or carved from stone, not thin like paper. Big, heavy shapes make the flower feel even bigger."},
      {find:"Can you find something prickly peeking out from behind the flower?", cx:0.86, cy:0.86, box:{x:0.7, y:0.7, w:0.3, h:0.3},
        areas:[{x:0.7, y:0.7, w:0.3, h:0.3}, {x:0.88, y:0.16, w:0.12, h:0.18}, {x:0, y:0.2, w:0.1, h:0.5}, {x:0, y:0.4, w:0.13, h:0.18}, {x:0.93, y:0.42, w:0.07, h:0.09}],
        title:"Prickly neighbors", body:"Gray-green leaves with sharp, spiky edges poke out around the petals. Next to all that spiky stuff, the petals look even softer and smoother."},
      {find:"Can you find the ground the flower is growing in?", cx:0.1, cy:0.9, box:{x:0, y:0.78, w:0.22, h:0.22},
        areas:[{x:0, y:0.76, w:0.2, h:0.24}, {x:0, y:0, w:0.15, h:0.18}, {x:0.8, y:0, w:0.2, h:0.16}, {x:0.6, y:0.86, w:0.25, h:0.14}, {x:0.93, y:0.55, w:0.07, h:0.15}],
        title:"Red earth", body:"That's the red earth of New Mexico, the desert O'Keeffe loved. She painted it in warm reds and pinks, and against all that red, the white flower glows even brighter."},
      {find:"Draw a circle around the softest-looking spot in the painting.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"zone", zones:[{x:0.17, y:0.05, w:0.3, h:0.3}, {x:0.5, y:0.02, w:0.32, h:0.3}, {x:0.62, y:0.3, w:0.33, h:0.25}, {x:0.55, y:0.58, w:0.38, h:0.25}, {x:0.22, y:0.62, w:0.35, h:0.33}, {x:0.06, y:0.42, w:0.3, h:0.35}, {x:0.03, y:0.18, w:0.18, h:0.3}], hint:{x:0.3, y:0.2},
          start:"Draw a circle with your finger around the softest spot you can find.",
          say:{ good:"Yes! So smooth you want to touch it.", miss:"Hmm, that looks a little sharp. Look for a smooth, round part of a petal.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one soft spot." } },
        title:"Soft", body:"O'Keeffe blended her paint so smoothly that you can hardly see a brushstroke. The petals look like velvet."},
      {find:"Now draw a circle around the sharpest, prickliest spot.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"zone", zones:[{x:0.7, y:0.7, w:0.3, h:0.3}, {x:0.86, y:0.14, w:0.14, h:0.22}, {x:0, y:0.18, w:0.12, h:0.55}, {x:0.92, y:0.4, w:0.08, h:0.12}], hint:{x:0.87, y:0.86},
          start:"Draw a circle with your finger around the sharpest spot you can find.",
          say:{ good:"Ouch! Yes, those look prickly.", miss:"That looks pretty soft. Look around the edges for spiky leaves.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one sharp spot." } },
        title:"Sharp", body:"O'Keeffe put soft and sharp side by side so each one feels stronger. The spiky leaves make the petals look softer, and the soft petals make the leaves look pricklier. Which would you rather touch?"},
      {find:"Now you be the artist! Pick a middle, then tap around it to add petals. Drag a petal to turn it. Make three flowers!", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        bloom:{ bg:"images/white-flower-on-red-earth-bare.jpg", center:{x:0.484, y:0.468}, len:0.55, count:3, real:"O'Keeffe's" },
        title:"Four flowers", body:"Here are your three flowers next to O'Keeffe's. She chose one green middle with curly yellow threads, and big, soft, rounded petals that overlap like a fan. Then she zoomed in so close that they run off the edges. Which of yours would you hang next to hers?"}
    ],
    done:[
      "Georgia O'Keeffe painted White Flower on Red Earth, No. 1 in New Mexico in 1943.",
      "She took a flower you could hold in your hand and made it fill a whole canvas. She zoomed in until it ran off the edges, left out the sky and the tiny details, and shaded the petals until they looked as heavy as stone. She said people are too busy to really look at a little flower, so she painted it big to surprise them into looking.",
      "At the Bruce, find Bierstadt's Lake at Franconia Notch too. He made you tiny next to the mountains. O'Keeffe made you tiny next to a flower. Which one makes you feel smaller?"
    ]
  },
  {
    id:"vonwiegand", museum:"bruce", title:"The Sign of Keeping Still", artist:"Charmion von Wiegand",
    card:"Red, yellow and blue blocks that spiral in to one tiny, still square.",
    subtitle:"Blocks of pure color, fitted together like a puzzle.",
    alt:"The Sign of Keeping Still by Charmion von Wiegand: rectangles of red, yellow, blue, black, white and gray fit together like a puzzle, with smaller and smaller blocks spiraling in around one tiny white square near the middle",
    meet:"Charmion von Wiegand was a newspaper reporter in Moscow, in Russia, before she became a painter. Back home in New York, she went to interview the famous painter Piet Mondrian, and they became close friends. She helped turn his writing into English, and his crisp blocks of color changed the way she painted. \"From that first meeting,\" she said, \"my eyes were transformed.\"",
    intro:"You've let your eyes spiral all the way in. Now let's look closer.",
    src:"images/sign-of-keeping-still.jpg", tiles:"images/sign-of-keeping-still.jpg",
    music:"audio/vendome.mp3",
    prompts:[
      "Just look. Nothing in this painting is a thing. It's only blocks of color, fitted together like a puzzle.",
      "Count the colors. How many can you find? Don't forget black, white and all the grays.",
      "Find the biggest block. Now find the tiniest one.",
      "Start at the edge and let your eyes go around and around, into the middle. Do the blocks get smaller?",
      "Is this painting loud or quiet? Busy or still? Could it be both at once?"
    ],
    stops:[
      {find:"How many colors did von Wiegand use? Tap each color you see, and it joins your collection below.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // the colors come from the blocks of the play stop below; all her grays count as one color
        count:{ start:"Tap a color.", hint:"Any more? Look at the little blocks in the middle too.", all:"That's it! That's every color she used.",
          chips:[
            {name:"red", color:"#c45311", match:["red"]},
            {name:"yellow", color:"#fbc602", match:["yellow"]},
            {name:"blue", color:"#005ecf", match:["blue"]},
            {name:"black", color:"#17141b", match:["black"]},
            {name:"white", color:"#f4f1f6", match:["white"]},
            {name:"gray", color:"#80859a", match:["gray", "slate", "dark", "pale", "light"],
              say:"Gray! She used lots of grays, from almost white to almost black. They all count as gray.", again:"Another gray! All the grays count as one color."}
          ] },
        title:"Six colors, kept apart", body:"Red, yellow, blue, black, white and gray: that's all. Artists blend colors to get all sorts of new colors and shades: red and yellow make orange, blue and yellow make green. Von Wiegand left hers just as they are and kept them separate, one flat color in each block, side by side. Only her grays are mixed: black and white, with a little blue."},
      {find:"This painting has a secret in the middle. Tap the box in the middle to zoom in!", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // the frames inside frames, biggest first (each the bounding box of one ring of blocks; the last is the still square)
        nest:{ frames:[{x:0.218, y:0.213, w:0.468, h:0.459}, {x:0.32, y:0.315, w:0.216, h:0.21}, {x:0.369, y:0.364, w:0.096, h:0.097}, {x:0.394, y:0.386, w:0.039, h:0.038}],
          start:"Tap the big box in the middle.", miss:"Try the box right in the middle, with the glowing outline.",
          says:["Whoa! It looks like a whole new painting. And there's another box in the middle. Tap it!", "Again! Same shape, just smaller. Keep going!", "Smaller and smaller. One more!", "The very middle: one still, white square."] },
        title:"Boxes inside boxes", body:"Every time you zoomed in, the painting started over, smaller. Each box is a little more than twice as big as the one inside it, it's the same shape as the whole painting, and it sits in the same spot, a bit up and to the left. That's how a zoom works, and it carries your eyes all the way in to the one still square in the middle."},
      {find:"Now play the painting! Every block plays the same little tune: big blocks slow and low, little ones fast and high. Tap a few and hear the tune chase itself. Hold one to keep it going.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // every block plays the same tune, like the voices of a fugue, on its color's instrument. ring = how far in it sits
        // (0 = the outside): each ring in plays the tune twice as fast and an octave higher. The tiny white square in the middle stops the band.
        play:{ tempo:116, start:"Tap any block. Try a big one, then a little one.", wait:"The band is waiting for you. Tap a block to start again.",
          stillSay:"Shhh. You found the still center. Everything keeps still.", hushSay:"The band stopped. Tap a block to start it up again.",
          voices:{
            red:   {kind:"vibes", from:0,  say:"Red plays the tune on the vibraphone: metal bars that shimmer."},
            yellow:{kind:"vibes", from:2,  say:"Yellow plays the vibraphone too, starting a little higher."},
            blue:  {kind:"vibes", from:4,  say:"Blue plays the vibraphone, starting higher still."},
            black: {kind:"piano", from:-7, say:"Black plays the tune low on the piano."},
            white: {kind:"piano", from:7,  say:"White plays the tune high on the piano."},
            dark:  {kind:"drum", drums:["kick"], say:"The darkest gray plays the tune's beat on the bass drum."},
            slate: {kind:"drum", drums:["tomHigh", "tomLow"], say:"Slate gray plays the zigzag on two drums: high, low, high, low."},
            gray:  {kind:"drum", drums:["brush"], say:"Gray plays the snare drum with wire brushes. Swish!"},
            pale:  {kind:"drum", drums:["hat"], say:"Pale gray plays the hi-hat: tss, tss."},
            light: {kind:"drum", drums:["ride"], say:"The lightest gray rings the cymbal, nice and slow."}
          },
          blocks:[
            {x:0, y:0, w:0.535, h:0.213, c:"white", ring:0}, {x:0.535, y:0, w:0.151, h:0.217, c:"black", ring:0}, {x:0.686, y:0, w:0.314, h:0.217, c:"blue", ring:0},
            {x:0.686, y:0.217, w:0.314, h:0.049, c:"light", ring:0}, {x:0.686, y:0.266, w:0.314, h:0.074, c:"red", ring:0}, {x:0.686, y:0.34, w:0.314, h:0.12, c:"black", ring:0},
            {x:0.686, y:0.46, w:0.314, h:0.212, c:"white", ring:0}, {x:0, y:0.213, w:0.22, h:0.184, c:"red", ring:0}, {x:0, y:0.397, w:0.218, h:0.045, c:"white", ring:0},
            {x:0, y:0.442, w:0.218, h:0.083, c:"black", ring:0}, {x:0, y:0.525, w:0.218, h:0.147, c:"blue", ring:0}, {x:0.22, y:0.213, w:0.122, h:0.101, c:"black", ring:1},
            {x:0.342, y:0.213, w:0.194, h:0.102, c:"gray", ring:1}, {x:0.536, y:0.217, w:0.15, h:0.123, c:"yellow", ring:1}, {x:0.535, y:0.34, w:0.151, h:0.185, c:"blue", ring:1},
            {x:0.515, y:0.525, w:0.171, h:0.147, c:"red", ring:1}, {x:0.218, y:0.525, w:0.297, h:0.147, c:"slate", ring:1}, {x:0.218, y:0.442, w:0.102, h:0.083, c:"yellow", ring:1},
            {x:0.22, y:0.314, w:0.1, h:0.128, c:"pale", ring:1}, {x:0.32, y:0.315, w:0.145, h:0.049, c:"white", ring:2}, {x:0.465, y:0.315, w:0.071, h:0.059, c:"red", ring:2},
            {x:0.465, y:0.374, w:0.07, h:0.087, c:"gray", ring:2}, {x:0.32, y:0.461, w:0.215, h:0.064, c:"white", ring:2}, {x:0.32, y:0.364, w:0.049, h:0.097, c:"dark", ring:2},
            {x:0.369, y:0.364, w:0.064, h:0.022, c:"yellow", ring:3}, {x:0.433, y:0.364, w:0.032, h:0.06, c:"blue", ring:3}, {x:0.369, y:0.424, w:0.096, h:0.037, c:"slate", ring:3},
            {x:0.369, y:0.386, w:0.025, h:0.038, c:"red", ring:3}, {x:0.394, y:0.386, w:0.039, h:0.038, c:"white", still:true}, {x:0, y:0.672, w:0.396, h:0.328, c:"white", ring:0},
            {x:0.396, y:0.672, w:0.14, h:0.328, c:"black", ring:0}, {x:0.536, y:0.672, w:0.464, h:0.328, c:"yellow", ring:0}
          ] },
        title:"A fugue in blocks", body:"Did you hear the tune chase itself? That's called a fugue: one voice starts a tune, then another joins in with the same tune while the first keeps going. In 1952 a jazz band called the Modern Jazz Quartet tried playing jazz that way, in Vendôme, the music for this painting. Von Wiegand's blocks work the same way: like the boxes you zoomed through, they come back smaller and smaller, in rings that spiral in. Each ring is about twice as big as the one inside it, so it played the tune twice as slow. Even the tune spirals in: its jumps get smaller until it lands on the middle note."}
    ],
    done:[
      "Charmion von Wiegand painted The Sign of Keeping Still in 1953. Keeping Still is the name of a sign in the I Ching, a very old book of wisdom from China that she studied. Its picture is a mountain: calm, steady, not moving.",
      "From her friend Mondrian she learned to build a painting out of straight edges and flat, bright colors. Then she went her own way. Instead of balancing her blocks all across the canvas the way he did, she lined them up around a center: they spiral in, smaller and smaller, to one tiny white square. It's a still, quiet spot in the middle of all that bright, busy color.",
      "When you see it at the Bruce, let your eyes spiral all the way into the middle and take one slow breath. Then go find Norman Lewis's painting from the very same year, 1953. Same year, two totally different ways to paint with nothing but color and line, and two kinds of jazz to go with them."
    ]
  },
  {
    id:"lewis", museum:"bruce", title:"Untitled", artist:"Norman Lewis",
    card:"Tall towers of tangled black lines, with flashes of red and shiny gold.",
    subtitle:"Black lines that swirl, zigzag and tangle, with sparks of red and gold.",
    alt:"Untitled, 1953, by Norman Lewis: five tall clusters of tangled black lines, red shapes and shiny gold patches rise side by side across tan linen, like a crowd of figures, a forest, or a band",
    meet:"Norman Lewis grew up in Harlem, in New York City, and taught himself to draw from books. As a young man he worked on ships that sailed to South America and the Caribbean. Later, while he was pressing clothes in a tailor shop, he found out that the sculptor Augusta Savage had an art studio in the same building. She became his teacher.",
    intro:"You've wandered through the tangles. Now let's look closer.",
    src:"images/norman-lewis-untitled-1953.jpg", tiles:"images/norman-lewis-untitled-1953.jpg",
    music:"audio/solar.mp3",
    prompts:[
      "Just look. Let your eyes wander up and down the tangles.",
      "How many tall towers can you count? Do they look like people, trees, buildings, or something else?",
      "Find the gold. Some of this paint is shiny metallic gold. In the museum, it shimmers as you move.",
      "Pick one black line and follow it as far as you can. Where does it go?",
      "If this painting made a sound, what would it be? Quiet or loud? Fast or slow?"
    ],
    stops:[
      {find:"Lewis's lines can be curvy and smooth, or pointy and sharp. Draw a circle around a shape that's sharp.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"any", small:0.004, zones:[{x:0.03, y:0.04, w:0.18, h:0.92}, {x:0.225, y:0.02, w:0.24, h:0.94}, {x:0.47, y:0, w:0.2, h:0.96}, {x:0.655, y:0.05, w:0.17, h:0.91}, {x:0.83, y:0.04, w:0.15, h:0.92}], hint:{x:0.893, y:0.22, r:0.045},
          start:"Draw a circle with your finger around something sharp.",
          say:{ good:"Ouch! That's a sharp one.", miss:"Hmm, that's bare canvas. Look in the towers for a point, like a thorn or a triangle.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one sharp shape." } },
        title:"Sharp", body:"Triangles, thorns, zigzags: once you start looking, there are points everywhere. Many of Lewis's black strokes swell thick in the middle and end in a sharp tip, as if he flicked the brush. Sharp shapes feel quick and sudden, like a loud, high note."},
      {find:"Now find the curliest place. Draw a circle around a spot full of squiggles and curls.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"any", small:0.005,
          zones:[{x:0.33, y:0.45, w:0.12, h:0.16}, {x:0.35, y:0.67, w:0.12, h:0.16}, {x:0.21, y:0.34, w:0.11, h:0.16}, {x:0.04, y:0.62, w:0.13, h:0.2},
                 {x:0.08, y:0.3, w:0.11, h:0.15}, {x:0.58, y:0.3, w:0.12, h:0.15}, {x:0.87, y:0.81, w:0.11, h:0.14}, {x:0.85, y:0.6, w:0.1, h:0.13}],
          hint:{x:0.388, y:0.53, r:0.05},
          start:"Draw a circle with your finger around the curliest spot you can find.",
          say:{ good:"Swirly! Yes.", miss:"Hmm, look for a line that curls around and around, like a snail shell.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one curly spot." } },
        title:"Curls", body:"Some of Lewis's lines curl around and around like a snail shell or a spring. Right next to the sharp points, the curls feel smooth and slow. Lewis kept sharp and smooth side by side, the way a jazz tune mixes quick, punchy notes with long, sliding ones."},
      {find:"Where's the most action? Draw a circle around a part where lots of things are happening at once.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"any", small:0.006, zones:[{x:0.03, y:0.04, w:0.18, h:0.92}, {x:0.225, y:0.02, w:0.24, h:0.94}, {x:0.47, y:0, w:0.2, h:0.96}, {x:0.655, y:0.05, w:0.17, h:0.91}, {x:0.83, y:0.04, w:0.15, h:0.92}], hint:{x:0.6, y:0.82, r:0.07},
          start:"Draw a circle with your finger around a part with lots of action.",
          say:{ good:"Yes! Everything's piled up in there.", miss:"Hmm, that part is pretty empty. Look for where lines, red and gold all crowd together.",
                hint:"Try circling around the dashed ring.", small:"Draw a bigger circle, all the way around!", big:"That's almost the whole painting! Circle just one busy part." } },
        title:"A crowd", body:"Lines cross over lines, and red and gold squeeze in between. It's crowded and noisy, like a whole band playing at once. Look along the bottom: that's where the towers all crowd together."},
      {find:"Now find a place where nothing is happening at all.", cx:0.455, cy:0.25, box:{x:0, y:0, w:1, h:1},
        areas:[{x:0.195, y:0, w:0.045, h:0.62}, {x:0.43, y:0, w:0.045, h:0.6}, {x:0, y:0, w:0.13, h:0.075}, {x:0.62, y:0, w:0.38, h:0.045},
               {x:0.965, y:0, w:0.035, h:0.85}, {x:0, y:0, w:0.04, h:0.5}, {x:0, y:0.955, w:0.85, h:0.045}],
        hint:"in the gaps between the towers",
        title:"Room to breathe", body:"Between the towers, Lewis left the canvas bare. Empty spaces are like the rests in music, when the band stops for a moment. Without them, the five towers would melt into one big tangle."},
      {find:"Lewis painted with just three colors on bare canvas: black, red and shiny gold. Draw a circle around the color you notice first.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        circle:{ want:"any", min:0.0015, start:"Draw a circle around the color that grabs you first.", say:{ good:"Good eye! Let's look closer.", small:"Draw a bigger circle, all the way around!" } },
        title:"Why these colors?", body:"Nobody knows for sure why Lewis chose them, but you can think like a painter. Which color did he use the most? Which the least? Red is hot and loud, so a little goes a long way. The gold is real metallic paint that shines when you move, maybe like brass horns under stage lights. What do these colors remind you of? If you painted jazz, which colors would you pick?"},
      {find:"Can you find where the artist signed his name?", cx:0.92, cy:0.943, box:{x:0.86, y:0.91, w:0.12, h:0.065}, areas:[{x:0.87, y:0.92, w:0.1, h:0.05}],
        title:"Norman Lewis, '53", body:"Down in the corner he signed his name in capital letters, with 53 for 1953. His signature is painted in the same black as his lines, almost as if it's one more squiggle."},
      {find:"Now it's your turn! Here's a blank canvas. Squiggle along with Miles Davis as it slides slowly past! Cross your own line to make a loop, and it fills with color.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        squiggle:{ blank:"images/norman-lewis-blank.jpg",
          towers:[[0.041,0.06,0.2,0.78], [0.239,0.05,0.45,0.78], [0.475,0.03,0.625,0.78], [0.67,0.08,0.80,0.78], [0.85,0.065,0.96,0.78]],
          band:[0.046,0.74,0.966,0.96], zoom:0.17, pace:40, ink:[0.0012,0.006], real:"Lewis's" },
        title:"Your squiggles and his", body:"Slide across to see Lewis's painting. The canvas carried you up and down the same five towers he painted, then along the bottom. Did your squiggles grow into towers too? A few years before, Lewis painted pictures called Jazz Band and Jazz Musicians. Can you see a band in his towers?"}
    ],
    done:[
      "Norman Lewis painted this in 1953, the same year as von Wiegand's Sign of Keeping Still. He called it Untitled, which means he didn't give it a name, so you get to decide what you see.",
      "In the 1940s he painted people you could recognize: musicians, neighbors, families in Harlem. Then he let the people melt into lines and color. He showed in New York with painters like Jackson Pollock and Mark Rothko, but for a long time museums paid much less attention to him, because he was Black. Today his paintings hang in museums all over the country.",
      "At the Bruce, stand far back and find the five towers. Then walk up close until it's all lines, and back again: like a jazz tune, from the melody out into the solos and home."
    ]
  },
  {
    id:"washington", museum:"met", title:"Washington Crossing the Delaware", artist:"Emanuel Leutze",
    card:"A crowded little boat, a river full of ice, and a general who won't sit down.",
    subtitle:"An icy river, a crowded boat, and a very big plan.",
    alt:"Washington Crossing the Delaware by Emanuel Leutze: George Washington stands near the front of a crowded rowboat while his men row and push through chunks of ice, with an American flag behind him, and more boats full of soldiers and horses in the distance under a glowing sky",
    meet:"Say it: LOYT-suh! Emanuel Leutze painted this in Germany, an ocean away from the real Delaware River. It's so big that he needed lots of people to pose for him. Whenever an American came to visit, Leutze put them in the boat!",
    intro:"You've felt the cold. Now let's climb in and meet everybody. Some things in here are tiny, so zoom way in!",
    src:"images/washington-crossing.jpg", tiles:"images/washington-crossing.dzi", maxZoom:1.5, tall:true, explore:true, thumbPos:"42% 50%",
    prompts:[
      "Just look. It's Christmas, about 250 years ago, and the river is full of ice.",
      "Listen with your eyes. What sounds would you hear in this boat?",
      "Look at the people, one at a time. What is each one doing?",
      "Which way is the boat going? What do you think they'll find on the other side?",
      "What time of day do you think it is? How can you tell?"
    ],
    // the literal ones first, big before tiny; then one about his choice of light, one with no wrong answer, and his story
    // (nothing here gives away what the story is going to say about the night, the flag, the ice or the boat)
    stops:[
      {find:"Somebody is holding a spyglass, like a little telescope. Can you find it?", box:{x:0.325, y:0.28, w:0.18, h:0.5}, outline:true,
        areas:[{poly:[[0.3592,0.5535],[0.3625,0.5515],[0.3655,0.5525],[0.3662,0.544],[0.3705,0.5385],[0.3745,0.5345],[0.38,0.5345],[0.3845,0.539],[0.3852,0.5458],[0.3874,0.547],[0.3868,0.554],[0.3815,0.559],[0.3778,0.5632],[0.372,0.5656],[0.3672,0.5628],[0.3632,0.5672],[0.3605,0.565]]},
          {poly:[[0.396,0.33],[0.398,0.31],[0.41,0.302],[0.43,0.302],[0.444,0.306],[0.4455,0.33],[0.439,0.352],[0.45,0.372],[0.476,0.392],[0.488,0.5],[0.486,0.55],[0.476,0.6],[0.452,0.72],[0.385,0.7],[0.386,0.735],[0.35,0.735],[0.353,0.62],[0.352,0.585],[0.37,0.56],[0.368,0.51],[0.376,0.45],[0.392,0.39],[0.405,0.375],[0.403,0.36]], quiet:true}],
        hint:"in the hand of the man standing up tall",
        title:"That's George Washington", body:"He's the general. He's taking his army across this icy river, to surprise the enemy on the other side. One day he'll be the very first president. But right now he's freezing, and his army is losing.",
        then:{title:"Can you stand like him?", box:{x:0.325, y:0.28, w:0.18, h:0.5}, body:"Put one foot up. Put one hand on your knee. Look far away, and don't move! The man who posed for this had to stand still for two whole hours. He said he was \"nearly dead\" when it was over."}},
      {find:"Somebody is kicking the ice with his boot! Can you find the boot?", box:{x:0.125, y:0.43, w:0.18, h:0.36}, outline:true,
        areas:[{poly:[[0.1368,0.7155],[0.14,0.7142],[0.1475,0.7212],[0.156,0.7238],[0.1592,0.719],[0.1612,0.708],[0.165,0.693],[0.1725,0.669],[0.1755,0.648],[0.185,0.635],[0.197,0.65],[0.1978,0.662],[0.1945,0.676],[0.1885,0.692],[0.185,0.708],[0.178,0.7225],[0.1738,0.734],[0.168,0.741],[0.1655,0.7505],[0.159,0.7585],[0.156,0.7605],[0.1522,0.756],[0.1508,0.7475],[0.1425,0.7378],[0.1382,0.726]]},
          {poly:[[0.187,0.61],[0.22,0.6],[0.25,0.65],[0.245,0.7],[0.2,0.67],[0.19,0.65]], quiet:true}],
        hint:"at the very front of the boat, on the left",
        title:"Crunch!", body:"He's shoving the ice out of the way, so the boat can get through. Try it! Push with your pole. Kick with your boot. What sound does the ice make?"},
      {find:"It's windy! Somebody is holding on to his hat. Can you find him?", box:{x:0.615, y:0.44, w:0.105, h:0.2}, outline:true,
        areas:[{poly:[[0.659,0.5385],[0.66,0.525],[0.6608,0.516],[0.6645,0.509],[0.67,0.5032],[0.6722,0.501],[0.678,0.5055],[0.6812,0.5105],[0.6845,0.505],[0.6895,0.5055],[0.6945,0.513],[0.698,0.529],[0.6997,0.542],[0.6985,0.555],[0.694,0.558],[0.685,0.558],[0.676,0.556],[0.6695,0.547],[0.6635,0.5405]]},
          {poly:[[0.627,0.545],[0.629,0.53],[0.645,0.518],[0.661,0.514],[0.661,0.54],[0.668,0.545],[0.7,0.56],[0.7,0.6],[0.665,0.62],[0.657,0.58],[0.64,0.565]], quiet:true}],
        hint:"just to the right of the flag",
        title:"Whoosh!", body:"People say this is Edward Hand, a doctor from Ireland. Yes, that's Mr. Hand, holding his hat with his hand! What else is blowing in the wind? Look for scarves, hair, and feathers."},
      {find:"There are horses on this river, too. Can you find them?", box:{x:0.755, y:0.37, w:0.14, h:0.2}, outline:true,
        areas:[{poly:[[0.8005,0.4415],[0.8085,0.427],[0.8165,0.4205],[0.8225,0.419],[0.8238,0.4115],[0.8262,0.417],[0.831,0.4195],[0.8345,0.4235],[0.8365,0.433],[0.8405,0.445],[0.8395,0.456],[0.8355,0.459],[0.8335,0.454],[0.8285,0.4505],[0.8245,0.448],[0.8215,0.456],[0.8205,0.47],[0.8198,0.486],[0.819,0.508],[0.8172,0.538],[0.814,0.5395],[0.8132,0.52],[0.808,0.506],[0.8042,0.508],[0.8045,0.538],[0.799,0.54],[0.7985,0.51],[0.795,0.498],[0.7942,0.48],[0.796,0.464],[0.7975,0.452]]},
          {poly:[[0.8275,0.42],[0.831,0.405],[0.837,0.39],[0.848,0.388],[0.858,0.3985],[0.8625,0.408],[0.858,0.418],[0.851,0.425],[0.8515,0.46],[0.862,0.485],[0.855,0.545],[0.84,0.545],[0.835,0.47],[0.8415,0.45],[0.8375,0.425]], quiet:true},
          {x:0.858, y:0.398, w:0.02, h:0.07, quiet:true}],
        hint:"in another boat, over on the right",
        title:"Easy, now!", body:"Did you spot all three? One is hiding in the back. Look at their ears and their eyes. How do you think they feel about boats? What would you whisper to a scared horse?"},
      {find:"Brr! Can you find somebody in a big furry hat?", box:{x:0.835, y:0.465, w:0.095, h:0.12}, outline:true,
        areas:[{poly:[[0.858,0.513],[0.8605,0.501],[0.868,0.492],[0.876,0.488],[0.882,0.483],[0.889,0.482],[0.896,0.488],[0.904,0.498],[0.91,0.5115],[0.9098,0.524],[0.9062,0.529],[0.9,0.519],[0.89,0.5145],[0.88,0.511],[0.871,0.508],[0.8655,0.5095],[0.8632,0.518],[0.862,0.527],[0.8592,0.52]]},
          {poly:[[0.238,0.495],[0.24,0.482],[0.247,0.47],[0.256,0.462],[0.266,0.46],[0.2735,0.466],[0.2728,0.48],[0.2718,0.49],[0.267,0.498],[0.258,0.492],[0.25,0.493],[0.2475,0.502],[0.2425,0.506],[0.2385,0.502]], quiet:true},
          {poly:[[0.5205,0.456],[0.5235,0.442],[0.531,0.435],[0.543,0.431],[0.555,0.433],[0.564,0.441],[0.568,0.453],[0.5685,0.468],[0.56,0.464],[0.548,0.46],[0.536,0.464],[0.526,0.466]], quiet:true},
          {x:0.828, y:0.496, w:0.017, h:0.025, quiet:true},
          {x:0.707, y:0.459, w:0.016, h:0.02, quiet:true}],
        hint:"at the very back of the boat, on the right",
        title:"Bundle up!", body:"There are three big furry hats in this boat. Did you see them all? Now look for everything else that's keeping people warm. Who looks the coldest?"},
      {find:"Can you find somebody in a bright red shirt?", box:{x:0.595, y:0.54, w:0.16, h:0.24}, outline:true,
        areas:[{poly:[[0.6105,0.602],[0.612,0.587],[0.6165,0.576],[0.6235,0.571],[0.6335,0.569],[0.6455,0.572],[0.6535,0.58],[0.661,0.59],[0.663,0.601],[0.662,0.613],[0.672,0.618],[0.679,0.619],[0.689,0.609],[0.6885,0.617],[0.6985,0.632],[0.69,0.637],[0.705,0.644],[0.719,0.654],[0.7235,0.664],[0.7215,0.682],[0.713,0.685],[0.7,0.679],[0.687,0.674],[0.6825,0.676],[0.685,0.69],[0.695,0.708],[0.705,0.719],[0.718,0.72],[0.71,0.725],[0.706,0.74],[0.701,0.76],[0.652,0.764],[0.644,0.745],[0.635,0.733],[0.625,0.71],[0.618,0.695],[0.6165,0.675],[0.619,0.658],[0.624,0.645],[0.621,0.634],[0.614,0.624]]},
          {x:0.7, y:0.655, w:0.043, h:0.095, quiet:true}],
        hint:"a little to the right of the middle, pulling on an oar",
        title:"Who is this?", body:"Some people see a young man. Some people see a woman, dressed like a man so nobody would send her home. That really happened in this war! Leutze never told us. What do you see?"},
      {find:"Can you find a hat with a red pom-pom?", box:{x:0.24, y:0.55, w:0.08, h:0.1}, outline:true,
        areas:[{poly:[[0.2568,0.5975],[0.2585,0.59],[0.264,0.583],[0.2688,0.579],[0.2688,0.574],[0.2735,0.5708],[0.279,0.5728],[0.2812,0.5768],[0.287,0.5778],[0.293,0.582],[0.2957,0.588],[0.2948,0.5935],[0.2895,0.5955],[0.282,0.5935],[0.2745,0.5985],[0.2695,0.606],[0.2658,0.612],[0.264,0.6045],[0.259,0.603]]},
          {poly:[[0.265,0.6],[0.29,0.594],[0.291,0.62],[0.287,0.638],[0.28,0.646],[0.27,0.63]], quiet:true}],
        hint:"near the front of the boat, on the left",
        title:"A hat from Scotland", body:"It's called a bonnet. Now look at everybody else's clothes. They're all so different! Leutze did that on purpose. What can you guess about each person?"},
      {find:"Somebody is wearing a tiny gold earring. Can you find it?", tap:"Zoom in, then tap it!", box:{x:0.294, y:0.522, w:0.045, h:0.07}, focus:{x:0.294, y:0.522, w:0.045, h:0.07},
        areas:[{x:0.3085, y:0.557, w:0.0028, h:0.0065},
          {poly:[[0.2905,0.563],[0.2935,0.547],[0.296,0.539],[0.2975,0.531],[0.303,0.527],[0.308,0.5245],[0.316,0.525],[0.3205,0.53],[0.3225,0.539],[0.3285,0.546],[0.334,0.556],[0.3345,0.56],[0.34,0.552],[0.344,0.547],[0.339,0.542],[0.34,0.537],[0.3365,0.523],[0.341,0.5195],[0.345,0.53],[0.35,0.533],[0.3545,0.54],[0.3575,0.546],[0.3565,0.555],[0.3525,0.559],[0.35,0.574],[0.344,0.585],[0.34,0.581],[0.325,0.583],[0.31,0.586],[0.299,0.589],[0.296,0.58],[0.301,0.571],[0.293,0.57]], quiet:true}],
        hint:"right next to the hat with the pom-pom",
        title:"A sailor", body:"Sailors often wore gold earrings. And Black sailors and Native American sailors really did row those boats. They came from a fishing town called Marblehead, and nobody in the army knew boats better.",
        then:{title:"Whose freedom?", box:{x:0.285, y:0.5, w:0.085, h:0.12}, body:"This army said it was fighting for freedom. But most Black people in America weren't free yet. Some joined the fight, hoping that freedom would come for them, too. Look at his eyes. What do you think he's thinking about?"}},
      {find:"Somebody has a bandage on his head. Can you find him?", box:{x:0.74, y:0.49, w:0.075, h:0.13}, outline:true,
        areas:[{poly:[[0.7588,0.563],[0.764,0.554],[0.772,0.5495],[0.7785,0.5505],[0.7828,0.5555],[0.7838,0.566],[0.779,0.564],[0.77,0.5628],[0.762,0.565],[0.756,0.568]]},
          {poly:[[0.746,0.568],[0.752,0.54],[0.759,0.53],[0.766,0.528],[0.765,0.51],[0.785,0.505],[0.8,0.52],[0.785,0.54],[0.79,0.555],[0.785,0.575],[0.775,0.59],[0.764,0.597],[0.757,0.585],[0.754,0.57]], quiet:true}],
        hint:"on the right, under some red and green feathers",
        title:"He was only visiting!", body:"He looks so tired, and so brave. But the man who posed for this wasn't a soldier at all. He just came to see Leutze's studio. Leutze grabbed him, wrapped a bandage around his head, and painted him into the boat!"},
      {find:"Can you find a bag with tiny arrows on it?", box:{x:0.8, y:0.605, w:0.07, h:0.13}, focus:{x:0.8, y:0.605, w:0.07, h:0.13},
        areas:[{poly:[[0.8232,0.64],[0.8285,0.631],[0.8335,0.6235],[0.838,0.625],[0.8475,0.6225],[0.847,0.6285],[0.8425,0.634],[0.8405,0.648],[0.8412,0.659],[0.8405,0.666],[0.853,0.679],[0.854,0.693],[0.847,0.695],[0.8455,0.706],[0.841,0.715],[0.83,0.7195],[0.82,0.711],[0.814,0.702],[0.8135,0.693],[0.8155,0.675],[0.8165,0.664],[0.8215,0.652]]}],
        hint:"near the back of the boat, on the man in green",
        title:"Look how tiny!", body:"Native American artists made bags like this one, with beads, and even with porcupine quills! Some people think this man is Native American. Some people think he's a trader. What clues can you find?"},
      {find:"How many stars can you count on the flag?", tap:"Tap them!", box:{x:0.555, y:0.12, w:0.12, h:0.2}, outline:true,
        areas:[{poly:[[0.6442,0.1605],[0.6448,0.165],[0.6412,0.1765],[0.6368,0.19],[0.6358,0.2],[0.6355,0.23],[0.631,0.259],[0.628,0.2745],[0.62,0.269],[0.605,0.2735],[0.593,0.2765],[0.5815,0.2845],[0.5722,0.2905],[0.577,0.279],[0.59,0.259],[0.6,0.2395],[0.612,0.218],[0.621,0.2045],[0.627,0.1955],[0.6335,0.181],[0.639,0.1685]]}],
        hint:"in the blue part, up high",
        title:"Four, or five?", body:"There are four stars, and one tiny corner of a fifth. The rest are hiding in the folds. Keep an eye on this flag. There's something funny about it, and pretty soon Leutze is going to tell you what."},
      {find:"Look way back behind the big boat. Can you find the wheels of a cannon?", box:{x:0.615, y:0.435, w:0.095, h:0.09}, focus:{x:0.615, y:0.435, w:0.095, h:0.09},
        areas:[{poly:[[0.654,0.492],[0.6548,0.485],[0.658,0.4805],[0.664,0.479],[0.669,0.482],[0.6715,0.476],[0.676,0.4712],[0.6815,0.4695],[0.686,0.472],[0.6892,0.478],[0.69,0.487],[0.689,0.495],[0.686,0.499],[0.67,0.4985],[0.66,0.5],[0.6555,0.498]]}],
        hint:"just above the man holding his hat",
        title:"So many boats!", body:"More than two thousand soldiers crossed this river, with their horses and their big, heavy cannons. It took nine hours! How would you get a cannon into a boat?"},
      {find:"There's one tiny star in the sky. Can you find it?", box:{x:0.2375, y:0.09, w:0.064, h:0.09}, focus:{x:0.2375, y:0.09, w:0.064, h:0.09},
        areas:[{poly:[[0.2647,0.1355],[0.2662,0.1295],[0.2695,0.1275],[0.2728,0.1295],[0.2745,0.1355],[0.2728,0.1415],[0.2695,0.144],[0.2662,0.1415]]}],
        hint:"up high, on the left",
        title:"The last star", body:"This sky is so big that two friends came over to help Leutze paint it. One of them, Andreas Achenbach, had an idea. He put in just one star, the last one left when the sun comes up. Make a wish!"},
      {find:"Leutze signed his name on a piece of ice! Can you find it?", box:{x:0.878, y:0.89, w:0.064, h:0.075}, focus:{x:0.878, y:0.89, w:0.064, h:0.075},
        areas:[{x:0.896, y:0.9165, w:0.031, h:0.022}],
        hint:"way down in the bottom right corner",
        title:"E. Leutze", body:"Say it: LOYT-suh! Under his name it says Düsseldorf, 1851. That's a city in Germany. Wait, Germany? Why would somebody in Germany paint a story about America? Hold on to that question!"},
      {find:"This one is super hard. There's a secret date hiding in the ice, in tiny white numbers. Can you find it?", tap:"Zoom way in!", box:{x:0.2525, y:0.965, w:0.036, h:0.035}, focus:{x:0.2525, y:0.965, w:0.036, h:0.035},
        areas:[{x:0.2627, y:0.9825, w:0.0168, h:0.0092}],
        hint:"at the very bottom, under the long pole in the water",
        title:"Shh! It's a secret", body:"It looks like 16. 4. 51. In Germany, people write the day first. So that's April 16, 1851! Maybe that's the day he painted this piece of ice. On the real painting, the whole date is only about as long as a crayon."},
      {find:"Now look at the whole sky. Where is it the brightest?", box:{x:0.235, y:0.13, w:0.35, h:0.62}, focus:{x:0.235, y:0.13, w:0.35, h:0.62},
        areas:[{poly:[[0.14,0.24],[0.24,0.2],[0.36,0.19],[0.5,0.19],[0.535,0.24],[0.53,0.35],[0.48,0.38],[0.36,0.44],[0.2,0.44],[0.14,0.38]]}],
        hint:"behind somebody who's standing up tall",
        title:"Right behind Washington", body:"A painter can put the light anywhere. Leutze decided to put it right there, so Washington would stand out, tall and dark against the glow. Squint until your eyes are almost shut. Who can you still see?"},
      {find:"If you were in this painting, who would you be?", tap:"Tap yourself!", cx:0.5, cy:0.5, anywhere:true, near:0.24, r:0.06,
        title:"Hello in there!", body:"What are you doing? What can you see from there?",
        places:[
          {title:"The general", body:"Everybody is cold and scared, and they're all counting on you. What would you say to them? Say it out loud, in your bravest voice!",
            areas:[{poly:[[0.393,0.33],[0.4,0.3],[0.445,0.3],[0.452,0.37],[0.48,0.4],[0.488,0.5],[0.476,0.6],[0.455,0.7],[0.4,0.72],[0.386,0.74],[0.35,0.74],[0.352,0.585],[0.366,0.52],[0.376,0.45],[0.392,0.39]]}]},
          {title:"Holding the flag", body:"Hold on tight! It's heavy, and the wind keeps pulling on it. Why do you think somebody brought a great big flag on a little boat?",
            areas:[{poly:[[0.47,0.4],[0.49,0.36],[0.5,0.35],[0.53,0.36],[0.545,0.33],[0.57,0.27],[0.64,0.15],[0.66,0.12],[0.675,0.13],[0.665,0.17],[0.645,0.18],[0.635,0.28],[0.64,0.36],[0.665,0.4],[0.65,0.43],[0.605,0.48],[0.61,0.62],[0.6,0.7],[0.575,0.72],[0.545,0.64],[0.5,0.58],[0.49,0.5]]}]},
          {title:"Kicking the ice", body:"Crack! Crunch! You're way up front, so you see everything first. What do you yell to the people behind you?",
            areas:[{poly:[[0.125,0.69],[0.2,0.51],[0.27,0.4],[0.295,0.4],[0.3,0.5],[0.285,0.56],[0.262,0.58],[0.25,0.63],[0.245,0.7],[0.2,0.69],[0.165,0.77],[0.135,0.74]]}]},
          {title:"Rowing the boat", body:"Pull! Pull! Your arms are tired, and your fingers are freezing. What song would you sing, to keep everybody rowing together?",
            areas:[{poly:[[0.25,0.6],[0.265,0.57],[0.29,0.575],[0.295,0.53],[0.33,0.52],[0.36,0.53],[0.356,0.62],[0.35,0.74],[0.29,0.75],[0.25,0.9],[0.23,0.9],[0.255,0.72]]}, {poly:[[0.6105,0.602],[0.612,0.587],[0.6165,0.576],[0.6235,0.571],[0.6335,0.569],[0.6455,0.572],[0.6535,0.58],[0.661,0.59],[0.663,0.601],[0.662,0.613],[0.672,0.618],[0.679,0.619],[0.689,0.609],[0.6885,0.617],[0.6985,0.632],[0.69,0.637],[0.705,0.644],[0.719,0.654],[0.7235,0.664],[0.7215,0.682],[0.713,0.685],[0.7,0.679],[0.687,0.674],[0.6825,0.676],[0.685,0.69],[0.695,0.708],[0.705,0.719],[0.718,0.72],[0.71,0.725],[0.706,0.74],[0.701,0.76],[0.652,0.764],[0.644,0.745],[0.635,0.733],[0.625,0.71],[0.618,0.695],[0.6165,0.675],[0.619,0.658],[0.624,0.645],[0.621,0.634],[0.614,0.624]]}, {poly:[[0.7,0.65],[0.745,0.65],[0.735,0.72],[0.7,0.88],[0.68,0.9],[0.69,0.76]]}]},
          {title:"Leaning over the side", body:"You're watching for big chunks of ice. Uh-oh, here comes one! Which way should the boat go? Point!",
            areas:[{poly:[[0.43,0.78],[0.435,0.74],[0.46,0.65],[0.484,0.6],[0.5,0.57],[0.527,0.58],[0.53,0.64],[0.565,0.66],[0.61,0.75],[0.6,0.78]]}]},
          {title:"Squished in the middle", body:"It's crowded in there, but at least it's a little bit warm! Who are you sitting next to? What would you whisper to them?",
            areas:[{poly:[[0.627,0.54],[0.645,0.515],[0.67,0.5],[0.7,0.5],[0.76,0.5],[0.8,0.505],[0.79,0.55],[0.825,0.61],[0.82,0.67],[0.79,0.76],[0.72,0.76],[0.7,0.64],[0.66,0.6]]}]},
          {title:"Steering", body:"You're the one who turns the boat. But you're way in the back, and you can't see what's in front! Who do you trust to tell you which way to go?",
            areas:[{poly:[[0.845,0.55],[0.858,0.5],[0.885,0.48],[0.91,0.505],[0.935,0.58],[0.93,0.76],[0.78,0.77],[0.82,0.68],[0.825,0.63]]}]},
          {title:"In the horse boat", body:"Are you a soldier, or are you a horse? If the horses could talk, what would they say about this trip?",
            areas:[{poly:[[0.69,0.5],[0.71,0.44],[0.76,0.45],[0.775,0.4],[0.83,0.38],[0.88,0.38],[0.96,0.4],[0.96,0.6],[0.9,0.6],[0.84,0.56],[0.7,0.56]]}]},
          {title:"Way back there", body:"From back here, the general looks tiny. But you can still see the flag! How does that make you feel?",
            areas:[{poly:[[0.58,0.45],[0.72,0.43],[0.78,0.45],[0.72,0.5],[0.58,0.5]]}, {x:0.93, y:0.4, w:0.07, h:0.22}]},
          {title:"In the river?!", body:"Brrr! That water is full of ice! Quick, look for something you could grab. Who do you think would pull you in?",
            areas:[{x:0, y:0.45, w:1, h:0.55}]},
          {title:"Up in the sky", body:"You must be a bird! You can see the whole river from up there. What do you see on the other side?",
            areas:[{x:0, y:0, w:1, h:1}]}
        ]},
      {cx:.5, cy:.5, title:"Leutze's story", crossing:{}}
    ],
    done:[
      "Leutze painted this whole thing twice! The first one was damaged by a fire in his studio. So he picked up his brushes and started all over again.",
      "What do you do when something feels too hard? What story could you tell yourself?",
      "The real painting is more than 21 feet wide! At the Met, stand way back and take in the whole story. Look up: there's a giant golden eagle on top of the frame. Then walk up close, and look way down low, on the left. Can you find the secret date in the ice?"
    ]
  },
  {
    id:"gulfstream", museum:"met", title:"The Gulf Stream", artist:"Winslow Homer",
    card:"One man, one broken boat, and sharks all around.",
    subtitle:"A small boat on a very big sea.",
    alt:"The Gulf Stream by Winslow Homer: a Black sailor leans back on the deck of a small boat with a broken mast, looking off to the side, while sharks circle in dark blue waves, a twisting waterspout rises on the horizon, and a ship sails far away in the mist",
    meet:"Winslow Homer started out drawing pictures for magazines. Later he lived by the ocean in Maine and painted the sea in all kinds of weather. He knew this sea, too. \"I have crossed the Gulf Stream ten times,\" he wrote, \"and I should know something about it.\"",
    intro:"You've sat with him for a while. Now let's look for clues.",
    src:"images/gulf-stream.jpg", tiles:"images/gulf-stream.dzi", maxZoom:5, tall:true,
    prompts:[
      "Just look. One small boat, and a very big sea.",
      "Climb aboard. The deck is tipping. What do you hear? What do you smell?",
      "Sit down next to him for a while. He's leaning back. Try leaning back just the way he does.",
      "Look at his face. What do you think he's thinking about?",
      "Now look out over the water, the way he's looking. What do you think he sees?",
      "Float back out, slowly. What's all around him? What do you think happens next?"
    ],
    ride:[ {x:0, y:0, w:1, h:1}, {x:0.265, y:0.355, w:0.43, h:0.39}, {x:0.455, y:0.365, w:0.19, h:0.27}, {x:0.565, y:0.365, w:0.095, h:0.12}, {x:0.69, y:0.2, w:0.31, h:0.42}, {x:0, y:0, w:1, h:1} ],
    stops:[
      {find:"Find the biggest shark.", box:{x:0.27, y:0.36, w:0.47, h:0.58},
        areas:[{poly:[[0.396,0.745],[0.412,0.728],[0.44,0.729],[0.475,0.734],[0.5,0.746],[0.54,0.762],[0.578,0.768],[0.6,0.775],[0.618,0.742],[0.634,0.706],[0.65,0.68],[0.652,0.72],[0.656,0.76],[0.666,0.787],[0.69,0.797],[0.65,0.808],[0.6,0.811],[0.56,0.816],[0.53,0.842],[0.5,0.856],[0.46,0.853],[0.43,0.849],[0.418,0.812],[0.4,0.777]]}],
        hint:"near the bottom, right in the middle",
        title:"As long as a car", body:"Homer said this shark is fifteen feet long! Now look up at the man. He isn't even looking at it. Is he brave? Is he too tired to care? Or is he used to sharks by now?"},
      {find:"The sail used to hang on a tall pole. Find where the pole snapped off.", box:{x:0.255, y:0.41, w:0.25, h:0.26},
        areas:[{poly:[[0.342,0.428],[0.354,0.436],[0.366,0.462],[0.378,0.482],[0.388,0.492],[0.384,0.508],[0.364,0.514],[0.35,0.5],[0.34,0.468]]}, {poly:[[0.268,0.456],[0.302,0.464],[0.322,0.472],[0.336,0.48],[0.343,0.502],[0.331,0.514],[0.316,0.502],[0.3,0.494],[0.27,0.478]]}],
        hint:"at the left end of the boat",
        title:"Snap!", body:"That pole is called a mast. The sail is lying in a heap behind it, and the part that steers the boat is gone, too. Homer said a hurricane blew him out to sea. So is the worst part over?"},
      {find:"Uh-oh. Look far away, and find a tornado.", box:{x:0.64, y:0, w:0.36, h:0.3},
        areas:[{poly:[[0.69,0],[0.905,0],[0.9,0.022],[0.878,0.034],[0.866,0.055],[0.862,0.08],[0.87,0.11],[0.866,0.15],[0.86,0.19],[0.868,0.24],[0.82,0.24],[0.834,0.215],[0.837,0.18],[0.835,0.15],[0.826,0.125],[0.808,0.1],[0.78,0.085],[0.74,0.07],[0.716,0.045]]}],
        hint:"up at the top, on the right side",
        title:"A tornado at sea", body:"It's called a waterspout. Is it coming to get him? Or did it already go by? Look as long as you like. There's no way to tell."},
      {find:"Find something red floating in the water.", box:{x:0.828, y:0.46, w:0.09, h:0.075}, focus:{x:0.828, y:0.46, w:0.09, h:0.075},
        areas:[{poly:[[0.83,0.5],[0.845,0.484],[0.885,0.486],[0.92,0.474],[0.955,0.5],[0.958,0.522],[0.94,0.534],[0.91,0.516],[0.88,0.524],[0.84,0.522],[0.822,0.512]]},
          {poly:[[0.19,0.862],[0.24,0.852],[0.3,0.842],[0.348,0.852],[0.35,0.895],[0.4,0.905],[0.405,0.945],[0.385,0.99],[0.335,0.992],[0.31,0.965],[0.265,0.945],[0.262,0.905],[0.2,0.888]], quiet:true},
          {x:0.795, y:0.29, w:0.08, h:0.075, quiet:true}, {x:0.93, y:0.31, w:0.055, h:0.055, quiet:true}, {x:0.73, y:0.465, w:0.085, h:0.04, quiet:true}, {x:0.955, y:0.45, w:0.045, h:0.03, quiet:true}, {x:0.74, y:0.955, w:0.07, h:0.04, quiet:true}, {x:0.955, y:0.84, w:0.045, h:0.045, quiet:true},
          {x:0.115, y:0.41, w:0.045, h:0.05, quiet:true}, {x:0.095, y:0.5, w:0.035, h:0.04, quiet:true}, {x:0.03, y:0.735, w:0.08, h:0.045, quiet:true}, {x:0.045, y:0.665, w:0.045, h:0.03, quiet:true}, {x:0.85, y:0.63, w:0.115, h:0.12, quiet:true}, {x:0.49, y:0.39, w:0.085, h:0.035, quiet:true}, {x:0.43, y:0.94, w:0.09, h:0.05, quiet:true}],
        hint:"on the right side, near the little flying fish",
        title:"Is that blood?", body:"Lots of people think so! But look closer. See the tiny yellow dots, like berries? It's probably a kind of seaweed that floats all over the Gulf Stream. From far away, though... what would you think?"},
      {find:"Find something sweet to eat.", box:{x:0.375, y:0.465, w:0.185, h:0.205},
        areas:[{poly:[[0.448,0.58],[0.455,0.55],[0.458,0.53],[0.472,0.512],[0.484,0.498],[0.506,0.51],[0.51,0.54],[0.503,0.572],[0.52,0.57],[0.522,0.596],[0.503,0.616],[0.486,0.628],[0.494,0.662],[0.476,0.664],[0.468,0.65],[0.44,0.664],[0.405,0.664],[0.412,0.642],[0.383,0.652],[0.377,0.634],[0.42,0.618],[0.447,0.608],[0.46,0.594],[0.449,0.59]]}, {x:0.523, y:0.48, w:0.018, h:0.036, quiet:true}],
        hint:"by his feet",
        title:"Sugarcane", body:"It's sweet and juicy, and it may be all the food he has. But sugarcane has a sad story, too. For hundreds of years, people were stolen from their homes in Africa, carried across this ocean, and forced to grow it. That was called slavery.",
        // (nothing here points ahead to the four stories; anyone who hears the echo gets to find it on their own)
        then:{title:"When Homer painted this", box:{x:0.265, y:0.355, w:0.43, h:0.39}, body:"By then, after a long fight, slavery had ended in the Americas. But freed people and their children faced a long list of new challenges, like unfair laws and unfair pay. Some people think Homer put the sugarcane here so we'd remember. What do you think?"}},
      {find:"Look far, far away. Can you find another ship?", cx:0.239, cy:0.203, r:0.085, hit:0.055, z:4.6, hint:"way up on the left, where the sea meets the sky",
        title:"Is help coming?", body:"At first this ship wasn't here. Homer added it later. Maybe it means hope! But it's so far away, and the man is facing the other way. Does he know it's there? Does anybody on it know he's here?"},
      {find:"Now look at the man's face. Can you find his eyes?", box:{x:0.565, y:0.355, w:0.09, h:0.11}, focus:{x:0.565, y:0.355, w:0.09, h:0.11},
        areas:[{poly:[[0.594,0.4],[0.599,0.38],[0.612,0.373],[0.625,0.38],[0.63,0.4],[0.628,0.425],[0.612,0.435],[0.598,0.425]]}],
        hint:"in the shadow under his eyebrows",
        title:"You can't see them!", body:"Homer painted them in deep, dark shadow. So we can't tell what he's looking at. Something coming closer? Something going away? Or nothing at all?"},
      {find:"What's his story?", cx:0.55, cy:0.5, box:{x:0.455, y:0.365, w:0.19, h:0.27},
        // the same pose, four ways: each reading looks at a different part of him, and has a line to say out loud
        story:{ name:"Four stories", steps:[
          {say:"Maybe he's given up.", box:{x:0.455, y:0.365, w:0.19, h:0.27}, more:"He's lying back. He isn't steering, and he isn't calling for help. Say it for him, in a tired voice:", line:"It's over."},
          {say:"Or maybe he just won!", box:{x:0.535, y:0.365, w:0.115, h:0.16}, more:"Look again. His head is up, and his shoulders are strong. He's a champion, resting after the fight of his life. Say it like a winner:", line:"It's over!"},
          {say:"Or maybe he lost.", box:{x:0.265, y:0.365, w:0.43, h:0.33}, more:"Look at the broken mast, the sail in a heap, and all those sharks. Say it in a small, sad voice:", line:"It's over\u2026"},
          {say:"Or maybe it's only starting.", box:{x:0.575, y:0.355, w:0.13, h:0.15}, more:"He's saving his strength. He's watching something we can't see. Say it like you mean it:", line:"It's not over."}
        ] },
        title:"One man, four stories", body:"He never moved. Which story is it for you? Which clues make you think so?"}
    ],
    done:[
      "So what happens to him? People kept asking Homer, and he got tired of it. Fine, he wrote: the man will be rescued, go home to his friends, \"& ever after live happily.\"",
      "He was joking! He wasn't going to tell. But you know all the clues now, so your guess is as good as anybody's.",
      "At the Met, look in the bottom left corner. Under Homer's name there's a faint little note: \"At 12 feet from this picture you can see it.\" He meant it! \"Do not smell of this,\" he wrote, \"but stand off!\" So get up close, then take five big grown-up steps back. What can you see now?"
    ]
  },
  {
    id:"oxbow", museum:"met", title:"The Oxbow", artist:"Thomas Cole",
    card:"A storm on one side, sunshine on the other, and a river that almost makes a loop.",
    subtitle:"The view from a mountaintop, just after a thunderstorm.",
    alt:"View from Mount Holyoke, Northampton, Massachusetts, after a Thunderstorm, known as The Oxbow, by Thomas Cole: from a wild, rocky hill with a broken tree and dark storm clouds on the left, we look down on a sunny valley of farm fields on the right, where a wide river curves around in a big loop",
    meet:"Thomas Cole was born in England and came to America with his family when he was seventeen. He mostly taught himself to paint. He hiked through the mountains with his sketching things under his arm, then turned his sketches into big paintings back in his studio.",
    intro:"You've enjoyed the view. Now let's go exploring on the mountain.",
    src:"images/oxbow.jpg", tiles:"images/oxbow-large.jpg",
    prompts:[
      "Just look. You're standing on top of a mountain, and a storm has just gone by.",
      "Look at the left side, then the right side. How are they different?",
      "Follow the river with your eyes, all the way around the bend.",
      "Where is the storm now? Can you find the rain?",
      "Where would you rather be: up here in the wild woods, or down there by the farms? Why?"
    ],
    stops:[],
    done:[]
  },
  {
    id:"andes", museum:"met", title:"Heart of the Andes", artist:"Frederic Edwin Church",
    card:"A snowy mountain, a rushing waterfall, and every single leaf.",
    subtitle:"A whole world in one painting, from warm forest to cold snow.",
    alt:"Heart of the Andes by Frederic Edwin Church: a wide view in South America, with a snow-covered mountain far away on the left, brown hills, a green valley with a tiny village, a waterfall spilling into a pool, and trees, vines and flowers painted in tiny detail close up",
    meet:"At eighteen, Church went to live and learn with Thomas Cole, who painted The Oxbow. Later he took two long trips to South America, sketching all the way. Thousands of people bought tickets to see this painting, and looked at it through little binoculars.",
    intro:"You've seen the whole view. Now let's look the way those visitors did: up close. It's full of tiny things, so zoom way in!",
    src:"images/heart-of-the-andes.jpg", tiles:"images/heart-of-the-andes.dzi", maxZoom:1.5, tall:true, explore:true,
    prompts:[
      "Just look. The real painting is ten feet wide, so pretend it fills a whole wall.",
      "Pretend your eyes are walking. Start on the path at the bottom, and see how far you can go.",
      "Where in this painting would you need a winter coat? Where could you go barefoot?",
      "Pick one plant and look at its leaves. Then find a plant that's completely different.",
      "If you sat down by the waterfall, what would you hear? What would you smell?"
    ],
    // big and easy first, then smaller and smaller, then one with no wrong answer
    stops:[
      {find:"Can you find the mountain covered in snow?", box:{x:0, y:0.13, w:0.36, h:0.27}, outline:true,
        areas:[{poly:[[0.03,0.33],[0.055,0.275],[0.1,0.252],[0.125,0.235],[0.14,0.205],[0.16,0.183],[0.18,0.177],[0.205,0.19],[0.225,0.21],[0.245,0.235],[0.27,0.265],[0.3,0.29],[0.285,0.32],[0.245,0.325],[0.22,0.35],[0.18,0.372],[0.14,0.36],[0.11,0.335],[0.07,0.33]]}, {x:0.28, y:0.222, w:0.06, h:0.06, quiet:true}],
        hint:"far away, on the left",
        title:"Chimborazo", body:"Say it: chim-bo-RAH-so! It's a sleeping volcano in Ecuador. For a long time, people thought it was the tallest mountain in the world. It isn't, but its top really does stick out farther into space than any other spot on Earth."},
      {find:"Can you find the big waterfall?", box:{x:0.535, y:0.69, w:0.17, h:0.21}, outline:true,
        areas:[{poly:[[0.572,0.762],[0.6,0.758],[0.635,0.757],[0.645,0.735],[0.66,0.76],[0.672,0.768],[0.67,0.83],[0.66,0.852],[0.62,0.86],[0.565,0.862],[0.572,0.81]]}],
        hint:"near the bottom, a little to the right",
        title:"What color is water?", body:"Zoom in and look. Church used yellow, pink, gray, and just a little blue. The sun shines on one part of the falls and misses the rest. Now close your eyes. Can you hear it?"},
      {find:"Can you find a bush full of blue flowers?", box:{x:0.89, y:0.645, w:0.11, h:0.19}, outline:true,
        areas:[{poly:[[0.906,0.772],[0.912,0.752],[0.92,0.735],[0.921,0.712],[0.933,0.688],[0.95,0.68],[0.966,0.694],[0.984,0.698],[0.987,0.72],[0.979,0.735],[0.983,0.757],[0.975,0.786],[0.957,0.8],[0.948,0.815],[0.925,0.806],[0.91,0.792]]},
          {x:0.98, y:0.61, w:0.02, h:0.1, quiet:true}, {x:0.963, y:0.825, w:0.037, h:0.03, quiet:true}],
        hint:"all the way over on the right",
        title:"Count the leaves!", body:"The writer Mark Twain went to see this painting again and again. He said you could \"count the very leaves on the trees,\" and that by the third visit your brain would be \"gasping.\" Zoom in on any plant you like. How close can you get?"},
      {find:"Far away, there's a tiny village by the water. Can you find it?", box:{x:0.362, y:0.61, w:0.105, h:0.09}, focus:{x:0.362, y:0.61, w:0.105, h:0.09},
        areas:[{x:0.3684, y:0.632, w:0.09, h:0.032}, {x:0.375, y:0.66, w:0.075, h:0.03, quiet:true}],
        hint:"in the middle, just past the trees",
        title:"Red doors and all", body:"There's a church with a bell tower, and houses with straw roofs. Look at the water, too. The church is in there, upside down! On the real painting, the whole church is about as big as a ping-pong ball."},
      {find:"Two people stopped to rest. Can you find them?", tap:"Tap them!", box:{x:0.278, y:0.778, w:0.05, h:0.072}, focus:{x:0.278, y:0.778, w:0.05, h:0.072},
        areas:[{x:0.289, y:0.8142, w:0.0112, h:0.0284}, {x:0.303, y:0.788, w:0.014, h:0.054, quiet:true}],
        hint:"near the bottom, on the path",
        title:"The only two", body:"Look as long as you like. There's nobody else in sight! On the real painting, they're only about as tall as your thumb. Somebody hung flowers on the cross next to them. Why do you think they stopped here?"},
      {find:"Church hid his name in here. Can you find it?", box:{x:0.052, y:0.815, w:0.034, h:0.06}, focus:{x:0.052, y:0.815, w:0.034, h:0.06},
        areas:[{x:0.061, y:0.8437, w:0.0155, h:0.0188}, {poly:[[0.058,0.79],[0.076,0.79],[0.078,0.9],[0.058,0.9]], quiet:true}],
        hint:"on a tree, down in the left corner",
        title:"Carved in the bark", body:"He didn't sign on top of his painting. He signed inside it, as if he'd walked right up to this tree and carved his name with a knife. He even made the sun shine on it, like a spotlight!"},
      {find:"Little waterfalls are hiding, too. Can you find one?", box:{x:0.405, y:0.785, w:0.075, h:0.095}, focus:{x:0.405, y:0.785, w:0.075, h:0.095},
        areas:[{x:0.4377, y:0.8027, w:0.0174, h:0.0367}, {x:0.4605, y:0.8555, w:0.0079, h:0.0167, quiet:true}, {x:0.4184, y:0.8537, w:0.0047, h:0.0117, quiet:true}, {x:0.1362, y:0.9184, w:0.0072, h:0.0457, quiet:true}],
        hint:"in the rocks, to the left of the big waterfall",
        title:"Follow the water", body:"Did you find this one, or another? The snow melts up on the mountain. The water runs down the rocks and into the pool, and the plants drink it. Church loved the books of a scientist named Humboldt, who said that everything in nature is connected."},
      {find:"Can you find a bird with a very, very long tail?", box:{x:0.1, y:0.913, w:0.05, h:0.08}, focus:{x:0.1, y:0.913, w:0.05, h:0.08},
        areas:[{x:0.1201, y:0.9264, w:0.0128, h:0.0535}],
        hint:"in the dark, down in the left corner",
        title:"The quetzal", body:"Say it: ket-SAHL! Here's something funny. Quetzals with tails this long live in Mexico and Central America, hundreds of miles away from these mountains. So how did one get here?"},
      {find:"Can you find two yellow butterflies?", tap:"Tap them!", box:{x:0.081, y:0.932, w:0.031, h:0.044}, focus:{x:0.081, y:0.932, w:0.031, h:0.044},
        areas:[{x:0.092, y:0.9477, w:0.0088, h:0.0122}],
        hint:"very close to the bird you just found",
        title:"As small as your fingernail", body:"That's how big each one is on the real painting! No wonder people brought those little binoculars. They hunted for tiny things in here, just like you're doing now."},
      {find:"Can you find a little red bird flying?", box:{x:0.907, y:0.645, w:0.036, h:0.058}, focus:{x:0.907, y:0.645, w:0.036, h:0.058},
        areas:[{x:0.9205, y:0.6583, w:0.008, h:0.0074}, {x:0.922, y:0.68, w:0.004, h:0.014, quiet:true}, {x:0.8594, y:0.7972, w:0.0065, h:0.0152, quiet:true}],
        hint:"in the shadows, just above the blue flowers",
        title:"Flap, flap, tweet!", body:"Now look right below it. A gray bird has its beak up in the air. It must be singing! What do you think it's singing about?"},
      {find:"There's a bird's nest up in the trees, but it doesn't look like a nest at all. Can you find it?", box:{x:0.885, y:0.383, w:0.04, h:0.068}, focus:{x:0.885, y:0.383, w:0.04, h:0.068},
        areas:[{x:0.9012, y:0.4087, w:0.0068, h:0.0209}],
        hint:"on the right, hanging from a branch",
        title:"A nest like a sock", body:"Some birds in South America weave nests that hang from the ends of branches, like long socks. It's hard for snakes and monkeys to get in! In the real painting, this one is shorter than your pinky."},
      {find:"Now look far, far away. Can you find a puff of smoke?", box:{x:0.32, y:0.295, w:0.08, h:0.1}, focus:{x:0.32, y:0.295, w:0.08, h:0.1},
        areas:[{x:0.3504, y:0.3349, w:0.019, h:0.0255}],
        hint:"on the side of the brown mountain, just right of the snow",
        title:"Somebody's up there!", body:"It looks like smoke from a campfire, so far away that the whole fire is just a speck. Who do you think is up there? What are they cooking?"},
      {find:"You have one whole day here. Where will you go first?", tap:"Tap the spot!", cx:0.5, cy:0.5, anywhere:true, near:0.24, r:0.05,
        title:"Good choice!", body:"What would you do when you got there? What would you bring home to remember it?",
        places:[
          {title:"Up in the snow", body:"Brr! Bring your warmest coat and a lot of snacks. It's a long, long climb. What could you see from the top?",
            areas:[{poly:[[0.02,0.335],[0.05,0.27],[0.125,0.23],[0.14,0.2],[0.178,0.172],[0.225,0.205],[0.27,0.25],[0.302,0.218],[0.35,0.245],[0.3,0.31],[0.22,0.355],[0.18,0.38],[0.11,0.345]]}]},
          {title:"Down in the village", body:"Somebody there might share their lunch. What do you hope they're cooking? What would you like to ask them?", areas:[{x:0.36, y:0.62, w:0.115, h:0.075}]},
          {title:"By the waterfall", body:"ROAR! You'd have to shout to hear each other. Would you put your toes in? How cold do you think it is?", areas:[{poly:[[0.55,0.71],[0.6,0.68],[0.66,0.7],[0.69,0.78],[0.69,0.87],[0.79,0.88],[0.75,1],[0.5,1],[0.51,0.9],[0.55,0.86]]}]},
          {title:"On the path", body:"You'd meet the two travelers first. What would you say to them? And then which way would you walk?", areas:[{poly:[[0.24,0.8],[0.3,0.76],[0.345,0.8],[0.35,0.9],[0.31,1],[0.18,1],[0.22,0.93]]}]},
          {title:"Up in the clouds", body:"You'd need wings for that! What kind of bird would you be? What would look tiny from up there?",
            areas:[{poly:[[0,0],[1,0],[1,0.085],[0.93,0.12],[0.89,0.17],[0.8,0.2],[0.75,0.18],[0.7,0.155],[0.63,0.135],[0.55,0.165],[0.46,0.19],[0.4,0.215],[0.35,0.25],[0.27,0.255],[0.178,0.17],[0.12,0.23],[0,0.29]]}]},
          {title:"Over the mountain", body:"That's a long, steep hike. What would you pack? And what do you think is on the other side?", areas:[{poly:[[0.3,0.31],[0.46,0.18],[0.63,0.13],[0.77,0.19],[0.72,0.25],[0.63,0.42],[0.7,0.48],[0.55,0.6],[0.13,0.6],[0.13,0.5],[0,0.4],[0,0.28],[0.1,0.35],[0.2,0.38]]}]},
          {title:"Into the trees", body:"Walk slowly, and listen. Something is rustling in the leaves! What do you think it is? What do you smell?", areas:[{x:0, y:0, w:1, h:1}]}
        ]},
      {cx:.5, cy:.5, title:"A valley of your own", valley:{save:"valley"}}
    ],
    done:[
      "Church could have painted one real view, exactly the way it was. He decided to build a whole world instead, out of his favorite parts of many places.",
      "Why do you think he did that? What would go in a painting of your favorite parts of everywhere you've ever been?",
      "The real painting is ten feet wide! At the Met, bring binoculars, the way people did in 1859. Stand back and take in the whole view first. Then walk up close, and see if you can find the butterflies again."
    ]
  },
  {
    id:"broncho", museum:"met", title:"The Broncho Buster", artist:"Frederic Remington", kind:"sculpture",
    card:"A wild horse, a cowboy, and one very bumpy ride.",
    subtitle:"Heavy metal that looks like it's about to leap away.",
    alt:"The Broncho Buster by Frederic Remington: a dark bronze sculpture of a cowboy hanging on to a horse that is rearing up on its back legs, one of his arms flung out behind him and a rein dangling to the ground",
    meet:"Frederic Remington grew up in northern New York and became famous for his magazine pictures of cowboys, horses and soldiers. Then a sculptor encouraged him to try making a sculpture, and this cowboy was his very first one! Near the end of his life he made it again, bigger. That's the one you see here.",
    intro:"You've held on tight. Now let's look closer.",
    src:"images/broncho-buster.jpg", tiles:"images/broncho-buster-large.jpg", thumbPos:"50% 18%",
    // looking happens in 3D: the photo turns into a model you can walk around (sculpture3d.js)
    model3d:{
      dir:"models/broncho/", other:"chicago.jpg",
      says:["It all started with one photo.", "A computer turned it into thousands of dots.", "But the photo doesn't show the back!", "So it borrowed the back from another one, in Chicago.", "Now you can walk all the way around it."],
      note:"A computer model to get you ready for the real one. Photos: The Metropolitan Museum of Art; The Art Institute of Chicago, George F. Harding Collection."
    },
    prompts:[
      "Just look. A cowboy, and a horse that doesn't want anybody on its back.",
      "Start at the tip of the tail and follow the horse with your eyes, all the way to its nose.",
      "Which parts of the horse are touching the ground?",
      "Look at the cowboy. What is he holding on to?",
      "Nothing here is really moving. So why does it feel like it is? What happens next?"
    ],
    // literal finds first, all on the Met's own photo; then two with no wrong answer: how rough should he be, and where to stand
    stops:[
      {find:"Can you find the horse's tail?", cx:0.18, cy:0.735, box:{x:0.04, y:0.62, w:0.29, h:0.2}, areas:[{poly:[[0.055,0.675],[0.12,0.695],[0.2,0.705],[0.225,0.635],[0.27,0.66],[0.295,0.735],[0.275,0.765],[0.25,0.785],[0.2,0.815],[0.165,0.785],[0.08,0.775],[0.065,0.72]]}],
        title:"A flying tail", body:"There's no wind in a sculpture, but look at that tail go! It's made of hard metal, and Remington still made the hair whip around. What does it tell you about how the horse is moving?"},
      {find:"Can you find the hand that's holding on?", cx:0.632, cy:0.215, box:{x:0.51, y:0.14, w:0.24, h:0.14}, areas:[{x:0.575, y:0.18, w:0.105, h:0.07}], hint:"near the horse's mane",
        title:"Hang on!", body:"This hand has the reins and a rope. His other arm is flung way out behind him. Try it: one fist tight, one arm out. Which way does your body lean?"},
      {find:"His foot slipped out of something. Can you find the empty stirrup?", cx:0.478, cy:0.43, box:{x:0.33, y:0.335, w:0.3, h:0.18}, areas:[{x:0.45, y:0.385, w:0.062, h:0.09}], hint:"below his knee, near the middle of the horse",
        title:"Whoops", body:"A stirrup is a loop for a rider's foot. This one is empty, so it's swinging loose. What else is coming loose on this ride?"},
      {find:"Can you find the two hooves holding everything up?", cx:0.49, cy:0.835, box:{x:0.3, y:0.755, w:0.38, h:0.15}, areas:[{poly:[[0.33,0.815],[0.385,0.815],[0.47,0.85],[0.46,0.88],[0.37,0.875]]},{poly:[[0.51,0.79],[0.56,0.79],[0.63,0.83],[0.61,0.86],[0.53,0.845]]}], hint:"at the bottom of the back legs",
        title:"A balancing act", body:"The whole ride, horse and cowboy, balances on two back hooves! Bronze is strong enough for that. If these skinny legs were carved from marble, they'd probably snap."},
      {find:"Can you find the loop of rope on the ground?", cx:0.46, cy:0.828, box:{x:0.31, y:0.765, w:0.3, h:0.12}, areas:[{x:0.415, y:0.795, w:0.105, h:0.06}], hint:"between the two back hooves",
        title:"Follow the rope", body:"Start at the loop and follow the rope up with your finger. Where does it go? It's one long, skinny line of metal, running all the way up to his hand."},
      {find:"There are words on this sculpture. Can you find them?", cx:0.49, cy:0.892, box:{x:0.27, y:0.855, w:0.46, h:0.06}, areas:[{x:0.28, y:0.868, w:0.44, h:0.045}], hint:"along the front edge of the base",
        title:"It was a present", body:"They say who it was for: Jacob Ruppert, on November 9, 1910. It came from a group of New York beer makers, because he made beer too. A few years later he became an owner of the New York Yankees!"},
      {find:"Smooth or splash?", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        smooth:{
          say:["He's so rough and bumpy! It looks like the bronze is splashing out in every direction. Is that a mistake?",
               "A computer can make a much smoother horse. Rub him, nice and slow, and see!",
               "A computer made this horse. It's shiny and smooth, with every hair in place. Is it better?",
               "Maybe Remington worked like this: Yah! Bam! Yee-ha! Tap him all over.",
               "Here's how Remington left him. A computer can make him smoother, or even wilder. Now you choose! Where would you stop?"],
          better:[["Yes", "He's very handsome! But where did the splash go?"], ["No", "What's missing? The splash!"]],
          tip:[["Slide to turn him.", "Drag to turn him."], ["Press and rub with one finger.", "Hold the button down and rub."], ["Slide to turn him.", "Drag to turn him."], ["Tap, tap, tap!", "Click, click, click!"], ["", ""]],
          go:["Let's fix it", "", "", "", "I'd stop here"], all:["Smooth the rest", "All at once!"],
          words:["Yah!", "Bam!", "Yee-ha!"], mark:"Remington", ends:["Smoother", "Wilder"],
          lead:["You chose smoother! Remington chose this.", "You chose the same as Remington!", "You chose wilder! Remington chose this."],
          flat:"A computer can make Remington's horse smoother, or even wilder. Slide to see, then you choose! Where would you stop?",
          pics:["models/broncho/smooth.jpg", "models/broncho/real.jpg", "models/broncho/wild.jpg"]
        },
        title:"Not a mistake. A choice!", body:"A computer can make him smooth or wild. But somebody has to choose! Remington loved the idea of wild, brave cowboys, so he left in the bumps. That choice is the art. He made this big model in just a few weeks. He must have felt pretty wild and brave himself!"},
      {find:"Pick your spot", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        spot:{
          ask:["Walk around the ride. Where does it look the wildest?", "Now find where he looks most likely to fall off."],
          see:["What can you see from here that you couldn't see from the front?", "What can you see from here that you couldn't see from the back?"],
          compare:"Same horse, same second. Which one tells the story better?",
          // where each turn of the model is in the room (the first is the front)
          places:[[10, "on the side with the writing"], [100, "in front of the horse's nose"], [190, "on the side across from the writing"], [280, "behind the horse's tail"]],
          card:"Is it still the best view? Then peek at the back of his hat. Our photo couldn't show it!",
          flat:"At the Met, walk all the way around the ride. Where does it look the wildest? Where does he look most likely to fall off? Then peek at the back of his hat. Our photo couldn't show it!"
        },
        title:"Your spot at the Met", body:""}
    ],
    done:[
      "Frederic Remington made his first Broncho Buster in 1895. It was a big hit. Near the end of his life he made it again, larger and wilder. The one at the Met is that bigger one, almost three feet tall.",
      "Walk past a painting and it's still the same picture. Walk around a sculpture like this and every step gives you a new one. That's why you got to pick your own spot.",
      "At the Met, go to the American Wing and find your spot. Then keep walking, slowly, all the way around. What did you see that a screen can't show you?"
    ]
  },
  {
    id:"hiawatha", museum:"met", title:"Hiawatha", artist:"Edmonia Lewis", kind:"sculpture",
    card:"The hero of a famous poem, carved from smooth white stone.",
    subtitle:"A quiet face, soft feathers and fur, and all of it is stone.",
    alt:"Hiawatha by Edmonia Lewis: the head and shoulders of a young Native American man carved in white marble, with feathers in his long hair, a necklace of pointed beads, and a robe with a furry edge over one shoulder, looking calmly down and to the side",
    meet:"Edmonia Lewis's mother was Ojibwe (say oh-JIB-way) and her father was Black. As a little girl she was called Wildfire. She moved to Rome, in Italy, to carve marble, and she became famous around the world. Many sculptors there paid helpers to do the carving. At first she did her own, and later she had helpers too.",
    intro:"You've sat quietly with him. Now let's look closer.",
    src:"images/hiawatha.jpg", tiles:"images/hiawatha-large.jpg", thumbPos:"50% 6%",
    prompts:[
      "Just look. Try to keep as still as he is.",
      "Look at his face. What kind of thoughts do you think he's having?",
      "All of this is hard stone. Can you find a part that looks soft?",
      "What is he wearing? Look at his hair, his neck and his shoulder.",
      "If he could talk, what do you think his voice would sound like?"
    ],
    stops:[],
    done:[]
  },
  {
    id:"madamex", museum:"met", title:"Madame X", artist:"John Singer Sargent",
    card:"A long black dress, a turned head, and a portrait that got everyone talking.",
    subtitle:"She is looking at something. But not at you.",
    alt:"Madame X by John Singer Sargent: a pale woman in a long black dress with sparkling straps stands with her face turned to the side, one hand leaning on a small round table and the other holding a closed fan, in front of a plain brown background",
    meet:"John Singer Sargent was an American who grew up traveling all over Europe with his family. He was still in his twenties when he showed this portrait in Paris, and people made fun of it. He kept it in his own studio for years. When he finally sold it to the Met, he wrote, \"I suppose it is the best thing I have done.\"",
    intro:"You've met Madame X. Now let's look closely, from her head to the hem of her dress.",
    src:"images/madame-x.jpg", tiles:"images/madame-x-large.jpg", thumbPos:"50% 11%", tall:true,
    prompts:[
      "Just look. She isn't looking at you. What do you think she's looking at?",
      "Follow the edge of her with your eyes, from her nose all the way down to the floor.",
      "Try standing just like her: lean one hand on a table, and turn your head to the side. Is it easy?",
      "What else is in the room? Why do you think the painter left it so empty?",
      "If you could ask her one question, what would it be?"
    ],
    stops:[
      {find:"Find the tiny moon sparkling in her hair.", cx:0.498, cy:0.1205, r:0.075, hit:0.08, z:4.6, hint:"right on top of her head",
        title:"A moon made of diamonds", body:"A little moon like this was the sign of Diana, the Roman goddess of the moon and of hunting."},
      {find:"Find her bright pink ear.", cx:0.467, cy:0.184, r:0.1, hit:0.075, z:3.2, hint:"just behind her cheek",
        title:"One pink ear", body:"She wore so much powder that her skin looks pale, almost lavender. But not her ear! Remember that ear. It comes up again soon."},
      {find:"Find the sparkly straps holding up her dress.", cx:0.48, cy:0.29, box:{x:0.27, y:0.215, w:0.44, h:0.15},
        areas:[{poly:[[0.318,0.262],[0.374,0.262],[0.372,0.3],[0.368,0.345],[0.306,0.345],[0.316,0.3]]}, {poly:[[0.534,0.248],[0.586,0.248],[0.612,0.275],[0.638,0.318],[0.598,0.326],[0.572,0.3]]}],
        hint:"on her shoulders",
        title:"Two sparkly straps", body:"They look like chains made of jewels. One of them caused a giant fuss. You'll hear why in a minute!"},
      {find:"Find the hand that's bent backward.", cx:0.25, cy:0.535, box:{x:0.04, y:0.36, w:0.46, h:0.24},
        areas:[{poly:[[0.188,0.5],[0.245,0.494],[0.268,0.514],[0.302,0.534],[0.313,0.557],[0.285,0.571],[0.245,0.574],[0.222,0.556],[0.198,0.538]]}],
        hint:"on the little table",
        title:"Now you try it", body:"Lean on a table and turn your whole arm around, the way she does. Comfy? Sargent made about thirty practice drawings of her before he picked this pose."},
      {find:"The snooty people", cx:0.5, cy:0.3, box:{x:0, y:0, w:1, h:1},
        story:{
          // everything in quotation marks was really said or printed (… = words left out). The people are from cartoons that Honoré Daumier
          // drew at the same yearly art show in Paris (1852 to 1865), in the Met's own collection.
          crowd:{src:"images/madame-x/crowd.webp", say:"Honoré Daumier drew this crowd at the very same show, 32 years earlier."},
          people:{ critic:["images/madame-x/snoot-critic.webp", 446, 648, 0.35], couple:["images/madame-x/snoot-couple.webp", 772, 553, 0.36], tall:["images/madame-x/snoot-tall.webp", 332, 656, 0.46], stout:["images/madame-x/snoot-stout.webp", 422, 654, 0.48] },
          steps:[
            {say:"Paris, 1884. Everybody came to a giant art show.", crowd:true, more:"When they got to Madame X, they laughed! They were so snooty. (Snooty means you think you're better than everyone else.) Show me your snootiest face."},
            {say:"They made fun of her skin.", who:"critic", quote:"The bluish coloring\u2026 atrocious!", box:{x:0.2, y:0.095, w:0.56, h:0.25}, more:"Atrocious means really, really awful. Read it in your snootiest voice."},
            {say:"They made fun of her ears.", who:"couple", quote:"She paints her ears rose!", box:{x:0.4, y:0.14, w:0.15, h:0.082}, more:"Rose is a fancy word for pink. Snooty voice!"},
            {say:"They made fun of how she was standing.", who:"tall", quote:"The pose\u2026 is absurd!", box:{x:0.12, y:0.085, w:0.66, h:0.5}, more:"Absurd means very, very silly."},
            {say:"And they made a giant fuss about her dress.", who:"stout", quote:"Her dress\u2026 looks like it is about to fall off!", box:{x:0.29, y:0.235, w:0.4, h:0.17}, more:"One strap was slipping off her shoulder. Sargent painted it back up later."},
            {say:"Here's an art expert from today, looking at the very same skin.", expert:{quote:"as smooth as alabaster", who:"Elizabeth L. Block", what:"Art historian, 2018"}, box:{x:0.2, y:0.095, w:0.56, h:0.25}, more:"Alabaster is a smooth, pale stone for carving statues. Atrocious? Alabaster? Same skin, new words. That's the trick!"},
            {say:"Your turn! Say the same thing, but make it a compliment.", who:"couple", quote:"She paints her ears rose!", box:{x:0.4, y:0.14, w:0.15, h:0.082}, start:"Her ears are as pink as\u2026", flip:"Same ears, new words!"},
            {say:"Flip this one, too.", who:"tall", quote:"The pose\u2026 is absurd!", box:{x:0.12, y:0.085, w:0.66, h:0.5}, start:"She stands like\u2026", flip:"Same pose, new words!"},
            {say:"One more. Make it a compliment!", who:"stout", quote:"Her dress\u2026 looks like it is about to fall off!", box:{x:0.29, y:0.235, w:0.4, h:0.17}, start:"\u201cIt's on purpose!\u201d", more:"That's her answer in a real cartoon from 1884. Say it as cool as you can, or make up your own.", flip:"Now that's how you do it."},
            {say:"Here's what really happened.", box:{x:0, y:0, w:1, h:1}, more:"The teasing hurt. Madame X cried, and she and her mother asked Sargent to take the painting down."},
            {say:"But look what she did next!", two:[
                {src:"images/madame-x/sargent-close.webp", name:"Sargent, 1884", alt:"Madame X in her black dress, with her face turned to the side"},
                {src:"images/madame-x/courtois.webp", name:"Courtois, 1891", alt:"Madame Gautreau by Gustave Courtois: the same woman in a white dress, her face turned to the side and one strap off her shoulder"}],
              more:"Seven years later she hired another painter, Gustave Courtois. Head turned, one strap down. On purpose! Now that painting is in a famous museum, too: the Mus\u00e9e d'Orsay in Paris."}
          ]
        },
        title:"Try it for real", body:"If somebody teases you, say the same thing in new words. \u201cYep, my hair IS big. Like a lion's!\u201d And if they keep being mean, tell a grown-up you trust."},
      {find:"What if Sargent had tried to please the snooty people? Make her as soft and sweet as you like.", cx:0.5, cy:0.5, box:{x:0, y:0, w:1, h:1},
        // The bouquets are cut from paintings at the Met: Van Gogh's Irises and Roses, Redon's Vase of Flowers (Pink Background),
        // Manet's Peonies, Renoir's Bouquet of Chrysanthemums and Fantin-Latour's Summer Flowers. The chairs are at the Met, too.
        dress:{
          dir:"images/madame-x/", w:1044, h:2048, save:"madamex-room",
          fixed:{ shadow:[0,213,1044,1781], table:[0,1109,428,939], "her-light":[206,225,539,1002], "her-dark":[206,225,539,1002] },
          thumbs:{src:"images/madame-x/choices.webp", cols:6, rows:5},
          tabs:[
            {key:"dress", name:"Dress", tile:6, at:[335,621,688,1335], hint:"Pick a dress, or tap the one she's wearing.", items:[
              {id:"black", name:"Sargent's black dress", at:[333,621,690,1335]},
              {id:"pink", name:"Pink satin!", words:"a pink dress"}, {id:"sky", name:"Sky blue!", words:"a sky blue dress"}, {id:"butter", name:"Butter yellow!", words:"a yellow dress"},
              {id:"lavender", name:"Lavender!", words:"a lavender dress"}, {id:"mint", name:"Mint green!", words:"a mint green dress"}, {id:"roses", name:"Roses all over!", words:"a dress covered in roses"},
              {id:"dots", name:"Polka dots!", words:"a polka dot dress"}, {id:"stripes", name:"Stripes!", words:"a striped dress"}, {id:"rainbow", name:"A rainbow dress!", words:"a rainbow dress"}]},
            {key:"flowers", name:"Flowers", tile:16, none:"No flowers", hint:"These all come from paintings at the Met.", items:[
              {id:"irises", name:"Vincent van Gogh painted these irises.", words:"irises", at:[0,862,310,396]}, {id:"roses", name:"Vincent van Gogh painted these roses.", words:"roses", at:[0,762,273,496]},
              {id:"wildflowers", name:"Odilon Redon painted these flowers.", words:"flowers", at:[0,722,255,536]}, {id:"peonies", name:"\u00c9douard Manet painted these peonies.", words:"peonies", at:[0,792,264,466]},
              {id:"chrysanthemums", name:"Auguste Renoir painted this bouquet.", words:"flowers", at:[0,802,277,456]}, {id:"summer", name:"Henri Fantin-Latour painted these.", words:"flowers", at:[0,862,279,396]}]},
            {key:"curtain", name:"Curtain", tile:26, none:"No curtain", hint:"Pick a curtain.", at:[0,0,412,1260], items:[
              {id:"rose", name:"A rosy curtain.", words:"a pink curtain"}, {id:"gold", name:"A gold curtain.", words:"a gold curtain"}, {id:"blue", name:"A blue curtain.", words:"a blue curtain"}, {id:"white", name:"A white curtain.", words:"a white curtain"}]},
            {key:"chair", name:"Chair", tile:22, none:"No chair", hint:"These are real chairs at the Met.", items:[
              {id:"pink", name:"A soft pink armchair from France.", words:"a pink chair", at:[574,1013,470,725]}, {id:"yellow", name:"This came from a French king's game room!", words:"a yellow chair", at:[526,1012,518,726]},
              {id:"flowers", name:"The flowers are woven into the cloth.", words:"a flowery chair", at:[536,1014,508,724]}, {id:"mint", name:"A mint green chair.", words:"a green chair", at:[552,1014,492,724]}]},
            {key:"wall", name:"Wall", tile:0, at:[0,0,1044,2048], hint:"Pick a wall.", items:[
              {id:"sargent", name:"Sargent's plain brown wall"}, {id:"rose", name:"Sargent tried pink, then changed his mind!", words:"a pink wall"}, {id:"sky", name:"Sky blue.", words:"a blue wall"},
              {id:"butter", name:"Butter yellow.", words:"a yellow wall"}, {id:"sage", name:"Soft green.", words:"a green wall"}, {id:"paper", name:"Flowery wallpaper!", words:"flowery wallpaper"}]}
          ]
        },
        title:"Your Madame X", body:"You made all those choices, just like a painter does. Does she feel like the same person? We saved your picture. You'll see it again in a minute."},
      {find:"Three by Sargent", cx:0.5, cy:0.5, title:"Three by Sargent", body:"",
        // All three hang in the same room. The Met has no free photos of the other two, but both paintings are long out of copyright:
        // The Wyndham Sisters is the public-domain copy at standardebooks.org; Mr. and Mrs. I. N. Phelps Stokes was put together from
        // the whole picture and three close-ups at victorianweb.org.
        trio:{
          works:{
            a:{name:"Madame X", year:1884, src:"images/madame-x.jpg", tiles:"images/madame-x-large.jpg", alt:"Madame X in her black dress, with her face turned away"},
            b:{name:"Mrs. Stokes", year:1897, src:"images/stokes.jpg", tiles:"images/stokes-large.jpg", alt:"Mr. and Mrs. I. N. Phelps Stokes by John Singer Sargent: a smiling woman in a dark jacket and a long white skirt, a straw hat in one hand and the other hand on her hip, with her husband in the shadows behind her"},
            c:{name:"The sisters", year:1899, src:"images/wyndham.jpg", tiles:"images/wyndham-large.jpg", alt:"The Wyndham Sisters by John Singer Sargent: three women in white dresses sit together on a big sofa in a dark room, with white flowers beside them"},
            yours:{name:"Yours", src:"images/madame-x/softened.webp", alt:"Your Madame X", words:"a pink dress, peonies and a yellow chair"}
          },
          steps:[
            {q:"Which one is looking right at you?", answer:"bc", view:{ a:{x:0.34, y:0.09, w:0.32, h:0.16}, b:{x:0.32, y:0.07, w:0.46, h:0.17}, c:{x:0.24, y:0.31, w:0.6, h:0.32} },
              say:{ b:"Mrs. Stokes is, with a smile. One of the sisters is looking at you, too. Can you find her?", c:"One of the sisters is. Can you find her? Mrs. Stokes is looking at you, too." }},
            {q:"Which one is dressed for a walk?", answer:"b",
              say:{ b:"A jacket, a long plain skirt, and a straw hat in her hand. Sargent planned to paint her in a fancy dress. Then she walked in like this, and he liked it better!" }},
            {q:"Which one would the snooty people laugh at?",
              say:{ a:"They sure did! What would you say back?", b:"Maybe! Her hand is on her hip and her husband is way back in the shadows. What would they say? What would you say back?", c:"Maybe! People loved this one when it was new. But what could a snooty person say? What would you say back?" }},
            {q:"Which one doesn't care what you think?",
              say:{ a:"She won't even look at you! What else tells you?", b:"What tells you? That smile? That hand on her hip?", c:"One sister is looking far away. What do you think she's thinking about?" }},
            {q:"Now look at yours next to Sargent's.", show:["yours", "a", "c"], names:{a:"Sargent's"}, label:"Yours and Sargent's",
              note:"You gave her {words}. Sargent could paint all of that, too. Look at the sisters: white dresses, a sofa, flowers!"},
            {q:"Sargent made a bold choice.", loud:true, show:["yours", "a", "c"], names:{a:"Sargent's"}, label:"Yours and Sargent's",
              note:"For Madame X he left all that out. A plain wall, a black dress, a turned head. It was his idea to paint her, and she said yes. Why do you think he chose that? Why did she?"},
            {q:"Did he change after everyone laughed?", years:true, ask:true, label:"Last question",
              note:"He painted Mrs. Stokes 13 years later, and the sisters 2 years after that. What got softer? What's still bold?"},
            {q:"Did he change after everyone laughed?", years:true, ask:true, same:true, label:"Last question",
              note:"Maybe he got softer: white dresses, flowers, a smile. Or maybe he kept right on painting bold women, when not many people cheered for them. Look who's out in front, with her hand on her hip! What do you think?"}
          ]
        }}
    ],
    done:[
      "In 1884 people laughed at Madame X. Today she's one of the most famous paintings in the whole museum.",
      "Her pale skin, her pink ear, her turned head, her sparkly straps: what they teased her about is what people remember.",
      "At the Met, find her and stand the way she stands. Mrs. Stokes and the sisters are in the very same room! And if you hear somebody say something snooty, you know what to do. Same thing, new words."
    ]
  },
  {
    // the Met has no free photo of this one: the picture is the public-domain copy at arthistoryproject.com
    id:"ernesta", museum:"met", title:"Ernesta (Child with Nurse)", artist:"Cecilia Beaux",
    card:"A two-year-old in a pink hat, holding on to a grown-up we can't quite see.",
    subtitle:"A little girl, a big white dress, and a hand to hold.",
    alt:"Ernesta (Child with Nurse) by Cecilia Beaux: a little girl in a long white dress and a pink hat looks out at us, one arm stretched up to hold the hand of a grown-up in white whose head and shoulders are outside the picture",
    meet:"Cecilia Beaux grew up in Philadelphia with her grandmother and her aunts. She became one of the best-known portrait painters in America, and the first woman to teach full-time at Philadelphia's famous art school. This little girl is her niece, Ernesta, who was two years old.",
    intro:"You've said hello to Ernesta. Now let's look closer.",
    src:"images/ernesta.jpg", tiles:"images/ernesta-large.jpg", thumbPos:"50% 22%",
    prompts:[
      "Just look. Say hello to Ernesta.",
      "Look at her eyes. What do you think she's thinking?",
      "Who is holding her hand? Why do you think the painter didn't show us her face?",
      "Crouch down until you're as small as Ernesta. What do grown-ups look like from down there?",
      "Look at all the white in this painting. What other colors can you find hiding in it?"
    ],
    stops:[],
    done:[]
  }
];

// "Which one?" Two works side by side with a ladder of questions, planned backwards from the last one:
// first plain looking (with right answers, and showing that "both" and "neither" are real answers),
// then how each person presents herself, then open questions where any answer is fine.
// view = the part of each work to show for a question (fractions of that work; whole work if left out).
// A pair still being built can have questions:[] and no end: it shows the two works side by side and says more is coming.
window.PAIRS = [
  {
    id:"thursby-thomas", museum:"bruce", a:"thursby", b:"thomas", names:["Sargent", "Thomas"],
    title:"Two portraits", sub:"Sargent and Mickalene Thomas", cover:"images/pair-thursby-thomas.jpg",
    card:"Two women, painted 125 years apart. Which one...?",
    questions:[
      {q:"Which one has a dog?", answer:"b", yes:"A fluffy black-and-white dog sits at Tracey's feet."},
      {q:"Which one is wearing a necklace?", answer:"both", view:{a:{x:0.14, y:0.22, w:0.72, h:0.36}, b:{x:0.42, y:0.0, w:0.44, h:0.66}},
        yes:"Mrs. Thursby has a long chain. Tracey has a sparkly ring necklace. Sometimes the answer is both."},
      {q:"Which one has a big smile?", answer:"neither", view:{a:{x:0.33, y:0.225, w:0.32, h:0.16}, b:{x:0.5, y:0.0, w:0.22, h:0.29}},
        yes:"Long ago, almost nobody smiled in a portrait. Tracey doesn't have to smile either."},
      {q:"Which one has her hands on her hips?", answer:"a", view:{a:{x:0.0, y:0.2, w:1, h:0.45}, b:{x:0.3, y:0.0, w:0.66, h:0.7}},
        yes:"Mrs. Thursby: both hands, elbows out. Tracey stretches one arm across the chair instead."},
      {q:"Which one is looking right at you?", answer:"both", view:{a:{x:0.33, y:0.225, w:0.32, h:0.16}, b:{x:0.5, y:0.0, w:0.22, h:0.29}},
        yes:"Neither one looks away. They want you to look back."},
      {q:"Which picture tells you more about the person in it?", note:"Sargent tells you with her pose. Thomas tells you with a whole room of patterns and color. What did you notice first?"},
      {q:"Which one looks sure of herself?", view:{a:{x:0.0, y:0.2, w:1, h:0.45}, b:{x:0.3, y:0.0, w:0.66, h:0.7}},
        say:{a:"What makes her look so sure? Her hands? Her eyes? The way she sits?", b:"What makes her look so sure? Her eyes? Her arm? The way she sits?", both:"Two women, 125 years apart, and both look sure of themselves. How can you tell?", neither:"Interesting! What would they need to do to look sure of themselves?"}},
      {q:"Which one is telling you: this is who I am?",
        say:{a:"Mrs. Thursby it is. What do you think she's telling you about herself?", b:"Tracey it is. What do you think she's telling you about herself?", both:"Both of them! What is each one telling you?", neither:"Maybe a portrait can't tell you everything. What would you ask them, if you could?"}}
    ],
    end:{title:"How do you want to be seen?", body:"There was no wrong answer to that last one. At the Bruce, these two hang in a room called Identity, and its wall asks: How do you see yourself? How do you want others to see you? If someone painted your portrait, how would you sit? What would be in your room?"}
  },
  {
    id:"arch-davis", museum:"bruce", a:"arch", b:"davis", names:["Healy, Church & McEntee", "Davis"],
    title:"Americans in Europe", sub:"The Arch of Titus and Place des Vosges", cover:"images/pair-arch-davis.jpg",
    card:"Rome and Paris, painted by visitors from America. Which one...?",
    questions:[
      {q:"Which one has people in it?", answer:"a", yes:"Five people stand under the arch. The square is completely empty."},
      {q:"Which one has a blue sky?", answer:"both", yes:"Look through the arch, and above the rooftops."},
      {q:"Which one shows nighttime?", answer:"neither", yes:"Both are sunny days. One is full of deep shadows, and the other has no shadows at all."},
      {q:"Which one has a pink building?", answer:"b", yes:"The real building isn't pink. Davis just liked it that way."},
      {q:"Which one shows a place far away from America?", answer:"both", yes:"The arch is in Rome, Italy. The square is in Paris, France. American artists sailed across the ocean to paint them."},
      {q:"Which one could you use like a photo, to see just how the place looked?",
        say:{a:"The arch painters showed every stone and shadow, almost like a camera.", b:"Interesting! The shapes are right, even if the colors are made up.", both:"Each one keeps something real: one the stones and shadows, the other the shapes.", neither:"True, a painting is never quite a photo. Somebody chose what to put in."}},
      {q:"Which one shows how it felt to be there?",
        say:{a:"How do you think it felt under that giant arch? Small? Amazed?", b:"How do you think the square felt to the painter? Sunny? Happy?", both:"One feels grand and old. One feels bright and playful. Both are feelings!", neither:"What would you add to a painting to show how a place feels?"}},
      {q:"Which one is more true?",
        say:{a:"It does look just like the real arch. Is looking right the same as being true?", b:"The colors are made up, but maybe the feeling is real. Can a feeling be true?", both:"Maybe there's more than one way to tell the truth about a place.", neither:"Maybe every painting is partly made up. Even a careful one leaves things out."}}
    ],
    end:{title:"Two ways to tell the truth", body:"There was no wrong answer to that last one. One painting shows how a place looked. The other shows how a place felt. Think of somewhere you love. Would you paint how it looks, or how it feels?"}
  },
  {
    id:"bierstadt-okeeffe", museum:"bruce", a:"bierstadt", b:"whiteflower", names:["Bierstadt", "O'Keeffe"],
    title:"Big and small", sub:"Bierstadt and O'Keeffe", cover:"images/pair-bierstadt-okeeffe.jpg",
    card:"A whole mountain valley and one single flower. Which one...?",
    questions:[
      {q:"Which one has an animal?", answer:"a", yes:"One tiny deer, down by the water. O'Keeffe's flower doesn't have a single visitor, not even a bee."},
      {q:"Which one has a person?", answer:"neither", yes:"Nobody at all. In both paintings, the only person there is you."},
      {q:"Which one has the sky?", answer:"a", yes:"Pale sky over the mountains. O'Keeffe left out the sky, so you can't tell how big her flower really is."},
      {q:"Which one is painted bigger than the real thing?", answer:"b", yes:"Her flower is many times bigger than a real one. Bierstadt did the opposite: he shrank a whole mountain valley to fit on a small sheet of paper."},
      {q:"Which one has something too big to fit in the picture?", answer:"both", yes:"O'Keeffe's petals run off the edges, and so do Bierstadt's mountains and tall pines. When something doesn't fit, it feels huge."},
      {q:"Which one has a smoother painted surface?", answer:"b", view:{a:{x:0.79, y:0.28, w:0.19, h:0.26}, b:{x:0.16, y:0.08, w:0.28, h:0.32}},
        yes:"She blended her paint until the brushstrokes almost disappear. Bierstadt built his trees out of lots of little dabs you can see up close."},
      {q:"Which one is quieter?",
        say:{a:"The lake is so still it works like a mirror. What sounds do you think you'd hear?", b:"Up close, inside a flower, the whole world goes quiet. What would a bee hear?", both:"Both are very still. Nothing is moving, not even the water.", neither:"Interesting! What do you hear? Wind? Water? Buzzing?"}},
      {q:"Which one would you rather step into?",
        say:{a:"You'd be on the rocky shore with the deer. What would you do first?", b:"You'd be bee-sized, landing on a giant petal! What would it feel like?", both:"The shore first, then shrink down to bee size?", neither:"Fair! Where would you rather be instead?"}},
      {q:"Which one makes nature big?",
        say:{a:"Bierstadt makes nature big by making you small: one tiny deer, a low spot on the shore, mountains fading far away.", b:"O'Keeffe makes nature big by zooming in: one flower, so close it can't fit, with no sky to measure it against.", both:"Yes! Two opposite tricks. Bierstadt makes you small, and O'Keeffe makes the flower giant. Either way, nature wins.", neither:"Hmm, look again at the tiny deer, and at the petals running off the edges. Which trick feels biggest to you?"}}
    ],
    end:{title:"Two ways to make nature big", body:"There was no wrong answer to that last one. Bierstadt fit a whole valley onto a small sheet and made you feel tiny inside it. O'Keeffe took a flower you could hold and made it bigger than you. Next time you're outside, try both: stand back and look at something huge, then crouch down and look at something tiny, really close."}
  },
  {
    id:"vonwiegand-lewis", museum:"bruce", a:"vonwiegand", b:"lewis", names:["Von Wiegand", "Lewis"],
    title:"Blocks and tangles", sub:"Von Wiegand and Norman Lewis", cover:"images/pair-vonwiegand-lewis.jpg",
    card:"Neat blocks and wild tangles, both painted in 1953. Which one...?",
    questions:[
      {q:"Which one has curvy lines?", answer:"b", yes:"His lines swoop, curl and zigzag. In von Wiegand's painting, every single edge is straight."},
      {q:"Which one has red in it?", answer:"both", yes:"Von Wiegand put her red in big, flat blocks. Lewis put his in little flashes, all through the tangles."},
      {q:"Which one is a picture of a real place?", answer:"neither", yes:"No sky, no street, no room: just color and line. You might see towers or a crowd in them, but that's up to you. Art like this is called abstract."},
      {q:"Which one has a spiral?", answer:"both", view:{a:{x:0.19, y:0.19, w:0.52, h:0.52}, b:{x:0.18, y:0.28, w:0.32, h:0.45}},
        yes:"Lewis curled his lines into little snail shells. Von Wiegand's blocks spiral too: around and around, smaller and smaller, into the middle. One spiral is curly, and one is square!"},
      {q:"Which one lets you see the bare canvas?", answer:"b", yes:"The tan between his towers is the canvas itself, with no paint on it at all. Von Wiegand filled hers edge to edge with blocks of color."},
      {q:"Which one looks like it's moving?",
        say:{a:"Where do your eyes go? Around and around, into the middle?", b:"Lines that run, swirl and zigzag. It almost looks like it's dancing!", both:"Lewis's lines dance, and von Wiegand's blocks pull your eyes around and around to the middle. Two kinds of moving!", neither:"True, paintings can't really move. But can they make your eyes move?"}},
      {q:"Which one feels calm?",
        say:{a:"Keeping still is right in its name. That tiny white square in the middle is like taking a deep breath.", b:"Interesting! What feels calm in Lewis's painting? The quiet gaps between the towers?", both:"Von Wiegand's still white square and Lewis's quiet gaps between the towers: both give your eyes a place to rest.", neither:"Interesting! What would you change to make one of them calmer?"}},
      {q:"Which one sounds like jazz to you?",
        say:{a:"Like Vendôme, the music for this one: every part fits just so, and one tune chases itself around, the way her blocks spiral in.", b:"Like Solar, the music for this one: Miles Davis plays a short tune, then the band makes up new lines as they go, looping and running like Lewis's.", both:"Yes! Two kinds of jazz: one that fits together like a puzzle, and one that runs free and makes it up as it goes.", neither:"Fair! What music would you pick for each one?"}}
    ],
    end:{title:"Two kinds of jazz", body:"There was no wrong answer to that last one. Von Wiegand and Lewis painted these in the very same year, with nothing but color and line, and they came out completely different. Hers fits together like a puzzle, around one still square. His runs free, like a jazz solo. Next time you hear music you love, try drawing it. Does it come out as blocks, or as squiggles?"}
  },
  {
    id:"leutze-homer", museum:"met", a:"washington", b:"gulfstream", names:["Leutze", "Homer"],
    title:"Two boats", sub:"Leutze and Homer", cover:"images/pair-leutze-homer.jpg",
    card:"A boat packed with people, and a boat with only one man. Which one...?",
    questions:[]
  },
  {
    id:"cole-church", museum:"met", a:"oxbow", b:"andes", names:["Cole", "Church"],
    title:"Teacher and student", sub:"Cole and Church", cover:"images/pair-cole-church.jpg",
    card:"Two enormous views, one by a teacher and one by his student. Which one...?",
    questions:[]
  },
  {
    id:"remington-lewis", museum:"met", a:"broncho", b:"hiawatha", names:["Remington", "Lewis"],
    title:"Bronze and marble", sub:"Remington and Edmonia Lewis", cover:"images/pair-remington-lewis.jpg",
    card:"One is dark and wild, one is white and still. Which one...?",
    questions:[]
  },
  {
    id:"sargent-beaux", museum:"met", a:"madamex", b:"ernesta", names:["Sargent", "Beaux"],
    title:"Black dress, white dress", sub:"Sargent and Beaux", cover:"images/pair-sargent-beaux.jpg",
    card:"One stands all alone, one has a hand to hold. Which one...?",
    questions:[]
  }
];
