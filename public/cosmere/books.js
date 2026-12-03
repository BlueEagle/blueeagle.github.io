// Every Cosmere story, in the reading order the chart uses.
//
// Brandon Sanderson has not published one numbered list of every Cosmere book. His
// official guidance is: start anywhere (The Final Empire, The Emperor's Soul,
// The Way of Kings, Elantris or Warbreaker), read each series in order, and place a few
// novellas where he has said they go. So this list is publication order, with those
// novellas moved to the spots he named.
//
// `id` is stored in localStorage and in share links: never change or reuse one.
// To add a book, give it a new id and put it where it belongs in the list.
window.COSMERE_GROUPS = {
  elantris:  { label: 'Elantris',              color: '#3E8E7E' },
  mb1:       { label: 'Mistborn Era 1',        color: '#B5452B' },
  mb2:       { label: 'Mistborn Era 2',        color: '#C9772E' },
  warb:      { label: 'Warbreaker',            color: '#7B4FA8' },
  sa:        { label: 'The Stormlight Archive', color: '#2F6DB5' },
  threnody:  { label: 'Threnody',              color: '#55606E' },
  taldain:   { label: 'White Sand',            color: '#C3A13A' },
  sun:       { label: 'First of the Sun',      color: '#2E8B57' },
  hoid:      { label: "Hoid's Travails",       color: '#B0447A' },
  sp:        { label: 'Secret Project',        color: '#D0593C' },
  story:     { label: "Hoid's Storybook",      color: '#8A6E4B' }
}

window.COSMERE_BOOKS = [
  { id: 'el',   title: 'Elantris', year: 2005, type: 'Novel', group: 'elantris', start: true },
  { id: 'hoe',  title: 'The Hope of Elantris', year: 2006, type: 'Short story', group: 'elantris',
    note: 'Read after Elantris. Collected in Arcanum Unbounded.' },
  { id: 'fe',   title: 'Mistborn: The Final Empire', year: 2006, type: 'Novel', group: 'mb1', start: true },
  { id: 'woa',  title: 'The Well of Ascension', year: 2007, type: 'Novel', group: 'mb1' },
  { id: 'hoa',  title: 'The Hero of Ages', year: 2008, type: 'Novel', group: 'mb1' },
  { id: 'wb',   title: 'Warbreaker', year: 2009, type: 'Novel', group: 'warb', start: true },
  { id: 'wok',  title: 'The Way of Kings', year: 2010, type: 'Novel', group: 'sa', start: true },
  { id: 'em',   title: 'The Eleventh Metal', year: 2011, type: 'Short story', group: 'mb1',
    note: 'A prequel to The Final Empire. Collected in Arcanum Unbounded.' },
  { id: 'aol',  title: 'The Alloy of Law', year: 2011, type: 'Novel', group: 'mb2',
    note: 'Spoils the Era 1 trilogy.' },
  { id: 'es',   title: "The Emperor's Soul", year: 2012, type: 'Novella', group: 'elantris', start: true,
    note: 'Collected in Arcanum Unbounded.' },
  { id: 'sfs',  title: 'Shadows for Silence in the Forests of Hell', year: 2013, type: 'Novella', group: 'threnody',
    note: 'Collected in Arcanum Unbounded.' },
  { id: 'wor',  title: 'Words of Radiance', year: 2014, type: 'Novel', group: 'sa' },
  { id: 'sotd', title: 'Sixth of the Dusk', year: 2014, type: 'Novella', group: 'sun',
    note: 'Its full text is included in Isles of the Emberdark, so you can skip it if you read that.' },
  { id: 'jak',  title: 'Allomancer Jak and the Pits of Eltania', year: 2014, type: 'Short story', group: 'mb2',
    note: 'Collected in Arcanum Unbounded.' },
  { id: 'sos',  title: 'Shadows of Self', year: 2015, type: 'Novel', group: 'mb2' },
  { id: 'bom',  title: 'The Bands of Mourning', year: 2016, type: 'Novel', group: 'mb2' },
  { id: 'sh',   title: 'Mistborn: Secret History', year: 2016, type: 'Novella', group: 'mb1', placed: true,
    note: 'Brandon places it after The Bands of Mourning: it has big spoilers for Era 1 and small ones for Bands.' },
  { id: 'ws',   title: 'White Sand', year: 2016, type: 'Graphic novel', group: 'taldain',
    note: 'Three volumes (2016–2019), also sold as one omnibus.' },
  { id: 'ed',   title: 'Edgedancer', year: 2016, type: 'Novella', group: 'sa', placed: true,
    note: 'Brandon recommends reading it before Oathbringer.' },
  { id: 'ob',   title: 'Oathbringer', year: 2017, type: 'Novel', group: 'sa' },
  { id: 'ds',   title: 'Dawnshard', year: 2020, type: 'Novella', group: 'sa', placed: true,
    note: 'Brandon places it between Oathbringer and Rhythm of War.' },
  { id: 'row',  title: 'Rhythm of War', year: 2020, type: 'Novel', group: 'sa' },
  { id: 'tlm',  title: 'The Lost Metal', year: 2022, type: 'Novel', group: 'mb2' },
  { id: 'tress', title: 'Tress of the Emerald Sea', year: 2023, type: 'Novel', group: 'hoid',
    note: "Secret Project 1." },
  { id: 'yumi', title: 'Yumi and the Nightmare Painter', year: 2023, type: 'Novel', group: 'hoid',
    note: 'Secret Project 3.' },
  { id: 'slm',  title: 'The Sunlit Man', year: 2023, type: 'Novel', group: 'sp',
    note: 'Secret Project 4.' },
  { id: 'wat',  title: 'Wind and Truth', year: 2024, type: 'Novel', group: 'sa' },
  { id: 'iote', title: 'Isles of the Emberdark', year: 2025, type: 'Novel', group: 'sun',
    note: 'Secret Project 5. Expands Sixth of the Dusk.' },
  { id: 'else', title: 'Elsecaller', year: 2025, type: 'Short story', group: 'sa',
    note: 'With Dan Wells. Set during Words of Radiance. Printed with King Lopen.' },
  { id: 'lopen', title: 'King Lopen the First of Alethkar', year: 2025, type: 'Short story', group: 'sa',
    note: 'Printed with Elsecaller.' },
  { id: 'fod',  title: 'The Fires of December', year: 2026, type: 'Novel', group: 'hoid', placed: true,
    note: 'Out December 2026. Happens before Tress and Yumi but Hoid tells it after them; Brandon says those two can be read in any order.' },
  { id: 'dad',  title: 'The Dog and the Dragon', year: 2026, type: 'Picture book', group: 'story',
    note: 'A fable Hoid tells in The Stormlight Archive.' },
  { id: 'girl', title: 'The Girl Who Looked Up', year: 2026, type: 'Picture book', group: 'story',
    note: 'A fable Hoid tells in The Stormlight Archive.' },
  { id: 'wand', title: 'Wandersail', year: 2026, type: 'Picture book', group: 'story',
    note: 'A fable Hoid tells in The Stormlight Archive.' }
]
