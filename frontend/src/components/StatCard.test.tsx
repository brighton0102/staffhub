import { describe, it, expect } from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import StatCard from "./StatCard";

describe("StatCard Component", () => {

  // TEST 1: DISPLAY TITLE
  it("displays the correct title", () => {
    render(
      <StatCard
        title="Total Employees"
        value={24}
      />,
    );

    expect(
      screen.getByText("Total Employees"),
    ).toBeInTheDocument();
  });

  // TEST 2: DISPLAY NUMERIC VALUE
  it("displays a numeric value", () => {
    render(
      <StatCard
        title="Total Employees"
        value={24}
      />,
    );

    expect(
      screen.getByText("24"),
    ).toBeInTheDocument();
  });

  // TEST 3: DISPLAY STRING VALUE
  it("displays a formatted salary", () => {
    render(
      <StatCard
        title="Total Salaries"
        value="$36,000"
      />,
    );

    expect(
      screen.getByText("$36,000"),
    ).toBeInTheDocument();
  });

  // TEST 4: UPDATE WHEN PROPS CHANGE
  it("updates when the value changes", () => {
    const { rerender } = render(
      <StatCard
        title="Total Employees"
        value={24}
      />,
    );

    rerender(
      <StatCard
        title="Total Employees"
        value={25}
      />,
    );

    expect(
      screen.getByText("25"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("24"),
    ).not.toBeInTheDocument();
  });
});