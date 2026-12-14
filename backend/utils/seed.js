require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

const seedDatabase = async () => {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@CivicFix2026';
  const officialPassword = process.env.SEED_OFFICIAL_PASSWORD || 'Official@CivicFix2026';
  const citizenPassword = process.env.SEED_CITIZEN_PASSWORD || 'Citizen@CivicFix2026';

  // Clear existing data cleanly before seeding
  await Promise.all([
    Notification.deleteMany({}),
    Complaint.deleteMany({}),
    User.deleteMany({}),
  ]);

  // 1 Admin, 2 Officials, 3 Citizens (hashed automatically by User pre-save hook)
  const admin = await User.create({
    name: 'Ananya Rao',
    email: 'admin@civicfix.in',
    password: adminPassword,
    phone: '+91 98450 11001',
    role: 'admin',
    address: 'BBMP Head Office, N.R. Square, Bengaluru',
    department: 'Central Civic Operations',
    ward: 'All Bengaluru Zones',
  });

  const official1 = await User.create({
    name: 'Rajesh Gowda',
    email: 'rajesh.official@civicfix.in',
    password: officialPassword,
    phone: '+91 98450 22001',
    role: 'official',
    address: 'BBMP South Zone Office, Jayanagar',
    department: 'Roads & Stormwater Drains',
    ward: 'Koramangala / HSR / Jayanagar',
  });

  const official2 = await User.create({
    name: 'Meera Kulkarni',
    email: 'meera.official@civicfix.in',
    password: officialPassword,
    phone: '+91 98450 22002',
    role: 'official',
    address: 'BBMP East Zone Office, Indiranagar',
    department: 'SWM, Streetlights & Lake Conservation',
    ward: 'Indiranagar / Whitefield / Bellandur',
  });

  const citizen1 = await User.create({
    name: 'Karthik Shetty',
    email: 'karthik.citizen@civicfix.in',
    password: citizenPassword,
    phone: '+91 99001 33001',
    role: 'citizen',
    address: '4th Block, Koramangala, Bengaluru',
  });

  const citizen2 = await User.create({
    name: 'Priya Nair',
    email: 'priya.citizen@civicfix.in',
    password: citizenPassword,
    phone: '+91 99001 33002',
    role: 'citizen',
    address: '100 Feet Road, Indiranagar, Bengaluru',
  });

  const citizen3 = await User.create({
    name: 'Vikram Hegde',
    email: 'vikram.citizen@civicfix.in',
    password: citizenPassword,
    phone: '+91 99001 33003',
    role: 'citizen',
    address: 'ITPL Main Road, Whitefield, Bengaluru',
  });

  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);

  const sampleComplaints = [
    {
      complaintId: 'CFX-2026-0001',
      title: 'Deep waterlogged potholes near Sony World Signal',
      category: 'Road Damage / Potholes',
      description:
        'Multiple large potholes have formed across the 80 Feet Road junction near Sony World Signal, causing severe two-wheeler skidding and peak-hour bottlenecks.',
      location: 'Koramangala 4th Block, 80 Feet Road',
      pincode: '560034',
      citizen: citizen1._id,
      assignedTo: official1._id,
      priority: 'Critical',
      status: 'In Progress',
      resolutionNotes: 'Cold-mix patching crew deployed; resurfacing scheduled tonight.',
      createdAt: daysAgo(12),
      updatedAt: daysAgo(2),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen1._id,
          updatedByName: citizen1.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(12),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Rajesh Gowda (Roads & Stormwater Drains).',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(10),
        },
        {
          status: 'In Progress',
          note: 'Site inspection completed; milling and patching underway.',
          updatedBy: official1._id,
          updatedByName: official1.name,
          updatedByRole: 'official',
          timestamp: daysAgo(2),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0002',
      title: 'Uncollected garbage pile overflowing beside 12th Main',
      category: 'Garbage Collection',
      description:
        'BBMP auto-tipper has skipped collection for three consecutive days near 12th Main Park, causing foul odor and stray dog menace.',
      location: 'Indiranagar 12th Main, HAL 2nd Stage',
      pincode: '560038',
      citizen: citizen2._id,
      assignedTo: official2._id,
      priority: 'High',
      status: 'Resolved',
      resolutionNotes: 'Black spot cleared, area sanitized, and daily tipper route restored.',
      createdAt: daysAgo(20),
      updatedAt: daysAgo(15),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen2._id,
          updatedByName: citizen2.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(20),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Meera Kulkarni (SWM).',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(19),
        },
        {
          status: 'In Progress',
          note: 'Compactor vehicle dispatched to clear accumulated waste.',
          updatedBy: official2._id,
          updatedByName: official2.name,
          updatedByRole: 'official',
          timestamp: daysAgo(17),
        },
        {
          status: 'Resolved',
          note: 'Area cleaned and daily morning collection verified.',
          updatedBy: official2._id,
          updatedByName: official2.name,
          updatedByRole: 'official',
          timestamp: daysAgo(15),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0003',
      title: 'Contaminated Cauvery water supply with silt',
      category: 'Water Supply Issues',
      description:
        'Morning water supply in Sector 2 has turned muddy with strong chlorine/sewage odor since Tuesday, indicating a pipeline cross-leak.',
      location: 'HSR Layout Sector 2, 27th Main Road',
      pincode: '560102',
      citizen: citizen1._id,
      assignedTo: official1._id,
      priority: 'Critical',
      status: 'Assigned',
      resolutionNotes: 'BWSSB joint inspection requested.',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(4),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen1._id,
          updatedByName: citizen1.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(5),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Rajesh Gowda for urgent pipeline inspection.',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(4),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0004',
      title: 'Blocked stormwater drain flooding service road',
      category: 'Drainage and Sewage',
      description:
        'Plastic silt and debris have choked the stormwater culvert near Hope Farm Circle, flooding the pedestrian footpath even after light showers.',
      location: 'Whitefield, Hope Farm Junction',
      pincode: '560066',
      citizen: citizen3._id,
      assignedTo: official1._id,
      priority: 'High',
      status: 'In Progress',
      resolutionNotes: 'Desilting jetting machine deployed at culvert.',
      createdAt: daysAgo(8),
      updatedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen3._id,
          updatedByName: citizen3.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(8),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Rajesh Gowda.',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(6),
        },
        {
          status: 'In Progress',
          note: 'Jetting crew clearing silt blockage.',
          updatedBy: official1._id,
          updatedByName: official1.name,
          updatedByRole: 'official',
          timestamp: daysAgo(1),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0005',
      title: '14 LED streetlights non-functional along Outer Ring Road stretch',
      category: 'Streetlight Problems',
      description:
        'A 400-meter stretch between EcoSpace and Bellandur Gate is completely dark after 6:30 PM due to faulty feeder pillar.',
      location: 'Bellandur, Outer Ring Road Service Lane',
      pincode: '560103',
      citizen: citizen3._id,
      assignedTo: official2._id,
      priority: 'High',
      status: 'Resolved',
      resolutionNotes: 'Feeder pillar timer relay and 4 damaged LED luminaires replaced.',
      createdAt: daysAgo(35),
      updatedAt: daysAgo(28),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen3._id,
          updatedByName: citizen3.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(35),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Meera Kulkarni.',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(33),
        },
        {
          status: 'Resolved',
          note: 'Electrical crew restored all 14 LED lights.',
          updatedBy: official2._id,
          updatedByName: official2.name,
          updatedByRole: 'official',
          timestamp: daysAgo(28),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0006',
      title: 'Abandoned construction debris blocking single-lane cross road',
      category: 'Traffic and Road Blockages',
      description:
        'Dumped sand and concrete blocks occupy half of 5th Cross Road, forcing school buses to reverse into oncoming traffic.',
      location: 'Jayanagar 4th Block, 5th Cross',
      pincode: '560041',
      citizen: citizen1._id,
      assignedTo: null,
      priority: 'Medium',
      status: 'Pending',
      resolutionNotes: '',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen and awaiting review.',
          updatedBy: citizen1._id,
          updatedByName: citizen1.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(2),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0007',
      title: 'Untreated foam and sewage discharge into Bellandur Lake inlet',
      category: 'Lake Pollution',
      description:
        'Visible white froth and dark grey effluent entering the southern feeder channel of Bellandur Lake near Yemalur bridge.',
      location: 'Bellandur Lake Southern Inlet, Yemalur',
      pincode: '560037',
      citizen: citizen2._id,
      assignedTo: official2._id,
      priority: 'Critical',
      status: 'In Progress',
      resolutionNotes: 'KSPCB & Lake Development team inspecting diversion weir.',
      createdAt: daysAgo(15),
      updatedAt: daysAgo(3),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen2._id,
          updatedByName: citizen2.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(15),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Meera Kulkarni (Lake Conservation).',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(14),
        },
        {
          status: 'In Progress',
          note: 'Water samples collected and inlet diversion shutter repaired.',
          updatedBy: official2._id,
          updatedByName: official2.name,
          updatedByRole: 'official',
          timestamp: daysAgo(3),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0008',
      title: 'Exposed live junction box near bus shelter',
      category: 'Public Safety',
      description:
        'An unlocked BESCOM distribution box with dangling live wires is right beside the Malleshwaram 8th Cross bus stop.',
      location: 'Malleshwaram 8th Cross, Sampige Road',
      pincode: '560003',
      citizen: citizen2._id,
      assignedTo: official2._id,
      priority: 'Critical',
      status: 'Resolved',
      resolutionNotes: 'BESCOM safety team replaced cabinet door and insulated terminals.',
      createdAt: daysAgo(45),
      updatedAt: daysAgo(42),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen2._id,
          updatedByName: citizen2.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(45),
        },
        {
          status: 'Assigned',
          note: 'Emergency assignment to Meera Kulkarni.',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(44),
        },
        {
          status: 'Resolved',
          note: 'Cabinet locked and hazard eliminated.',
          updatedBy: official2._id,
          updatedByName: official2.name,
          updatedByRole: 'official',
          timestamp: daysAgo(42),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0009',
      title: 'Broken park benches and damaged jogging track curb',
      category: 'Other Civic Issues',
      description:
        'Tree roots have uplifted interlock pavers on the morning walking track and two iron benches have sharp rusted edges.',
      location: 'Yelahanka New Town, Sector A Park',
      pincode: '560064',
      citizen: citizen3._id,
      assignedTo: null,
      priority: 'Low',
      status: 'Pending',
      resolutionNotes: '',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen and awaiting review.',
          updatedBy: citizen3._id,
          updatedByName: citizen3.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(1),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0010',
      title: 'Duplicate submission for private compound wall dispute',
      category: 'Other Civic Issues',
      description:
        'Requesting municipal intervention for a private residential boundary fence inside a gated layout.',
      location: 'Electronic City Phase 1, Neeladri Road',
      pincode: '560100',
      citizen: citizen3._id,
      assignedTo: official1._id,
      priority: 'Low',
      status: 'Rejected',
      resolutionNotes: 'Outside municipal civic jurisdiction; private RWA dispute.',
      createdAt: daysAgo(25),
      updatedAt: daysAgo(23),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen3._id,
          updatedByName: citizen3.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(25),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Rajesh Gowda for jurisdiction verification.',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(24),
        },
        {
          status: 'Rejected',
          note: 'Closed: private gated community boundary matter outside BBMP scope.',
          updatedBy: official1._id,
          updatedByName: official1.name,
          updatedByRole: 'official',
          timestamp: daysAgo(23),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0011',
      title: 'Collapsed manhole cover on 60 Feet Road',
      category: 'Drainage and Sewage',
      description:
        'A cracked concrete manhole slab has caved in near the Rajajinagar Metro entrance, posing severe danger to pedestrians.',
      location: 'Rajajinagar 2nd Block, Dr. Rajkumar Road',
      pincode: '560010',
      citizen: citizen1._id,
      assignedTo: official1._id,
      priority: 'Critical',
      status: 'Resolved',
      resolutionNotes: 'Heavy-duty RCC manhole frame and cover installed.',
      createdAt: daysAgo(62),
      updatedAt: daysAgo(58),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen.',
          updatedBy: citizen1._id,
          updatedByName: citizen1.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(62),
        },
        {
          status: 'Assigned',
          note: 'Assigned to Rajesh Gowda.',
          updatedBy: admin._id,
          updatedByName: admin.name,
          updatedByRole: 'admin',
          timestamp: daysAgo(61),
        },
        {
          status: 'Resolved',
          note: 'New RCC cover installed and barricades cleared.',
          updatedBy: official1._id,
          updatedByName: official1.name,
          updatedByRole: 'official',
          timestamp: daysAgo(58),
        },
      ],
    },
    {
      complaintId: 'CFX-2026-0012',
      title: 'Severe road cave-in near Hebbal Flyover loop',
      category: 'Road Damage / Potholes',
      description:
        'Asphalt surface near the Hebbal Ring Road service ramp has sunken by 8 inches after heavy overnight rain.',
      location: 'Hebbal Flyover Service Road',
      pincode: '560024',
      citizen: citizen2._id,
      assignedTo: null,
      priority: 'High',
      status: 'Pending',
      resolutionNotes: '',
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen and awaiting review.',
          updatedBy: citizen2._id,
          updatedByName: citizen2.name,
          updatedByRole: 'citizen',
          timestamp: daysAgo(0),
        },
      ],
    },
  ];

  const createdComplaints = await Complaint.insertMany(sampleComplaints);

  await Notification.insertMany([
    {
      user: citizen1._id,
      title: 'Complaint CFX-2026-0001 Updated',
      message: 'Status changed to In Progress. Cold-mix patching crew deployed.',
      complaintId: 'CFX-2026-0001',
      complaintRef: createdComplaints[0]._id,
      isRead: false,
    },
    {
      user: citizen2._id,
      title: 'Complaint CFX-2026-0002 Resolved',
      message: 'Your garbage collection issue in Indiranagar has been resolved.',
      complaintId: 'CFX-2026-0002',
      complaintRef: createdComplaints[1]._id,
      isRead: true,
    },
    {
      user: official1._id,
      title: 'New Assignment: CFX-2026-0003',
      message: 'Critical water supply complaint in HSR Layout Sector 2 assigned to you.',
      complaintId: 'CFX-2026-0003',
      complaintRef: createdComplaints[2]._id,
      isRead: false,
    },
  ]);

  return {
    users: { admin, official1, official2, citizen1, citizen2, citizen3 },
    complaintsCount: createdComplaints.length,
  };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase();
      console.log('CivicFix database seeded successfully:');
      console.log('- 1 Admin: admin@civicfix.in');
      console.log('- 2 Officials: rajesh.official@civicfix.in, meera.official@civicfix.in');
      console.log(
        '- 3 Citizens: karthik.citizen@civicfix.in, priya.citizen@civicfix.in, vikram.citizen@civicfix.in'
      );
      console.log(`- ${result.complaintsCount} sample Bengaluru complaints created.`);
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('Seed error:', err.message);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
