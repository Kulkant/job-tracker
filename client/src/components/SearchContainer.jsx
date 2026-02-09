import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Container, Form, Row, Col } from "react-bootstrap";
import {
  clearFilter,
  getAllJobs,
  handleChange,
} from "../features/slices/allJobsSlice";

const SearchContainer = () => {
  const { isLoading, search, searchStatus, sort, sortOptions } = useSelector(
    (state) => state.allJobs,
  );

  const { statusOptions } = useSelector((state) => state.job);

  const dispatch = useDispatch();

  const handleSearch = (e) => {
    if (isLoading) return;

    dispatch(handleChange({ name: e.target.name, value: e.target.value }));
    dispatch(getAllJobs());
  };

  const handleClearFilter = (e) => {
    dispatch(clearFilter());
    dispatch(getAllJobs());
  };

  return (
    <Form>
      <h4>Filters</h4>

      <Container className="mb-4">
        <Row>
          <Col>
            <Form.Group md="6">
              <Form.Control
                type="text"
                placeholder="Search"
                name="search"
                value={search}
                onChange={handleSearch}
              />
            </Form.Group>
          </Col>

          <Col>
            <Form.Select
              aria-label="Default select example"
              name="searchStatus"
              value={searchStatus}
              onChange={handleSearch}
            >
              {statusOptions.map((statusOption) => (
                <option value={statusOption} key={statusOption}>
                  {statusOption}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col>
            <Form.Select name="sort" value={sort} onChange={handleSearch}>
              {sortOptions.map((sortOption) => (
                <option key={sortOption} value={sortOption}>
                  {sortOption}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col>
            <Button variant="primary" type="button" onClick={handleClearFilter}>
              Clear Filters
            </Button>
          </Col>
        </Row>
      </Container>
    </Form>
  );
};

export default SearchContainer;
