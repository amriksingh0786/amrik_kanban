import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { BoardProvider } from './context/BoardContext';
import { TaskProvider } from './context/TaskContext';
import { MainLayout } from './components/layout/MainLayout';
import BoardRedirect from './pages/BoardRedirect';
import BoardView from './pages/BoardView';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <BoardProvider>
          <TaskProvider>
            <MainLayout>
              <Routes>
                <Route path="/" element={<BoardRedirect />} />
                <Route path="/boards" element={<BoardRedirect />} />
                <Route path="/boards/:boardId" element={<BoardView />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </MainLayout>
          </TaskProvider>
        </BoardProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
