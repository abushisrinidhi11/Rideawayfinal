import { Link } from 'react-router-dom';

const CarCard = ({ car }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
      <img
        src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/400x250?text=No+Image'}
        alt={car.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-800">{car.name}</h3>
        <p className="text-sm text-gray-500">{car.brand} {car.model} • {car.year}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
          <span className="bg-gray-100 px-2 py-1 rounded">{car.fuelType}</span>
          <span className="bg-gray-100 px-2 py-1 rounded">{car.transmission}</span>
          <span className="bg-gray-100 px-2 py-1 rounded">{car.seats} Seats</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-blue-600 font-bold">${car.pricePerDay}/day</span>
          <Link to={`/cars/${car._id}`} className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm">View Details</Link>
        </div>
      </div>
    </div>
  );
};

export default CarCard;
