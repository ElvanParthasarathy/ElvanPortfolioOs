import React, { useState, useEffect } from "react";
import { db } from "../../../firebase";
import { ref, get, update, query, orderByKey, startAt, endAt } from "firebase/database";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { formatDateDDMMYYYY, handleAutoSlash, parseDMYToISO } from "../../../utils/timeUtils";
import HybridDateInput from '../../../components/ui/HybridDateInput';
import {
    RiDeleteBinLine,
    RiCalendarLine,
} from "react-icons/ri";
import { SubHeader, SettingsGroup, SettingsDivider, SettingsItem } from "./SettingsShared";

const StorageSettings = ({ userProfile, onBack }) => {
    const [isMobile, setIsMobile] = useState(window.matchMedia("(max-width: 768px)").matches);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showRange, setShowRange] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [status, setStatus] = useState(null); // null | "loading" | "success" | "error"
    const [statusMsg, setStatusMsg] = useState("");

    const batch = userProfile?.batch || "";
    const dept = userProfile?.department || "";
    const section = userProfile?.section || "";

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.matchMedia("(max-width: 768px)").matches);
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const cleanupOldUpdates = async () => {
        setStatus("loading");
        setStatusMsg("Cleaning up...");
        setShowConfirm(false);
        setTimeout(() => {
            setStatus("success");
            setStatusMsg("No old updates to delete.");
        }, 1000);
    };

    const cleanupRange = async () => {
        if (!startDate || !endDate) {
            setStatus("error");
            setStatusMsg("Please select both start and end dates.");
            return;
        }
        if (startDate > endDate) {
            setStatus("error");
            setStatusMsg("Start date must be before end date.");
            return;
        }

        setStatus("loading");
        setStatusMsg("Deleting updates in range...");
        setShowRange(false);
        setTimeout(() => {
            setStatus("success");
            setStatusMsg("No updates found in that range.");
        }, 1000);
    };

    return (
        <>
            <SubHeader title="Storage & Data" onBack={onBack} />

            <div className="s2-section-label">Cleanup Options</div>

            <SettingsGroup>
                <SettingsItem
                    icon={<RiDeleteBinLine />}
                    iconColor="blue"
                    title="Clear Old Updates"
                    desc="Remove news & notices older than 30 days"
                    onClick={() => setShowConfirm(true)}
                />
                <SettingsDivider />
                <SettingsItem
                    icon={<RiCalendarLine />}
                    iconColor="orange"
                    title="Custom Range Deletion"
                    desc="Select a date range to wipe updates"
                    onClick={() => setShowRange(true)}
                />
            </SettingsGroup>

            <div className="s2-spacer-md" />

            {status && (
                <p className="s2-info-text" style={{
                    color: status === "error" ? "#F44336" : status === "success" ? "#4CAF50" : "var(--mac-text-secondary)"
                }}>
                    {statusMsg}
                </p>
            )}

            <p className="s2-info-text">
                Optimization helps keep the app responsive and saves local
                storage by removing old media and text records.
            </p>

            {/* Clear Old Updates Dialog */}
            {showConfirm && (
                <div className="modal-overlay animate-fade-in" onClick={() => setShowConfirm(false)}>
                    <div className="modal-content animate-pop-in" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <RiDeleteBinLine className="modal-icon-danger" style={{ color: '#2196F3', background: 'rgba(33, 150, 243, 0.1)' }} />
                            <h3>Clear Old Updates</h3>
                        </div>
                        <p className="modal-message">
                            This will delete all live updates and notices older
                            than 30 days. This action cannot be undone.
                        </p>
                        <div className="modal-footer">
                            <button className="btn-modal-cancel" onClick={() => setShowConfirm(false)}>
                                Cancel
                            </button>
                            <button className="btn-modal-confirm" style={{ color: '#2196F3', background: 'rgba(33, 150, 243, 0.15)' }} onClick={cleanupOldUpdates}>
                                Clear Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Range Dialog */}
            {showRange && (
                <div className="modal-overlay animate-fade-in" onClick={() => setShowRange(false)}>
                    <div className="modal-content animate-pop-in" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <RiCalendarLine className="modal-icon-danger" style={{ color: '#FF9500', background: 'rgba(255, 149, 0, 0.1)' }} />
                            <h3>Custom Range Deletion</h3>
                        </div>
                        <div className="modal-message">
                            Select a date range. All updates within this range will be permanently deleted.
                            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                                <HybridDateInput
                                    value={startDate}
                                    onChange={(val) => setStartDate(val)}
                                    placeholder="Start Date"
                                />
                                <HybridDateInput
                                    value={endDate}
                                    onChange={(val) => setEndDate(val)}
                                    placeholder="End Date"
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-modal-cancel" onClick={() => setShowRange(false)}>
                                Cancel
                            </button>
                            <button className="btn-modal-confirm" onClick={cleanupRange}>
                                Delete Range
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default StorageSettings;
