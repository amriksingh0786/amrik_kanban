import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoards } from '../hooks/useBoards';

export const BoardRedirect: React.FC = () => {
  const navigate = useNavigate();
  const { boards, loading } = useBoards(true);

  useEffect(() => {
    if (!loading && boards.length > 0) {
      navigate(`/boards/${boards[0].id}`, { replace: true });
    }
  }, [boards, loading, navigate]);

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Loading boards...</p>
      </div>
    );
  }

  if (boards.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>No boards yet</h2>
        <p>Create your first board using the sidebar</p>
      </div>
    );
  }

  return null;
};

export default BoardRedirect;
