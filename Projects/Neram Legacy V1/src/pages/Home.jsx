import React, { useState, useEffect, forwardRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Static JSON imports
import timetable from "../data/timetable.json";
import facultyCourses from "../data/facultyCourses.json";

// Calendar JSONs
import dec from "../data/calendar/dec2025.json";
import jan from "../data/calendar/jan2026.json";
import feb from "../data/calendar/feb2026.json";
import mar from "../data/calendar/mar2026.json";
import apr from "../data/calendar/apr2026.json";
import may from "../data/calendar/may2026.json";

const allCalendar = [...dec, ...jan, ...feb, ...mar, ...apr, ...may];
const daysOrder = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const CustomCalendarButton = forwardRef(({ onClick }, ref) => (
  <button className="round-calendar-btn" onClick={onClick} ref={ref} type="button">
    <i className="ri-calendar-event-fill"></i>
  </button>
));

const Home = ({ liveData = {}, generalUpdate = "", isAdmin, updateLiveData, updateGeneralUpdate }) => {
  const [currentDate, setCurrentDate] = useState(new Date("2026-01-21"));
  const [calendarTitle, setCalendarTitle] = useState("");
  const [dayOrder, setDayOrder] = useState("");
  
  // EDITING STATES
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [tempNote, setTempNote] = useState("");
  const [isEditingGeneral, setIsEditingGeneral] = useState(false);
  const [tempGeneral, setTempGeneral] = useState("");
  
  // NEW: Loading State for smooth UX
  const [isSaving, setIsSaving] = useState(false);

  const formatDate = (dateObj) => dateObj.toISOString().split("T")[0];
  const todayStr = formatDate(currentDate);
  const cloudEventTitle = liveData[todayStr]?.event;
  const todayNote = liveData[todayStr]?.note || "No special updates for today.";

  useEffect(() => {
    const offsetDate = new Date(currentDate.getTime() - (currentDate.getTimezoneOffset() * 60000));
    const localTodayStr = offsetDate.toISOString().split("T")[0];
    const staticEvent = allCalendar.find((e) => e.date === localTodayStr);
    const activeTitle = cloudEventTitle || (staticEvent ? staticEvent.title : "");

    if (activeTitle) {
      setCalendarTitle(activeTitle);
      const lowerTitle = activeTitle.toLowerCase();
      if (lowerTitle.includes("holiday")) {
        setDayOrder("");
      } else if (lowerTitle.includes("order")) {
        const order = ["Monday", ...daysOrder].find(day => activeTitle.includes(day));
        if (order) setDayOrder(order);
      } else {
        const weekday = currentDate.getDay();
        const fallbackOrder = weekday === 0 ? "" : ["Monday", ...daysOrder][weekday - 1];
        setDayOrder(fallbackOrder === "Monday" ? "" : fallbackOrder);
      }
    } else {
      setCalendarTitle("Regular Working Day");
      const weekday = currentDate.getDay();
      const fallbackOrder = weekday === 0 ? "" : ["Monday", ...daysOrder][weekday - 1];
      setDayOrder(fallbackOrder === "Monday" ? "" : fallbackOrder);
    }
  }, [currentDate, cloudEventTitle]);

  const handleSaveNote = async () => {
    setIsSaving(true);
    try {
      updateLiveData(todayStr, tempNote);
      setIsEditingNote(false);
    } catch (error) { 
      console.error("Update failed", error); 
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveGeneral = async () => {
    setIsSaving(true);
    try {
      updateGeneralUpdate(tempGeneral);
      setIsEditingGeneral(false);
    } catch (error) { 
      console.error("Update failed", error); 
    } finally {
      setIsSaving(false);
    }
  };

  const getPeriodDetails = (code) => {
    if (!code) return { name: "", faculty: "", code: "" };

    // Check if the period is a split lab (e.g., "EC3461 / CS3491")
    if (code.includes("/")) {
      const splitCodes = code.split("/").map(c => c.trim());
      
      const details = splitCodes.map(c => {
        const pure = c.split(" ")[0].trim();
        return facultyCourses.find(fc => fc.code === pure);
      }).filter(Boolean);

      if (details.length > 0) {
        return {
          code: code,
          name: details.map(d => d.name).join(" / "),
          faculty: details.map(d => d.faculty).join(" / ")
        };
      }
    }

    // Standard single subject lookup
    const pureCode = code.split(" ")[0].trim();
    return facultyCourses.find((c) => c.code === pureCode) || { name: code, faculty: "", code };
  };

  return (
    <div className="home-view">
      <div className="home-container">
        
        <header className="page-header">
          <h1 className="page-title">Home Dashboard</h1>
          {isAdmin && <span className="admin-status-badge">Admin Mode</span>}
        </header>

        <section className="date-section">
          <label className="input-label">Select Date</label>
          <div className="date-input-group">
            <input type="text" className="date-display" readOnly value={currentDate.toLocaleDateString('en-GB', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })} />
            <div className="date-picker-trigger">
              <DatePicker selected={currentDate} onChange={(date) => setCurrentDate(date)} customInput={<CustomCalendarButton />} popperPlacement="bottom-end" />
            </div>
          </div>
        </section>

        <section className="calendar-section">
           <h2 className="section-title">Academic Calendar</h2>
           <div className="calendar-content">
             <p className="calendar-text">{calendarTitle}</p>
           </div>
        </section>

        <section className="timetable-section">
          <h2 className="section-title">Today's Schedule ({dayOrder || "No Classes"})</h2>
          {dayOrder && timetable[dayOrder] ? (
            <div className="table-overflow-container">
              <table className="timetable-data">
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
                        <td className="hour-val">{index + 1}</td>
                        <td className="course-info">
                          <div className="course-code-label">{code}</div>
                          <div className="course-name-label">{name}</div>
                        </td>
                        <td className="faculty-info">{faculty}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-data-notice">No classes scheduled.</div>
          )}
        </section>

        <section className="updates-live-section">
          <div className="section-header">
            <h2 className="section-title">Live Updates</h2>
            {isAdmin && !isEditingNote && (
              <button onClick={() => { setTempNote(todayNote); setIsEditingNote(true); }} className="edit-trigger">Edit</button>
            )}
          </div>
          {isEditingNote ? (
            <div className="edit-form">
              <textarea className="edit-textarea" value={tempNote} onChange={(e) => setTempNote(e.target.value)} />
              <div className="form-buttons">
                <button onClick={handleSaveNote} disabled={isSaving} className="save-btn">
                  {isSaving ? "Saving..." : "Save Update"}
                </button>
                <button onClick={() => setIsEditingNote(false)} disabled={isSaving} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="message-container">
              <p className="message-body">{todayNote}</p>
              {liveData[todayStr]?.author && (
                <p className="message-author" style={{ textAlign: "right", margin: "8px 0 0 0", fontStyle: "italic", fontSize: "0.85rem", opacity: 0.8 }}>
                  — {liveData[todayStr].author}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="updates-general-section">
          <div className="section-header">
            <h2 className="section-title">General Updates</h2>
            {isAdmin && !isEditingGeneral && (
              <button onClick={() => { setTempGeneral(generalUpdate); setIsEditingGeneral(true); }} className="edit-trigger">Edit</button>
            )}
          </div>
          {isEditingGeneral ? (
            <div className="edit-form">
              <textarea className="edit-textarea" value={tempGeneral} onChange={(e) => setTempGeneral(e.target.value)} />
              <div className="form-buttons">
                <button onClick={handleSaveGeneral} disabled={isSaving} className="save-btn">
                  {isSaving ? "Saving..." : "Save Update"}
                </button>
                <button onClick={() => setIsEditingGeneral(false)} disabled={isSaving} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="message-container"><p className="message-body">{generalUpdate || "No general notices."}</p></div>
          )}
        </section>

      </div>
    </div>
  );
};

export default Home;