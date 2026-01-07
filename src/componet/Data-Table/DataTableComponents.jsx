import DataTable from "react-data-table-component";
import { loaders } from "../loader/Loader";
import { customStyles } from "./DataTableCss";

const DataTableComponents = ({
  columns,
  currentPageData,
  loader,
  filterDataLength,
  perPage,
  handleRowsPerPageChange,
  handlePageChange,
  currentPage,
}) => {
  return (
    <>
      <DataTable
        columns={columns}
        data={currentPageData}
        progressPending={loader}
        progressComponent={loaders.table}
        noDataComponent={loaders.noDataTable}
        pagination
        paginationServer
        paginationTotalRows={filterDataLength}
        paginationPerPage={perPage}
        paginationDefaultPage={currentPage}
        onChangeRowsPerPage={handleRowsPerPageChange}
        onChangePage={handlePageChange}
        customStyles={customStyles}
      />
    </>
  );
};

export default DataTableComponents;
