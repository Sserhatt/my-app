import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoList from './TodoList';


vi.mock('../App', () => ({
  databases: {
    listDocuments: vi.fn().mockResolvedValue({ documents: [] }),
    createDocument: vi.fn().mockResolvedValue({}),
  }
}));

describe('TodoList', () => {
  it('renders todo list heading', () => {
    render(<TodoList userId="test-user" />);
    expect(screen.getByText(/My Recursive To-Do List/i)).toBeInTheDocument();
  });

  it('shows empty state when no todos', async () => {
    render(<TodoList userId="test-user" />);
    expect(await screen.findByText(/No tasks yet/i)).toBeInTheDocument();
  });

  it('allows adding new todo', async () => {
    render(<TodoList userId="test-user" />);
    
    const input = screen.getByPlaceholderText(/What do you need to do/i);
    const button = screen.getByText(/Add Task/i);
    
    fireEvent.change(input, { target: { value: 'Test task' } });
    fireEvent.click(button);
    
    expect(input.value).toBe('');
  });
});