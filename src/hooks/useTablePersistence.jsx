// src/hooks/useTablePersistence.js
import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

export const useTablePersistence = (tableKey = "default") => {
  const [searchParams, setSearchParams] = useSearchParams();

  const getParam = (key, fallback) => {
    const val = searchParams.get(key);
    return val !== null && val !== "" ? val : fallback;
  };

  const [currentPage, _setCurrentPage] = useState(() =>
    parseInt(getParam(`${tableKey}_page`, "1"))
  );
  const [perPage, _setPerPage] = useState(() =>
    parseInt(getParam(`${tableKey}_perPage`, "10"))
  );
  const [search, _setSearch] = useState(() =>
    getParam(`${tableKey}_search`, "")
  );
  const [startDate, _setStartDate] = useState(() =>
    getParam(`${tableKey}_start`, "")
  );
  const [endDate, _setEndDate] = useState(() =>
    getParam(`${tableKey}_end`, "")
  );

  // Wrapper setters that update URL
  const setCurrentPage = (page) => {
    _setCurrentPage(page);
    updateURL(`${tableKey}_page`, page);
  };
  const setPerPage = (size) => {
    _setPerPage(size);
    updateURL(`${tableKey}_perPage`, size);
    setCurrentPage(1); // reset page when size changes
  };
  const setSearch = (term) => {
    _setSearch(term);
    updateURL(`${tableKey}_search`, term || null);
    setCurrentPage(1);
  };
  const setStartDate = (date) => {
    _setStartDate(date);
    updateURL(`${tableKey}_start`, date || null);
    setCurrentPage(1);
  };
  const setEndDate = (date) => {
    _setEndDate(date);
    updateURL(`${tableKey}_end`, date || null);
    setCurrentPage(1);
  };

  const updateURL = (key, value) => {
    setSearchParams(
      (prev) => {
        const newParams = new URLSearchParams(prev);
        if (value === null || value === "") {
          newParams.delete(key);
        } else {
          newParams.set(key, value);
        }
        return newParams;
      },
      { replace: true }
    );
  };

  const reset = () => {
    setCurrentPage(1);
    setPerPage(10);
    setSearch("");
    setStartDate("");
    setEndDate("");
  };

  return {
    currentPage,
    setCurrentPage,
    perPage,
    setPerPage,
    search,
    setSearch,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    reset,
  };
};
