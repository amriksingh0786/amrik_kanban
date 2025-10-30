import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Task, TaskStatus } from '../types/task';
import { useTasks } from '../hooks/useTasks';
import { useDragDrop } from '../hooks/useDragDrop';
import { useBoards } from '../hooks/useBoards';
import TaskColumn from '../components/Task/TaskColumn';
import CreateTaskForm from '../components/Task/CreateTaskForm';
import EditTaskModal from '../components/Task/EditTaskModal';
import { Header, Container } from '../components/layout';
import { Button, ThemeToggle } from '../components/common';
import styles from './BoardView.module.css';

export const BoardView: React.FC = () => {
  const { boardId } = useParams<{ boardId: string }>();
  const navigate = useNavigate();
  const { boards } = useBoards(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Find the board name from the boards list
  const board = useMemo(() => boards.find((b) => b.id === boardId), [boards, boardId]);
  const boardName = board?.name || 'Board';

  // Redirect if boardId is invalid
  useEffect(() => {
    if (!boardId) {
      navigate('/');
    }
  }, [boardId, navigate]);

  const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask } = useTasks({
    boardId: boardId!,
    autoFetch: true,
  });

  const {
    draggedTask,
    dragOverColumn,
    dragOverTaskId,
    isDragging,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
  } = useDragDrop();

  /**
   * Group tasks by status column and sort by position within each column
   * This creates the three-column layout: TODO, IN_PROGRESS, DONE
   */
  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      DONE: [],
    };

    tasks.forEach((task) => {
      grouped[task.status].push(task);
    });

    // Sort tasks by position within each status column
    Object.keys(grouped).forEach((status) => {
      grouped[status as TaskStatus].sort((a, b) => a.position - b.position);
    });

    return grouped;
  }, [tasks]);

  /**
   * Handle task creation with automatic position calculation
   * Position is calculated as max(existing positions) + 1 within the target column
   */
  const handleCreateTask = async (data: {
    title: string;
    description: string | null;
    status: TaskStatus;
  }) => {
    try {
      const tasksInStatus = tasksByStatus[data.status];
      const maxPosition =
        tasksInStatus.length > 0 ? Math.max(...tasksInStatus.map((t) => t.position)) : -1;

      await createTask({
        boardId: boardId!,
        title: data.title,
        description: data.description,
        status: data.status,
        position: maxPosition + 1,
      });
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleEditTask = async (data: {
    title: string;
    description: string | null;
    status: TaskStatus;
  }) => {
    if (!editingTask) return;

    try {
      await updateTask(editingTask.id, {
        title: data.title,
        description: data.description,
        status: data.status,
      });
      setEditingTask(null);
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleRefresh = () => {
    fetchTasks();
  };

  /**
   * Handle task drop with position recalculation
   *
   * Position Calculation Algorithm:
   * 1. Get all tasks in target column (excluding dragged task)
   * 2. If dropped on specific task:
   *    - Find index of target task
   *    - Insert at that position (shifts other tasks down)
   * 3. If dropped on empty space:
   *    - Insert at end of column
   * 4. Backend recalculates all positions in target column sequentially
   * 5. If status changed, also recalculates source column positions
   *
   * @param targetStatus - The column where task was dropped
   * @param targetTaskId - The task it was dropped on (optional)
   */
  const handleDrop = async (targetStatus: TaskStatus, targetTaskId?: string) => {
    if (!draggedTask) return;

    try {
      // Get tasks in target column (excluding the dragged task)
      const targetTasks = tasksByStatus[targetStatus].filter((t) => t.id !== draggedTask.id);

      let newPosition: number;

      if (targetTaskId) {
        // Dropped on a specific task - insert before it
        const targetIndex = targetTasks.findIndex((t) => t.id === targetTaskId);
        if (targetIndex === -1) {
          // Target not found (edge case), add to end
          newPosition = targetTasks.length;
        } else {
          // Insert before target task
          newPosition = targetIndex;
        }
      } else {
        // Dropped on empty column or at end of column
        newPosition = targetTasks.length;
      }

      // Only update if status or position actually changed
      if (draggedTask.status !== targetStatus || draggedTask.position !== newPosition) {
        try {
          // Update backend with new status and position
          await updateTask(draggedTask.id, {
            status: targetStatus,
            position: newPosition,
          });

          // Refresh to get recalculated positions from server
          // Backend handles sequential position assignment
          await fetchTasks();
        } catch (error) {
          // Rollback on error by refreshing from server
          console.error('Error moving task:', error);
          await fetchTasks();
        }
      }
    } catch (error) {
      console.error('Error in handleDrop:', error);
    } finally {
      handleDragEnd();
    }
  };

  /**
   * Wrapper for drag start to prevent editing while dragging
   * Stops event propagation to avoid triggering click handlers
   */
  const handleTaskDragStart = (task: Task, e: React.DragEvent) => {
    e.stopPropagation(); // Prevent click event from firing
    handleDragStart(task, e);
  };

  /**
   * Handle column drag over for visual feedback
   * Updates UI to show which column is currently being hovered
   */
  const handleColumnDragOver = (status: TaskStatus) => {
    if (isDragging) {
      handleDragOver(status);
    }
  };

  return (
    <div className={styles.boardView}>
      <div className={styles.headerTop}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/')}
          aria-label="Go back to dashboard"
        >
          ← Back
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          aria-label="Refresh tasks"
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      <Header title={boardName}>
        <ThemeToggle />
        {!showCreateForm && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowCreateForm(true)}
            aria-label="Create new task"
          >
            + New Task
          </Button>
        )}
      </Header>

      <Container maxWidth="xl" as="main">
        {error && (
          <div className={styles.errorBanner} role="alert">
            <p className={styles.errorText}>{error}</p>
            <Button
              variant="danger"
              size="sm"
              onClick={handleRefresh}
              aria-label="Retry loading tasks"
            >
              Retry
            </Button>
          </div>
        )}

        {showCreateForm && boardId && (
          <CreateTaskForm
            boardId={boardId}
            onSubmit={handleCreateTask}
            onCancel={() => setShowCreateForm(false)}
          />
        )}

        {loading && tasks.length === 0 ? (
          <div className={styles.loadingState}>
            <p>Loading tasks...</p>
          </div>
        ) : (
          <div className={styles.columns}>
            <TaskColumn
              status="TODO"
              tasks={tasksByStatus.TODO}
              onEditTask={setEditingTask}
              onDeleteTask={handleDeleteTask}
              onDragStart={handleTaskDragStart}
              onDragEnd={handleDragEnd}
              onDrop={handleDrop}
              onDragOver={handleColumnDragOver}
              isDragOver={dragOverColumn === 'TODO'}
              draggedTaskId={draggedTask?.id || null}
              dragOverTaskId={dragOverColumn === 'TODO' ? dragOverTaskId : null}
            />
            <TaskColumn
              status="IN_PROGRESS"
              tasks={tasksByStatus.IN_PROGRESS}
              onEditTask={setEditingTask}
              onDeleteTask={handleDeleteTask}
              onDragStart={handleTaskDragStart}
              onDragEnd={handleDragEnd}
              onDrop={handleDrop}
              onDragOver={handleColumnDragOver}
              isDragOver={dragOverColumn === 'IN_PROGRESS'}
              draggedTaskId={draggedTask?.id || null}
              dragOverTaskId={dragOverColumn === 'IN_PROGRESS' ? dragOverTaskId : null}
            />
            <TaskColumn
              status="DONE"
              tasks={tasksByStatus.DONE}
              onEditTask={setEditingTask}
              onDeleteTask={handleDeleteTask}
              onDragStart={handleTaskDragStart}
              onDragEnd={handleDragEnd}
              onDrop={handleDrop}
              onDragOver={handleColumnDragOver}
              isDragOver={dragOverColumn === 'DONE'}
              draggedTaskId={draggedTask?.id || null}
              dragOverTaskId={dragOverColumn === 'DONE' ? dragOverTaskId : null}
            />
          </div>
        )}

        {editingTask && (
          <EditTaskModal
            task={editingTask}
            onSave={handleEditTask}
            onClose={() => setEditingTask(null)}
          />
        )}
      </Container>
    </div>
  );
};

export default BoardView;
