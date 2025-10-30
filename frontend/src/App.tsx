import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { BoardProvider } from './context/BoardContext';
import { TaskProvider } from './context/TaskContext';
import Dashboard from './pages/Dashboard';
import BoardView from './pages/BoardView';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <BoardProvider>
          <TaskProvider>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/boards/:boardId" element={<BoardView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </TaskProvider>
        </BoardProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
