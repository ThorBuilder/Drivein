// GibMate content. Edit this file to change contact details, trades and listings.

// Contact details. Without an email, the site offers "copy" instead of "send".
const CONFIG = {
  email: 'info.gibmate@gmail.com',     // e.g. where listing applications and reports should go
  legalName: '', // only if GibMate is registered under another name, shown in the policy
  address: '',   // its postal address, shown in the policy
  whatsapp: ''   // GibMate's own number, digits only with country code, e.g. 350XXXXXXXX
};

const AREAS = ['Town Area', 'Westside', 'Ocean Village', 'Upper Town', 'South District', 'Europa Point', 'Catalan Bay', 'Eastside'];

// "words" is what the search box listens for. "jobs" fill the message builder.
const TRADES = [
  { id: 'painting', name: 'Painting', who: 'painters', one: 'painter', words: 'paint painter painting decorate decorator decorating wallpaper ceiling colour room walls shutters',
    jobs: ['a room painted', 'a ceiling repainted', 'my shutters painted', 'wallpaper hung'] },
  { id: 'plumbing', name: 'Plumbing', who: 'plumbers', one: 'plumber', words: 'plumb plumber plumbing tap leak leaking drip dripping toilet flush sink drain blocked shower boiler water heater pipe',
    jobs: ['a leaking tap fixed', 'a blocked sink cleared', 'a toilet that won’t stop running fixed', 'a new shower fitted'] },
  { id: 'electrical', name: 'Electrical', who: 'electricians', one: 'electrician', words: 'electric electrician electrical socket light lights fuse trip tripping wiring power plug switch', jobs: ['a new socket fitted', 'the lights that keep tripping looked at', 'new ceiling lights fitted'] },
  { id: 'wall-repairs', name: 'Wall repairs', who: 'wall repairers', one: 'wall repairer', words: 'wall walls repair crack cracked hole plaster plasterer plastering damp mould ceiling peeling',
    jobs: ['a cracked wall repaired', 'a hole in the wall filled', 'a damp patch looked at', 'a ceiling replastered'] },
  { id: 'cleaning', name: 'Cleaning', who: 'cleaners', one: 'cleaner', words: 'clean cleaner cleaning deep tenancy oven windows window carpet home house',
    jobs: ['my home cleaned every week', 'an end-of-tenancy clean', 'the windows cleaned', 'a deep clean'] },
  { id: 'air-conditioning', name: 'Air conditioning', who: 'air conditioning engineers', one: 'air conditioning engineer', words: 'air con aircon conditioning ac cooling heating unit hot', jobs: ['an air conditioning unit serviced', 'an air conditioning unit fitted'] },
  { id: 'carpentry', name: 'Carpentry', who: 'carpenters', one: 'carpenter', words: 'carpenter carpentry wood door doors shelf shelves wardrobe cupboard kitchen sticking', jobs: ['a sticking door fixed', 'some shelves built'] },
  { id: 'odd-jobs', name: 'Odd jobs', who: 'odd-job mates', one: 'odd-job mate', words: 'odd job jobs handyman flat pack furniture assemble tv mount hang picture curtain blinds', jobs: ['some flat-pack furniture put together', 'a TV put on the wall'] },
  { id: 'tiling', name: 'Tiling and flooring', who: 'tilers and floor layers', one: 'tiler or floor layer', words: 'tile tiles tiler tiling floor floors flooring grout laminate parquet', jobs: ['some loose tiles fixed', 'a floor laid', 'the bathroom regrouted'] },
  { id: 'removals', name: 'Removals', who: 'removal teams', one: 'removal team', words: 'move moving removal removals van man storage boxes flat house transport', jobs: ['help moving flat', 'a sofa moved', 'some old furniture taken away'] },
  { id: 'locksmiths', name: 'Locksmiths', who: 'locksmiths', one: 'locksmith', words: 'lock locks locked locksmith key keys out', jobs: ['a lock changed', 'a stiff lock fixed', 'to get back into my flat'] },
  { id: 'appliance-repairs', name: 'Appliance repairs', who: 'appliance repairers', one: 'appliance repairer', words: 'appliance appliances washing machine fridge freezer dishwasher dryer cooker hob oven broken', jobs: ['my washing machine repaired', 'a fridge looked at', 'a dishwasher repaired'] },
  { id: 'windows-and-shutters', name: 'Windows and shutters', who: 'window and shutter fitters', one: 'window and shutter fitter', words: 'window windows shutter shutters blind blinds awning glass glazing glazier persiana persianas', jobs: ['a stuck shutter fixed', 'a window repaired', 'new blinds fitted'] },
  { id: 'gardening', name: 'Gardening', who: 'gardeners', one: 'gardener', words: 'garden gardener gardening plant plants tree hedge patio terrace balcony grass', jobs: ['the patio tidied up', 'some planters looked after', 'a tree cut back'] },
  { id: 'pest-control', name: 'Pest control', who: 'pest controllers', one: 'pest controller', words: 'pest pests ant ants cockroach cockroaches mouse mice rat rats wasp wasps bug bugs insects', jobs: ['ants in the kitchen dealt with', 'a cockroach problem treated'] },
  { id: 'boat-care', name: 'Boat care', who: 'boat care mates', one: 'boat care mate', words: 'boat boats yacht hull antifoul antifouling marina engine deck', jobs: ['my boat cleaned', 'the hull antifouled', 'a boat engine serviced'] },
  { id: 'computer-help', name: 'Computer help', who: 'computer helpers', one: 'computer helper', words: 'computer laptop wifi wi fi internet printer pc phone tech router screen', jobs: ['the Wi-Fi sorted out', 'a slow laptop looked at', 'a new printer set up'] },
  { id: 'pet-care', name: 'Pet care', who: 'pet carers', one: 'pet carer', words: 'pet pets dog dogs cat cats walker walking sitter sitting grooming groomer', jobs: ['my dog walked', 'someone to feed the cat', 'my dog groomed'] },
  { id: 'other', name: 'Other', who: 'other services', one: 'local business', words: 'other something else different anything', jobs: ['a hand with something different'] }
];

// What people actually say, and the trade it means.
const PROBLEMS = [
  ['Leaking tap', 'plumbing'], ['Lights keep tripping', 'electrical'], ['Damp patch', 'wall-repairs'], ['Tired living room', 'painting'],
  ['Moving out on Friday', 'removals'], ['Locked out', 'locksmiths'], ['Blocked sink', 'plumbing'], ['Washing machine won’t spin', 'appliance-repairs'],
  ['Crack in the wall', 'wall-repairs'], ['Oven needs a deep clean', 'cleaning'], ['Air con not cooling', 'air-conditioning'], ['Stuck shutter', 'windows-and-shutters'],
  ['Loose bathroom tile', 'tiling'], ['Wi-Fi keeps dropping', 'computer-help'], ['TV to go on the wall', 'odd-jobs'], ['Ants in the kitchen', 'pest-control'],
  ['Door sticking', 'carpentry']
];

// Sample listings. Replace each with a real business that has given permission, and set sample:false.
// whatsapp and phone: digits only, with country code. plan: basic, pro or premium.
const LISTINGS = [
  { id: 'leo-paints', name: 'Leo Paints', trades: ['painting', 'wall-repairs'], line: 'Interiors and small wall repairs', plan: 'pro', free: 'This week', areas: ['Town Area', 'Ocean Village', 'Westside', 'South District'], img: 'mate', photos: ['mate', 'painter', 'room', 'roller', 'frame'], langs: 'English and Spanish',
    about: 'Leo paints lived-in homes, one room at a time. Furniture is moved and covered, small holes are filled before the first coat, and the room is yours again by the evening.', does: ['Rooms, hallways and ceilings', 'Filling and sanding before painting', 'Feature walls', 'Touch-ups between tenants'] },
  { id: 'mia-decor', name: 'Mia Decor', trades: ['painting'], line: 'Interior painting and colour advice', plan: 'basic', free: 'Next week', areas: ['South District', 'Europa Point', 'Upper Town'], img: 'room', photos: ['room', 'frame', 'shutters', 'sofa'], langs: 'English and Spanish',
    about: 'Mia helps you choose the colour, then paints it. Expect sample patches on your own wall, in your own light, before you decide.', does: ['Whole-room colour schemes', 'Interior painting', 'Woodwork and shutters', 'Wallpaper'] },
  { id: 'alex-and-co', name: 'Alex & Co', trades: ['painting', 'wall-repairs'], line: 'Walls and ceilings', plan: 'basic', free: 'This month', areas: ['Town Area', 'Upper Town', 'Eastside', 'Catalan Bay'], img: 'painter', photos: ['painter', 'roller', 'window'], langs: 'English',
    about: 'A two-person team for walls and ceilings that need repairing before they can be painted.', does: ['Plaster repairs', 'Ceilings', 'Stairwells', 'Painting to finish'] },
  { id: 'nico-taps-and-pipes', name: 'Nico Taps & Pipes', trades: ['plumbing'], line: 'Taps, toilets and leaks', plan: 'premium', free: 'This week', areas: ['Town Area', 'Westside', 'Ocean Village', 'Eastside', 'Catalan Bay'], img: 'wrench', photos: ['tap', 'spout', 'wrench'], langs: 'English and Spanish',
    about: 'Nico takes on the small plumbing jobs that are hard to get anyone out for. Send a photo of the problem and he will tell you what parts it is likely to need.', does: ['Leaking and dripping taps', 'Running toilets', 'Blocked sinks', 'Washing machine connections'] },
  { id: 'southside-plumbing', name: 'Southside Plumbing', trades: ['plumbing'], line: 'Bathrooms and hot water', plan: 'pro', free: 'Next week', areas: ['South District', 'Europa Point', 'Upper Town'], img: 'spout', photos: ['spout', 'tap', 'lemons'], langs: 'English',
    about: 'Showers, baths and water heaters, fitted and repaired. Small bathrooms in older buildings are a speciality.', does: ['Shower fitting', 'Water heaters', 'Low water pressure', 'Bathroom refits'] },
  { id: 'dani-repairs', name: 'Dani Repairs', trades: ['plumbing', 'odd-jobs'], line: 'Small plumbing and odd jobs', plan: 'basic', free: 'This week', areas: ['Westside', 'Town Area', 'Ocean Village'], img: 'tap', photos: ['tap', 'wrench'], langs: 'English and Spanish',
    about: 'One visit for the list on your fridge: the tap, the shelf, the curtain rail and the thing behind the washing machine.', does: ['Tap washers', 'Shelves and rails', 'Flat-pack furniture', 'Sealing baths and sinks'] },
  { id: 'luca-electrics', name: 'Luca Electrics', trades: ['electrical'], line: 'Sockets, lights and fault finding', plan: 'premium', free: 'This week', areas: ['Town Area', 'Westside', 'Ocean Village', 'Upper Town', 'South District'], img: 'art-electrical', photos: ['art-electrical'], langs: 'English and Spanish',
    about: 'Luca finds out why it keeps tripping before replacing anything. You get told what’s wrong and what it costs before the work starts.', does: ['Fault finding', 'New sockets and switches', 'Indoor and outdoor lighting', 'Fuse boards'] },
  { id: 'marisol-lighting', name: 'Marisol Lighting', trades: ['electrical', 'air-conditioning'], line: 'Lighting and air conditioning', plan: 'basic', free: 'Next week', areas: ['Eastside', 'Catalan Bay', 'South District', 'Europa Point'], img: 'art-air-conditioning', photos: ['art-air-conditioning', 'art-electrical'], langs: 'English and Spanish',
    about: 'Lighting for small rooms and terraces, plus servicing for air conditioning before the summer.', does: ['Ceiling and terrace lights', 'Air conditioning servicing', 'Dimmers and timers', 'Extractor fans'] },
  { id: 'smooth-walls', name: 'Smooth Walls', trades: ['wall-repairs'], line: 'Cracks, holes and plaster', plan: 'pro', free: 'This week', areas: ['Upper Town', 'Town Area', 'South District', 'Eastside'], img: 'roller', photos: ['roller', 'painter', 'frame'], langs: 'English and Spanish',
    about: 'Cracks cut out and filled properly, so they do not come back through the paint. Leaves the wall ready for you or your painter.', does: ['Crack repairs', 'Holes from fittings and doors', 'Skimming', 'Damp-damaged plaster'] },
  { id: 'clara-cleans', name: 'Clara Cleans', trades: ['cleaning'], line: 'Weekly homes and end of tenancy', plan: 'premium', free: 'Next week', areas: ['Ocean Village', 'Westside', 'Eastside', 'Town Area'], img: 'sofa', photos: ['sofa', 'room', 'lemons'], langs: 'English and Spanish',
    about: 'Regular weekly cleaning, with the same person each time. End-of-tenancy cleans follow your agent’s checklist.', does: ['Weekly and fortnightly homes', 'End of tenancy', 'Ovens and fridges', 'Laundry and ironing'] },
  { id: 'bright-side-cleaning', name: 'Bright Side Cleaning', trades: ['cleaning'], line: 'Windows, shutters and balconies', plan: 'basic', free: 'This week', areas: ['Eastside', 'Catalan Bay', 'South District', 'Europa Point'], img: 'shutters', photos: ['shutters', 'window', 'room'], langs: 'English',
    about: 'Salt, dust and Levanter grime cleared off glass, shutters and balconies.', does: ['Inside and outside windows', 'Shutters and blinds', 'Balconies', 'After-building cleans'] }
].map(l => ({ sample: true, whatsapp: '', phone: '', ...l }));

const PHOTO_ALT = {
  mate: 'A smiling painter in a navy T-shirt holding a roller, with the Rock behind', painter: 'A painter rolling deep teal paint onto a white wall', room: 'A finished living room with a teal wall and a tan sofa',
  tap: 'A hand tightening the base of a kitchen tap with a wrench', roller: 'A roller leaving a teal edge on a white wall', sofa: 'A tan sofa with a folded throw', shutters: 'White shutters opening onto a balcony',
  frame: 'A framed picture on a teal wall', wrench: 'A hand holding an adjustable wrench', spout: 'A chrome kitchen tap', window: 'The Rock seen through a freshly painted window', lemons: 'A clean worktop with a bowl of lemons',
  'art-electrical': 'Illustration of a light bulb', 'art-air-conditioning': 'Illustration of an air conditioning unit'
};
