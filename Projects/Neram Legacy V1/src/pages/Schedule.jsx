import React, { useState, useEffect, forwardRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import timetable from "../data/timetable.json";
import facultyCourses from "../data/facultyCourses.json";
import counselorsData from "../data/counselors.json";

import dec from "../data/calendar/dec2025.json";
import jan from "../data/calendar/jan2026.json";
import feb from "../data/calendar/feb2026.json";
import mar from "../data/calendar/mar2026.json";
import apr from "../data/calendar/apr2026.json";
import may from "../data/calendar/may2026.json";

const daysOrder = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const CustomCalendarButton = forwardRef(({ onClick }, ref) => (
  <button className="round-calendar-btn" onClick={onClick} ref={ref} type="button">
    <i className="ri-calendar-event-fill"></i>
  </button>
));

const Schedule = () => {
  const [currentDate, setCurrentDate] = useState(new Date("2026-01-21"));
  const [dayOrder, setDayOrder] = useState("");
  const [todayNote, setTodayNote] = useState("");

  const allCalendar = [...dec, ...jan, ...feb, ...mar, ...apr, ...may];

  useEffect(() => {
    const offsetDate = new Date(currentDate.getTime() - (currentDate.getTimezoneOffset() * 60000));
    const todayStr = offsetDate.toISOString().split("T")[0];
    const calendarEvent = allCalendar.find(event => event.date === todayStr);

    if (calendarEvent) {
      const titleLower = calendarEvent.title.toLowerCase();
      if (titleLower.includes("holiday")) {
        setTodayNote("Today is a holiday.");
        setDayOrder("");
        return;
      } else if (titleLower.includes("order")) {
        const order = ["Monday", ...daysOrder].find(day => calendarEvent.title.includes(day));
        if (order) {
          setDayOrder(order);
          setTodayNote(`Today is ${currentDate.toLocaleDateString('en-US', { weekday: 'long' })}. Following ${order} order.`);
          return;
        }
      }
    }

    const weekday = currentDate.getDay();
    if (weekday === 0) {
      setTodayNote("Today is Sunday. No classes.");
      setDayOrder("");
    } else {
      const order = ["Monday", ...daysOrder][weekday - 1];
      if (order === "Monday") {
        setTodayNote("Today is Monday. No classes.");
        setDayOrder("");
      } else {
        setDayOrder(order);
        setTodayNote(`Today is ${order}.`);
      }
    }
  }, [currentDate]);

  const getPeriodDetails = (code) => {
    if (!code) return { name: "", faculty: "", code: "" };

    if (code.includes("/")) {
      const splitCodes = code.split("/").map(c => c.trim());
      const courses = splitCodes.map(c => {
        const pureCode = c.split(" ")[0].trim();
        return facultyCourses.find(fc => fc.code === pureCode);
      }).filter(Boolean);

      if (courses.length > 0) {
        return {
          code, 
          name: courses.map(c => c.name).join(" / "),
          faculty: courses.map(c => c.faculty).join(" / ")
        };
      }
    }

    const pureCode = code.split(" ")[0].trim();
    return facultyCourses.find((c) => c.code === pureCode) || { name: code, faculty: "", code };
  };

  return (
    <div className="schedule-view">
      <div className="schedule-container">
        
        <header className="page-header">
          <h1 className="page-title">Weekly Timetable</h1>
          <p className="page-subtitle">Schedule, Course Details & Faculty Info</p>
        </header>

        <section className="controls-section">
          <div className="status-banner">{todayNote}</div>
          <div className="date-picker-group">
            <input type="text" className="date-display" readOnly value={currentDate.toLocaleDateString('en-GB', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })} />
            <div className="picker-trigger">
              <DatePicker selected={currentDate} onChange={(date) => setCurrentDate(date)} customInput={<CustomCalendarButton />} popperPlacement="bottom-end" />
            </div>
          </div>
        </section>

        {dayOrder && timetable[dayOrder] && (
          <section className="today-schedule-section">
            <h2 className="section-title">Today's Schedule ({dayOrder})</h2>
            <div className="table-overflow">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th>Hour</th>
                    <th>Course</th>
                    <th>Faculty</th>
                  </tr>
                </thead>
                <tbody>
                  {timetable[dayOrder].map((code, index) => {
                    const { name, faculty } = getPeriodDetails(code);
                    return (
                      <tr key={index}>
                        <td className="cell-hour">{index + 1}</td>
                        <td className="cell-course">
                          <div className="course-code">{code}</div>
                          <div className="course-name">{name}</div>
                        </td>
                        <td className="cell-faculty">{faculty}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="weekly-overview-section">
          {daysOrder.map(day => (
            <article key={day} className="day-card">
              <h3 className="day-title">{day}</h3>
              {timetable[day] && timetable[day].length > 0 ? (
                <div className="table-overflow">
                  <table className="schedule-table mini">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Course</th>
                        <th>Faculty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {timetable[day].map((code, index) => {
                        const { name, faculty } = getPeriodDetails(code);
                        return (
                          <tr key={index}>
                            <td className="cell-hour">{index + 1}</td>
                            <td className="cell-course">
                              <div className="course-code">{code}</div>
                              <div className="course-name">{name}</div>
                            </td>
                            <td className="cell-faculty">{faculty}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="no-data-text">No classes scheduled.</p>
              )}
            </article>
          ))}
        </section>

        <section className="staff-info-section">
          <article className="info-card">
            <h2 className="section-title">Class Counselors</h2>
            <ul className="info-list">
              {counselorsData.counselors.map((counselor, idx) => (
                <li key={idx}>{counselor}</li>
              ))}
            </ul>
          </article>

          <article className="info-card">
            <h2 className="section-title">Key Coordinators</h2>
            <ul className="info-list">
              {Object.entries(counselorsData.coordinators).map(([title, name]) => (
                <li key={title}>
                  <span className="info-label">{title}:</span> {name}
                </li>
              ))}
            </ul>
          </article>
        </section>

      </div>
    </div>
  );
};

export default Schedule;