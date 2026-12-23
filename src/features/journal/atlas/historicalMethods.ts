type HistoricalMethod = {
  term: string
  definition: string
  limitation: string
  reference: { url: string; passage: string }
  example: { elementId: string; sourceId: string; text: string }
  related: string[]
}

function aia(entry: string) {
  return {
    url: 'https://www.archaeological.org/programs/educators/introduction-to-archaeology/glossary/',
    passage: `Archaeological Institute of America, Glossary: ${entry}`,
  }
}

export const historicalMethods: HistoricalMethod[] = [
  {
    term: 'Stratigraphy',
    definition: 'Read layers and the cuts through them to put events in order. In undisturbed deposits, deeper layers generally formed first.',
    limitation: 'Disturbance can mix layers. Their order alone gives no calendar year.',
    reference: aia('Stratigraphy, Law of Superposition and Relative dating'),
    example: {
      elementId: 'canal', sourceId: 'girsu-canal-radiocarbon',
      text: 'At Girsu, channel 3 cut through earlier occupation deposits. Sand and silt filled the channel later.',
    },
    related: ['house', 'resin', 'granary'],
  },
  {
    term: 'Radiocarbon dating',
    definition: 'Estimate the age of once-living material from the carbon-14 left as it decays after death.',
    limitation: 'The sample can be older than the event you want to date.',
    reference: aia('Radiocarbon dating'),
    example: {
      elementId: 'net', sourceId: 'antrea-net-environment',
      text: 'The Antrea measurement dates the surviving plant material, not the invention of this fishing technique.',
    },
    related: ['canal', 'fishing-weir', 'chariot'],
  },
  {
    term: 'Calibration',
    definition: 'Compare a radiocarbon measurement with a curve built from independently dated samples to estimate calendar dates.',
    limitation: 'Past carbon-14 levels varied. A radiocarbon age is not a calendar year, and the estimate can span a range.',
    reference: {
      url: 'https://serc.carleton.edu/vignettes/collection/35379.html',
      passage: 'Quan Hua, Radiocarbon calibration: Description (principle only, not current curve versions)',
    },
    example: {
      elementId: 'net', sourceId: 'antrea-net-environment',
      text: 'Distinguish the Antrea measurement of 9,140 ± 135 radiocarbon years before present from the proposed sinking in 8400–8300 calibrated BCE.',
    },
    related: ['fishing-weir', 'market', 'chariot', 'needle', 'sewing', 'house'],
  },
  {
    term: 'Dendrochronology',
    definition: 'Match the pattern of wide and narrow annual growth rings in wood to a dated regional sequence.',
    limitation: 'A match dates growth. Reused wood could have grown long before construction.',
    reference: aia('Dendrochronology'),
    example: {
      elementId: 'road', sourceId: 'sweet-track',
      text: 'Tree rings helped date construction of the Sweet Track in Somerset to spring 3806 BCE.',
    },
    related: ['tree', 'timber', 'axe', 'wedge'],
  },
  {
    term: 'Typology',
    definition: 'Group artifacts by shared features to compare them and study change over time.',
    limitation: 'Matching shapes alone do not prove identical uses or dates.',
    reference: aia('Typology'),
    example: {
      elementId: 'amphora', sourceId: 'aha-amphora-trade',
      text: 'Compare the shapes of Mediterranean transport vessels. Would shape alone tell us what each carried?',
    },
    related: ['merchant-network', 'pottery', 'stone-tool', 'sickle'],
  },
  {
    term: 'Archaeometry',
    definition: 'Apply scientific measurements to archaeological material, for example to compare chemical compositions.',
    limitation: 'Measuring what is present does not tell us why someone chose it.',
    reference: {
      url: 'https://archaeometry.missouri.edu/',
      passage: 'University of Missouri Research Reactor, Archaeometry Laboratory: geochemical analysis',
    },
    example: {
      elementId: 'ink', sourceId: 'tebtunis-ink-analysis',
      text: 'At Tebtunis, researchers detected lead compounds. Helping the writing dry is a proposed role, not a measured intention.',
    },
    related: ['metal', 'copper-ore', 'pigment', 'crucible'],
  },
  {
    term: 'Residue analysis',
    definition: 'Identify traces left on an object, such as fats or waxes, to investigate substances it contacted.',
    limitation: 'Contact alone does not establish how or why the substance got there.',
    reference: {
      url: 'https://www.bristol.ac.uk/research/impact/ref-2021-advancing-archaeology-at-commercial-developments/',
      passage: 'University of Bristol, Advancing archaeology at commercial developments: Enhancing cultural heritage',
    },
    example: {
      elementId: 'resin', sourceId: 'latium-resin-hafting',
      text: 'Traces from central Italy include conifer material mixed with beeswax in one case. That mixture was not universal.',
    },
    related: ['adhesive', 'grinding-stone', 'flour', 'stone-tool', 'lamp', 'pottery', 'storage'],
  },
  {
    term: 'Use-wear analysis',
    definition: 'Examine microscopic patterns of damage to infer how an object was used.',
    limitation: 'Wear may suggest a motion without identifying exactly what was worked.',
    reference: aia('Use-wear analysis'),
    example: {
      elementId: 'grinding-stone', sourceId: 'pnas-paleolithic-grinding',
      text: 'At Bilancino II and other sites, researchers combined wear patterns with starch traces to investigate plant processing.',
    },
    related: ['flour', 'stone-tool', 'pottery', 'lamp'],
  },
  {
    term: 'Experimental archaeology',
    definition: 'Recreate a proposed technique and compare the results with archaeological evidence.',
    limitation: 'Success shows a method could work, not that it was the one people used.',
    reference: aia('Experimental archaeology'),
    example: {
      elementId: 'adhesive', sourceId: 'sibudu-compound-adhesives',
      text: 'Modern trials help interpret bonding traces from Sibudu without recovering an exact ancient formula.',
    },
    related: ['papyrus', 'gouge', 'iron-chisel', 'blacksmith'],
  },
  {
    term: 'Epigraphy',
    definition: 'Study inscriptions, including the signs and the surfaces on which they appear.',
    limitation: 'A surviving statement is evidence of what was recorded, not proof that the account is true.',
    reference: aia('Epigrapher'),
    example: {
      elementId: 'writing', sourceId: 'writing-origins',
      text: 'Chinese oracle inscriptions include signs engraved on turtle undershells and cattle shoulder blades.',
    },
    related: ['alphabet', 'historical-writing', 'customs-duty', 'provincial-government', 'clay-tablet'],
  },
  {
    term: 'Paleography',
    definition: 'Study historical handwriting to recognize and transcribe unfamiliar scripts.',
    limitation: 'Reading a hand does not by itself identify the writer.',
    reference: {
      url: 'https://www.nationalarchives.gov.uk/help-with-your-research/reading-old-documents/',
      passage: 'The National Archives (UK), Reading old documents: Palaeography (later examples, not Egyptian scripts)',
    },
    example: {
      elementId: 'papyrus', sourceId: 'ifao-wadi-el-jarf',
      text: 'What repeated signs might help a reader transcribe the handwritten logs from Wadi el-Jarf?',
    },
    related: ['scribe', 'writing', 'ink', 'scroll'],
  },
  {
    term: 'Numismatics',
    definition: 'Study coins and related objects such as tokens and medals.',
    limitation: 'An issuer’s design cannot tell us every place an individual piece circulated.',
    reference: {
      url: 'https://readingroom.money.org/numismatics-lets-call-it-money/',
      passage: 'Ken Bressett, American Numismatic Association, Numismatics: Just Call It Money (opening definition)',
    },
    example: {
      elementId: 'coin', sourceId: 'whe-greek-coinage',
      text: 'Compare designs on Greek issues for clues to the civic identities they expressed.',
    },
    related: ['mint', 'coinage'],
  },
  {
    term: 'Terminus post quem',
    definition: 'An earliest possible date: the event must come after a known point.',
    limitation: 'This boundary gives no latest date. A long delay is possible.',
    reference: aia('Terminus post quem'),
    example: {
      elementId: 'canal', sourceId: 'girsu-canal-radiocarbon',
      text: 'A date for the occupation deposits cut by channel 3 at Girsu would set an earlier boundary for digging it.',
    },
    related: ['resin', 'coin'],
  },
  {
    term: 'Terminus ante quem',
    definition: 'A latest possible date: the event must have happened by a known point.',
    limitation: 'This boundary cannot tell us how much earlier the event happened.',
    reference: aia('Terminus ante quem'),
    example: {
      elementId: 'cave-painting', sourceId: 'sulawesi-stencils-2014',
      text: 'At Sulawesi, a stencil had to exist before the intact mineral layer covering it formed.',
    },
    related: ['resin', 'canal'],
  },
  {
    term: 'Taphonomy',
    definition: 'Trace how processes such as decay and burial change remains and affect what survives.',
    limitation: 'Missing remains need not mean something was absent in the past.',
    reference: {
      url: 'https://serc.carleton.edu/research_education/paleontology/taphonomy.html',
      passage: 'Ewan Wolff, Taphonomy: The Study of Preservation, What does preservation mean?',
    },
    example: {
      elementId: 'watermill', sourceId: 'barbegal-carbonates',
      text: 'At Barbegal, carbonate casts preserved traces of wooden parts after the wood decayed.',
    },
    related: ['waterwheel', 'bone', 'fossil', 'fossil-collection', 'hide', 'textile'],
  },
]
