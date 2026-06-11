const createCsvStringifier = require('csv-writer').createObjectCsvStringifier;

const exportToCsv = (records, headers) => {
  const csvStringifier = createCsvStringifier({ header: headers });
  return csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);
};

const bookingHeaders = [
  { id: '_id', title: 'Booking ID' },
  { id: 'renterName', title: 'Renter' },
  { id: 'ownerName', title: 'Owner' },
  { id: 'vehicleName', title: 'Vehicle' },
  { id: 'pickupLocation', title: 'Location' },
  { id: 'pickupDate', title: 'Pickup' },
  { id: 'returnDate', title: 'Return' },
  { id: 'days', title: 'Days' },
  { id: 'totalAmount', title: 'Total' },
  { id: 'status', title: 'Status' },
  { id: 'paymentStatus', title: 'Payment' },
  { id: 'createdAt', title: 'Created' },
];

const vehicleHeaders = [
  { id: 'name', title: 'Name' },
  { id: 'brand', title: 'Brand' },
  { id: 'model', title: 'Model' },
  { id: 'year', title: 'Year' },
  { id: 'vehicleType', title: 'Type' },
  { id: 'pricePerDay', title: 'Price/Day' },
  { id: 'location', title: 'Location' },
  { id: 'available', title: 'Available' },
];

module.exports = { exportToCsv, bookingHeaders, vehicleHeaders };
