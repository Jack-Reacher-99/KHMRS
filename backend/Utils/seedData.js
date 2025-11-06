const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Models
const User = require('../Models/User');
const Customer = require('../Models/Customer');
const Property = require('../Models/Property');
const Room = require('../Models/Room');
const Reservation = require('../Models/Reservation');
const Payment = require('../Models/Payment');
const Service = require('../Models/Service');
const TravelCompany = require('../Models/TravelCompany');

// Enums
const {
  UserRole,
  RoomType,
  RoomStatus,
  ReservationStatus,
  PaymentMethod,
  PaymentStatus,
  ServiceType,
  ReservationSource
} = require('../Constants/enums');

const connectDB = async () => {
  try {
    await mongoose.connect("mongodb+srv://user:user@cluster0.xpmnu7r.mongodb.net/hotelDB_dev?retryWrites=true&w=majority&appName=Cluster0");
    console.log('✓ MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const clearDatabase = async () => {
  try {
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Property.deleteMany({});
    await Room.deleteMany({});
    await Reservation.deleteMany({});
    await Payment.deleteMany({});
    await Service.deleteMany({});
    await TravelCompany.deleteMany({});
    console.log('✓ Database cleared');
  } catch (error) {
    console.error('Error clearing database:', error);
    throw error;
  }
};

const seedUsers = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Default users for each role
    const defaultUsers = [
      {
        username: 'admin',
        email: 'admin@hotel.com',
        first_name: 'Admin',
        last_name: 'User',
        password: hashedPassword,
        role: UserRole.ADMIN,
      },
      {
        username: 'manager',
        email: 'manager@hotel.com',
        first_name: 'Manager',
        last_name: 'User',
        password: hashedPassword,
        role: UserRole.MANAGER,
      },
      {
        username: 'clerk',
        email: 'clerk@hotel.com',
        first_name: 'Clerk',
        last_name: 'User',
        password: hashedPassword,
        role: UserRole.CLERK,
      },
      {
        username: 'customer',
        email: 'customer@hotel.com',
        first_name: 'Customer',
        last_name: 'User',
        password: hashedPassword,
        role: UserRole.CUSTOMER,
      },
    ];

    // Additional 16 customer users
    const additionalCustomers = [];
    for (let i = 1; i <= 16; i++) {
      additionalCustomers.push({
        username: `customer${i}`,
        email: `customer${i}@example.com`,
        first_name: `Customer${i}`,
        last_name: `User`,
        password: hashedPassword,
        role: UserRole.CUSTOMER,
      });
    }

    const allUsers = [...defaultUsers, ...additionalCustomers];
    const users = await User.insertMany(allUsers);
    console.log(`✓ Seeded ${users.length} users (Default credentials: username/password123)`);
    return users;
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};

const seedCustomers = async (users) => {
  try {
    const customerUsers = users.filter(u => u.role === UserRole.CUSTOMER);

    const customers = customerUsers.map((user, index) => ({
      NIC: `${970000000 + index}V`,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      contact_no: `077${String(1234567 + index).padStart(7, '0')}`,
    }));

    const createdCustomers = await Customer.insertMany(customers);
    console.log(`✓ Seeded ${createdCustomers.length} customers`);
    return createdCustomers;
  } catch (error) {
    console.error('Error seeding customers:', error);
    throw error;
  }
};

const seedProperties = async () => {
  try {
    const properties = [
      {
        property_name: 'Grand Plaza Hotel',
        location: 'Colombo',
        contact_no: '0112345678',
        availability_status: true,
      },
      {
        property_name: 'Ocean View Resort',
        location: 'Galle',
        contact_no: '0912345678',
        availability_status: true,
      },
      {
        property_name: 'Mountain Paradise Hotel',
        location: 'Kandy',
        contact_no: '0812345678',
        availability_status: true,
      },
      {
        property_name: 'City Central Inn',
        location: 'Colombo 03',
        contact_no: '0112345679',
        availability_status: true,
      },
      {
        property_name: 'Beach Side Villa',
        location: 'Bentota',
        contact_no: '0342345678',
        availability_status: true,
      },
    ];

    // Add 15 more properties
    for (let i = 6; i <= 20; i++) {
      properties.push({
        property_name: `Hotel Property ${i}`,
        location: `Location ${i}`,
        contact_no: `011234${String(5678 + i).padStart(4, '0')}`,
        availability_status: true,
      });
    }

    const createdProperties = await Property.insertMany(properties);
    console.log(`✓ Seeded ${createdProperties.length} properties`);
    return createdProperties;
  } catch (error) {
    console.error('Error seeding properties:', error);
    throw error;
  }
};

const seedRooms = async (properties) => {
  try {
    const rooms = [];
    const roomTypes = Object.values(RoomType);
    const roomStatuses = [true, true, true, true, false];

    const baseRates = {
      STANDARD: 5000,
      DELUXE: 8000,
      SUITE: 12000,
      RESIDENTIAL_SUITE: 35000,
      EXECUTIVE: 15000,
      PRESIDENTIAL: 25000,
    };

    // Create 20 rooms distributed across properties
    for (let i = 1; i <= 20; i++) {
      const property = properties[i % properties.length];
      const roomType = roomTypes[i % roomTypes.length];
      const status = roomStatuses[i % roomStatuses.length];

      rooms.push({
        room_no: `${String(i).padStart(3, '0')}`,
        property: property._id,
        room_type: roomType,
        capacity: roomType === RoomType.STANDARD ? 2 : roomType === RoomType.SUITE ? 4 : 3,
        base_rate: baseRates[roomType],
        availability_status: status,
      });
    }

    const createdRooms = await Room.insertMany(rooms);
    console.log(`✓ Seeded ${createdRooms.length} rooms`);
    return createdRooms;
  } catch (error) {
    console.error('Error seeding rooms:', error);
    throw error;
  }
};

const seedReservations = async (users, customers, rooms) => {
  try {
    const customerUsers = users.filter(u => u.role === UserRole.CUSTOMER);
    const reservations = [];
    const statuses = Object.values(ReservationStatus);
    const sources = Object.values(ReservationSource);

    const now = new Date();

    for (let i = 0; i < 20; i++) {
      const user = customerUsers[i % customerUsers.length];
      const customer = customers[i % customers.length];
      const room = rooms[i % rooms.length];
      const status = statuses[i % statuses.length];
      const source = sources[i % sources.length];

      // Create varied check-in dates (past, present, future)
      const daysOffset = i < 7 ? -(i + 1) : i < 14 ? 0 : (i - 13);
      const checkInDate = new Date(now);
      checkInDate.setDate(checkInDate.getDate() + daysOffset);

      const checkOutDate = new Date(checkInDate);
      checkOutDate.setDate(checkOutDate.getDate() + (2 + (i % 5)));

      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const totalAmount = room.base_rate * nights;

      reservations.push({
        user: user._id,
        customer: customer._id,
        rooms: [room._id],
        room_assignment: room._id,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        guests: 1 + (i % 4),
        total_amount: totalAmount,
        amount_paid: totalAmount,
        confirmation_number: `CONF${String(10000 + i).padStart(8, '0')}`,
        payment_hold: [ReservationStatus.GUARANTEED, ReservationStatus.CONFIRMED].includes(status),
        reservation_source: source,
        status: status,
        special_requests: i % 3 === 0 ? 'Non-smoking room preferred' : undefined,
      });
    }

    const createdReservations = await Reservation.insertMany(reservations);
    console.log(`✓ Seeded ${createdReservations.length} reservations`);
    return createdReservations;
  } catch (error) {
    console.error('Error seeding reservations:', error);
    throw error;
  }
};

const seedPayments = async (reservations) => {
  try {
    const payments = [];
    const methods = Object.values(PaymentMethod);
    const paymentStatuses = Object.values(PaymentStatus);

    for (let i = 0; i < 20; i++) {
      const reservation = reservations[i];
      const method = methods[i % methods.length];
      const status = paymentStatuses[i % paymentStatuses.length];

      // Only create payments for certain reservation statuses
      if ([ReservationStatus.GUARANTEED, ReservationStatus.CHECKED_OUT, ReservationStatus.CONFIRMED].includes(reservation.status)) {
        payments.push({
          reservation: reservation._id,
          amount_paid: reservation.total_amount,
          payment_method: method,
          payment_status: status,
          payment_date: new Date(),
          transaction_id: `TXN${String(10000 + i).padStart(8, '0')}`,
        });
      }
    }

    if (payments.length > 0) {
      const createdPayments = await Payment.insertMany(payments);
      console.log(`✓ Seeded ${createdPayments.length} payments`);
      return createdPayments;
    } else {
      console.log('✓ No payments to seed');
      return [];
    }
  } catch (error) {
    console.error('Error seeding payments:', error);
    throw error;
  }
};

const seedServices = async (reservations) => {
  try {
    const services = [];
    const serviceTypes = Object.values(ServiceType);

    const servicePrices = {
      RESTAURANT: 1500,
      ROOM_SERVICE: 800,
      LAUNDRY: 500,
      TELEPHONE: 200,
      CLUB_FACILITY: 2000,
      MINIBAR: 600,
      SPA: 3000,
      OTHER: 1000,
    };

    // Add 20 services across different reservations
    for (let i = 0; i < 20; i++) {
      const reservation = reservations[i % reservations.length];
      const serviceType = serviceTypes[i % serviceTypes.length];

      // Only add services to checked-in or checked-out reservations
      if ([ReservationStatus.CHECKED_IN, ReservationStatus.CHECKED_OUT].includes(reservation.status)) {
        services.push({
          reservation: reservation._id,
          service_type: serviceType,
          amount: servicePrices[serviceType],
          service_date: new Date(),
          description: `${serviceType} service for reservation ${reservation.confirmation_number}`,
        });
      }
    }

    if (services.length > 0) {
      const createdServices = await Service.insertMany(services);
      console.log(`✓ Seeded ${createdServices.length} services`);
      return createdServices;
    } else {
      console.log('✓ No services to seed');
      return [];
    }
  } catch (error) {
    console.error('Error seeding services:', error);
    throw error;
  }
};

const seedTravelCompanies = async () => {
  try {
    const travelCompanies = [
      {
        name: 'Global Travel Agency',
        contact_person: 'John Smith',
        email: 'john@globaltravel.com',
        phone: '0112345001',
        discount_percentage: 15,
      },
      {
        name: 'Paradise Tours',
        contact_person: 'Sarah Johnson',
        email: 'sarah@paradisetours.com',
        phone: '0112345002',
        discount_percentage: 20,
      },
      {
        name: 'Adventure World',
        contact_person: 'Mike Brown',
        email: 'mike@adventureworld.com',
        phone: '0112345003',
        discount_percentage: 10,
      },
      {
        name: 'Elite Vacations',
        contact_person: 'Emma Wilson',
        email: 'emma@elitevacations.com',
        phone: '0112345004',
        discount_percentage: 18,
      },
      {
        name: 'Sunset Travel Group',
        contact_person: 'David Lee',
        email: 'david@sunsettravel.com',
        phone: '0112345005',
        discount_percentage: 12,
      },
    ];

    // Add 15 more travel companies
    for (let i = 6; i <= 20; i++) {
      travelCompanies.push({
        name: `Travel Company ${i}`,
        contact_person: `Contact Person ${i}`,
        email: `contact${i}@travelco.com`,
        phone: `01123450${String(i).padStart(2, '0')}`,
        discount_percentage: 10 + (i % 10),
      });
    }

    const createdCompanies = await TravelCompany.insertMany(travelCompanies);
    console.log(`✓ Seeded ${createdCompanies.length} travel companies`);
    return createdCompanies;
  } catch (error) {
    console.error('Error seeding travel companies:', error);
    throw error;
  }
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    await connectDB();
    await clearDatabase();

    console.log('\n📊 Seeding data...\n');

    const users = await seedUsers();
    const customers = await seedCustomers(users);
    const properties = await seedProperties();
    const rooms = await seedRooms(properties);
    const reservations = await seedReservations(users, customers, rooms);
    const payments = await seedPayments(reservations);
    const services = await seedServices(reservations);
    const travelCompanies = await seedTravelCompanies();

    console.log('\n✅ Database seeding completed successfully!\n');
    console.log('📝 Default User Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin    : admin@hotel.com / password123');
    console.log('Manager  : manager@hotel.com / password123');
    console.log('Clerk    : clerk@hotel.com / password123');
    console.log('Customer : customer@hotel.com / password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('📈 Summary:');
    console.log(`  • Users: ${users.length}`);
    console.log(`  • Customers: ${customers.length}`);
    console.log(`  • Properties: ${properties.length}`);
    console.log(`  • Rooms: ${rooms.length}`);
    console.log(`  • Reservations: ${reservations.length}`);
    console.log(`  • Payments: ${payments.length}`);
    console.log(`  • Services: ${services.length}`);
    console.log(`  • Travel Companies: ${travelCompanies.length}\n`);

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();
