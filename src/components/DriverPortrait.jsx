import React, { useState } from 'react';

export default function DriverPortrait({ driver, className = '', onLoad }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`driver-plate is-${driver.id} ${className}`}
        role="img"
        aria-label={`${driver.name} number ${driver.number} placeholder portrait`}
      >
        <span className="driver-plate-num tabular">{driver.number}</span>
        <span className="driver-plate-code">{driver.initials}</span>
      </div>
    );
  }

  return (
    <img
      src={driver.image}
      alt={driver.name}
      style={{ objectPosition: driver.pos }}
      onLoad={onLoad}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}