import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, X } from 'lucide-react';

export default function AvailabilityCalendar({ vehicleId, minRentalDuration, maxRentalDuration, blackoutDates = [], onDateSelect, selectedDates }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState(null);

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const isBlackoutDate = (date) => {
    return blackoutDates.some(d => new Date(d).toDateString() === date.toDateString());
  };

  const isPastDate = (date) => {
    return date < new Date().setHours(0, 0, 0, 0);
  };

  const isSelected = (date) => {
    return selectedDates?.some(d => new Date(d).toDateString() === date.toDateString());
  };

  const isInRange = (date) => {
    if (!selectedDates || selectedDates.length < 2) return false;
    const start = new Date(selectedDates[0]);
    const end = new Date(selectedDates[selectedDates.length - 1]);
    return date >= start && date <= end;
  };

  const handleDateClick = (date) => {
    if (isBlackoutDate(date) || isPastDate(date)) return;
    onDateSelect?.(date);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10" />);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isBlackout = isBlackoutDate(date);
      const isPast = isPastDate(date);
      const isSel = isSelected(date);
      const inRange = isInRange(date);
      
      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(date)}
          disabled={isBlackout || isPast}
          onMouseEnter={() => setHoveredDate(date)}
          onMouseLeave={() => setHoveredDate(null)}
          className={`
            h-10 w-10 rounded-lg text-sm font-medium transition relative
            ${isBlackout ? 'bg-red-100 text-red-400 cursor-not-allowed' : ''}
            ${isPast ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}
            ${!isBlackout && !isPast ? 'hover:bg-blue-100 cursor-pointer' : ''}
            ${isSel ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}
            ${inRange && !isSel ? 'bg-blue-50' : ''}
          `}
        >
          {day}
          {isBlackout && <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full" />}
        </button>
      );
    }
    
    return days;
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Availability</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[140px] text-center">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-xs font-medium text-gray-500 dark:text-gray-400 text-center py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {renderCalendar()}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-600 rounded" />
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-100 rounded" />
            <span>Unavailable</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-100 rounded" />
            <span>Past</span>
          </div>
        </div>
        {minRentalDuration && maxRentalDuration && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Min: {minRentalDuration} days • Max: {maxRentalDuration} days
          </p>
        )}
      </div>
    </div>
  );
}
