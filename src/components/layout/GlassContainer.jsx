import React from 'react';
import clsx from 'clsx';
import './GlassContainer.css';

const GlassContainer = ({
    children,
    className,
    variant = 'primary', // primary или secondary
    ...props
}) => {
    return (
        <div
            className={clsx(
                'glass-container',
                `glass-container--${variant}`,
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

export default GlassContainer;