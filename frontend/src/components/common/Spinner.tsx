import React from 'react';
import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  label?: string;
}

/**
 * Loading spinner component for async operations
 * Provides visual feedback during data loading
 */
export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color = 'primary',
  label = 'Loading...',
}) => {
  return (
    <div className={styles.spinnerContainer} role="status" aria-live="polite">
      <div className={`${styles.spinner} ${styles[size]} ${styles[color]}`} />
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
};

export default Spinner;
