import React from 'react';
import styles from './Container.module.css';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  as?: 'div' | 'main' | 'section' | 'article';
}

export const Container: React.FC<ContainerProps> = ({
  children,
  maxWidth = 'lg',
  as: Component = 'div',
  className,
  ...props
}) => {
  const containerClasses = [styles.container, styles[`maxWidth-${maxWidth}`], className]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={containerClasses} {...props}>
      {children}
    </Component>
  );
};
