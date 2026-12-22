import { describe, it, expect, vi, beforeEach } from "vitest";

import { render, screen, act } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import EmployeeForm from "./EmployeeForm";

// CREATE CUSTOM HOOK MOCK
const { mockUseDepartments } = vi.hoisted(() => ({
  mockUseDepartments: vi.fn(),
}));

vi.mock("../hooks/useDepartments", () => ({
  useDepartments: mockUseDepartments,
}));

// SIMULATED DEPARTMENTS
const mockDepartments = [
  { id: 1, name: "Engineering" },
  { id: 2, name: "Finance" },
  { id: 3, name: "IT" },
];

// REUSABLE FUNCTION FOR FILLING THE FORM
const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Full name"), "John Moyo");

  await user.type(screen.getByLabelText("Email address"), "john@example.com");

  await user.selectOptions(screen.getByLabelText("Department"), "1");

  await user.type(screen.getByLabelText("Position"), "Developer");

  await user.type(screen.getByLabelText("Monthly salary"), "1500");
};

describe("EmployeeForm Component", () => {
  beforeEach(() => {
    mockUseDepartments.mockReset();

    mockUseDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: null,
    });
  });

  // TEST 1: DISPLAY FORM FIELDS
  it("displays all employee form fields", () => {
    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={vi.fn(async () => {})}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Full name")).toBeInTheDocument();

    expect(screen.getByLabelText("Email address")).toBeInTheDocument();

    expect(screen.getByLabelText("Department")).toBeInTheDocument();

    expect(screen.getByLabelText("Position")).toBeInTheDocument();

    expect(screen.getByLabelText("Monthly salary")).toBeInTheDocument();
  });

  // TEST 2: SUBMIT EMPLOYEE INFORMATION
  it("submits employee information correctly", async () => {
    const user = userEvent.setup();

    const onSubmit = vi.fn(async () => {});

    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    await fillForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Save employee",
      }),
    );

    expect(onSubmit).toHaveBeenCalledTimes(1);

    expect(onSubmit).toHaveBeenCalledWith({
      fullName: "John Moyo",
      email: "john@example.com",
      departmentId: 1,
      position: "Developer",
      salary: 1500,
      isActive: true,
    });
  });

  // TEST 3: DISPLAY EXISTING EMPLOYEE
  it("displays existing employee information when editing", async () => {
    const user = userEvent.setup();

    const onSubmit = vi.fn(async () => {});

    render(
      <EmployeeForm
        initialValues={{
          fullName: "Sarah Dube",
          email: "sarah@example.com",
          departmentId: "2",
          position: "Accountant",
          salary: "2000",
          isActive: true,
        }}
        submitLabel="Update employee"
        showStatus={true}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Full name")).toHaveValue("Sarah Dube");

    expect(screen.getByLabelText("Email address")).toHaveValue(
      "sarah@example.com",
    );

    expect(screen.getByLabelText("Department")).toHaveValue("2");

    expect(screen.getByLabelText("Monthly salary")).toHaveValue(2000);

    const statusCheckbox = screen.getByRole("checkbox", {
      name: "Active employee",
    });

    expect(statusCheckbox).toBeChecked();

    await user.click(statusCheckbox);

    expect(statusCheckbox).not.toBeChecked();

    await user.click(
      screen.getByRole("button", {
        name: "Update employee",
      }),
    );

    expect(onSubmit).toHaveBeenCalledWith({
      fullName: "Sarah Dube",
      email: "sarah@example.com",
      departmentId: 2,
      position: "Accountant",
      salary: 2000,
      isActive: false,
    });
  });

  // TEST 4: SAVING STATE
  it("disables the form while saving", async () => {
    const user = userEvent.setup();

    let resolveSave!: () => void;

    const savingPromise = new Promise<void>((resolve) => {
      resolveSave = resolve;
    });

    const onSubmit = vi.fn(() => savingPromise);

    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    await fillForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Save employee",
      }),
    );

    expect(
      screen.getByRole("button", {
        name: "Saving...",
      }),
    ).toBeDisabled();

    expect(screen.getByLabelText("Full name")).toBeDisabled();

    // COMPLETE ASYNCHRONOUS REQUEST
    await act(async () => {
      resolveSave();
    });

    expect(
      screen.getByRole("button", {
        name: "Save employee",
      }),
    ).toBeEnabled();
  });

  // TEST 5: CANCEL BUTTON
  it("calls onCancel when Cancel is clicked", async () => {
    const user = userEvent.setup();

    const onCancel = vi.fn();

    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={vi.fn(async () => {})}
        onCancel={onCancel}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Cancel",
      }),
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  // TEST 6: FAILED SUBMISSION
  it("displays an error when saving fails", async () => {
    const user = userEvent.setup();

    const onSubmit = vi.fn(async () => {
      throw new Error("Server error");
    });

    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    await fillForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Save employee",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to save employee",
    );
  });

  // TEST 7: DEPARTMENTS LOADING
  it("disables submission while departments are loading", () => {
    mockUseDepartments.mockReturnValue({
      departments: [],
      loading: true,
      error: null,
    });

    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={vi.fn(async () => {})}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByText("Loading departments...")).toBeInTheDocument();

    expect(screen.getByLabelText("Department")).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: "Save employee",
      }),
    ).toBeDisabled();
  });

  // TEST 8: DEPARTMENT REQUEST FAILURE
  it("displays department errors", () => {
    mockUseDepartments.mockReturnValue({
      departments: [],
      loading: false,
      error: "Failed to retrieve departments",
    });

    render(
      <EmployeeForm
        submitLabel="Save employee"
        onSubmit={vi.fn(async () => {})}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to retrieve departments",
    );

    expect(
      screen.getByRole("button", {
        name: "Save employee",
      }),
    ).toBeDisabled();
  });
});
