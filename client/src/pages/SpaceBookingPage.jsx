import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const AVAILABLE_SPACES = [
  {
    id: 'carrel-1',
    name: 'Silent Study Carrel A (1st Floor)',
    capacity: '1 person',
    type: 'Individual Silent',
    features: 'Power outlets, task lamp, ergonomic chair',
  },
  {
    id: 'pod-2',
    name: 'Collaborative Study Pod 2 (2nd Floor)',
    capacity: '2–4 persons',
    type: 'Group Discussion',
    features: 'Whiteboard, display monitor, HDMI & USB-C',
  },
  {
    id: 'pod-4',
    name: 'Group Project Room B (2nd Floor)',
    capacity: '4–8 persons',
    type: 'Team Collaboration',
    features: 'Dual monitors, video conferencing, whiteboard',
  },
  {
    id: 'media-lab',
    name: 'Digital Media & Podcast Lab (3rd Floor)',
    capacity: '1–3 persons',
    type: 'Multimedia Studio',
    features: 'Acoustic panelling, Shure microphones, iMac M3',
  },
  {
    id: 'seminar-room',
    name: 'Research Seminar Room (3rd Floor)',
    capacity: '8–14 persons',
    type: 'Academic Workshop',
    features: 'Ceiling projector, motorized screen, podium',
  },
];

export default function SpaceBookingPage() {
  // Today's date string YYYY-MM-DD for default and min date
  const today = new Date().toISOString().split('T')[0];

  // Controlled form inputs as required
  const [space, setSpace] = useState(AVAILABLE_SPACES[0].name);
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');

  // Supporting state for feedback & confirmation
  const [error, setError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [recentBookings, setRecentBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('library_space_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!space) {
      setError('Please select a library space from the dropdown.');
      return;
    }
    if (!date) {
      setError('Please select a booking date.');
      return;
    }
    if (!startTime || !endTime) {
      setError('Please specify both a start time and an end time.');
      return;
    }
    if (startTime >= endTime) {
      setError('The end time must be later than the start time.');
      return;
    }

    const newBooking = {
      id: `BK-${Date.now().toString().slice(-6)}`,
      space,
      date,
      startTime,
      endTime,
      createdAt: new Date().toISOString(),
    };

    // Save confirmation and persist to localStorage
    const updated = [newBooking, ...recentBookings];
    setRecentBookings(updated);
    try {
      localStorage.setItem('library_space_bookings', JSON.stringify(updated));
    } catch (err) {
      console.warn('Could not save booking to localStorage:', err);
    }

    setBookingSuccess(newBooking);
  };

  const selectedSpaceObj = AVAILABLE_SPACES.find((s) => s.name === space) || AVAILABLE_SPACES[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6" aria-label="Breadcrumbs">
        <Link to="/" className="hover:text-sky-700 transition-colors">Catalog</Link>
        <span className="text-slate-400">/</span>
        <span className="text-slate-800 font-medium">Book a Study Space</span>
      </nav>

      {/* Hero Header */}
      <div className="mb-8">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-sky-600 mb-2">
          Patron Facilities
        </span>
        <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight mb-2">
          Reserve Library Study Spaces
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Book individual silent study carrels, group collaboration rooms, or multimedia labs 
          using your patron privileges.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Controlled Form Column */}
        <div className="md:col-span-7">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-1">
              Reservation Form
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Complete the details below to schedule your space booking.
            </p>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium" role="alert">
                {error}
              </div>
            )}

            {bookingSuccess ? (
              <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <span className="text-4xl block mb-2" aria-hidden="true">🎉</span>
                <h3 className="font-serif text-lg font-bold text-emerald-900 mb-1">
                  Reservation Confirmed!
                </h3>
                <p className="text-xs text-emerald-700 mb-4">
                  Reference: <strong className="font-mono font-bold">{bookingSuccess.id}</strong>
                </p>

                <div className="bg-white p-4 rounded-lg border border-emerald-200 text-left text-xs space-y-1.5 mb-5 text-slate-700">
                  <div><strong>Space:</strong> {bookingSuccess.space}</div>
                  <div><strong>Date:</strong> {bookingSuccess.date}</div>
                  <div><strong>Time Slot:</strong> {bookingSuccess.startTime} – {bookingSuccess.endTime}</div>
                </div>

                <button
                  type="button"
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  onClick={() => setBookingSuccess(null)}
                >
                  Book Another Time Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Space Dropdown (Controlled) */}
                <div>
                  <label htmlFor="space" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Study Space
                  </label>
                  <select
                    id="space"
                    value={space}
                    onChange={(e) => setSpace(e.target.value)}
                    className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition-all cursor-pointer"
                  >
                    {AVAILABLE_SPACES.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.capacity})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Input (Controlled) */}
                <div>
                  <label htmlFor="date" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Booking Date
                  </label>
                  <input
                    id="date"
                    type="date"
                    min={today}
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Time Range Inputs (Controlled: startTime and endTime) */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="startTime" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Start Time
                    </label>
                    <input
                      id="startTime"
                      type="time"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="endTime" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      End Time
                    </label>
                    <input
                      id="endTime"
                      type="time"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  className="w-full h-11 mt-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg shadow-sm transition-all cursor-pointer flex items-center justify-center"
                >
                  Confirm Space Reservation
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Space Preview & Policies Column */}
        <div className="md:col-span-5 flex flex-col gap-6">
          {/* Selected Space Overview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
              {selectedSpaceObj.type}
            </span>
            <h3 className="font-serif text-lg font-bold text-slate-900 mt-2 mb-1">
              {selectedSpaceObj.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Capacity: <strong>{selectedSpaceObj.capacity}</strong>
            </p>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-700 block mb-1">Included Amenities:</span>
              <p className="leading-relaxed">{selectedSpaceObj.features}</p>
            </div>
          </div>

          {/* Guidelines Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-xs text-slate-600">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
              Patron Booking Policies
            </h4>
            <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Bookings may be scheduled up to 14 days in advance.</li>
              <li>Maximum duration is 3 continuous hours per session.</li>
              <li>Spaces are held for 15 minutes past the start time before release.</li>
              <li>Food is permitted in group rooms; only covered drinks in silent carrels.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
