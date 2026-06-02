import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon } from 'lucide-react';
import './Clock.css';

const Clock = ({ format = 'H:i', iconColor = '#ea6962', className = '' }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = () => {
    const hours = time.getHours();
    const minutes = time.getMinutes();
    const seconds = time.getSeconds();

    if (format === 'H:i:s') {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    if (format === 'h:i A') {
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    }
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`clock ${className}`.trim()}>
      <ClockIcon size={18} style={{ color: iconColor }} />
      <span className="clock__time">{formatTime()}</span>
    </div>
  );
};

export default Clock;
