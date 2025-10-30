/**
 * Board types matching OpenAPI specification
 */

import { Task } from './task';

export interface Board {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface BoardWithTasks extends Board {
  tasks: Task[];
}

export interface CreateBoardRequest {
  name: string;
}

export interface UpdateBoardRequest {
  name: string;
}

export interface BoardsResponse {
  boards: Board[];
}

export interface BoardResponse {
  board: Board | BoardWithTasks;
}
