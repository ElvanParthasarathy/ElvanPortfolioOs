// CalendarMonthView.jsx
import React, { useState } from "react";
import dec from "../data/calendar/dec2025.json";
import jan from "../data/calendar/jan2026.json";
import feb from "../data/calendar/feb2026.json";
import mar from "../data/calendar/mar2026.json";
import apr from "../data/calendar/apr2026.json";
import may from "../data/calendar/may2026.json";

const calendarData = {
  "December 2025": dec,
  "January 2026": jan,
  "February 2026": feb,
  "March 2026": mar,
  "April 2026": apr,
  "May 2026": may,
};

const monthKeys = Object.keys(calendarData);

function CalendarMonthView() {
  const [currentMonthIndex, setCurrentMonthIndex] = useState(1);

  const handlePrev = () => {
    if (currentMonthIndex > 0) setCurrentMonthIndex(currentMonthIndex - 1);
  };

  const handleNext = () => {
    if (currentMonthIndex < monthKeys.length - 1)
      setCurrentMonthIndex(currentMonthIndex + 1);
  };

  const currentMonthName = monthKeys[currentMonthIndex];
  const currentEvents = calendarData[currentMonthName];
  const todayStr = new Date("2026-01-21").toISOString().split("T")[0];

  return (
    <div>
      <div>
        <button onClick={handlePrev} disabled={currentMonthIndex === 0}>
          Prev
        </button>
        <strong> {currentMonthName} </strong>
        <button
          onClick={handleNext}
          disabled={currentMonthIndex === monthKeys.length - 1}
        >
          Next
        </button>
      </div>

      <table border="1" cellPadding="8" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Day</th>
            <th>Event</th>
          </tr>
        </thead>
        <tbody>
          {currentEvents.map((event, idx) => {
            const date = new Date(event.date);
            const day = date.toLocaleDateString("en-IN", {
              weekday: "long",
            });
            const isToday = event.date === todayStr;

            return (
              <tr key={idx} style={isToday ? { backgroundColor: "#d0f0c0" } : {}}>
                <td>{event.date}</td>
                <td>{day}</td>
                <td>{event.title}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default CalendarMonthView;