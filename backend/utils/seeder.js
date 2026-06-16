const path     = require('path');
const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const bcrypt   = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User      = require('../models/User');
const Campaign  = require('../models/Campaign');
const Event     = require('../models/Event');
const Certificate = require('../models/Certificate');

const connectDB = require('../config/db');

const seed = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Campaign.deleteMany({}),
    Event.deleteMany({}),
    Certificate.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  // Admin
  const admin = await User.create({
    name: 'Admin User', email: 'admin@greenroots.org',
    password: 'Admin@1234', role: 'admin', status: 'approved',
  });

  // Volunteers
  const volunteersData = [
    { name: 'Priya Sharma',  email: 'priya@example.com',  city: 'Delhi',    occupation: 'Software Developer', skills: ['Web development', 'Data analysis', 'Project management'], availability: ['Weekends'], interests: ['Education & youth'], totalHours: 47, totalEvents: 8, impactPoints: 1240, status: 'approved' },
    { name: 'Arjun Rawat',   email: 'arjun@example.com',  city: 'Gurgaon',  occupation: 'Teacher',            skills: ['Teaching', 'Content writing'], availability: ['Weekends', 'Weekday evenings'], interests: ['Education & youth', 'Women empowerment'], totalHours: 92, totalEvents: 15, impactPoints: 2800, status: 'approved' },
    { name: 'Sneha Menon',   email: 'sneha@example.com',  city: 'Noida',    occupation: 'Medical Student',    skills: ['Medical / health', 'Counselling'], availability: ['Weekends'], interests: ['Healthcare'], totalHours: 63, totalEvents: 11, impactPoints: 1890, status: 'approved' },
    { name: 'Vikram Shah',   email: 'vikram@example.com', city: 'Delhi',    occupation: 'Photographer',       skills: ['Photography', 'Graphic design', 'Content writing'], availability: ['Flexible'], interests: ['Environment'], totalHours: 34, totalEvents: 6, impactPoints: 980, status: 'approved' },
    { name: 'Nisha Kapoor',  email: 'nisha@example.com',  city: 'Faridabad',occupation: 'Lawyer',             skills: ['Legal / policy', 'Counselling'], availability: ['Weekday evenings'], interests: ['Women empowerment'], totalHours: 28, totalEvents: 5, impactPoints: 840, status: 'approved' },
    { name: 'Rahul Kumar',   email: 'rahul@example.com',  city: 'Delhi',    occupation: 'Logistics Manager',  skills: ['Logistics', 'Project management'], availability: ['Weekends'], interests: ['Disaster relief'], totalHours: 0, totalEvents: 0, impactPoints: 0, status: 'pending' },
    { name: 'Meena Gupta',   email: 'meena@example.com',  city: 'Meerut',   occupation: 'Nurse',              skills: ['Medical / health', 'Counselling'], availability: ['Weekends'], interests: ['Healthcare'], totalHours: 0, totalEvents: 0, impactPoints: 0, status: 'pending' },
  ];

  const volunteers = await Promise.all(
    volunteersData.map(v => User.create({ ...v, password: 'Pass@1234', role: 'volunteer' }))
  );

  // Campaigns
  const campaigns = await Campaign.create([
    {
      title: 'Yamuna Rejuvenation Drive',
      description: 'A comprehensive river restoration initiative targeting the Yamuna stretch through Delhi. Volunteers participate in clean-up drives, waste segregation, and community awareness campaigns.',
      domain: 'Environment', location: 'Okhla Barrage, Delhi', state: 'Delhi',
      targetHours: 5000, totalHours: 3350, status: 'active',
      requiredSkills: ['Logistics', 'Photography', 'Project management'],
      createdBy: admin._id,
      assignments: [
        { volunteer: volunteers[0]._id, role: 'Coordinator', hoursLogged: 20, status: 'active' },
        { volunteer: volunteers[3]._id, role: 'Field Volunteer', hoursLogged: 34, status: 'active' },
      ],
    },
    {
      title: 'Digital Literacy – Mewat',
      description: 'Bridging the digital divide in rural Mewat by training youth and women in smartphone usage, internet safety, government app navigation, and basic computer skills.',
      domain: 'Education', location: 'Mewat District, Haryana', state: 'Haryana',
      targetHours: 4000, totalHours: 1800, status: 'active',
      requiredSkills: ['Web development', 'Teaching', 'Content writing'],
      createdBy: admin._id,
      assignments: [
        { volunteer: volunteers[0]._id, role: 'Team Lead', hoursLogged: 27, status: 'active' },
        { volunteer: volunteers[1]._id, role: 'Field Volunteer', hoursLogged: 45, status: 'active' },
      ],
    },
    {
      title: 'Rural Health Camps – Sonipat',
      description: 'Free health screening camps providing primary care, dental checks, vision tests, and mental health counselling to underserved villages in Sonipat district.',
      domain: 'Healthcare', location: 'Sonipat, Haryana', state: 'Haryana',
      targetHours: 3000, totalHours: 840, status: 'active',
      requiredSkills: ['Medical / health', 'Counselling'],
      createdBy: admin._id,
      assignments: [
        { volunteer: volunteers[2]._id, role: 'Field Volunteer', hoursLogged: 63, status: 'active' },
        { volunteer: volunteers[4]._id, role: 'Coordinator', hoursLogged: 28, status: 'active' },
      ],
    },
    {
      title: 'Women\'s Skill Development',
      description: 'Vocational training program for women in urban slums covering tailoring, food processing, digital payments, and entrepreneurship basics.',
      domain: 'Women Empowerment', location: 'Seelampur, Delhi', state: 'Delhi',
      targetHours: 2500, totalHours: 1100, status: 'active',
      requiredSkills: ['Teaching', 'Legal / policy', 'Counselling'],
      createdBy: admin._id,
      assignments: [
        { volunteer: volunteers[1]._id, role: 'Team Lead', hoursLogged: 47, status: 'active' },
        { volunteer: volunteers[4]._id, role: 'Field Volunteer', hoursLogged: 0, status: 'active' },
      ],
    },
  ]);

  // Events
  const now = new Date();
  const future = d => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
  const past   = d => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  await Event.create([
    {
      title: 'Yamuna River Clean Drive', domain: 'Environment',
      campaign: campaigns[0]._id, location: 'Okhla Barrage, Delhi',
      date: future(8), hoursPerAttendee: 6, maxAttendees: 80, status: 'upcoming',
      createdBy: admin._id,
      registrations: [
        { volunteer: volunteers[0]._id, attended: false },
        { volunteer: volunteers[3]._id, attended: false },
      ],
    },
    {
      title: 'Digital Literacy Camp', domain: 'Education',
      campaign: campaigns[1]._id, location: 'Mewat District, Haryana',
      date: future(15), hoursPerAttendee: 8, maxAttendees: 30, status: 'upcoming',
      createdBy: admin._id,
      registrations: [
        { volunteer: volunteers[0]._id, attended: false },
        { volunteer: volunteers[1]._id, attended: false },
      ],
    },
    {
      title: 'Rural Health Screening', domain: 'Healthcare',
      campaign: campaigns[2]._id, location: 'Sonipat, Haryana',
      date: future(22), hoursPerAttendee: 8, maxAttendees: 20, status: 'upcoming',
      createdBy: admin._id,
      registrations: [{ volunteer: volunteers[2]._id, attended: false }],
    },
    {
      title: 'Tree Plantation Drive', domain: 'Environment',
      campaign: campaigns[0]._id, location: 'Aravalli Biodiversity Park, Delhi',
      date: past(14), hoursPerAttendee: 5, status: 'completed', createdBy: admin._id,
      registrations: [
        { volunteer: volunteers[0]._id, attended: true, hoursAwarded: 5, rating: 5, feedback: 'Amazing experience!' },
        { volunteer: volunteers[3]._id, attended: true, hoursAwarded: 5, rating: 4 },
      ],
    },
    {
      title: 'Women Entrepreneurship Workshop', domain: 'Women Empowerment',
      campaign: campaigns[3]._id, location: 'Seelampur Community Hall, Delhi',
      date: past(30), hoursPerAttendee: 6, status: 'completed', createdBy: admin._id,
      registrations: [
        { volunteer: volunteers[1]._id, attended: true, hoursAwarded: 6, rating: 5 },
        { volunteer: volunteers[4]._id, attended: true, hoursAwarded: 6, rating: 5 },
      ],
    },
  ]);

  // Certificates
  await Certificate.create([
    {
      volunteer: volunteers[0]._id, campaign: campaigns[0]._id,
      title: 'Certificate of Environmental Stewardship', type: 'completion',
      hoursAwarded: 20, issuedBy: admin._id,
    },
    {
      volunteer: volunteers[0]._id, campaign: campaigns[1]._id,
      title: 'Certificate of Digital Educator', type: 'participation',
      hoursAwarded: 12, issuedBy: admin._id,
    },
    {
      volunteer: volunteers[1]._id, campaign: campaigns[3]._id,
      title: 'Certificate of Community Leadership', type: 'leadership',
      hoursAwarded: 47, issuedBy: admin._id,
    },
    {
      volunteer: volunteers[2]._id, campaign: campaigns[2]._id,
      title: 'Certificate of Healthcare Service', type: 'excellence',
      hoursAwarded: 63, issuedBy: admin._id,
    },
  ]);

  console.log('✅ Database seeded successfully!');
  console.log('👤 Admin login:     admin@greenroots.org / Admin@1234');
  console.log('👤 Volunteer login: priya@example.com   / Pass@1234');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
