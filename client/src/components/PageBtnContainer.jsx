import React, { useEffect } from "react";
import { Container, Pagination } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { changePage, getAllJobs } from "../features/slices/allJobsSlice";

const PageBtnContainer = () => {
  const { totalPages, page } = useSelector((state) => state.allJobs);

  const dispatch = useDispatch();

  const handleChangePage = (number) => {
    dispatch(changePage(number));
    dispatch(getAllJobs());
  };

  const newPage = () => {
    let newPage = page + 1;

    if (newPage > totalPages) {
      newPage = 1;
    }

    dispatch(changePage(newPage));
    dispatch(getAllJobs());
  };

  const prevPage = () => {
    let newPage = page - 1;

    if (newPage < 1) {
      newPage = totalPages;
    }

    dispatch(changePage(newPage));
    dispatch(getAllJobs());
  };

  const firstPage = () => {
    dispatch(changePage(1));
    dispatch(getAllJobs());
  };

  const lastPage = () => {
    dispatch(changePage(totalPages));
    dispatch(getAllJobs());
  };

  const calcCurrPage = (totalPages) => {
    let items = [];
    for (let number = 1; number <= totalPages; number++) {
      items.push(
        <Pagination.Item
          key={number}
          active={number === page}
          onClick={() => handleChangePage(number)}
        >
          {number}
        </Pagination.Item>,
      );
    }

    return items;
  };
  return (
    <Pagination className="w-100 p-3 justify-content-center">
      <Pagination.First onClick={firstPage} />
      <Pagination.Prev onClick={prevPage} />
      {calcCurrPage(totalPages)}
      <Pagination.Next onClick={newPage} />
      <Pagination.Last onClick={lastPage} />
    </Pagination>
  );
};

export default PageBtnContainer;
