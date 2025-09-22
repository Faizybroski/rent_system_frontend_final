import { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Pagination, TableSortLabel, TextField, Select, MenuItem, FormControl, InputLabel, Button } from '@mui/material';
import { useNavigate } from 'react-router';
import Papa from 'papaparse';

const headCells = [
  { id: 'id', label: 'ID', align: 'left', sortable: true, searchable: true },
  { id: 'short_name', label: 'Short Name', align: 'left', sortable: true, searchable: true },
  { id: 'leasing_agent', label: 'Leasing Agent', align: 'left', sortable: true, searchable: true },
  { id: 'move_in_date', label: 'Move-in Date', align: 'left', sortable: false, searchable: true },
  { id: 'vacate_date', label: 'Vacate Date', align: 'left', sortable: false, searchable: true },
  { id: 'suite_status', label: 'Status', align: 'center', sortable: false, searchable: true },
  { id: 'beds', label: 'Beds', align: 'center', sortable: false, searchable: true },
  { id: 'baths', label: 'Baths', align: 'center', sortable: false, searchable: true },
  { id: 'sf', label: 'Sq Ft', align: 'center', sortable: false, searchable: true }
];
const initialFilters = headCells.reduce((acc, col) => {
  acc[col.id] = '';
  return acc;
}, {});

function TableHeader({ order, orderBy, onRequestSort, headCells }) {
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            {headCell.sortable ? (
              <TableSortLabel
                active={orderBy === headCell.id}
                direction={orderBy === headCell.id ? order : 'asc'}
                onClick={createSortHandler(headCell.id)}
              >
                {headCell.label}
              </TableSortLabel>
            ) : (
              headCell.label
            )}
          </TableCell>
        ))}
      </TableRow>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell key={'filter-' + headCell.id} align={headCell.align}>
            {headCell.id === 'suite_status' ? (
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={headCell.filterValue}
                  onChange={headCell.onFilterChange}
                  label="Status"
                  displayEmpty
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Occupied/Standard">Occupied</MenuItem>
                  <MenuItem value="Vacant/Standard">Vacant</MenuItem>
                  <MenuItem value="NON PLAT/">Non Plat</MenuItem>
                  <MenuItem value="NON PLAT/Standard">Non Plat Standard</MenuItem>
                </Select>
              </FormControl>
            ) : (
              <TextField
                placeholder={`Search ${headCell.label}`}
                size="small"
                fullWidth
                value={headCell.filterValue}
                onChange={headCell.onFilterChange}
              />
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

export default function SuitesTable() {
  const [suites, setSuites] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('id');
  const [order, setOrder] = useState('asc');
  const [filters, setFilters] = useState(initialFilters);
  const navigate = useNavigate();
  const pageSize = 10;

  const fetchSuites = async () => {
    try {
      const params = {
        page: pageNumber,
        pagesize: pageSize,
        orderby: `${orderBy} ${order.toUpperCase()}`
      };
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });
      const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/suites`, {
        params,
        headers: { Accept: 'application/json' }
      });
      setSuites(response.data.data || []);
      setTotalPages(Math.ceil(response.data.total / pageSize));
    } catch (error) {
      console.error('Error fetching suites:', error);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchSuites();
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [pageNumber, orderBy, order, filters]);

  useEffect(() => {
    const token = localStorage.getItem('rm_api_token');
    if (!token) {
      navigate('/');
    }
  }, [navigate]);

  const handlePageChange = (event, value) => {
    setPageNumber(value);
  };

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({
      ...prev,
      [field]: e.target.value
    }));
    setPageNumber(1);
  };

  const enrichedHeadCells = headCells.map((cell) => ({
    ...cell,
    filterValue: filters[cell.id] || '',
    onFilterChange: handleFilterChange(cell.id)
  }));

 const exportToCSV = () => {
  const csvData = suites.map((suite) => ({
    ID: suite.id,
    'Short Name': suite.short_name,
    'Leasing Agent': suite.leasing_agent,
    'Move-in Date': suite.move_in_date,
    'Vacate Date': suite.vacate_date,
    Status: suite.suite_status,
    Beds: suite.beds,
    Baths: suite.baths,
    'Sq Ft': suite.sf,
  }));
  
  const filteredCsvData = csvData.filter(suite => {
    return Object.entries(filters).every(([key, value]) => {
      if (!value) return true; // No filter for this column
      return suite[key] && suite[key].toString().toLowerCase().includes(value.toLowerCase());
    });
  });

  const csv = Papa.unparse(filteredCsvData);
  const blob = new Blob([csv], { type: 'text/csv' });
  const link = document.createElement('a');
  const filename = `Suites_Listing_${new Date().toLocaleString().replace(/[:,]/g, '')}.csv`;
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};


  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Suites Listing
      </Typography>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Button variant="contained" onClick={exportToCSV}>Export to CSV</Button>
      </Stack>
      <TableContainer sx={{ border: '1px solid #ccc', borderRadius: 2 }}>
        <Table>
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} headCells={enrichedHeadCells} />
          <TableBody>
            {suites.length > 0 ? (
              suites.map((suite) => (
                <TableRow key={suite.id} hover>
                  <TableCell>{suite.id || '--'}</TableCell>
                  <TableCell>{suite.short_name || '--'}</TableCell>
                  <TableCell>{suite.leasing_agent || '--'}</TableCell>
                  <TableCell>{suite.move_in_date || '--'}</TableCell>
                  <TableCell>{suite.vacate_date || '--'}</TableCell>
                  <TableCell align="center">{suite.suite_status || '--'}</TableCell>
                  <TableCell align="center">{suite.beds || '--'}</TableCell>
                  <TableCell align="center">{suite.baths || '--'}</TableCell>
                  <TableCell align="center">{suite.sf || '--'}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  No suites found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Stack direction="row" justifyContent="center" sx={{ mt: 3 }}>
        <Pagination count={totalPages} page={pageNumber} onChange={handlePageChange} color="primary" />
      </Stack>
    </Box>
  );
}
