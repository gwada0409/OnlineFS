import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Employees } from '../../AutoID/autoid-web/src/pages/Employees';
import { EmployeeAPI } from '../../AutoID/autoid-web/src/lib/api';

vi.mock('../../AutoID/autoid-web/src/contexts/ConfirmContext', () => ({ useConfirm: () => vi.fn(async () => true) }));
vi.mock('../../AutoID/autoid-web/src/lib/api', async importOriginal => {
  const original = await importOriginal<typeof import('../../AutoID/autoid-web/src/lib/api')>();
  return { ...original, EmployeeAPI: { getPaged: vi.fn(), getDepartments: vi.fn(async () => []), delete: vi.fn() } };
});
const employee = { id: 901, employeeID: 'SYNTHETIC-901', fullName: 'Synthetic deletion employee', department: 'Synthetic department', position: 'Staff', photoPath: '' };

beforeEach(() => {
  vi.mocked(EmployeeAPI.getPaged).mockResolvedValue({ items: [employee], totalCount: 1 } as any);
});

describe('AutoID employee deletion feedback', () => {
  it('shows the database refusal and retains the employee when historical records block deletion', async () => {
    vi.mocked(EmployeeAPI.delete).mockRejectedValue({ response: { status: 409, data: { message: 'Leave history must be preserved.' } } });
    render(<MemoryRouter><Employees /></MemoryRouter>);
    await screen.findByText(employee.fullName);
    fireEvent.click(screen.getByTitle('Delete Employee'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Leave history must be preserved.');
    expect(screen.getByText(employee.fullName)).toBeInTheDocument();
    expect(screen.queryByText('Employee deleted.')).not.toBeInTheDocument();
  });

  it('removes the employee after confirmed server success and reloads the persisted list', async () => {
    vi.mocked(EmployeeAPI.delete).mockResolvedValue(undefined as any);
    render(<MemoryRouter><Employees /></MemoryRouter>);
    await screen.findByText(employee.fullName);
    vi.mocked(EmployeeAPI.getPaged).mockResolvedValue({ items: [], totalCount: 0 } as any);
    fireEvent.click(screen.getByTitle('Delete Employee'));
    expect(await screen.findByRole('status')).toHaveTextContent('Employee deleted.');
    await waitFor(() => expect(screen.queryByText(employee.fullName)).not.toBeInTheDocument());
    expect(EmployeeAPI.getPaged).toHaveBeenCalledTimes(2);
    expect(EmployeeAPI.delete).toHaveBeenCalledWith(employee.id);
  });
});
