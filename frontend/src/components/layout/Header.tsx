import React from 'react';
import styles from './Header.module.css';

export interface HeaderProps {
  title: string;
  children?: React.ReactNode;
  sticky?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, children, sticky = false }) => {
  const headerClasses = [styles.header, sticky && styles.sticky].filter(Boolean).join(' ');

  return (
    <header className={headerClasses}>
      <div className={styles.container}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>{title}</h1>
        </div>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </header>
  );
};
