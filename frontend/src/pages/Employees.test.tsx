import { describe, it, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { MemoryRouter } from "react-router";

import Employees from "./Employees";

import type { Employee, EmployeeQuery } from "../types/employee.types";

// CREATE MOCK FUNCTIONS
const { mockGetPaginatedEmployees, mockDeleteEmployee, mockUseAuth } =
  vi.hoisted(() => ({
    mockGetPaginatedEmployees: vi.fn(),
    mockDeleteEmployee: vi.fn(),
    mockUseAuth: vi.fn(),
  }));

// MOCK EMPLOYEE SERVICE
vi.mock("../services/employee.service", () => ({
  getPaginatedEmployees: mockGetPaginatedEmployees,
  deleteEmployee: mockDeleteEmployee,
}));

// MOCK AUTHENTICATION HOOK
vi.mock("../hooks/useAuth", () => ({
  useAuth: mockUseAuth,
}));

// SAMPLE EMPLOYEE
const mockEmployee: Employee = {
  id: 1,
  fullName: "John Moyo",
  email: "john@example.com",
  department: "Engineering",
  departmentId: 1,
  position: "Developer",
  salary: 1500,
  isActive: true,
};

const secondEmployee: Employee = {
  id: 2,
  fullName: "Sarah Dube",
  email: "sarah@example.com",
  department: "Finance",
  departmentId: 2,
  position: "Accountant",
  salary: 2000,
  isActive: true,
};

// SAMPLE PAGINATED RESPONSE
const mockResponse = {
  data: [mockEmployee],
  pagination: {
    page: 1,
    limit: 10,
    total: 1,
    totalPages: 1,
  },
};

// REUSABLE RENDER FUNCTION
const renderEmployees = () => {
  return render(
    <MemoryRouter>
      <Employees />
    </MemoryRouter>,
  );
};

describe("Employees Page", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        role: "admin",
      },
    });

    mockGetPaginatedEmployees.mockResolvedValue(mockResponse);
  });

  // TEST 1: LOADING STATE
  it("displays a loading message", () => {
    mockGetPaginatedEmployees.mockImplementation(() => new Promise(() => {}));

    renderEmployees();

    expect(screen.getByText("Loading employees...")).toBeInTheDocument();
  });

  // TEST 2: DISPLAY EMPLOYEES
  it("displays employee information", async () => {
    renderEmployees();

    expect(await screen.findByText("John Moyo")).toBeInTheDocument();

    expect(screen.getByText("john@example.com")).toBeInTheDocument();

    expect(screen.getByText("Engineering")).toBeInTheDocument();

    expect(screen.getByText("Developer")).toBeInTheDocument();
  });

  // TEST 3: API FAILURE
  it("displays an error when the request fails", async () => {
    mockGetPaginatedEmployees.mockRejectedValue(new Error("Network error"));

    renderEmployees();

    expect(
      await screen.findByText("Failed to retrieve employees"),
    ).toBeInTheDocument();
  });

  // TEST 4: ADMIN PERMISSIONS
  it("displays management buttons for administrators", async () => {
    renderEmployees();

    await screen.findByText("John Moyo");

    expect(
      screen.getByRole("link", {
        name: /add employee/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Edit",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Delete",
      }),
    ).toBeInTheDocument();
  });

  // TEST 5: REGULAR USER PERMISSIONS
  it("hides management buttons from regular users", async () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 2,
        role: "user",
      },
    });

    renderEmployees();

    await screen.findByText("John Moyo");

    expect(
      screen.queryByRole("link", {
        name: /add employee/i,
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", {
        name: "Edit",
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Delete",
      }),
    ).not.toBeInTheDocument();
  });

  // TEST 6: SEARCH EMPLOYEES
  it("sends the search term to the employee service", async () => {
    const user = userEvent.setup();

    mockGetPaginatedEmployees.mockImplementation(
      async (query: EmployeeQuery) => {
        if (query.search === "Sarah") {
          return {
            data: [secondEmployee],
            pagination: {
              page: 1,
              limit: 10,
              total: 1,
              totalPages: 1,
            },
          };
        }

        return mockResponse;
      },
    );

    renderEmployees();

    await screen.findByText("John Moyo");

    await user.type(
      screen.getByPlaceholderText("Search employees..."),
      "Sarah",
    );

    await waitFor(
      () => {
        expect(mockGetPaginatedEmployees).toHaveBeenLastCalledWith({
          page: 1,
          limit: 10,
          search: "Sarah",
        });
      },
      { timeout: 2000 },
    );

    expect(await screen.findByText("Sarah Dube")).toBeInTheDocument();

    expect(screen.queryByText("John Moyo")).not.toBeInTheDocument();
  });

  // TEST 7: PAGINATION
  it("retrieves the next page of employees", async () => {
    const user = userEvent.setup();

    const firstPageEmployees = Array.from({ length: 10 }, (_, index) => ({
      ...mockEmployee,
      id: index + 1,
      fullName: index === 0 ? "John Moyo" : `Employee ${index + 1}`,
    }));

    mockGetPaginatedEmployees
      .mockResolvedValueOnce({
        data: firstPageEmployees,
        pagination: {
          page: 1,
          limit: 10,
          total: 11,
          totalPages: 2,
        },
      })
      .mockResolvedValueOnce({
        data: [
          {
            ...secondEmployee,
            id: 11,
          },
        ],
        pagination: {
          page: 2,
          limit: 10,
          total: 11,
          totalPages: 2,
        },
      });

    renderEmployees();

    await screen.findByText("John Moyo");

    await user.click(
      screen.getByRole("button", {
        name: "Next",
      }),
    );

    expect(await screen.findByText("Sarah Dube")).toBeInTheDocument();

    expect(mockGetPaginatedEmployees).toHaveBeenLastCalledWith({
      page: 2,
      limit: 10,
      search: "",
    });

    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Next",
      }),
    ).toBeDisabled();
  });
});
