import React, { useState, useEffect, forwardRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Calendar data
import dec from "../data/calendar/dec2025.json";
import jan from "../data/calendar/jan2026.json";
import feb from "../data/calendar/feb2026.json";
import mar from "../data/calendar/mar2026.json";
import apr from "../data/calendar/apr2026.json";
import may from "../data/calendar/may2026.json";

// Merge all data
const allCalendar = [...dec, ...jan, ...feb, ...mar, ...apr, ...may];

// CUSTOM ROUND BUTTON
const CustomCalendarButton = forwardRef(({ onClick }, ref) => (
  <button className="calendar-trigger-btn" onClick={onClick} ref={ref} type="button">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  </button>
));

function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState(new Date("2026-01-21"));
  const [eventTitle, setEventTitle] = useState("");
  const [viewDate, setViewDate] = useState(new Date("2026-01-21")); 

  const formatDate = (date) => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayString = formatDate(new Date("2026-01-21"));

  useEffect(() => {
    const dateStr = formatDate(selectedDate);
    const event = allCalendar.find(e => e.date === dateStr);
    setEventTitle(event ? event.title : "No academic event scheduled.");
  }, [selectedDate]);

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const currentMonthEvents = allCalendar.filter(item => {
    const itemDate = new Date(item.date);
    return (
      itemDate.getMonth() === viewDate.getMonth() &&
      itemDate.getFullYear() === viewDate.getFullYear()
    );
  }).sort((a, b) => new Date(a.date) - new Date(b.date));

  const getDayName = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  };

  return (
    <div className="calendar-view">
      <div className="calendar-container">
        
        <header className="page-header">
          <h1 className="page-title">Academic Calendar</h1>
          <p className="page-subtitle">Schedule, Events, and Important Dates</p>
        </header>

        <section className="event-checker-section">
          <label className="input-label">Check Event by Date</label>
          <div className="checker-controls">
            <input 
              type="text" 
              className="date-input"
              readOnly 
              value={selectedDate.toLocaleDateString('en-GB')}
            />
            <div className="picker-container">
              <DatePicker 
                selected={selectedDate} 
                onChange={(date) => setSelectedDate(date)}
                customInput={<CustomCalendarButton />}
                popperPlacement="right-start"
                popperProps={{ strategy: 'fixed' }}
              />
            </div>
          </div>

          <div className="result-display">
            <div className="result-date">
              {selectedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div className="result-text">
              {eventTitle}
            </div>
          </div>
        </section>

        

        <section className="grid-view-section">
          <h3 className="section-heading">Monthly Grid View</h3>
          
          <nav className="table-navigation">
            <button className="nav-btn" onClick={handlePrevMonth}>Prev</button>
            <h4 className="current-month-display">
              {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h4>
            <button className="nav-btn" onClick={handleNextMonth}>Next</button>
          </nav>

          <div className="table-wrapper">
            <table className="calendar-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Event</th>
                </tr>
              </thead>
              <tbody>
                {currentMonthEvents.length > 0 ? (
                  currentMonthEvents.map((item, index) => {
                    const isToday = item.date === todayString;
                    return (
                      <tr key={index} className={isToday ? "row-today" : ""}>
                        <td className="cell-date">{item.date}</td>
                        <td className="cell-day">{getDayName(item.date)}</td>
                        <td className="cell-event">{item.title}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="empty-row">
                    <td colSpan="3">No events scheduled for this month.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>



      </div>
    </div>
  );
}

export default CalendarPage;