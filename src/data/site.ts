/** Everything that may change lives here: contact details, services, clients, people. */
export const site = {
  name: 'RK Group of Company',
  tagline: 'Where Innovation Meets Integrity',
  line: 'Construction & Power',
  founded: 2020,
  email: 'rkgroupof.eecompany@gmail.com',
  phones: [
    { label: '+91 91089 48566', tel: '+919108948566' },
    { label: '+91 80881 09361', tel: '+918088109361' },
  ],
  /** Number used by the WhatsApp buttons, digits only. Set to '' to remove them everywhere. */
  whatsapp: '919108948566',
  address: { street: '#7, 3rd Cross, JP Nagar 6th Phase', city: 'Bangalore South', state: 'Karnataka', pin: '560078', pinText: '560 078' },
  map: 'https://www.google.com/maps/search/?api=1&query=3rd+Cross%2C+JP+Nagar+6th+Phase%2C+Bengaluru+560078',
};

export type Photo = { src: string; alt: string };
export type Service = {
  slug: string; name: string; short: string; world: string; stop?: string;
  intro: string; summary: string;
  scope: { title: string; text: string }[];
  ready: string[]; photos: Photo[];
};

export const services: Service[] = [
  {
    slug: 'power-projects', name: 'Power projects', short: 'Power', world: 'station',
    intro: 'Transmission lines, substations from 11 kV to 400 kV, and power stations taken through to commissioning.',
    summary: 'Transmission, distribution and substations at 11 kV to 66 kV and 400 kV.',
    scope: [
      { title: 'Transmission and distribution works', text: 'The lines that carry bulk power across the state and the feeders that take it into towns, layouts and industrial areas.' },
      { title: 'Substations at 11 kV to 66 kV and 400 kV', text: 'Civil and electrical work for the yards where voltage is stepped down: foundations, structures, transformers, switchgear, earthing and control wiring.' },
      { title: 'Power station construction and commissioning', text: 'Building the station, then testing and energising it so it can be handed over in working order.' },
    ],
    ready: ['Voltage level and capacity', 'Single-line diagram, if you have one', 'Site location and access', 'Tender document or bill of quantities', 'Date by which it must be energised'],
    photos: [{ src: 'substation', alt: 'Outdoor substation yard with steel gantries and insulators' }, { src: 'transformer', alt: 'Power transformer on a plinth with porcelain bushings' }],
  },
  {
    slug: 'solar-pv', name: 'Solar PV projects', short: 'Solar', world: 'solar',
    intro: 'Solar power plants designed, supplied and installed, on the ground and on the roof.',
    summary: 'Design, supply and installation, from rooftop systems to ground-mounted plants.',
    scope: [
      { title: 'Solar power plants', text: 'Design, supply and installation by one team, so the layout, the structures and the electrical work are planned together.' },
      { title: 'Rooftop and ground-mounted PV systems', text: 'Rooftop systems sized to the building and its sanctioned load, and ground-mounted arrays laid out for the land available.' },
      { title: 'Solar street lighting and hybrid solutions', text: 'Lights that charge by day and run at night without a grid connection, and hybrid systems that combine solar with another supply.' },
    ],
    ready: ['Roof or land area available', 'Recent electricity bills', 'Sanctioned load', 'Photos of the roof or a site plan', 'Whether you want grid-connected or hybrid'],
    photos: [{ src: 'solar-field', alt: 'Aerial view of a large ground-mounted solar plant' }],
  },
  {
    slug: 'construction', name: 'Construction works', short: 'Construction', world: 'build',
    intro: 'Buildings, warehouses, highways and pipelines, taken from the ground up to handover.',
    summary: 'Buildings, warehouses, government schools and quarters, roads and pipelines.',
    scope: [
      { title: 'Residential, commercial and industrial buildings', text: 'Including pre-engineered (PEB) structures and warehouses, where steel frames are made in a factory and bolted together on site.' },
      { title: 'Government schools and quarters', text: 'Civil engineering for public buildings, built to department specifications.' },
      { title: 'Roads: hot mix and white topping on NH and SH', text: 'Hot mix is bitumen and aggregate laid and rolled while hot. White topping puts a concrete surface over an existing bitumen road. RK does both, on national and state highways.' },
      { title: 'HDPE pipe, DI pipe and RCC installations', text: 'Plastic (HDPE), ductile iron (DI) and reinforced concrete (RCC) works for water and drainage lines.' },
      { title: 'Renovations and turnkey solutions', text: 'Upgrades to existing buildings, and turnkey jobs where one contractor carries the work to handover.' },
    ],
    ready: ['Drawings or a sketch with dimensions', 'Site location and survey details', 'Tender document or bill of quantities', 'Approvals already in place', 'Target start and handover dates'],
    photos: [{ src: 'civil-site', alt: 'Two engineers looking over reinforcement work on a building site' }, { src: 'hot-mix', alt: 'Paver and crew laying hot mix asphalt at sunset' }, { src: 'white-topping', alt: 'White-topped concrete road lined with trees' }, { src: 'renovation', alt: 'Workers renovating the inside of a building' }],
  },
  {
    slug: 'electrical-works', name: 'Electrical works', short: 'Electrical', world: 'meter',
    intro: 'Electrification inside and outside the building, with overhead and underground cabling at HT and LT.',
    summary: 'Internal and external electrification, UG, HT, LT and AB cabling.',
    scope: [
      { title: 'Internal and external electrification', text: 'Wiring, panels and earthing inside the building, and the supply line, poles and service connection outside it.' },
      { title: 'UG, HT, LT and AB cabling', text: 'Underground (UG) cable, high tension (HT) and low tension (LT) lines, and aerial bunched (AB) cable, where insulated conductors are twisted together on the pole.' },
      { title: 'Power distribution and lighting systems', text: 'Distribution boards, feeders and lighting for campuses, layouts, industry and public areas.' },
    ],
    ready: ['Connected load or load list', 'Existing supply voltage', 'Building or layout drawings', 'Cable route, if underground', 'Sanction letter from the supply company, if issued'],
    photos: [{ src: 'panel-wiring', alt: 'Electrician tightening terminals in a control panel' }, { src: 'ug-trench', alt: 'Underground power cables laid in an open trench' }, { src: 'cable-tray', alt: 'Cables arranged on racks inside a concrete trench' }, { src: 'cable-bend', alt: 'High tension cables clamped around a bend' }],
  },
  {
    slug: 'smart-metering', name: 'Smart meter installation', short: 'Metering', world: 'meters',
    intro: 'Smart meters, the systems that read them, and the transformers behind them.',
    summary: 'AMI, energy monitoring, transformer installation and test benches.',
    scope: [
      { title: 'Advanced Metering Infrastructure (AMI)', text: 'Meters that send readings over a network, so consumption can be read, billed and checked without a visit.' },
      { title: 'Energy management and monitoring systems', text: 'Live figures for each feeder, floor or machine, so losses and peaks can be seen and acted on.' },
      { title: 'Transformer installation and test bench', text: 'Installing transformers and testing them on the bench.' },
    ],
    ready: ['Number of meters or connections', 'Single phase, three phase or both', 'Existing meter make and type', 'Your supply company', 'Whether you need monitoring software as well'],
    photos: [{ src: 'meter-worker', alt: 'Technician in a hard hat fitting an electricity meter' }, { src: 'smart-meter', alt: 'Digital electricity meter mounted on a wall' }, { src: 'test-bench', alt: 'Transformer test bench with control panel' }],
  },
  {
    slug: 'cctv-security', name: 'CCTV and security systems', short: 'Security', world: 'street',
    intro: 'Cameras, monitoring and street lighting that keep sites and streets in view.',
    summary: 'Surveillance cameras, integrated monitoring and street lights.',
    scope: [
      { title: 'Surveillance camera installation', text: 'Camera positions, mounting, cabling and power for buildings, sites, campuses and roads.' },
      { title: 'Integrated security and monitoring solutions', text: 'Cameras, recording and monitoring brought together, so one desk can see the whole site.' },
      { title: 'Street light installation', text: 'Poles, fittings, cabling and control for roads, layouts and campuses.' },
    ],
    ready: ['Site plan with entrances marked', 'Areas that must be covered', 'How long recordings should be kept', 'Indoor, outdoor or both', 'Where monitoring will happen'],
    photos: [{ src: 'cctv', alt: 'Bullet and dome security cameras on a wall' }, { src: 'street-night', alt: 'Lit highway at night with light trails from traffic' }],
  },
  {
    slug: 'manpower', name: 'Manpower solutions', short: 'Manpower', world: 'crew',
    intro: 'Skilled and semi-skilled people for projects, and technical teams to keep things running afterwards.',
    summary: 'Skilled and semi-skilled labour, and technical teams for projects and maintenance.',
    scope: [
      { title: 'Skilled and semi-skilled labour supply', text: 'People for civil and electrical work, supplied to your project.' },
      { title: 'Technical workforce for projects and maintenance', text: 'Technical staff for project execution, and for operation and upkeep after handover.' },
    ],
    ready: ['Trades and number of people', 'Start date and duration', 'Site location and shift timings', 'Whether stay and transport are provided', 'Safety training your site requires'],
    photos: [{ src: 'crew', alt: 'Row of workers in hard hats and orange safety vests' }, { src: 'site-engineers', alt: 'Two site engineers checking a drawing beside an excavator' }],
  },
];

export type Client = { id: string; short: string; name: string };
export const clientGroups: { title: string; note: string; items: Client[] }[] = [
  { title: 'Power and energy', note: 'Transmission, supply companies, renewables and equipment', items: [
    { id: 'kptcl', short: 'KPTCL', name: 'Karnataka Power Transmission Corporation Limited' },
    { id: 'bescom', short: 'BESCOM', name: 'Bangalore Electricity Supply Company Limited' },
    { id: 'mescom', short: 'MESCOM', name: 'Mangalore Electricity Supply Company Limited' },
    { id: 'cesc-mysore', short: 'CESC Mysore', name: 'Chamundeshwari Electricity Supply Corporation Limited' },
    { id: 'kredl', short: 'KREDL', name: 'Karnataka Renewable Energy Development Limited' },
    { id: 'bhel', short: 'BHEL', name: 'Bharat Heavy Electricals Limited' } ] },
  { title: 'City, housing and public works', note: 'Municipal bodies, development authorities and works departments', items: [
    { id: 'bbmp', short: 'BBMP', name: 'Bruhat Bengaluru Mahanagara Palike, succeeded in 2025 by the Greater Bengaluru Authority' },
    { id: 'bda', short: 'BDA', name: 'Bangalore Development Authority' },
    { id: 'pwd-karnataka', short: 'PWD Karnataka', name: 'Public Works Department, Karnataka' },
    { id: 'cpwd', short: 'CPWD', name: 'Central Public Works Department' },
    { id: 'dma-karnataka', short: 'DMA', name: 'Directorate of Municipal Administration, Karnataka' },
    { id: 'karnataka-housing-board', short: 'KHB', name: 'Karnataka Housing Board' },
    { id: 'kiadb', short: 'KIADB', name: 'Karnataka Industrial Areas Development Board' } ] },
  { title: 'Water and sanitation', note: 'Supply, drainage and irrigation', items: [
    { id: 'bwssb', short: 'BWSSB', name: 'Bangalore Water Supply and Sewerage Board' },
    { id: 'cnnl', short: 'CNNL', name: 'Cauvery Neeravari Nigama Limited' },
    { id: 'kuwsdb', short: 'KUWS&DB', name: 'Karnataka Urban Water Supply and Drainage Board' },
    { id: 'rdwsd', short: 'RDWSD', name: 'Rural Drinking Water and Sanitation Department, Karnataka' } ] },
  { title: 'Rail and space', note: 'Metro, suburban rail and research', items: [
    { id: 'namma-metro', short: 'Namma Metro', name: 'Bangalore Metro Rail Corporation Limited' },
    { id: 'k-ride', short: 'K-RIDE', name: 'Rail Infrastructure Development Company (Karnataka) Limited' },
    { id: 'isro', short: 'ISRO', name: 'Indian Space Research Organisation' } ] },
];
export const clients = clientGroups.flatMap(g => g.items);

export const people = [
  { id: 'rahul', name: 'Rahul', role: 'Managing Director', study: 'Bachelor of Engineering in Electrical and Electronics',
    pull: 'We approach every task with commitment, technical precision, and a drive to create long-lasting impact.',
    message: [
      '“At RK Infra & Tech Services, our vision from day one has been clear: to deliver infrastructure that not only meets industry standards but exceeds client expectations.',
      'Over the past 5 years, we’ve built a company rooted in trust, quality, and timely execution. Whether it’s a government project, an electrical upgrade, or a smart surveillance installation, we approach every task with commitment, technical precision, and a drive to create long-lasting impact.',
      'As a Class 1 & Super Grade Contractor, we understand the responsibility that comes with the title. I believe in leading by example, empowering our workforce, and ensuring that every project reflects our core values: Excellence, Safety, and Reliability.”',
    ] },
  { id: 'kruthika', name: 'Kruthika', role: 'CEO', study: 'Master of Science in Technology, University of Illinois, USA',
    pull: 'Her core belief lies in innovation, accountability, and people-first leadership.',
    message: [
      'With a Master of Science in Technology from the University of Illinois, Ms. Kruthika brings a global perspective and a modern management approach to the Indian infrastructure and technology sector.',
      'After gaining international exposure in project leadership and business strategy, she returned to India with a vision to build a company that delivers world-class infrastructure with local expertise.',
      'Her core belief lies in innovation, accountability, and people-first leadership, which has shaped the culture of RK Group of Company. Under her leadership the company has grown rapidly, earning a reputation as a Class 1 and Super Grade contractor known for quality execution in construction, electrical works, CCTV surveillance and manpower for State and Central Government projects.',
    ] },
];

export const mission = ['Deliver complex turnkey projects on time, every time', 'Enhance public infrastructure with reliable execution', 'Empower our team and workforce through continuous growth', 'Uphold ethical, sustainable, and quality-driven business practices'];
export const vision = 'To be India’s most reliable and professional contractor across infrastructure and technology services, delivering value with quality and innovation.';
export const values = [
  { t: 'Safety first', d: 'Protecting people, assets, and the environment' },
  { t: 'Quality always', d: 'Meeting and exceeding standards' },
  { t: 'On-time delivery', d: 'Every project, every time' },
  { t: 'Innovation', d: 'Bringing advanced solutions to traditional challenges' },
  { t: 'Customer focus', d: 'Building long-term partnerships' },
];
export const reasons = ['Skilled professionals with proven industry experience', 'End-to-end solutions under one roof', 'Commitment to timelines and quality standards', 'Customized services to meet client requirements', 'Strong post-project support and maintenance'];

/** Karnataka electrical contractor licences, Rules 2012, Rule 11. pos = log10 scale 100 V to 800 kV */
export const licences = [
  { name: 'Class 3', limit: 'up to 250 V', v: 250 }, { name: 'Class 2', limit: 'up to 650 V', v: 650 },
  { name: 'Class 1', limit: 'up to 33 kV', v: 33000 }, { name: 'Super Grade', limit: 'low to extra high voltage', v: 800000, rk: true },
];
