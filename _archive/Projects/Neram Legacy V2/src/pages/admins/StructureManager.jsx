import React, { useState, useEffect } from 'react';
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";

const StructureManager = () => {
  const [hierarchy, setHierarchy] = useState({});

  useEffect(() => {
    const configRef = ref(db, 'academic_hierarchy');
    const unsubscribe = onValue(configRef, (snapshot) => {
      setHierarchy(snapshot.exists() ? snapshot.val() : {});
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="settings-section-content">
      <div className="admin-grid-layout" style={{ display: 'block' }}>
        {/* TREE COLUMN */}
        <div className="admin-tree-column" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="tree-viewport">
            <h3 style={{ marginBottom: '5px' }}>Current Academic Tree</h3>
            <p className="helper-text" style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '20px' }}>
              A read-only overview of active academic years, departments, and mapped classroom sections.
            </p>
            {Object.keys(hierarchy).sort().reverse().map(batch => (
              <div key={batch} className="tree-batch-node" style={{ marginBottom: '20px', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(var(--accent-rgb), 0.1)' }}>
                <div className="node-label batch" style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--accent)', marginBottom: '10px' }}>
                  <span>Batch {batch}</span>
                </div>

                <div className="tree-dept-list" style={{ paddingLeft: '15px' }}>
                  {Object.keys(hierarchy[batch]).map(dept => dept !== 'initialized' && (
                    <div key={dept} className="tree-dept-node" style={{ marginBottom: '15px' }}>
                      <div className="node-label dept" style={{ fontWeight: '600', color: 'var(--text-main)', marginBottom: '5px' }}>
                        <span>{dept} Department</span>
                      </div>

                      <div className="tree-section-grid" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '5px', paddingLeft: '10px' }}>
                        {Array.isArray(hierarchy[batch][dept]) && hierarchy[batch][dept].map(sec => (
                          <div key={sec} className="tree-sec-pill" style={{ padding: '6px 12px', background: 'rgba(var(--accent-rgb), 0.08)', borderRadius: '8px', border: '1px solid rgba(var(--accent-rgb), 0.2)', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                            <span>Section {sec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StructureManager;